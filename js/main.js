document.body.classList.remove('no-js');
const root = document.documentElement;
const themeButton = document.querySelector('.theme');
function setTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light';
  themeButton.setAttribute('aria-pressed', String(dark));
  document.querySelector('meta[name="theme-color"]').content = dark ? '#101a19' : '#fafaf7';
}
setTheme(root.dataset.theme === 'dark');
themeButton.addEventListener('click', () => {
  setTheme(root.dataset.theme !== 'dark');
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
});

// Local examples only. No patient data is requested or stored.
const scenario = document.getElementById('scenario');
scenario.addEventListener('change', () => {
  document.getElementById('response').textContent = 'Run the request to see the response.';
});
document.getElementById('runRequest').addEventListener('click', () => {
  const examples = {
    ok: 'GET /patients/42\n200 OK\n{"id":42,"name":"Sample Patient"}',
    auth: 'GET /patients/42\n401 Unauthorized\nMissing access token',
    role: 'GET /patients/42\n403 Forbidden\nRole cannot read patient records',
    missing: 'GET /patients/99\n404 Not Found\nNo matching patient'
  };
  document.getElementById('response').textContent = examples[scenario.value];
});

const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

const clock = document.getElementById('islamabadTime');
const pakistanTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Karachi', hour: 'numeric', minute: '2-digit', hour12: true
});
let clockTimer;
function updateClock() {
  clearTimeout(clockTimer);
  const now = new Date();
  clock.textContent = pakistanTime.format(now);
  clock.dateTime = now.toISOString();
  clockTimer = setTimeout(updateClock, 60000 - now.getTime() % 60000);
}
updateClock();
document.addEventListener('visibilitychange', updateClock);

const form = document.getElementById('contactForm');
const message = form.elements.message;
const statusText = document.getElementById('sent');
message.addEventListener('input', () => {
  message.setCustomValidity(message.value.trim() ? '' : 'Please enter a message.');
});
form.addEventListener('submit', async event => {
  event.preventDefault();
  const button = form.querySelector('button');
  if (button.disabled) return;
  button.disabled = true;
  statusText.textContent = 'Sending…';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
      method: 'POST', body: new FormData(form), signal: controller.signal,
      headers: { Accept: 'application/json' }
    });
    if (!response.ok || String((await response.json()).success) !== 'true') throw new Error();
    statusText.textContent = 'Thanks. The email service accepted your message.';
    form.reset();
  } catch {
    statusText.textContent = 'Sending could not be confirmed. Please email me directly using the address above.';
  } finally {
    clearTimeout(timer);
    button.disabled = false;
  }
});

const copy = document.querySelector('.copy-email');
copy.addEventListener('click', async () => {
  const email = document.querySelector('.email');
  try {
    await navigator.clipboard.writeText(email.href.slice(7));
    copy.textContent = 'Copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email);
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copy.textContent = 'Email selected';
  }
  setTimeout(() => { copy.textContent = 'Copy email'; }, 2000);
});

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

  navWrap.addEventListener('focusout', event => {
    if (event.relatedTarget && !navWrap.contains(event.relatedTarget)) setMenu(false);
  });

  navWrap.querySelectorAll('a').forEach(link => {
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
    if (window.innerWidth > 960 && nav.classList.contains('open')) setMenu(false);
  });
}

const sections = ['home', 'projects', 'algorand-fellowship', 'experience', 'skills', 'opensource', 'contact'];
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

const filterBtns = document.querySelectorAll('.filter-btn');
const projects = document.querySelectorAll('.project');
const filterStatus = document.getElementById('filterStatus');
const extras = document.querySelector('.project-extras');
const fellowship = document.getElementById('algorand-fellowship');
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
        if (show) visible++;
      });

      for (const group of document.querySelectorAll('.project-list, .archive')) {
        group.hidden = !group.querySelector('.project:not([hidden])');
      }
      // Keep filtered results together while the fellowship stays independent.
      if (category === 'all') fellowship.after(extras);
      else fellowship.before(extras);
      if (filterStatus) {
        const label = btn.textContent.trim();
        filterStatus.textContent = category === 'all'
          ? `Showing all ${visible} entries.`
          : `Showing ${visible} ${visible === 1 ? 'entry' : 'entries'} in ${label}.`;
      }
    });
  });
}

// Reveal linked work even if a different project category was selected.
function revealLinkedProject() {
  const id = location.hash.slice(1);
  const project = document.getElementById(id === 'insidershield' ? 'bti' : id);
  if (!project?.matches('.project, #certification')) return;
  if (id === 'certification') document.querySelector('[data-cat="all"]').click();
  if (project.hidden) document.querySelector('[data-cat="all"]').click();
  const study = project.querySelector('details');
  if (study) study.open = true;
  project.scrollIntoView({ block: 'start' });
}
window.addEventListener('hashchange', revealLinkedProject);
document.querySelectorAll('.work-link').forEach(link => {
  link.addEventListener('click', () => {
    if (location.hash === link.hash) revealLinkedProject();
  });
});
revealLinkedProject();

const picker = document.querySelector('.screen-picker');
if (picker) {
  const buttons = picker.querySelectorAll('button');
  function showScreen(selected) {
    for (const button of buttons) {
      const active = button === selected;
      button.setAttribute('aria-pressed', String(active));
      document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
    }
  }
  buttons.forEach(button => button.addEventListener('click', () => showScreen(button)));
  showScreen(buttons[0]);
  picker.hidden = false;
}

// Keep the profile link available even when one of the activity feeds fails.
async function getFeed(key, url) {
  try {
    const cached = JSON.parse(sessionStorage.getItem(key));
    if (cached && Date.now() - cached.time < 1800000) return cached.data;
  } catch {}
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(url, {signal:controller.signal});
    if (!response.ok) return null;
    const data = await response.json();
    try { sessionStorage.setItem(key, JSON.stringify({time:Date.now(), data})); } catch {}
    return data;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function loadActivity() {
  const status = document.getElementById('ghHeatmapSummary');
  status.textContent = 'Loading GitHub contributions…';
  const feed = await getFeed('calendar', 'https://github-contributions-api.jogruber.de/v4/abdul15x?y=last');
  if (!Array.isArray(feed?.contributions) || feed.contributions.length < 364 ||
      feed.contributions.some(day => !Number.isInteger(day?.count) || !Number.isFinite(Date.parse(day.date)))) {
    status.textContent = 'Activity unavailable. View contributions on my GitHub profile.';
    return;
  }
  const grid = document.getElementById('ghHeatmapGrid');
  const days = feed.contributions.slice(-364);
  const count = days.reduce((sum, day) => sum + day.count, 0);
  const summary = count.toLocaleString() + ' contributions in the last 52 weeks';
  status.textContent = summary;
  const months = document.getElementById('months');
  for (let week = 0; week < 49; week++) {
    const date = new Date(days[week * 7].date);
    if (date.getUTCDate() > 7) continue;
    const label = document.createElement('span');
    label.style.gridColumn = String(week + 1);
    label.textContent = date.toLocaleString('en', {month:'short', timeZone:'UTC'});
    months.append(label);
  }
  grid.setAttribute('aria-label', summary);
  for (const day of days) {
    const cell = document.createElement('div');
    cell.className = 'gh-cell';
    cell.dataset.level = day.level;
    cell.title = day.date + ' · ' + day.count + (day.count === 1 ? ' contribution' : ' contributions');
    grid.append(cell);
  }
  document.querySelector('.calendar').hidden = false;
}

const activity = document.querySelector('.activity');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) return;
    observer.disconnect();
    loadActivity();
  }, { rootMargin:'500px' });
  observer.observe(activity);
} else loadActivity();
