/**
 * ABDUL.DEV — LinkedIn Scheduled Sync Engine
 * Synchronizes published posts from LinkedIn once every 7 days.
 * 
 * Required Environment Variables (configured in GitHub Secrets / Server Environment):
 * - LINKEDIN_CLIENT_ID
 * - LINKEDIN_CLIENT_SECRET
 * - LINKEDIN_REFRESH_TOKEN
 * - LINKEDIN_MEMBER_URN (e.g. urn:li:person:abcdef123 or member id)
 */

const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'linkedin-posts.json');

async function refreshAccessToken(clientId, clientSecret, refreshToken) {
  const params = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
    client_id: clientId,
    client_secret: clientSecret
  });

  const res = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString()
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`LinkedIn token refresh failed (HTTP ${res.status}): ${errText}`);
  }

  const data = await res.json();
  return data.access_token;
}

async function fetchLinkedInPosts(accessToken, memberUrn) {
  const author = memberUrn.startsWith('urn:li:person:')
    ? memberUrn
    : `urn:li:person:${memberUrn}`;

  const url = `https://api.linkedin.com/rest/posts?q=author&author=${encodeURIComponent(author)}&viewContext=AUTHOR`;

  const res = await fetch(url, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'X-Restli-Protocol-Version': '2.0.0',
      'LinkedIn-Version': '202610'
    }
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`LinkedIn fetch posts failed (HTTP ${res.status}): ${errText}`);
  }

  const data = await res.json();
  return data.elements || [];
}

function parseLinkedInPost(rawPost) {
  const id = rawPost.id || rawPost.urn || '';
  const text = rawPost.commentary || '';
  const createdAtMs = rawPost.createdAt || rawPost.lifecycleStateChangeDetails?.createdAt || Date.now();
  const publishedAt = new Date(createdAtMs).toISOString();

  // Extract media image thumbnail if available
  let mediaUrl = null;
  if (rawPost.content && rawPost.content.media) {
    mediaUrl = rawPost.content.media.url || rawPost.content.media.image || null;
  }

  // Construct direct LinkedIn web post URL
  const postUrl = id.startsWith('urn:li:')
    ? `https://www.linkedin.com/feed/update/${id}/`
    : `https://www.linkedin.com/feed/update/urn:li:share:${id}/`;

  return {
    id: String(id),
    url: postUrl,
    text: text.trim(),
    publishedAt: publishedAt,
    media: mediaUrl,
    author: rawPost.author || 'urn:li:person:abdul15'
  };
}

async function runSync() {
  console.log('── Starting LinkedIn Weekly Post Sync Engine ──');

  let store = {
    lastSynced: null,
    nextScheduledSync: null,
    syncStatus: 'pending_credentials',
    profile: {
      username: 'abdul15',
      profileUrl: 'https://linkedin.com/in/abdul15/'
    },
    posts: []
  };

  // Load existing persistent posts
  if (fs.existsSync(DATA_FILE)) {
    try {
      store = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    } catch (e) {
      console.warn('Could not parse existing data file, initializing new store.');
    }
  }

  const clientId = process.env.LINKEDIN_CLIENT_ID;
  const clientSecret = process.env.LINKEDIN_CLIENT_SECRET;
  const refreshToken = process.env.LINKEDIN_REFRESH_TOKEN;
  const memberUrn = process.env.LINKEDIN_MEMBER_URN || 'abdul15';

  if (!clientId || !clientSecret || !refreshToken) {
    console.warn('Notice: LinkedIn OAuth environment variables not set in this environment.');
    console.warn('Requires: LINKEDIN_CLIENT_ID, LINKEDIN_CLIENT_SECRET, LINKEDIN_REFRESH_TOKEN.');
    console.warn('Preserving previously stored posts and updating status flag.');
    store.syncStatus = 'pending_credentials';
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf-8');
    return;
  }

  try {
    console.log('1. Refreshing LinkedIn OAuth access token...');
    const accessToken = await refreshAccessToken(clientId, clientSecret, refreshToken);
    console.log('✓ Token refreshed successfully.');

    console.log('2. Fetching published posts from LinkedIn API...');
    const rawElements = await fetchLinkedInPosts(accessToken, memberUrn);
    console.log(`✓ Retrieved ${rawElements.length} posts from LinkedIn.`);

    // Parse and normalize new posts
    const incomingPosts = rawElements.map(parseLinkedInPost).filter(p => p.id && p.text);

    // Merge and deduplicate by post ID
    const postMap = new Map();
    // Keep existing historical posts
    (store.posts || []).forEach(p => postMap.set(p.id, p));
    // Upsert newly detected posts
    incomingPosts.forEach(p => postMap.set(p.id, p));

    // Sort newest first
    const sortedPosts = Array.from(postMap.values()).sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );

    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    store.lastSynced = now.toISOString();
    store.nextScheduledSync = nextWeek.toISOString();
    store.syncStatus = 'success';
    store.posts = sortedPosts;

    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf-8');
    console.log(`✓ Successfully synchronized ${sortedPosts.length} posts.`);
    console.log(`✓ Next scheduled sync: ${store.nextScheduledSync}`);
  } catch (err) {
    console.error('Synchronization failed:', err.message);
    store.syncStatus = 'error';
    store.lastError = err.message;
    store.lastAttempt = new Date().toISOString();
    // Do NOT wipe existing posts on failure
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf-8');
    process.exitCode = 1;
  }
}

if (require.main === module) {
  runSync();
}

module.exports = { runSync };
