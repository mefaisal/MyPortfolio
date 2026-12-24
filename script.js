
(() => {
  'use strict';

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine   = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- LOADER ---------- */
  const loader = document.getElementById('loader');
  const hideLoader = () => loader && loader.classList.add('gone');
  window.addEventListener('load', () => setTimeout(hideLoader, 250), { once: true });
  setTimeout(hideLoader, 2600);

  /* ---------- YEAR ---------- */
  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- SCROLL: progress / nav / toTop ---------- */
  const navWrap  = document.getElementById('navWrap');
  const progress = document.getElementById('progressBar');
  const toTop    = document.getElementById('toTop');
  let tick = false;

  function onScroll() {
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    if (navWrap) navWrap.classList.toggle('scrolled', y > 20);
    if (toTop)   toTop.classList.toggle('show', y > 700);
    tick = false;
  }
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  toTop && toTop.addEventListener('click', () =>
    scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

  /* ---------- MENU ---------- */
  const burger = document.getElementById('burger');
  const menu   = document.getElementById('menu');
  const closeMenu = () => {
    if (!menu || !burger) return;
    menu.classList.remove('open');
    burger.classList.remove('on');
    burger.setAttribute('aria-expanded', 'false');
  };

  if (burger && menu) {
    burger.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      burger.classList.toggle('on', open);
      burger.setAttribute('aria-expanded', String(open));
    });
    menu.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('click', e => { if (!e.target.closest('.nav')) closeMenu(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  }

  /* ---------- SCROLLSPY ---------- */
  const links = new Map();
  document.querySelectorAll('.menu a').forEach(a => links.set(a.getAttribute('href'), a));

  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const id = '#' + en.target.id;
        links.forEach((a, href) => a.classList.toggle('on', href === id));
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    document.querySelectorAll('section[id]').forEach(s => spy.observe(s));
  }

  /* ---------- REVEAL ---------- */
  const rvs = document.querySelectorAll('.rv');
  if (reduce || !('IntersectionObserver' in window)) {
    rvs.forEach(el => el.classList.add('in'));
  } else {
    const ro = new IntersectionObserver((entries, obs) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          obs.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    rvs.forEach(el => ro.observe(el));
  }

  /* ---------- SKILL BARS ---------- */
  const bars = document.querySelectorAll('.skill-bar');
  if ('IntersectionObserver' in window) {
    const bo = new IntersectionObserver((entries, obs) => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const bar = en.target;
        const fill = bar.querySelector('i');
        if (fill) fill.style.width = (bar.dataset.p || 0) + '%';
        obs.unobserve(bar);
      });
    }, { threshold: 0.4 });
    bars.forEach(b => bo.observe(b));
  } else {
    bars.forEach(b => {
      const fill = b.querySelector('i');
      if (fill) fill.style.width = (b.dataset.p || 0) + '%';
    });
  }

  /* ---------- TILT ---------- */
  if (fine && !reduce) {
    document.querySelectorAll('[data-tilt]').forEach(el => {
      let raf = null;
      el.addEventListener('pointermove', e => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          const r = el.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top)  / r.height - 0.5;
          el.style.transform =
            'perspective(900px) rotateX(' + (-py * 5).toFixed(2) +
            'deg) rotateY(' + (px * 6).toFixed(2) + 'deg)';
          raf = null;
        });
      });
      el.addEventListener('pointerleave', () => {
        el.style.transform = 'perspective(900px) rotateX(0) rotateY(0)';
      });
    });
  }

  /* ---------- MAGNET ---------- */
  if (fine && !reduce) {
    document.querySelectorAll('[data-magnet]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width  / 2) * 0.18;
        const y = (e.clientY - r.top  - r.height / 2) * 0.24;
        el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- CURSOR ---------- */
  if (fine) {
    const dot  = document.querySelector('.cur-dot');
    const ring = document.querySelector('.cur-ring');
    if (dot && ring) {
      let mx = innerWidth / 2, my = innerHeight / 2;
      let rx = mx, ry = my;
      addEventListener('pointermove', e => {
        mx = e.clientX; my = e.clientY;
        dot.style.transform = 'translate3d(' + (mx - 3) + 'px,' + (my - 3) + 'px,0)';
      }, { passive: true });
      (function follow() {
        rx += (mx - rx) * 0.18;
        ry += (my - ry) * 0.18;
        ring.style.transform = 'translate3d(' + (rx - 18) + 'px,' + (ry - 18) + 'px,0)';
        requestAnimationFrame(follow);
      })();
      document.addEventListener('pointerover', e => {
        const hot = e.target.closest('a,button,input,textarea,.skill,.tile,.proj,.fact');
        ring.classList.toggle('hot', !!hot);
      });
    }
  }

  /* ---------- HALO PARTICLES ---------- */
  const halo = document.getElementById('halo');
  if (halo && !reduce) {
    const ctx = halo.getContext('2d', { alpha: true });
    let W = 0, H = 0, dpr = 1, parts = [], raf = null;
    const COLORS = ['rgba(255,112,67,.75)', 'rgba(232,184,109,.7)', 'rgba(124,184,154,.55)'];

    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = halo.width  = Math.floor(innerWidth  * dpr);
      H = halo.height = Math.floor(innerHeight * dpr);
      halo.style.width  = innerWidth  + 'px';
      halo.style.height = innerHeight + 'px';
      const count = innerWidth < 720 ? 22 : 52;
      parts = Array.from({ length: count }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.28 * dpr,
        vy: (Math.random() - 0.5) * 0.28 * dpr,
        r: (Math.random() * 1.4 + 0.6) * dpr,
        c: COLORS[(Math.random() * COLORS.length) | 0]
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
        if (p.y < -10) p.y = H + 10; else if (p.y > H + 10) p.y = -10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.28318);
        ctx.fillStyle = p.c;
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    }

    resize(); draw();

    let rt;
    addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 200); }, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { if (raf) { cancelAnimationFrame(raf); raf = null; } }
      else if (!raf) draw();
    });
  }

  /* ---------- SMOOTH ANCHORS ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      const y = t.getBoundingClientRect().top + scrollY - 90;
      scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    });
  });

})();
