/* ── Current year ── */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ── Mobile menu ── */
const menuBtn = document.getElementById('menuBtn');
const nav = document.getElementById('navlinks');
const navWrap = document.getElementById('navWrap');

if (menuBtn && nav && navWrap) {
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    navWrap.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };

  menuBtn.addEventListener('click', () => {
    setMenu(!nav.classList.contains('open'));
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setMenu(false));
  });

  document.addEventListener('click', (event) => {
    if (nav.classList.contains('open') && !navWrap.contains(event.target)) setMenu(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menuBtn.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 820 && nav.classList.contains('open')) setMenu(false);
  });
}

/* ── Scroll: progress bar + sticky nav + back-to-top ── */
const progressBar = document.getElementById('progressBar');
const backTop = document.getElementById('backTop');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let scrollTick = false;

function updateScrollUI() {
  const doc = document.documentElement;
  const scrolled = doc.scrollTop || document.body.scrollTop;
  const total = doc.scrollHeight - doc.clientHeight;

  if (progressBar) progressBar.style.width = total > 0 ? (scrolled / total * 100) + '%' : '0%';
  if (navWrap) navWrap.classList.toggle('scrolled', scrolled > 20);
  if (backTop) backTop.classList.toggle('show', scrolled > 400);

  scrollTick = false;
}

function onScroll() {
  if (scrollTick) return;
  scrollTick = true;
  window.requestAnimationFrame(updateScrollUI);
}

window.addEventListener('scroll', onScroll, {passive: true});
window.addEventListener('resize', onScroll);
updateScrollUI();

/* ── Active nav section highlighting ── */
const sections = ['home', 'about', 'experience', 'projects', 'blog', 'contact'];
const navSectionLinks = nav ? nav.querySelectorAll('.nav-primary a') : [];
const sectionEls = sections.map(id => document.getElementById(id)).filter(Boolean);

if ('IntersectionObserver' in window && navSectionLinks.length) {
  const spy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const current = '#' + entry.target.id;
      navSectionLinks.forEach(link => {
        const active = link.getAttribute('href') === current;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, {rootMargin: '-30% 0px -60% 0px', threshold: 0});
  sectionEls.forEach(el => spy.observe(el));
}

/* ── Scroll reveal ── */
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  }), {threshold: .08, rootMargin: '0px 0px -30px 0px'});
  revealEls.forEach(el => revealObserver.observe(el));
} else {
  revealEls.forEach(el => el.classList.add('visible'));
}

/* ── Copy to clipboard (falls back to mailto if copying is blocked) ── */
function copyText(text, el) {
  const showCopied = () => {
    if (!el) return;
    const old = el.textContent;
    el.textContent = 'Copied ✓';
    setTimeout(() => { el.textContent = old; }, 1600);
  };

  const fallback = () => {
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(field);
    field.select();
    try {
      document.execCommand('copy');
      showCopied();
    } catch (error) {
      window.location.href = 'mailto:' + text;
    }
    field.remove();
  };

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(showCopied).catch(fallback);
  } else {
    fallback();
  }

  return false;
}

/* ── Project filter ── */
const filterBtns = document.querySelectorAll('.filter-btn');
const projects = document.querySelectorAll('.project');
const filterStatus = document.getElementById('filterStatus');

if (filterBtns.length && projects.length) {
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const category = btn.getAttribute('data-cat');
      let visible = 0;

      filterBtns.forEach(other => {
        const active = other === btn;
        other.classList.toggle('active', active);
        other.setAttribute('aria-pressed', String(active));
      });

      projects.forEach(project => {
        const show = category === 'all' || project.getAttribute('data-cat') === category;
        project.hidden = !show;
        if (show) {
          visible += 1;
          project.classList.remove('filter-in');
          void project.offsetWidth;
          project.classList.add('filter-in');
        }
      });

      if (filterStatus) {
        const label = btn.textContent.trim();
        filterStatus.textContent = category === 'all'
          ? `Showing all ${visible} projects.`
          : `Showing ${visible} ${visible === 1 ? 'project' : 'projects'} in ${label}.`;
      }
    });
  });
}

/* ── Live GitHub Statistics (Open Source Footprint) ── */
(async function initGitHubSection() {
  const USERNAME = 'abdul15x';
  const CACHE_KEY = 'gh_data_' + USERNAME;
  const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

  const reposEl = document.getElementById('ghStatRepos');
  const starsEl = document.getElementById('ghStatStars');
  const followersEl = document.getElementById('ghStatFollowers');
  const followingEl = document.getElementById('ghStatFollowing');
  const contribsEl = document.getElementById('ghStatContribs');
  const contribsCard = document.getElementById('ghStatContribsCard');
  const heatmapSummary = document.getElementById('ghHeatmapSummary');
  const heatmapGrid = document.getElementById('ghHeatmapGrid');
  const reposGrid = document.getElementById('ghReposGrid');
  const fallbackBanner = document.getElementById('ghFallbackBanner');

  if (!reposEl) return;

  // 1. Try local cache first
  let cached = null;
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Date.now() - parsed.timestamp < CACHE_TTL) {
        cached = parsed.data;
      }
    }
  } catch (e) {
    // sessionStorage disabled or unavailable
  }

  if (cached) {
    renderGitHubData(cached);
    return;
  }

  try {
    // 2. Fetch User Profile and Repositories in parallel
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${USERNAME}`),
      fetch(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=updated`)
    ]);

    if (!userRes.ok || !reposRes.ok) {
      throw new Error(`GitHub API HTTP ${userRes.status}/${reposRes.status}`);
    }

    const userData = await userRes.json();
    const reposData = await reposRes.json();

    // 3. Attempt contributions fetch (graceful fallback if unavailable)
    let contribData = null;
    try {
      const contribRes = await fetch(`https://github-contributions-api.jogruber.de/v4/${USERNAME}?y=last`);
      if (contribRes.ok) {
        contribData = await contribRes.json();
      }
    } catch (e) {
      // contributions endpoint unavailable — continue gracefully
    }

    const payload = {
      user: userData,
      repos: reposData,
      contributions: contribData
    };

    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), data: payload }));
    } catch (e) {}

    renderGitHubData(payload);
  } catch (err) {
    console.warn('GitHub API fetch failed or rate-limited:', err);
    renderFallback();
  }

  function renderGitHubData({ user, repos, contributions }) {
    // Calculate total stars
    const totalStars = Array.isArray(repos)
      ? repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0)
      : 0;
    const publicRepos = user.public_repos ?? (Array.isArray(repos) ? repos.length : 12);
    const followers = user.followers ?? 0;
    const following = user.following ?? 0;

    reposEl.textContent = publicRepos.toLocaleString();
    starsEl.textContent = totalStars.toLocaleString();
    followersEl.textContent = followers.toLocaleString();
    followingEl.textContent = following.toLocaleString();

    // Contributions Activity
    if (contributions && contributions.total && typeof contributions.total.lastYear === 'number') {
      const totalCount = contributions.total.lastYear;
      if (contribsEl) contribsEl.textContent = totalCount.toLocaleString();
      if (heatmapSummary) heatmapSummary.textContent = `${totalCount.toLocaleString()} contributions recorded in the last 12 months`;
      renderHeatmap(contributions.contributions);
    } else {
      if (contribsCard) contribsCard.style.display = 'none';
      const heatmapCard = document.getElementById('ghHeatmapCard');
      if (heatmapCard) heatmapCard.style.display = 'none';
    }

    // Featured Repositories
    renderFeaturedRepos(repos);
  }

  function renderHeatmap(days) {
    if (!heatmapGrid || !Array.isArray(days)) return;
    heatmapGrid.innerHTML = '';

    // Last 52 weeks (approx 364 days)
    const recentDays = days.slice(-364);

    const fragment = document.createDocumentFragment();
    recentDays.forEach(day => {
      const cell = document.createElement('div');
      cell.className = 'gh-cell';
      cell.setAttribute('data-level', String(day.level || 0));
      cell.setAttribute('tabindex', '0');
      cell.title = `${day.count} ${day.count === 1 ? 'contribution' : 'contributions'} on ${day.date}`;
      cell.setAttribute('aria-label', cell.title);
      fragment.appendChild(cell);
    });

    heatmapGrid.appendChild(fragment);

    // Scroll to right edge (most recent activity)
    const scrollContainer = document.getElementById('ghHeatmapScroll');
    if (scrollContainer) {
      scrollContainer.scrollLeft = scrollContainer.scrollWidth;
    }
  }

  function renderFeaturedRepos(allRepos) {
    if (!reposGrid || !Array.isArray(allRepos)) return;

    // Filter out forks and profile config
    const nonForks = allRepos.filter(r => !r.fork && r.name !== 'abdul15x' && r.name !== 'learning-html');

    // Priority curated order
    const priority = ['clinic-management-system', 'propertychain', 'portfolio', 'BankSol', 'Travelbuddy', 'FESTIVALMINT'];

    nonForks.sort((a, b) => {
      const aIdx = priority.indexOf(a.name);
      const bIdx = priority.indexOf(b.name);
      if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx;
      if (aIdx !== -1) return -1;
      if (bIdx !== -1) return 1;
      return (b.stargazers_count || 0) - (a.stargazers_count || 0);
    });

    const featured = nonForks.slice(0, 3);
    if (!featured.length) {
      reposGrid.innerHTML = '<p class="gh-stat-sub">No public repositories to display.</p>';
      return;
    }

    const descriptions = {
      'clinic-management-system': 'Clinic Management System — Backend Internship Final Project with patient, appointment, and doctor workflows.',
      'portfolio': 'Personal developer portfolio featuring Modern Editorial Engineering, Deep Teal design system, and live GitHub integration.',
      'propertychain': 'Decentralized tokenized real estate registry and property transaction platform.',
      'BankSol': 'Banking solution and financial transaction management service.',
      'Travelbuddy': 'Cross-platform mobile travel planner and journey organizer.',
      'FESTIVALMINT': 'Web3 decentralized event ticketing and token verification system.'
    };

    const langColors = {
      'Java': '#b07219',
      'JavaScript': '#f1e05a',
      'TypeScript': '#3178c6',
      'Dart': '#00B4AB',
      'HTML': '#e34c26',
      'CSS': '#563d7c',
      'Python': '#3572A5'
    };

    reposGrid.innerHTML = '';
    featured.forEach(repo => {
      const desc = repo.description || descriptions[repo.name] || 'Active open-source repository on GitHub.';
      const lang = repo.language || 'Software';
      const langColor = langColors[lang] || '#0F766E';

      const card = document.createElement('a');
      card.className = 'gh-repo-card';
      card.href = repo.html_url;
      card.target = '_blank';
      card.rel = 'noreferrer';
      card.setAttribute('aria-label', `${repo.name} repository on GitHub`);

      card.innerHTML = `
        <div class="gh-repo-head">
          <div class="gh-repo-name-wrap">
            <svg class="gh-repo-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
            </svg>
            <span class="gh-repo-name">${escapeHtml(repo.name)}</span>
          </div>
          <span class="gh-repo-arrow" aria-hidden="true">↗</span>
        </div>
        <p class="gh-repo-desc">${escapeHtml(desc)}</p>
        <div class="gh-repo-footer">
          <span class="gh-repo-lang">
            <span class="gh-lang-dot" style="background:${langColor};" aria-hidden="true"></span>
            ${escapeHtml(lang)}
          </span>
          <div class="gh-repo-metrics">
            <span class="gh-metric" title="${repo.stargazers_count} stars">
              ★ ${repo.stargazers_count || 0}
            </span>
            <span class="gh-metric" title="${repo.forks_count} forks">
              ⑂ ${repo.forks_count || 0}
            </span>
          </div>
        </div>
      `;
      reposGrid.appendChild(card);
    });
  }

  function renderFallback() {
    if (fallbackBanner) fallbackBanner.style.display = 'flex';
    const skeletonCards = document.querySelectorAll('.skeleton-card');
    skeletonCards.forEach(c => c.style.display = 'none');
    if (reposEl) reposEl.textContent = '12';
    if (starsEl) starsEl.textContent = '0';
    if (followersEl) followersEl.textContent = '0';
    if (followingEl) followingEl.textContent = '0';
    if (contribsCard) contribsCard.style.display = 'none';
    const heatmapCard = document.getElementById('ghHeatmapCard');
    if (heatmapCard) heatmapCard.style.display = 'none';
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
})();

/* ── Professional Updates (LinkedIn Sync Loader) ── */
(async function initLinkedInSection() {
  const container = document.getElementById('linkedinContainer');
  const postsGrid = document.getElementById('linkedinPostsGrid');
  const syncLastDate = document.getElementById('syncLastDate');
  const syncStatusDot = document.getElementById('syncStatusDot');
  const syncStatusText = document.getElementById('syncStatusText');

  if (!container || !postsGrid) return;

  try {
    const res = await fetch('data/linkedin-posts.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    // 1. Update Synchronization Status Monitoring
    if (data.lastSynced) {
      const lastDate = new Date(data.lastSynced);
      const formattedLast = lastDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

      let nextStr = '';
      if (data.nextScheduledSync) {
        const nextDate = new Date(data.nextScheduledSync);
        const formattedNext = nextDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        nextStr = ` · Next sync: ${formattedNext}`;
      }

      if (syncLastDate) syncLastDate.textContent = `Last synced: ${formattedLast}${nextStr}`;
      if (syncStatusDot) {
        syncStatusDot.className = 'sync-dot' + (data.syncStatus === 'success' ? '' : ' pending');
      }
      if (syncStatusText) {
        syncStatusText.textContent = data.syncStatus === 'success' ? 'Weekly sync active' : 'Sync scheduled';
      }
    } else {
      if (syncLastDate) syncLastDate.textContent = 'Weekly sync schedule: Every Sunday at 00:00 UTC';
      if (syncStatusDot) syncStatusDot.className = 'sync-dot pending';
      if (syncStatusText) syncStatusText.textContent = 'Scheduled every 7 days';
    }

    // 2. Render Posts or Empty State
    const posts = Array.isArray(data.posts) ? data.posts : [];
    postsGrid.innerHTML = '';

    if (!posts.length) {
      const emptyCard = document.createElement('div');
      emptyCard.className = 'linkedin-empty-card';
      emptyCard.innerHTML = `
        <div class="linkedin-empty-icon" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.55V9h3.57v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z"/>
          </svg>
        </div>
        <h3 class="linkedin-empty-title">Awaiting Next Weekly Sync</h3>
        <p class="linkedin-empty-desc">
          Newly published updates are automatically captured once every 7 days by the background sync engine. Check back soon or visit my LinkedIn profile directly.
        </p>
      `;
      postsGrid.appendChild(emptyCard);
      return;
    }

    // Render up to 6 latest posts
    const displayPosts = posts.slice(0, 6);
    displayPosts.forEach(post => {
      const card = document.createElement('article');
      card.className = 'linkedin-card';

      const postDate = post.publishedAt ? new Date(post.publishedAt) : new Date();
      const formattedDate = postDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

      let mediaHtml = '';
      if (post.media) {
        mediaHtml = `
          <div class="linkedin-card-media">
            <img src="${escapeHtml(post.media)}" alt="LinkedIn post media" loading="lazy">
          </div>
        `;
      }

      card.innerHTML = `
        ${mediaHtml}
        <div class="linkedin-card-body">
          <div class="linkedin-card-meta">
            <span class="linkedin-card-date">${formattedDate}</span>
            <svg class="linkedin-badge-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.55V9h3.57v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z"/>
            </svg>
          </div>
          <p class="linkedin-card-text">${escapeHtml(post.text)}</p>
        </div>
        <div class="linkedin-card-footer">
          <a class="linkedin-view-link" href="${escapeHtml(post.url)}" target="_blank" rel="noreferrer" aria-label="View post on LinkedIn">
            <span>View on LinkedIn</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      `;
      postsGrid.appendChild(card);
    });
  } catch (err) {
    console.warn('LinkedIn posts fetch error:', err);
    postsGrid.innerHTML = `
      <div class="linkedin-empty-card">
        <p class="linkedin-empty-desc">
          Unable to load live LinkedIn post records at this moment. You can view all recent updates directly on LinkedIn.
        </p>
      </div>
    `;
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
})();




