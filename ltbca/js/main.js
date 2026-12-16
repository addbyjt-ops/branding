/* LTBCA Brand Guidelines — interaction & motion */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pages = $$('.pg');
  const TOTAL = pages.length;
  const pad = n => String(n).padStart(2, '0');
  const EXPO = 'expo.out';
  const LOGO = 'assets/logo/';

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- frame chrome ---------- */
  pages.forEach((p, i) => {
    if (p.classList.contains('p-welcome')) return;
    const light = p.classList.contains('lt') || p.classList.contains('lb');
    p.insertAdjacentHTML('beforeend',
      `<div class="hd"><img src="${LOGO}submark-${light ? 'light' : 'dark'}.png" alt=""><i>LTBCA — Brand Guidelines</i><i>${p.dataset.sec || ''}</i><i>${pad(i + 1)} / ${TOTAL}</i></div>`);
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
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  $$('.toc a').forEach(a => a.addEventListener('click', e => {
    const t = $(a.getAttribute('href')); if (!t) return;
    e.preventDefault(); lenis ? lenis.scrollTo(t, { duration: 1.6 }) : t.scrollIntoView({ behavior: 'smooth' });
  }));

  /* ---------- split headings into words / chars ---------- */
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
      return tl.from($$('.c', el), { yPercent: 115, rotate: 8, duration: 1.1, ease: EXPO, stagger: 0.018 }, 0);
    }
    const map = {
      up: [{ opacity: 0, y: '3cqw' }, { opacity: 1, y: 0, duration: 1.1, ease: EXPO }],
      fade: [{ opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'power2.out' }],
      scale: [{ opacity: 0, scale: 0.86, rotateX: 18 }, { opacity: 1, scale: 1, rotateX: 0, duration: 1.3, ease: EXPO }],
      clip: [{ opacity: 1, clipPath: 'polygon(0 100%,100% 112%,100% 112%,0 100%)' }, { clipPath: 'polygon(0 0,100% -12%,100% 112%,0 100%)', duration: 1.4, ease: 'expo.inOut' }],
      pal: [{ opacity: 0, yPercent: 30 }, { opacity: 1, yPercent: 0, duration: 1.3, ease: EXPO }],
      bar: [{ opacity: 1, scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: 'expo.inOut' }],
    }[el.dataset.r || 'up'];
    if (map) tl.fromTo(el, map[0], map[1], '<0.06');
  };
  pages.forEach(p => {
    const items = $$('[data-r], .split', p).filter(e => !e.closest('.p-welcome'));
    if (!items.length) return;
    if (reduce) { items.forEach(e => gsap.set(e, { opacity: 1 })); return; }
    const tl = gsap.timeline({ paused: true });
    items.forEach(el => reveal(el, tl));
    ScrollTrigger.create({ trigger: p, start: 'top 72%', once: true, onEnter: () => tl.play() });
  });
  $$('.tri[data-r="bar"] i').forEach(i => gsap.set(i, { transformOrigin: 'left' }));

  /* ---------- parallax ---------- */
  if (!reduce) $$('[data-par]').forEach(img => {
    gsap.fromTo(img, { yPercent: -7 }, {
      yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: img.closest('.pg'), start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });
  $$('.div .bgnum').forEach(n => gsap.fromTo(n, { xPercent: 8 }, { xPercent: -6, ease: 'none', scrollTrigger: { trigger: n.closest('.pg'), start: 'top bottom', end: 'bottom top', scrub: true } }));

  /* ---------- counters ---------- */
  $$('.counter').forEach(c => {
    const o = { v: 0 };
    ScrollTrigger.create({ trigger: c.closest('.pg'), start: 'top 60%', once: true, onEnter: () => gsap.to(o, { v: +c.dataset.to, duration: 2, ease: 'power3.out', onUpdate: () => c.textContent = Math.round(o.v) }) });
  });

  /* ---------- text scramble ---------- */
  const GLYPHS = 'LTBCA#/\\_0123456789';
  const scramble = (el, txt, dur = 0.9) => {
    const o = { p: 0 };
    return gsap.to(o, { p: 1, duration: dur, ease: 'none', onUpdate: () => {
      const n = Math.floor(o.p * txt.length);
      el.textContent = txt.slice(0, n) + [...txt.slice(n)].map(ch => ch === ' ' ? ' ' : GLYPHS[Math.random() * GLYPHS.length | 0]).join('');
    }, onComplete: () => { el.textContent = txt; } });
  };

  /* ---------- 01 WELCOME: kinetic type + extruded 3D logo ---------- */
  const wl = $('.p-welcome');
  if (wl) {
    const rig = document.createElement('div'); rig.className = 'rig';
    const N = 14;
    for (let k = 0; k < N; k++) {
      const b = (0.32 + 0.5 * k / N).toFixed(2);
      rig.insertAdjacentHTML('beforeend', `<img src="${LOGO}primary-depth.png" alt="" style="transform:translateZ(${((k - N) * 0.16).toFixed(2)}cqw);filter:brightness(${b})">`);
    }
    rig.insertAdjacentHTML('beforeend', `<img src="${LOGO}primary-dark.png" alt="LTBCA logo">`);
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
      gsap.set($$('.wl-tri i'), { scaleX: 0, transformOrigin: 'left' });
      const tl = gsap.timeline({ paused: true, delay: 0.4 });
      tl.to(typeEl, { duration: 1.3, ease: 'none', onUpdate() { typeEl.textContent = typeTxt.slice(0, Math.round(this.progress() * typeTxt.length)); } })
        .to(chars, { yPercent: 0, rotate: 0, duration: 1.3, ease: EXPO, stagger: 0.055 }, 0.5)
        .fromTo(ghosts, { opacity: 0, x: 0, y: 0 }, { opacity: 1, x: i => i === 0 ? '1.8cqw' : '0.9cqw', y: i => i === 0 ? '-1.8cqw' : '-0.9cqw', duration: 1.6, ease: 'expo.inOut', stagger: 0.12 }, 1.2)
        .to($$('.wl-tri i'), { scaleX: 1, duration: 1.2, ease: 'expo.inOut', stagger: 0.1 }, 1.3)
        .fromTo('.wl-sub', { opacity: 0, y: '2cqw' }, { opacity: 1, y: 0, duration: 1.1, ease: EXPO }, 1.6)
        .fromTo('.wl-3d', { opacity: 0, scale: 0.7, rotate: -8 }, { opacity: 1, scale: 1, rotate: 0, duration: 1.8, ease: EXPO }, 1.4)
        .fromTo('.wl-meta', { opacity: 0 }, { opacity: 1, duration: 1.2 }, 2.1);
      const rot = gsap.timeline({ paused: true, repeat: -1 });
      for (let k = 1; k < nWords; k++) rot.to(rotIn, { yPercent: -100 * k / nWords, duration: 0.7, ease: 'expo.inOut' }, k * 2);
      rot.set(rotIn, { yPercent: 0 }, nWords * 2 - 2 + 0.71);
      gsap.fromTo(rig, { rotationY: -30, rotationX: 8 }, { rotationY: 26, rotationX: -6, duration: 5.5, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      gsap.to(rig, { y: '-0.8cqw', duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      let started = false;
      const go = () => { if (started) return; started = true; tl.play(); gsap.delayedCall(3.2, () => rot.play()); };
      addEventListener('lt:ready', go, { once: true });
      setTimeout(go, 6000);
    }
  }

  /* ---------- 03 IDENTITY: logo assembles + kinetic lines ---------- */
  const idf = $('.p-ident');
  if (idf) {
    const lines = $$('.id-l span', idf), tags = $$('.id-l em', idf), fillLine = $('.id-l.f span', idf);
    const bands = $$('.band', idf), specs = $$('.id-spec span', idf), ring = $$('.id-ring circle, .id-ring path', idf);
    ring.forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
    if (reduce) { gsap.set(lines, { yPercent: 0, y: 0 }); gsap.set(tags, { opacity: 1 }); ring.forEach(p => p.style.strokeDashoffset = 0); }
    else {
      bands.forEach((b, i) => gsap.set(b, { x: (i % 2 ? 1 : -1) * 260, opacity: 0, skewX: i % 2 ? -10 : 10 }));
      gsap.set(specs, { opacity: 0 });
      const tl = gsap.timeline({ paused: true });
      tl.to(lines, { y: 0, yPercent: 0, duration: 1.2, ease: EXPO, stagger: 0.14 })
        .to(tags, { opacity: 1, duration: 0.8, stagger: 0.12 }, 0.6)
        .to(fillLine, { backgroundPosition: '0% 0', duration: 1.6, ease: 'expo.inOut' }, 0.9)
        .to(ring, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: 0.1 }, 0.2)
        .to(bands, { x: 0, opacity: 1, skewX: 0, duration: 1.2, ease: 'expo.out', stagger: 0.16 }, 0.9)
        .add(() => specs.forEach((s, i) => { gsap.set(s, { opacity: 1 }); gsap.delayedCall(i * 0.18, () => scramble(s, s.dataset.scr, 0.8)); }), 2.1);
      const loop = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 2.4 });
      loop.fromTo('.id-sweep', { left: '-30%' }, { left: '120%', duration: 1.3, ease: 'power2.inOut' });
      ScrollTrigger.create({ trigger: idf, start: 'top 65%', once: true, onEnter: () => { tl.play(); gsap.delayedCall(3.4, () => loop.play()); } });
    }
  }

  /* ---------- 08 primary logo draw-in ---------- */
  const lm = $('.logo-main');
  if (lm && !reduce) {
    const tl = gsap.timeline({ paused: true });
    tl.fromTo(lm, { clipPath: 'polygon(0 0,0 0,-20% 100%,-20% 100%)' }, { clipPath: 'polygon(0 0,120% 0,100% 100%,-20% 100%)', duration: 1.8, ease: 'expo.inOut' })
      .from('.p-logo .glow', { opacity: 0, scale: 0.6, duration: 2, ease: EXPO }, 0.6);
    ScrollTrigger.create({ trigger: lm, start: 'top 75%', once: true, onEnter: () => tl.play() });
    gsap.to(lm, { y: '-0.6cqw', duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }

  /* ---------- 09 anatomy callouts ---------- */
  const an = $('.p-anat');
  if (an) {
    // logo box in frame units (cqw): left, top, width, height
    const B = { x: 39, y: 5.5, w: 28.5, h: 28.5 * 1191 / 1027 };
    const A = [
      { px: 78, py: 7, cx: 70, cy: 6.5, col: '#F1111F', t: '01 · Tilted panels', d: 'Red, blue and green — energy, stability and growth. The dynamic, sporting spirit of the islands.' },
      { px: 88.5, py: 46, cx: 70, cy: 15.5, col: '#008EDC', t: '02 · The circle', d: 'Unity and cohesion: every island held inside one association.' },
      { px: 76, py: 60, cx: 70, cy: 24.5, col: '#CFE900', t: '03 · The whoosh', d: 'The ball in flight. The swoosh at the bottom corner puts the logo in motion.' },
      { px: 88, py: 90, cx: 70, cy: 33.5, col: '#000C46', t: '04 · The wordmark', d: 'Bold, modern letters — clean, legible and authoritative.' },
      { px: 30, py: 36, cx: 4, cy: 31, col: '#CFE900', t: '05 · The tennis ball', d: 'Central to the mark: the lime ball is the sport itself.' },
      { px: 51, py: 33, cx: 4, cy: 40, col: '#008EDC', t: '06 · The batsman', d: 'A silhouette mid-stroke — the speed and power of tennis-ball cricket.' },
    ];
    const svg = $('.an-lines', an), host = $('.an-pts', an);
    A.forEach(a => {
      const dx = B.x + B.w * a.px / 100, dy = B.y + B.h * a.py / 100;
      const right = a.cx > 50, ex = right ? a.cx - 0.6 : a.cx + 20.6, ey = a.cy + 0.45;
      const mx = right ? Math.max(dx + 2, ex - 3) : Math.min(dx - 2, ex + 3);
      svg.insertAdjacentHTML('beforeend', `<path d="M${dx.toFixed(2)} ${dy.toFixed(2)} L${mx.toFixed(2)} ${ey.toFixed(2)} L${ex.toFixed(2)} ${ey.toFixed(2)}"/>`);
      host.insertAdjacentHTML('beforeend', `<i class="pt" style="left:${dx}cqw;top:${dy}cqw;position:absolute"></i><div class="an-c" style="left:${a.cx}cqw;top:${a.cy}cqw"><b><i style="background:${a.col}"></i>${a.t}</b><p>${a.d}</p></div>`);
    });
    const paths = $$('path', svg), pts = $$('.pt', an), cs = $$('.an-c', an);
    if (!reduce) {
      paths.forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = `${L}`; p.style.strokeDashoffset = L; });
      gsap.set(pts, { scale: 0 }); gsap.set(cs, { opacity: 0, y: '1cqw' });
      ScrollTrigger.create({ trigger: an, start: 'top 65%', once: true, onEnter: () => {
        const tl = gsap.timeline();
        tl.to(pts, { scale: 1, duration: 0.7, ease: 'back.out(2)', stagger: 0.12 }, 0.4)
          .to(paths, { strokeDashoffset: 0, duration: 1, ease: 'power2.inOut', stagger: 0.12 }, 0.7)
          .to(cs, { opacity: 1, y: 0, duration: 0.9, ease: EXPO, stagger: 0.12 }, 1.1)
          .add(() => paths.forEach(p => { p.style.strokeDasharray = '.4 .3'; }));
      }});
    }
  }

  /* ---------- 20 seam-field pattern ---------- */
  const cv = $('#pattern');
  if (cv) {
    const ctx = cv.getContext('2d');
    const ball = new Path2D('M0 -50A50 50 0 1 1 0 50A50 50 0 1 1 0 -50Z');
    const seam = new Path2D('M-36 -35C-10 -18 -10 18 -36 35M36 -35C10 -18 10 18 36 35');
    let W, H, dpr, cols, rows, cell, mx = 0.68, my = 0.42, tx = mx, ty = my, run = false;
    const t0 = performance.now();
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
      cell = W / 22; cols = Math.ceil(W / cell) + 2; rows = Math.ceil(H / (cell * 0.9)) + 2;
    };
    size(); addEventListener('resize', size);
    cv.closest('.pg').addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; });
    const draw = now => {
      if (!run) return;
      const t = (now - t0) / 1000;
      if (reduce) { tx = 0.68; ty = 0.42; }
      else { tx += Math.sin(t * 0.3) * 0.0006; }
      mx += (tx - mx) * 0.06; my += (ty - my) * 0.06;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#050B2E'; ctx.fillRect(0, 0, W, H);
      const px = mx * W, py = my * H;
      for (let r = -1; r < rows; r++) for (let c = -1; c < cols; c++) {
        const x = c * cell + (r % 2) * cell * 0.5, y = r * cell * 0.9;
        const dx = px - x, dy = py - y, d = Math.hypot(dx, dy) / W;
        const wave = Math.sin(t * 1.4 - d * 12) * 0.5 + 0.5;
        const near = Math.max(0, 1 - d * 3);
        const s = cell * (0.22 + 0.06 * wave + near * 0.2) / 100;
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(dy, dx) + t * 0.2 * (1 - near)); ctx.scale(s, s);
        if (near > 0.5) {
          ctx.fillStyle = `rgba(207,233,0,${0.4 + near * 0.6})`; ctx.fill(ball);
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.stroke(seam);
        } else {
          ctx.strokeStyle = `rgba(255,255,247,${0.08 + wave * 0.1 + near * 0.5})`; ctx.lineWidth = 4; ctx.stroke(ball);
          ctx.strokeStyle = `rgba(207,233,0,${0.1 + near * 0.7})`; ctx.stroke(seam);
        }
        ctx.restore();
      }
      // island stripes sweeping across the field
      ctx.save(); ctx.translate(W * 0.62, H * 0.84); ctx.rotate(-0.07);
      ['#F1111F', '#008EDC', '#009D53'].forEach((col, k) => { ctx.fillStyle = col; ctx.fillRect(-W * 0.05 + k * W * 0.02, k * H * 0.034, W * 0.5, H * 0.022); });
      ctx.restore();
      requestAnimationFrame(draw);
    };
    ScrollTrigger.create({ trigger: cv, start: 'top bottom', end: 'bottom top', onToggle: s => { run = s.isActive; if (run) requestAnimationFrame(draw); } });
  }

  /* ---------- 36 stories: countdown, live score, confetti ---------- */
  const ch = $('.cd-h'), cm = $('.cd-m'), cs2 = $('.cd-s');
  if (ch) { let s = 3 * 3600 + 59 * 60 + 12; setInterval(() => { s = s > 0 ? s - 1 : 14399; ch.textContent = pad(s / 3600 | 0); cm.textContent = pad(s / 60 % 60 | 0); cs2.textContent = pad(s % 60); }, 1000); }
  const scL = $('.sc-live'), scO = $('.sc-ov'), scN = $('.sc-need');
  if (scL && !reduce) {
    let runs = 121, balls = 17 * 6 + 2;
    setInterval(() => {
      const add = [0, 1, 1, 2, 4, 6][Math.random() * 6 | 0];
      runs += add; balls += 1;
      if (balls >= 120 || runs >= 143) { runs = 121; balls = 104; }
      scL.textContent = `${runs}/7`; scO.textContent = `${balls / 6 | 0}.${balls % 6}`;
      scN.textContent = `${Math.max(0, 143 - runs)} off ${120 - balls}`;
      gsap.fromTo(scL, { color: '#ffffff' }, { color: '#CFE900', duration: 0.8 });
    }, 2600);
  }
  const conf = $('.conf');
  if (conf && !reduce) {
    const cols = ['#F1111F', '#008EDC', '#009D53', '#CFE900', '#FFFFF7'];
    conf.innerHTML = Array.from({ length: 34 }, (_, i) =>
      `<i style="left:${(Math.random() * 100).toFixed(1)}%;background:${cols[i % 5]};animation-duration:${(2.6 + Math.random() * 2.4).toFixed(2)}s;animation-delay:${(-Math.random() * 4).toFixed(2)}s"></i>`).join('');
  }

  /* ---------- 37 website auto-scroll + app ring ---------- */
  const wp = $('.web-pg'), wv = $('.web-vp');
  if (wp && !reduce) ScrollTrigger.create({ trigger: '.p-web', start: 'top 60%', once: true, onEnter: () => {
    const d = () => Math.max(0, wp.offsetHeight - wv.offsetHeight);
    gsap.to(wp, { y: () => -d(), duration: 10, ease: 'power1.inOut', yoyo: true, repeat: -1, repeatDelay: 1.6, delay: 1 });
  }});
  const ring = $('.tr-p');
  if (ring) ScrollTrigger.create({ trigger: '.p-web', start: 'top 60%', once: true, onEnter: () => gsap.fromTo(ring, { strokeDashoffset: 264 }, { strokeDashoffset: 37, duration: 2.4, ease: EXPO }) });

  /* ---------- videos: lazy load, play only in view ---------- */
  $$('video[data-src]').forEach(v => {
    ScrollTrigger.create({
      trigger: v.closest('.pg'), start: 'top bottom', end: 'bottom top',
      onToggle: s => {
        if (s.isActive) { if (!v.src) { v.src = v.dataset.src; v.load(); } v.play().catch(() => {}); }
        else v.pause();
      }
    });
  });
  const film = $('.p-film video'), tc = $('.p-film .tc');
  if (film && tc) film.addEventListener('timeupdate', () => { tc.textContent = `00:00:${pad(film.currentTime | 0)}`; });

  /* ---------- keyboard: ↑ ↓ / PageUp PageDown / space jump frames ---------- */
  addEventListener('keydown', e => {
    if (!['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '].includes(e.key)) return;
    const y = scrollY + innerHeight * 0.3;
    const cur = pages.findIndex(p => p.offsetTop + p.offsetHeight > y);
    const next = (e.key === 'ArrowUp' || e.key === 'PageUp') ? Math.max(0, cur - 1) : Math.min(TOTAL - 1, cur + 1);
    e.preventDefault();
    lenis ? lenis.scrollTo(pages[next], { duration: 1.2, easing: t => 1 - Math.pow(1 - t, 4) }) : pages[next].scrollIntoView({ behavior: 'smooth' });
  });

  /* ---------- loader ---------- */
  const loader = $('#loader');
  const imgs = $$('img').slice(0, 10);
  let done = 0;
  const step = () => gsap.to('.loader .ln i', { scaleX: Math.min(1, ++done / (imgs.length + 1)), duration: 0.4 });
  const finish = () => {
    gsap.to('.loader .ln i', { scaleX: 1, duration: 0.3 });
    gsap.to(loader, { yPercent: -100, duration: 1.1, ease: 'expo.inOut', delay: 0.35, onComplete: () => { loader.remove(); ScrollTrigger.refresh(); } });
    window.dispatchEvent(new Event('lt:ready'));
  };
  Promise.race([
    Promise.all([document.fonts.ready, ...imgs.map(i => i.complete ? 1 : new Promise(r => { i.onload = i.onerror = r; }).then(step))]),
    new Promise(r => setTimeout(r, 4500))
  ]).then(finish);
  addEventListener('load', () => ScrollTrigger.refresh());
})();
