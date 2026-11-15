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
const sections = ['home', 'about', 'experience', 'projects', 'skills', 'learning', 'contact'];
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
const statProjectCount = document.getElementById('statProjectCount');
if (statProjectCount && projects.length) {
  statProjectCount.textContent = projects.length;
}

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
        const cats = (project.getAttribute('data-cat') || '').split(/\s+/);
        const show = category === 'all' || cats.includes(category);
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



