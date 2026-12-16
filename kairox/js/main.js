/* KAIROX Brand Guidelines — interaction & motion */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pages = $$('.pg');
  const TOTAL = pages.length;
  const pad = n => String(n).padStart(2, '0');
  const EXPO = 'expo.out';

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- frame chrome: header + footer on every page ---------- */
  const MK = '<svg class="mk logo" viewBox="0 0 122 100"><use href="#mk"/></svg>';
  pages.forEach((p, i) => {
    if (p.classList.contains('p-cover')) return;
    const sec = p.dataset.sec || '';
    p.insertAdjacentHTML('beforeend',
      `<div class="hd">${MK}<i>KAIROX — Brand Guidelines</i><i>${sec}</i><i>${pad(i + 1)} / ${TOTAL}</i></div>`);
  });

  /* ---------- HUD ---------- */
  const hudBar = $('.hud .bar'), hudPn = $('.hud .pn b'), hudSec = $('.hud .sec'), idx = $('.hud .idx');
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
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- split headings into words/chars ---------- */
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
    const t = el.dataset.r || 'up';
    if (el.classList.contains('split')) {
      gsap.set(el, { opacity: 1 });
      return tl.from($$('.c', el), { yPercent: 115, rotate: 8, duration: 1.1, ease: EXPO, stagger: 0.018 }, 0);
    }
    const map = {
      up: [{ opacity: 0, y: '3cqw' }, { opacity: 1, y: 0, duration: 1.1, ease: EXPO }],
      fade: [{ opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'power2.out' }],
      left: [{ opacity: 0, x: '-4cqw', skewX: -12 }, { opacity: 1, x: 0, skewX: 0, duration: 1.1, ease: EXPO }],
      scale: [{ opacity: 0, scale: 0.86, rotateX: 18 }, { opacity: 1, scale: 1, rotateX: 0, duration: 1.3, ease: EXPO }],
      clip: [{ opacity: 1, clipPath: 'polygon(0 100%,100% 112%,100% 112%,0 100%)' }, { clipPath: 'polygon(0 0,100% -12%,100% 112%,0 100%)', duration: 1.4, ease: 'expo.inOut' }],
      pal: [{ opacity: 0, yPercent: 30 }, { opacity: 1, yPercent: 0, duration: 1.3, ease: EXPO }],
      bar: [{ opacity: 1, scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: 'expo.inOut' }],
    }[t] || null;
    if (!map) return;
    tl.fromTo(el, map[0], map[1], '<0.06');
  };
  pages.forEach(p => {
    const items = $$('[data-r]', p);
    if (!items.length) return;
    if (reduce) { items.forEach(e => gsap.set(e, { opacity: 1 })); return; }
    const tl = gsap.timeline({ paused: true });
    items.forEach(el => reveal(el, tl));
    ScrollTrigger.create({ trigger: p, start: 'top 72%', once: true, onEnter: () => tl.play() });
  });

  /* ---------- parallax images ---------- */
  if (!reduce) $$('[data-par]').forEach(img => {
    gsap.fromTo(img, { yPercent: -7 }, {
      yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: img.closest('.pg'), start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  /* ---------- divider big numbers drift ---------- */
  $$('.div .bgnum').forEach(n => gsap.fromTo(n, { xPercent: 8 }, { xPercent: -6, ease: 'none', scrollTrigger: { trigger: n.closest('.pg'), start: 'top bottom', end: 'bottom top', scrub: true } }));

  /* ---------- counters ---------- */
  $$('.counter').forEach(c => {
    const o = { v: 0 };
    ScrollTrigger.create({ trigger: c.closest('.pg'), start: 'top 60%', once: true, onEnter: () => gsap.to(o, { v: +c.dataset.to, duration: 2, ease: 'power3.out', onUpdate: () => c.textContent = Math.round(o.v) }) });
  });

  /* ---------- personality sliders ---------- */
  $$('.sl').forEach((s, i) => {
    const v = +s.dataset.v, b = $('b', s), bar = $('i', s);
    ScrollTrigger.create({ trigger: s, start: 'top 85%', once: true, onEnter: () => {
      gsap.fromTo(b, { left: '0%' }, { left: v + '%', duration: 1.6, delay: i * 0.08, ease: EXPO });
      gsap.fromTo(bar, { '--fill': '0%' }, { '--fill': v + '%', duration: 1.6, delay: i * 0.08, ease: EXPO });
    }});
  });

  /* ---------- marquees (scroll driven) ---------- */
  $$('[data-marq]').forEach(m => {
    const dir = +m.dataset.marq;
    gsap.fromTo(m, { xPercent: dir < 0 ? 0 : -30 }, { xPercent: dir < 0 ? -30 : 0, ease: 'none', scrollTrigger: { trigger: m.closest('.pg'), start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
  });
  const band = $('.wband');
  if (band) gsap.to(band, { backgroundPositionX: 0, textIndent: '-40cqw', duration: 14, ease: 'none', repeat: -1 });

  /* ---------- 3D tilt on hover ---------- */
  if (matchMedia('(hover:hover)').matches) $$('[data-tilt]').forEach(el => {
    const qx = gsap.quickTo(el, 'rotationY', { duration: 0.8, ease: 'power3.out' });
    const qy = gsap.quickTo(el, 'rotationX', { duration: 0.8, ease: 'power3.out' });
    gsap.set(el, { transformPerspective: 900 });
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      qx(((e.clientX - r.left) / r.width - 0.5) * 14);
      qy(-((e.clientY - r.top) / r.height - 0.5) * 12);
    });
    el.addEventListener('pointerleave', () => { qx(0); qy(0); });
  });

  /* ---------- primary logo: draw-in ---------- */
  const lm = $('.logo-main');
  if (lm) {
    const tl = gsap.timeline({ paused: true });
    tl.fromTo(lm, { clipPath: 'polygon(0 0,0 0,-20% 100%,-20% 100%)', opacity: 1 }, { clipPath: 'polygon(0 0,120% 0,100% 100%,-20% 100%)', duration: 1.8, ease: 'expo.inOut' })
      .from('.logo-glow', { opacity: 0, scale: 0.6, duration: 2, ease: EXPO }, 0.6);
    ScrollTrigger.create({ trigger: lm, start: 'top 75%', once: true, onEnter: () => tl.play() });
  }

  /* ---------- construction: stroke draw ---------- */
  const cons = $('[data-cons]');
  if (cons) {
    const paths = $$('path,circle', cons);
    paths.forEach(p => { const L = p.getTotalLength ? p.getTotalLength() : 400; p.style.strokeDasharray = p.getAttribute('stroke-dasharray') || `${L}`; if (!p.getAttribute('stroke-dasharray')) p.style.strokeDashoffset = L; });
    ScrollTrigger.create({ trigger: cons, start: 'top 70%', once: true, onEnter: () => {
      gsap.to(paths, { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut', stagger: 0.03 });
      gsap.from($$('text', cons), { opacity: 0, duration: 1, delay: 1.4, stagger: 0.08 });
      gsap.from('.cons-shape', { fillOpacity: 0, duration: 1.5, delay: 1.6 });
    }});
  }

  /* ---------- strike demos active when in view ---------- */
  $$('.sk-c').forEach(c => ScrollTrigger.create({ trigger: c, start: 'top 85%', onEnter: () => c.classList.add('on') }));

  /* ---------- grid columns ---------- */
  const gcols = $$('.gridov i');
  if (gcols.length) ScrollTrigger.create({ trigger: '.p-grid', start: 'top 70%', once: true, onEnter: () => gsap.to(gcols, { scaleY: 1, duration: 1.4, ease: 'expo.inOut', stagger: 0.05 }) });

  /* ---------- website mockup auto-scroll ---------- */
  const wp = $('.web-pg'), wv = $('.web-vp');
  if (wp) ScrollTrigger.create({ trigger: '.p-web', start: 'top 60%', once: true, onEnter: () => {
    const d = () => Math.max(0, wp.offsetHeight - wv.offsetHeight);
    gsap.to(wp, { y: () => -d(), duration: 9, ease: 'power1.inOut', yoyo: true, repeat: -1, repeatDelay: 1.4, delay: 1 });
  }});

  /* ---------- story countdown ---------- */
  const cd = $('.cd-t');
  if (cd) { let s = 3 * 3600 + 59 * 60 + 12; setInterval(() => { s = s > 0 ? s - 1 : 14399; cd.textContent = `${pad(s / 3600 | 0)}:${pad(s / 60 % 60 | 0)}:${pad(s % 60)}`; }, 1000); }

  /* ---------- business card: tap to flip on touch ---------- */
  const bc = $('.bc3d'); if (bc) bc.addEventListener('click', () => bc.classList.toggle('flip'));

  /* ---------- app tracking ring ---------- */
  const ring = $('.tr-p');
  if (ring) ScrollTrigger.create({ trigger: '.p-app', start: 'top 60%', once: true, onEnter: () => gsap.fromTo(ring, { strokeDashoffset: 264 }, { strokeDashoffset: 66, duration: 2.4, ease: EXPO }) });

  /* ---------- videos: lazy load, play only in view ---------- */
  $$('video[data-src]').forEach(v => {
    ScrollTrigger.create({
      trigger: v.closest('.pg'), start: 'top bottom', end: 'bottom top',
      onToggle: s => {
        if (s.isActive) {
          if (!v.src) { v.src = v.dataset.src; v.load(); }
          v.play().catch(() => {});
        } else v.pause();
      }
    });
  });
  const film = $('.p-film video'), tc = $('.p-film .tc');
  if (film && tc) film.addEventListener('timeupdate', () => { const t = film.currentTime; tc.textContent = `00:00:${pad(t | 0)}`; });

  /* ---------- sport icons (24 grid, 2px stroke, 12° lean) ---------- */
  const ICONS = {
    Running: '<path d="M4 17h7l3-3 4 1 2 4H4z"/><path d="M9 14l2-6 4 2"/><circle cx="15" cy="5" r="1.6"/>',
    Football: '<circle cx="12" cy="12" r="9"/><path d="M12 7l4 3-1.5 5h-5L8 10z"/><path d="M12 3v4M21 12l-5-2M17.5 19l-3-4M6.5 19l3-4M3 12l5-2"/>',
    Basketball: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.6 5.6c3.5 3 3.5 9.8 0 12.8M18.4 5.6c-3.5 3-3.5 9.8 0 12.8"/>',
    Tennis: '<ellipse cx="10" cy="9" rx="6" ry="7" transform="rotate(-30 10 9)"/><path d="M13.5 14.5L20 21"/><circle cx="19" cy="6" r="2"/>',
    Cricket: '<path d="M5 19L15 5l3 2L8 21z"/><path d="M15 5l2-3 3 2-2 3"/><circle cx="18" cy="18" r="2.2"/>',
    Boxing: '<path d="M6 10a5 5 0 0 1 10-3h2a3 3 0 0 1 0 6h-1v4H7v-3z"/><path d="M7 17h10v4H7z"/>',
    Gym: '<path d="M2 12h20M5 7v10M8 5v14M16 5v14M19 7v10"/>',
    Cycling: '<circle cx="6" cy="16" r="4"/><circle cx="18" cy="16" r="4"/><path d="M6 16l4-8h5l3 8M10 8l3 8h-7"/>',
    Swim: '<path d="M2 18c2 0 2-1.5 4-1.5S8 18 10 18s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5"/><path d="M6 13l5-4 3 3 4-2"/><circle cx="17" cy="6" r="1.6"/>',
    Timer: '<circle cx="12" cy="13" r="8"/><path d="M12 13V9M10 2h4M12 2v3M18 6l1.5-1.5"/>',
    Trophy: '<path d="M7 3h10v6a5 5 0 0 1-10 0z"/><path d="M7 5H3v2a4 4 0 0 0 4 4M17 5h4v2a4 4 0 0 1-4 4M12 14v4M8 21h8l-1-3H9z"/>',
    Heart: '<path d="M12 20l-8-8a4.5 4.5 0 0 1 8-4 4.5 4.5 0 0 1 8 4z"/><path d="M4 12h4l2-3 3 6 2-3h5"/>',
    Bag: '<path d="M4 8h16l-1.5 13h-13z"/><path d="M8 8a4 4 0 0 1 8 0"/>',
    Delivery: '<path d="M2 6h11v10H2zM13 10h5l3 3v3h-8"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    Store: '<path d="M3 9l2-5h14l2 5M4 9v11h16V9M3 9h18"/><path d="M9 20v-6h6v6"/>',
    Return: '<path d="M4 9h12a4 4 0 0 1 0 8H9"/><path d="M8 5L4 9l4 4"/>',
    Size: '<path d="M3 8h18v8H3z"/><path d="M7 8v3M11 8v4M15 8v3M19 8v4"/>',
    Bottle: '<path d="M9 2h6v3l2 3v14H7V8l2-3z"/><path d="M7 12h10"/>'
  };
  const ig = $('#icons');
  if (ig) {
    ig.innerHTML = Object.entries(ICONS).map(([n, d]) =>
      `<div class="ico" data-r="up"><svg viewBox="0 0 24 24"><g transform="matrix(1 0 -0.2126 1 2.55 0)">${d}</g></svg><span>${n}</span></div>`).join('');
    const tl = gsap.timeline({ paused: true });
    tl.fromTo($$('.ico', ig), { opacity: 0, y: '2cqw', rotateY: 40 }, { opacity: 1, y: 0, rotateY: 0, duration: 1, ease: EXPO, stagger: { each: 0.04, grid: [3, 6], from: 'start' } });
    ScrollTrigger.create({ trigger: ig, start: 'top 75%', once: true, onEnter: () => tl.play() });
  }

  /* ---------- Kick Field pattern canvas ---------- */
  const cv = $('#pattern');
  if (cv) {
    const ctx = cv.getContext('2d');
    const mark = new Path2D('M0 0H22V100H0ZM28 0H60L100 50L60 100H28L68 50Z');
    let W, H, dpr, cols, rows, cell, mx = 0.7, my = 0.4, tx = mx, ty = my, run = false, t0 = performance.now();
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
      cell = W / 26; cols = Math.ceil(W / cell) + 2; rows = Math.ceil(H / (cell * 0.82)) + 2;
    };
    size(); addEventListener('resize', size);
    cv.closest('.pg').addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; });
    const draw = now => {
      if (!run) return;
      const t = (now - t0) / 1000;
      mx += (tx - mx) * 0.06; my += (ty - my) * 0.06;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const px = mx * W, py = my * H;
      for (let r = -1; r < rows; r++) for (let c = -1; c < cols; c++) {
        const x = c * cell + (r % 2) * cell * 0.5 - r * cell * 0.17, y = r * cell * 0.82;
        const dx = px - x, dy = py - y, d = Math.hypot(dx, dy) / W;
        const wave = Math.sin(t * 1.6 - d * 14) * 0.5 + 0.5;
        const near = Math.max(0, 1 - d * 3.2);
        const s = cell * (0.16 + 0.22 * wave * 0.5 + near * 0.18) / 100;
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(dy, dx) * near * 0.9);
        ctx.transform(1, 0, -0.2126, 1, 0, 0); ctx.scale(s, s); ctx.translate(-50, -50);
        const a = 0.08 + near * 0.9 + wave * 0.06;
        ctx.fillStyle = near > 0.55 ? `rgba(200,255,46,${a})` : `rgba(241,239,234,${a * 0.6})`;
        ctx.fill(mark); ctx.restore();
      }
      requestAnimationFrame(draw);
    };
    ScrollTrigger.create({ trigger: cv, start: 'top bottom', end: 'bottom top', onToggle: s => { run = s.isActive; if (run) requestAnimationFrame(draw); } });
  }

  /* ---------- text scramble (used by the intro frames) ---------- */
  const GLYPHS = 'KAIROX/\\<>_—0123456789#';
  const scramble = (el, txt, dur = 0.9) => {
    const o = { p: 0 };
    return gsap.to(o, { p: 1, duration: dur, ease: 'none', onUpdate: () => {
      const n = Math.floor(o.p * txt.length);
      el.textContent = txt.slice(0, n) + [...txt.slice(n)].map(ch => ch === ' ' ? ' ' : GLYPHS[Math.random() * GLYPHS.length | 0]).join('').slice(0, Math.max(0, Math.min(6, txt.length - n)));
    }, onComplete: () => { el.textContent = txt; } });
  };

  /* ---------- v6: WELCOME — kinetic intro ---------- */
  const wl = $('.p-welcome');
  if (wl) {
    const rig = document.createElement('div'); rig.className = 'rig';
    const N = 16;   // stacked layers = extruded 3D kick mark
    for (let k = 0; k < N; k++) {
      const front = k === N - 1, l = 7 + k * 1.3;
      rig.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 122 100" style="transform:translateZ(${((k - N + 1) * 0.17).toFixed(2)}cqw);color:${front ? '#C8FF2E' : `hsl(76 ${40 + k * 2}% ${l}%)`}"><use href="#mk"/></svg>`);
    }
    $('.wl-3d', wl).append(rig);
    const word = $('.wl-w', wl); word.classList.add('split'); split(word);
    const chars = $$('.c', word), ghosts = $$('.wl-g', wl);
    const typeEl = $('.wl-type', wl), typeTxt = typeEl.textContent;
    const rotIn = $('.wl-rot-in', wl), nWords = $$('b', rotIn).length;
    if (!reduce) {
      typeEl.textContent = '';
      gsap.set(chars, { yPercent: 118, rotate: 10 });
      gsap.set(ghosts, { opacity: 0 });
      gsap.set(['.wl-sub', '.wl-meta', '.wl-3d'], { opacity: 0 });
      const tl = gsap.timeline({ paused: true, delay: 0.5 });
      tl.to(typeEl, { duration: 1.4, ease: 'none', onUpdate() { typeEl.textContent = typeTxt.slice(0, Math.round(this.progress() * typeTxt.length)); } })
        .to(chars, { yPercent: 0, rotate: 0, duration: 1.3, ease: EXPO, stagger: 0.055 }, 0.5)
        .fromTo(ghosts, { opacity: 0, x: 0 }, { opacity: 1, x: i => i === 0 ? '-5.6cqw' : '-2.8cqw', duration: 1.6, ease: 'expo.inOut', stagger: 0.12 }, 1.2)
        .fromTo('.wl-sub', { opacity: 0, y: '2cqw' }, { opacity: 1, y: 0, duration: 1.1, ease: EXPO }, 1.6)
        .fromTo('.wl-3d', { opacity: 0, scale: 0.7, rotate: -8 }, { opacity: 1, scale: 1, rotate: 0, duration: 1.8, ease: EXPO }, 1.5)
        .fromTo('.wl-meta', { opacity: 0 }, { opacity: 1, duration: 1.2 }, 2.1);
      const rot = gsap.timeline({ paused: true, repeat: -1 });
      for (let k = 1; k < nWords; k++) rot.to(rotIn, { yPercent: -100 * k / nWords, duration: 0.7, ease: 'expo.inOut' }, k * 2);
      rot.set(rotIn, { yPercent: 0 }, nWords * 2 - 2 + 0.71);
      gsap.fromTo(rig, { rotationY: -32, rotationX: 10 }, { rotationY: 26, rotationX: -8, duration: 5.5, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      gsap.to(rig, { y: '-0.8cqw', duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      let started = false;
      const go = () => { if (started) return; started = true; tl.play(); gsap.delayedCall(3.2, () => rot.play()); };
      addEventListener('kx:ready', go, { once: true });
      setTimeout(go, 6000);
    }
  }

  /* ---------- v6: IDENTITY — logo build + kinetic type ---------- */
  const idf = $('.p-ident');
  if (idf) {
    const wm = $('.id-wm', idf);
    $$('#g-word path').forEach(p => wm.append(p.cloneNode(true)));
    const letters = $$('path', wm), bar = $('.id-b', idf), chev = $('.id-c', idf);
    const lines = $$('.id-l span', idf), tags = $$('.id-l em', idf), fillLine = $('.id-l.o span', idf);
    const gridP = $$('.id-grid path', idf), specs = $$('.id-spec span', idf), pills = $$('.id-pill span', idf);
    gridP.forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = p.classList.contains('ang') ? '4 5' : L; if (!p.classList.contains('ang')) p.style.strokeDashoffset = L; });
    if (reduce) { gsap.set(lines, { y: 0, yPercent: 0 }); gsap.set(tags, { opacity: 1 }); }
    else {
      gsap.set(bar, { y: -130, opacity: 0 }); gsap.set(chev, { x: 160, opacity: 0 });
      gsap.set(letters, { y: 120, opacity: 0 }); gsap.set(specs, { opacity: 0 }); gsap.set('.id-grid .ang', { opacity: 0 });
      const tl = gsap.timeline({ paused: true });
      tl.to(lines, { y: 0, yPercent: 0, duration: 1.2, ease: EXPO, stagger: 0.14 })
        .to(tags, { opacity: 1, duration: 0.8, stagger: 0.12 }, 0.6)
        .to(fillLine, { backgroundPosition: '0% 0', duration: 1.6, ease: 'expo.inOut' }, 0.9)
        .to(gridP.filter(p => !p.classList.contains('ang')), { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', stagger: 0.06 }, 0.2)
        .to('.id-grid .ang', { opacity: 1, duration: 0.8 }, 1.1)
        .to(bar, { y: 0, opacity: 1, duration: 0.9, ease: 'expo.out' }, 1.3)
        .to(chev, { x: 0, opacity: 1, duration: 1.1, ease: 'back.out(1.6)' }, 1.55)
        .to(letters, { y: 0, opacity: 1, duration: 0.9, ease: EXPO, stagger: 0.07 }, 1.9)
        .to([bar, chev], { fill: '#C8FF2E', duration: 0.6 }, 2.5)
        .add(() => specs.forEach((s, i) => { gsap.set(s, { opacity: 1 }); gsap.delayedCall(i * 0.18, () => scramble(s, s.dataset.scr, 0.8)); }), 2.6);
      const loop = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 2.2 });
      loop.fromTo(chev, { x: 0 }, { x: 14, duration: 0.25, ease: 'power2.in' })
          .to(chev, { x: 0, duration: 1, ease: 'elastic.out(1,0.45)' })
          .fromTo('.id-sweep', { left: '-30%' }, { left: '120%', duration: 1.3, ease: 'power2.inOut' }, 0.1);
      let pi = 0;
      const cyc = () => { pills.forEach((p, k) => p.classList.toggle('on', k === pi)); pi = (pi + 1) % pills.length; };
      ScrollTrigger.create({ trigger: idf, start: 'top 65%', once: true, onEnter: () => { tl.play(); gsap.delayedCall(3.6, () => loop.play()); gsap.delayedCall(1.2, () => { cyc(); setInterval(cyc, 1100); }); } });
    }
  }

  /* ---------- v6: product page — cart drawer slides in and out ---------- */
  const pdp = $('.p-pdp');
  if (pdp && !reduce) {
    const cart = $('.cart', pdp), vp = $('.pdp-vp', pdp), bar = $('.cart-bar i', pdp);
    const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1.6 });
    tl.to(cart, { x: '0%', xPercent: 0, duration: 1, ease: 'expo.out' }, 1.4)
      .to(vp, { '--dim': 1, duration: 0.6 }, 1.4)
      .fromTo(bar, { scaleX: 0, transformOrigin: 'left' }, { scaleX: 1, duration: 1.2, ease: 'power2.out' }, 2)
      .to(cart, { x: '0%', xPercent: 102, duration: 0.8, ease: 'expo.in' }, 6.2)
      .to(vp, { '--dim': 0, duration: 0.5 }, 6.5);
    ScrollTrigger.create({ trigger: pdp, start: 'top bottom', end: 'bottom top', onToggle: s => s.isActive ? tl.play() : tl.pause() });
  }

  /* ---------- v6: app activity route draws itself ---------- */
  const route = $('.ax-map path');
  if (route) {
    const L = route.getTotalLength(); route.style.strokeDasharray = L; route.style.strokeDashoffset = reduce ? 0 : L;
    if (!reduce) ScrollTrigger.create({ trigger: '.p-apps', start: 'top 60%', once: true, onEnter: () => gsap.to(route, { strokeDashoffset: 0, duration: 2.6, ease: 'power2.inOut', delay: 0.6 }) });
  }

  /* ---------- v6: email preview auto-scroll ---------- */
  const mlp = $('.ml-pg'), mlv = $('.ml-vp');
  if (mlp && !reduce) ScrollTrigger.create({ trigger: '.p-mail', start: 'top 60%', once: true, onEnter: () => {
    const d = () => Math.max(0, mlp.offsetHeight - mlv.offsetHeight + 30);
    gsap.to(mlp, { y: () => -d(), duration: 8, ease: 'power1.inOut', yoyo: true, repeat: -1, repeatDelay: 1.4, delay: 1 });
  }});

  /* ---------- v6: carousel post template auto-plays ---------- */
  const car = $('.car-in');
  if (car && !reduce) {
    const dots = $$('.car-dots i'), go = k => dots.forEach((d, j) => d.classList.toggle('on', j === k));
    const tl = gsap.timeline({ paused: true, repeat: -1 });
    [1, 2, 0].forEach((k, n) => tl.to(car, { xPercent: -100 * k / 3, duration: 0.9, ease: 'expo.inOut', onStart: () => go(k) }, 2.4 + n * 2.6));
    ScrollTrigger.create({ trigger: car.closest('.pg'), start: 'top bottom', end: 'bottom top', onToggle: s => s.isActive ? tl.play() : tl.pause() });
  }

  /* ---------- keyboard navigation: ← → / PageUp PageDown jump frames ---------- */
  addEventListener('keydown', e => {
    if (!['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '].includes(e.key)) return;
    const y = scrollY + innerHeight * 0.3;
    let cur = pages.findIndex(p => p.offsetTop + p.offsetHeight > y);
    const next = (e.key === 'ArrowUp' || e.key === 'PageUp') ? Math.max(0, cur - 1) : Math.min(TOTAL - 1, cur + 1);
    e.preventDefault();
    lenis ? lenis.scrollTo(pages[next], { duration: 1.2, easing: t => 1 - Math.pow(1 - t, 4) }) : pages[next].scrollIntoView({ behavior: 'smooth' });
  });

  /* ---------- loader ---------- */
  const loader = $('#loader');
  const imgs = $$('img').slice(0, 8);
  let done = 0;
  const step = () => gsap.to('.loader .ln i', { scaleX: Math.min(1, ++done / (imgs.length + 1)), duration: 0.4 });
  const finish = () => {
    gsap.to('.loader .ln i', { scaleX: 1, duration: 0.3 });
    gsap.to(loader, { yPercent: -100, duration: 1.1, ease: 'expo.inOut', delay: 0.35, onComplete: () => { loader.remove(); ScrollTrigger.refresh(); } });
    const cover = $('.p-cover');
    window.dispatchEvent(new Event('kx:ready'));
    if (cover) ScrollTrigger.getAll().forEach(s => s.trigger === cover && s.vars.onEnter && s.refresh());
  };
  Promise.race([
    Promise.all([document.fonts.ready, ...imgs.map(i => i.complete ? 1 : new Promise(r => { i.onload = i.onerror = r; }).then(step))]),
    new Promise(r => setTimeout(r, 4500))
  ]).then(finish);
  addEventListener('load', () => ScrollTrigger.refresh());
})();
