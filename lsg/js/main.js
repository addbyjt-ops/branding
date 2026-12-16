/* 33rd LSG 2024 · Agatti — Brand Book: interaction & motion */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pages = $$('.pg');
  const TOTAL = pages.length;
  const pad = n => String(n).padStart(2, '0');
  const EXPO = 'expo.out';

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- an image that fails to load is hidden, never shown broken ---------- */
  const hideBroken = i => { i.style.visibility = 'hidden'; };
  $$('img').forEach(i => { if (i.complete && !i.naturalWidth) hideBroken(i); else i.addEventListener('error', () => hideBroken(i)); });

  /* ---------- frame chrome ---------- */
  pages.forEach((p, i) => {
    if (p.matches('.p-cover')) return;
    const light = p.matches('.lt, .sd');
    p.insertAdjacentHTML('beforeend',
      `<div class="hd"><img src="assets/logo/${light ? 'lsg-color-sm' : 'lsg-white-sm'}.png" alt=""><i>33rd LSG 2024 — Brand Book</i><i>${p.dataset.sec || ''}</i><i>${pad(i + 1)} / ${TOTAL}</i></div>`);
  });

  /* ---------- HUD ---------- */
  const hudBar = $('.prog .bar'), hudPn = $('.hud .pn b'), hudSec = $('.hud .sec'), idx = $('.hud .idx');
  $('.hud .pn').lastChild.textContent = ` / ${TOTAL}`;
  idx.innerHTML = pages.map(() => '<i></i>').join('');
  const ticks = $$('i', idx);
  pages.forEach((p, i) => ScrollTrigger.create({
    trigger: p, start: 'top 55%', end: 'bottom 55%',
    onToggle: s => {
      if (!s.isActive) return;
      hudPn.textContent = pad(i + 1);
      hudSec.textContent = `${pad(i + 1)} — ${p.dataset.sec}`;
      ticks.forEach((t, k) => t.classList.toggle('on', k === i));
    }
  }));
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => gsap.set(hudBar, { scaleX: s.progress }) });

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduce) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const go = t => lenis ? lenis.scrollTo(t, { duration: 1.4, easing: x => 1 - Math.pow(1 - x, 4) }) : t.scrollIntoView({ behavior: 'smooth' });
  $$('a[href^="#f-"]').forEach(a => a.addEventListener('click', e => {
    const t = $(a.getAttribute('href')); if (!t) return;
    e.preventDefault(); go(t);
  }));

  /* ---------- split headings into chars ---------- */
  function split(el) {
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(w => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.append(' '); return; }
            const ws = document.createElement('span'); ws.className = 'w';
            [...w].forEach(ch => { const c = document.createElement('span'); c.className = 'c'; c.textContent = ch; ws.append(c); });
            frag.append(ws);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
  }
  $$('.split').forEach(split);

  /* ---------- reveal system ---------- */
  const reveal = (el, tl) => {
    if (el.classList.contains('split')) {
      gsap.set(el, { opacity: 1 });
      return tl.from($$('.c', el), { yPercent: 115, rotate: 8, duration: 1.1, ease: EXPO, stagger: 0.016 }, 0);
    }
    const map = {
      up: [{ opacity: 0, y: '3cqw' }, { opacity: 1, y: 0, duration: 1.1, ease: EXPO }],
      fade: [{ opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'power2.out' }],
      scale: [{ opacity: 0, scale: 0.86, rotateX: 14 }, { opacity: 1, scale: 1, rotateX: 0, duration: 1.3, ease: EXPO }],
      clip: [{ opacity: 1, clipPath: 'polygon(0 100%,100% 112%,100% 112%,0 100%)' }, { clipPath: 'polygon(0 0,100% -12%,100% 112%,0 100%)', duration: 1.4, ease: 'expo.inOut' }],
      pal: [{ opacity: 0, yPercent: 30 }, { opacity: 1, yPercent: 0, duration: 1.3, ease: EXPO }],
      bar: [{ opacity: 1, scaleX: 0, transformOrigin: 'left' }, { scaleX: 1, duration: 1.4, ease: 'expo.inOut' }],
      pop: [{ opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 1, ease: 'back.out(1.7)' }],
    }[el.dataset.r || 'up'];
    if (map) tl.fromTo(el, map[0], map[1], '<0.07');
  };
  pages.forEach(p => {
    const items = $$('[data-r], .split', p).filter(e => !e.closest('.p-cover'));
    if (!items.length) return;
    if (reduce) { items.forEach(e => gsap.set(e, { opacity: 1 })); return; }
    const tl = gsap.timeline({ paused: true });
    items.forEach(el => reveal(el, tl));
    ScrollTrigger.create({ trigger: p, start: 'top 72%', once: true, onEnter: () => tl.play() });
  });

  /* ---------- parallax ---------- */
  if (!reduce) $$('[data-par]').forEach(img => {
    gsap.fromTo(img, { yPercent: -5, scale: 1.08 }, {
      yPercent: 0, scale: 1.08, ease: 'none',
      scrollTrigger: { trigger: img.closest('.pg'), start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  /* ---------- 01 COVER: ribbons draw, panel opens, the mark assembles ---------- */
  const cover = $('.p-cover');
  const coverTl = gsap.timeline({ paused: true });
  if (cover) {
    const ribs = $$('.cv-rib path', cover), panel = $('.cv-panel', cover);
    const L = n => $('.ly-' + n, cover);
    const txt = $$('[data-cv]', cover);
    if (reduce) gsap.set(txt, { opacity: 1 });
    else {
      gsap.set(ribs, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(panel, { scale: 0.86, opacity: 0, rotate: -3 });
      gsap.set(L('lsg'), { yPercent: 18, opacity: 0, clipPath: 'inset(0 0 100% 0)' });
      gsap.set(L('waves'), { clipPath: 'inset(0 100% 0 0)' });
      gsap.set(L('33'), { scale: 0.55, rotate: -16, opacity: 0, transformOrigin: '72% 62%' });
      gsap.set(L('year'), { clipPath: 'inset(0 100% 0 0)' });
      gsap.set(txt, { opacity: 0, y: '2cqw' });
      coverTl
        .to(ribs, { strokeDashoffset: 0, duration: 1.8, ease: 'power3.inOut', stagger: 0.08 }, 0)
        .to(panel, { scale: 1, opacity: 1, rotate: 0, duration: 1.3, ease: EXPO }, 0.25)
        .to(L('lsg'), { yPercent: 0, opacity: 1, clipPath: 'inset(0 0 0% 0)', duration: 1, ease: EXPO }, 0.8)
        .to(L('33'), { scale: 1, rotate: 0, opacity: 1, duration: 1.2, ease: 'back.out(1.6)' }, 1.05)
        .to(L('waves'), { clipPath: 'inset(0 0% 0 0)', duration: 1.1, ease: 'power2.inOut' }, 1.3)
        .to(L('year'), { clipPath: 'inset(0 0% 0 0)', duration: 0.9, ease: 'power2.inOut' }, 1.9)
        .to(txt, { opacity: 1, y: 0, duration: 1.1, ease: EXPO, stagger: 0.12 }, 0.9);
      gsap.to(ribs, { y: i => (i % 2 ? 10 : -10), duration: 4 + Math.random(), ease: 'sine.inOut', yoyo: true, repeat: -1 });
      gsap.to(panel, { y: '-0.6cqw', duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2.6 });
    }
  }

  /* ---------- 02 WELCOME: rotating words ---------- */
  const rotIn = $('.wl-rot-in');
  if (rotIn && !reduce) {
    const n = $$('b', rotIn).length;
    const rot = gsap.timeline({ paused: true, repeat: -1 });
    for (let k = 1; k < n; k++) rot.to(rotIn, { yPercent: -100 * k / n, duration: 0.75, ease: 'expo.inOut' }, k * 1.9);
    rot.set(rotIn, { yPercent: 0 }, (n - 1) * 1.9 + 0.76);
    ScrollTrigger.create({ trigger: rotIn.closest('.pg'), start: 'top 60%', once: true, onEnter: () => gsap.delayedCall(1.4, () => rot.play()) });
    $$('.wl-wave path').forEach((p, i) => gsap.to(p, { x: i % 2 ? -60 : 60, duration: 5 + i, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
  }

  /* ---------- 06 CONCEPT: parts fly into the finished mark ---------- */
  const eqRes = $('.eq .res .lay');
  if (eqRes && !reduce) {
    const ls = $$('img', eqRes);
    gsap.set(ls, { opacity: 0, scale: 0.7 });
    ScrollTrigger.create({ trigger: eqRes.closest('.pg'), start: 'top 45%', once: true,
      onEnter: () => gsap.to(ls, { opacity: 1, scale: 1, duration: 0.9, ease: 'back.out(1.5)', stagger: 0.25, delay: 1.1 }) });
  }

  /* ---------- 22 FILM: framed player with controls and ambient light ---------- */
  const film = $('#film');
  if (film) {
    const v = $('video', film), wrap = film, bar = $('.fm-bar', film), fill = $('.fm-bar i', film), knob = $('.fm-bar b', film), tm = $('.fm-ctl .tm', film);
    const btnPlay = $('.fm-play', film), btnBig = $('.fm-big', film), btnMute = $('.fm-mute', film), btnSnd = $('.fm-snd', film), btnFs = $('.fm-fs', film);
    const glow = $('.fm-glow'), gctx = glow ? glow.getContext('2d') : null;
    const fmt = s => `${Math.floor(s / 60)}:${pad(Math.floor(s % 60))}`;
    const load = () => { if (!v.src) { v.src = v.dataset.src; v.load(); } };
    const sync = () => {
      wrap.classList.toggle('playing', !v.paused);
      wrap.classList.toggle('unmuted', !v.muted);
      btnPlay.innerHTML = v.paused ? '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
      btnMute.innerHTML = v.muted ? '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.6 3 2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>';
    };
    const tick = () => {
      const d = v.duration || 25.3, p = (v.currentTime || 0) / d;
      fill.style.width = p * 100 + '%'; knob.style.left = p * 100 + '%';
      tm.textContent = `${fmt(v.currentTime || 0)} / ${fmt(d)}`;
    };
    let lastG = 0;
    const ambient = t => {
      if (gctx && !v.paused && v.readyState >= 2 && t - lastG > 120) { lastG = t; gctx.drawImage(v, 0, 0, glow.width, glow.height); }
      requestAnimationFrame(ambient);
    };
    requestAnimationFrame(ambient);
    const play = () => { load(); v.play().catch(() => {}); };
    btnPlay.addEventListener('click', () => v.paused ? play() : v.pause());
    btnBig.addEventListener('click', play);
    v.addEventListener('click', () => v.paused ? play() : v.pause());
    btnMute.addEventListener('click', () => { v.muted = !v.muted; sync(); });
    btnSnd.addEventListener('click', () => { v.muted = false; if (v.ended || v.currentTime > 24) v.currentTime = 0; play(); sync(); });
    btnFs.addEventListener('click', () => { const el = $('.fm-scr .in', film); (el.requestFullscreen || el.webkitRequestFullscreen || (() => {})).call(el); });
    bar.addEventListener('click', e => { load(); const r = bar.getBoundingClientRect(); const d = v.duration || 25.3; v.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * d; tick(); });
    ['play', 'pause', 'volumechange', 'ended'].forEach(ev => v.addEventListener(ev, sync));
    v.addEventListener('timeupdate', tick); v.addEventListener('loadedmetadata', tick);
    sync(); tick();
    /* autoplay (muted) while the page is in view; a pause by the viewer is respected */
    let userPaused = false, autoPause = false;
    v.addEventListener('pause', () => { if (autoPause) { autoPause = false; return; } if (!v.ended) userPaused = true; });
    v.addEventListener('play', () => { userPaused = false; });
    ScrollTrigger.create({
      trigger: film.closest('.pg'), start: 'top 60%', end: 'bottom 40%',
      onToggle: s => { if (s.isActive) { if (!userPaused) play(); } else if (!v.paused) { autoPause = true; v.pause(); } }
    });
    if (gctx) { const p = new Image(); p.onload = () => gctx.drawImage(p, 0, 0, glow.width, glow.height); p.src = v.poster; }
    if (!reduce) gsap.fromTo('.fm-scr', { rotateX: 14, scale: 0.9, y: '2cqw' }, { rotateX: 0, scale: 1, y: 0, ease: 'none',
      scrollTrigger: { trigger: film.closest('.pg'), start: 'top bottom', end: 'top 25%', scrub: true } });
    /* storyboard stills seek the film */
    $$('.sb [data-t]').forEach(b => b.addEventListener('click', () => {
      load(); const t = +b.dataset.t;
      const seek = () => { v.currentTime = t; play(); };
      v.readyState >= 1 ? seek() : v.addEventListener('loadedmetadata', seek, { once: true });
      userPaused = false; go(film.closest('.pg'));
    }));
  }

  /* ---------- live countdown on the website mock-up ---------- */
  const cd = $$('.cd b');
  if (cd.length === 3) {
    let s = 12 * 86400 + 8 * 3600 + 45 * 60;
    setInterval(() => { s = s > 0 ? s - 60 : 12 * 86400; cd[0].textContent = pad(s / 86400 | 0); cd[1].textContent = pad((s % 86400) / 3600 | 0); cd[2].textContent = pad((s % 3600) / 60 | 0); }, 60000);
  }

  /* ---------- keyboard: ↑ ↓ / PageUp PageDown / space jump frames ---------- */
  addEventListener('keydown', e => {
    if (!['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '].includes(e.key)) return;
    if (e.target.closest && e.target.closest('button, a, input')) return;
    const y = scrollY + innerHeight * 0.3;
    const cur = pages.findIndex(p => p.offsetTop + p.offsetHeight > y);
    const next = (e.key === 'ArrowUp' || e.key === 'PageUp') ? Math.max(0, cur - 1) : Math.min(TOTAL - 1, cur + 1);
    e.preventDefault(); go(pages[next]);
  });

  /* ---------- loader ---------- */
  const loader = $('#loader');
  const imgs = $$('img').slice(0, 8);
  let done = 0;
  const step = () => gsap.to('.loader .ln i', { scaleX: Math.min(1, ++done / (imgs.length + 1)), duration: 0.4 });
  if (!reduce) gsap.fromTo('.loader img', { opacity: 0, y: 14, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: EXPO });
  const finish = () => {
    gsap.to('.loader .ln i', { scaleX: 1, duration: 0.3 });
    gsap.to(loader, { yPercent: -100, duration: 1.1, ease: 'expo.inOut', delay: 0.45, onComplete: () => { loader.remove(); ScrollTrigger.refresh(); } });
    gsap.delayedCall(0.95, () => coverTl.play());
  };
  Promise.race([
    Promise.all([document.fonts.ready, ...imgs.map(i => i.complete ? 1 : new Promise(r => { i.onload = i.onerror = r; }).then(step))]),
    new Promise(r => setTimeout(r, 4500))
  ]).then(finish);
  addEventListener('load', () => ScrollTrigger.refresh());
})();
