/* IPL Logistics Brand Book — interaction & motion */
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
    if (p.matches('.p-intro, #f-route')) return;
    const light = p.matches('.lt, .sd, .lag');
    p.insertAdjacentHTML('beforeend',
      `<div class="hd"><img src="assets/logo/${light ? 'mark' : 'mark-white'}.svg" alt=""><i>IPL Logistics — Brand Book</i><i>${p.dataset.sec || ''}</i><i>${pad(i + 1)} / ${TOTAL}</i></div>`);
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
  $$('.toc a').forEach(a => a.addEventListener('click', e => {
    const t = $(a.getAttribute('href')); if (!t) return;
    e.preventDefault(); go(t);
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
      return tl.from($$('.c', el), { yPercent: 115, rotate: 8, duration: 1.1, ease: EXPO, stagger: 0.016 }, 0);
    }
    const map = {
      up: [{ opacity: 0, y: '3cqw' }, { opacity: 1, y: 0, duration: 1.1, ease: EXPO }],
      fade: [{ opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'power2.out' }],
      scale: [{ opacity: 0, scale: 0.86, rotateX: 14 }, { opacity: 1, scale: 1, rotateX: 0, duration: 1.3, ease: EXPO }],
      clip: [{ opacity: 1, clipPath: 'polygon(0 100%,100% 112%,100% 112%,0 100%)' }, { clipPath: 'polygon(0 0,100% -12%,100% 112%,0 100%)', duration: 1.4, ease: 'expo.inOut' }],
      pal: [{ opacity: 0, yPercent: 30 }, { opacity: 1, yPercent: 0, duration: 1.3, ease: EXPO }],
      bar: [{ opacity: 1, scaleX: 0, transformOrigin: 'left' }, { scaleX: 1, duration: 1.4, ease: 'expo.inOut' }],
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

  /* ---------- parallax ---------- */
  if (!reduce) $$('[data-par]').forEach(img => {
    gsap.fromTo(img, { yPercent: -6, scale: 1.08 }, {
      yPercent: 0, scale: 1.08, ease: 'none',
      scrollTrigger: { trigger: img.closest('.pg'), start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  /* ---------- counters & bars ---------- */
  $$('.counter').forEach(c => {
    const o = { v: 0 }, to = +c.dataset.to;
    ScrollTrigger.create({ trigger: c.closest('.pg'), start: 'top 60%', once: true, onEnter: () => gsap.to(o, { v: to, duration: 2, ease: 'power3.out', onUpdate: () => c.textContent = Math.round(o.v).toLocaleString('en-IN') }) });
  });
  $$('.isl i, .pil i').forEach(i => {
    if (reduce) return;
    gsap.set(i, { scaleX: 0, transformOrigin: 'left' });
    ScrollTrigger.create({ trigger: i.closest('.pg'), start: 'top 60%', once: true, onEnter: () => gsap.to(i, { scaleX: 1, duration: 1.4, ease: EXPO, delay: Math.random() * 0.4 }) });
  });

  /* ---------- 02 WELCOME: the mark assembles, islands rotate ---------- */
  const wl = $('.p-welcome');
  if (wl) {
    const mk = $('.wl-mk', wl), bar = $('.bar', mk), d = $('.d', mk), pill = $('.pill', mk);
    const head = $('.wl-word .h1', wl); head.classList.remove('split');
    const rotIn = $('.wl-rot-in', wl), nWords = $$('b', rotIn).length;
    const others = $$('.wl-word [data-r]', wl);
    if (reduce) { gsap.set([head, ...others], { opacity: 1 }); }
    else {
      gsap.set(head, { opacity: 1 });
      const chars = $$('.c', head);
      gsap.set(chars, { yPercent: 118, rotate: 8 });
      gsap.set(others, { opacity: 0, y: '2cqw' });
      gsap.set(bar, { yPercent: 110, opacity: 0 });
      gsap.set(d, { scaleX: 0, opacity: 0, transformOrigin: '22% 50%' });
      gsap.set(pill, { yPercent: -260, opacity: 0 });
      const tl = gsap.timeline({ paused: true, delay: 0.3 });
      tl.to(bar, { yPercent: 0, opacity: 1, duration: 1.1, ease: EXPO }, 0)
        .to(d, { scaleX: 1, opacity: 1, duration: 1.2, ease: EXPO }, 0.35)
        .to(pill, { yPercent: 0, opacity: 1, duration: 1.1, ease: 'back.out(1.7)' }, 0.7)
        .to(chars, { yPercent: 0, rotate: 0, duration: 1.2, ease: EXPO, stagger: 0.03 }, 0.4)
        .to(others, { opacity: 1, y: 0, duration: 1.1, ease: EXPO, stagger: 0.15 }, 1.2);
      const rot = gsap.timeline({ paused: true, repeat: -1 });
      for (let k = 1; k < nWords; k++) rot.to(rotIn, { yPercent: -100 * k / nWords, duration: 0.7, ease: 'expo.inOut' }, k * 1.8);
      rot.set(rotIn, { yPercent: 0 }, (nWords - 1) * 1.8 + 0.71);
      gsap.to(mk, { y: '-1cqw', rotate: -2, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      ScrollTrigger.create({ trigger: wl, start: 'top 70%', once: true, onEnter: () => { tl.play(); gsap.delayedCall(2.4, () => rot.play()); } });
    }
  }

  /* ---------- videos: lazy load, play only in view ---------- */
  $$('video[data-src]').forEach(v => {
    ScrollTrigger.create({
      trigger: v.closest('.pg'), start: 'top bottom', end: 'bottom top',
      onToggle: s => {
        if (s.isActive) { if (!v.src) { v.src = v.dataset.src; v.load(); } if (!v.ended || v.loop) v.play().catch(() => {}); }
        else { v.pause(); if (!v.loop) { v.currentTime = 0; } }
      }
    });
  });

  /* ---------- 35 ROUTE: real map, starts when in view ---------- */
  const routeEl = $('#route');
  if (routeEl && window.IPLRoute) {
    let R = null, played = false;
    const start = () => { if (!R) R = IPLRoute(routeEl, { autoplay: false }); };
    ScrollTrigger.create({ trigger: routeEl.closest('.pg'), start: 'top 180%', once: true, onEnter: start });
    ScrollTrigger.create({
      trigger: routeEl.closest('.pg'), start: 'top 40%', end: 'bottom 60%',
      onToggle: s => {
        if (!s.isActive || played) return;
        start(); if (!R) return; played = true;
        const run = () => R.play();
        R.ready ? (R.ready.then ? R.ready.then(run) : run()) : run();
      }
    });
  }

  /* ---------- live bits ---------- */
  const clock = $('.fids .clock');
  const tickClock = () => { if (clock) clock.textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }); };
  tickClock(); setInterval(tickClock, 15000);
  const cd = $$('.cd b');
  if (cd.length === 3) {
    let s = 6 * 3600 + 24 * 60 + 10;
    setInterval(() => { s = s > 0 ? s - 1 : 6 * 3600 + 24 * 60 + 10; cd[0].textContent = pad(s / 3600 | 0); cd[1].textContent = pad((s % 3600) / 60 | 0); cd[2].textContent = pad(s % 60); }, 1000);
  }

  /* ---------- keyboard: ↑ ↓ / PageUp PageDown / space jump frames ---------- */
  addEventListener('keydown', e => {
    if (!['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '].includes(e.key)) return;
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
  if (!reduce) gsap.fromTo('.loader svg > *', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.7, ease: EXPO, stagger: 0.14 });
  const finish = () => {
    gsap.to('.loader .ln i', { scaleX: 1, duration: 0.3 });
    gsap.to(loader, { yPercent: -100, duration: 1.1, ease: 'expo.inOut', delay: 0.45, onComplete: () => { loader.remove(); ScrollTrigger.refresh(); } });
    const iv = $('.p-intro video');
    if (iv) { if (!iv.src) { iv.src = iv.dataset.src; } gsap.delayedCall(0.9, () => iv.play().catch(() => {})); }
  };
  Promise.race([
    Promise.all([document.fonts.ready, ...imgs.map(i => i.complete ? 1 : new Promise(r => { i.onload = i.onerror = r; }).then(step))]),
    new Promise(r => setTimeout(r, 4500))
  ]).then(finish);
  addEventListener('load', () => ScrollTrigger.refresh());
})();
