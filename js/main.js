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
const heroArt = document.querySelector('.art');
const artStage = document.querySelector('.art-stage');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let scrollTick = false;

function updateHeroArt() {
  if (!heroArt || !artStage) return;

  if (reduceMotion.matches) {
    artStage.style.opacity = '';
    artStage.style.transform = '';
    return;
  }

  const rect = heroArt.getBoundingClientRect();
  const progress = Math.min(Math.max(-rect.top / rect.height, 0), 1);

  artStage.style.opacity = (1 - progress).toFixed(3);
  artStage.style.transform = `translate3d(0, ${(-28 * progress).toFixed(1)}px, 0) scale(${(1 - 0.05 * progress).toFixed(3)})`;
}

function updateScrollUI() {
  const doc = document.documentElement;
  const scrolled = doc.scrollTop || document.body.scrollTop;
  const total = doc.scrollHeight - doc.clientHeight;

  if (progressBar) progressBar.style.width = total > 0 ? (scrolled / total * 100) + '%' : '0%';
  if (navWrap) navWrap.classList.toggle('scrolled', scrolled > 20);
  if (backTop) backTop.classList.toggle('show', scrolled > 400);
  updateHeroArt();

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

/* ── Hanging University ID Badge: Subtle 3D Desktop Tilt ── */
(function initBadgeTilt() {
  const badgeAssembly = document.getElementById('badgeAssembly');
  const idCard = document.getElementById('idCard');
  if (!badgeAssembly || !idCard) return;

  const finePointer = window.matchMedia('(pointer: fine)');
  if (!finePointer.matches || reduceMotion.matches) return;

  let bounds = null;
  let rafId = null;

  function onMouseMove(e) {
    if (!bounds) bounds = badgeAssembly.getBoundingClientRect();
    const x = e.clientX - bounds.left;
    const y = e.clientY - bounds.top;
    const centerX = bounds.width / 2;
    const centerY = bounds.height / 2;

    const rotateX = ((centerY - y) / centerY) * 3.5;
    const rotateY = ((x - centerX) / centerX) * 4.5;

    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => {
      idCard.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px) scale(1.01)`;
    });
  }

  function onMouseEnter() {
    bounds = badgeAssembly.getBoundingClientRect();
    idCard.style.transition = 'transform 0.12s ease-out, box-shadow 0.25s ease-out, border-color 0.2s';
  }

  function onMouseLeave() {
    bounds = null;
    if (rafId) cancelAnimationFrame(rafId);
    idCard.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.35s ease-out, border-color 0.2s';
    idCard.style.transform = '';
  }

  badgeAssembly.addEventListener('mouseenter', onMouseEnter);
  badgeAssembly.addEventListener('mousemove', onMouseMove);
  badgeAssembly.addEventListener('mouseleave', onMouseLeave);
})();

