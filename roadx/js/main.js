/* RoadX brand identity: page motion and players */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pages = $$('.pg'), TOTAL = pages.length, pad = n => String(n).padStart(2, '0'), EXPO = 'expo.out';
  gsap.registerPlugin(ScrollTrigger);

  /* an image that fails to load is hidden, never shown broken */
  const hide = i => { i.style.visibility = 'hidden'; };
  $$('img').forEach(i => { if (i.complete && !i.naturalWidth) hide(i); else i.addEventListener('error', () => hide(i)); });

  /* ---------- page header and side navigation ---------- */
  pages.forEach((p, i) => {
    if (i) p.insertAdjacentHTML('beforeend', `<div class="hd"><img src="assets/logo/roadx-logo-reverse.svg" alt=""><span>${p.dataset.sec}<b>${pad(i + 1)} / ${TOTAL}</b></span></div>`);
  });
  const nav = $('.nav');
  nav.innerHTML = pages.map((p, i) => `<a href="#${p.id}" aria-label="Page ${i + 1}, ${p.dataset.sec}"><i></i></a>`).join('');
  const ticks = $$('a', nav);
  pages.forEach((p, i) => ScrollTrigger.create({ trigger: p, start: 'top 55%', end: 'bottom 55%', onToggle: s => ticks[i].classList.toggle('on', s.isActive) }));
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => gsap.set('.prog i', { scaleX: s.progress }) });

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const go = t => lenis ? lenis.scrollTo(t, { duration: 1.4, easing: x => 1 - Math.pow(1 - x, 4) }) : t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  $$('a[href^="#f-"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (t) { e.preventDefault(); go(t); } }));

  /* ---------- headings split into letters ---------- */
  const splitEl = el => {
    el.setAttribute('aria-label', el.innerText.replace(/\s+/g, ' ').trim());
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(w => {
          if (!w) return;
          if (/^\s+$/.test(w)) { f.append(' '); return; }
          const ws = document.createElement('span'); ws.className = 'w'; ws.setAttribute('aria-hidden', 'true');
          [...w].forEach(ch => { const c = document.createElement('span'); c.className = 'c'; c.textContent = ch; ws.append(c); });
          f.append(ws);
        });
        n.replaceWith(f);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    });
    walk(el);
  };
  $$('.split').forEach(splitEl);

  /* ---------- reveals ---------- */
  const KINDS = {
    up: [{ opacity: 0, y: '2.6cqw' }, { opacity: 1, y: 0, duration: 1.1, ease: EXPO }],
    fade: [{ opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'power2.out' }],
    scale: [{ opacity: 0, scale: 0.84 }, { opacity: 1, scale: 1, duration: 1.2, ease: EXPO }],
    rise: [{ opacity: 1, clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.3, ease: 'expo.inOut' }],
    bar: [{ opacity: 1, scaleX: 0, transformOrigin: 'left' }, { scaleX: 1, duration: 1.5, ease: 'expo.inOut' }]
  };
  pages.forEach(p => {
    const items = $$('[data-r], .split', p);
    if (!items.length) return;
    if (reduce) { gsap.set(items, { opacity: 1 }); return; }
    const tl = gsap.timeline({ paused: true });
    items.forEach(el => {
      if (el.classList.contains('split')) tl.from($$('.c', el), { yPercent: 118, duration: 1.1, ease: EXPO, stagger: 0.014 }, '<0.05');
      else { const m = KINDS[el.dataset.r || 'up']; tl.fromTo(el, m[0], m[1], '<0.07'); }
    });
    ScrollTrigger.create({ trigger: p, start: 'top 70%', once: true, onEnter: () => tl.play() });
  });
  if (!reduce) $$('[data-par]').forEach(img => gsap.fromTo(img, { yPercent: -4, scale: 1.08 }, { yPercent: 4, scale: 1.08, ease: 'none', scrollTrigger: { trigger: img.closest('.pg'), start: 'top bottom', end: 'bottom top', scrub: true } }));

  /* ---------- the grid draws itself ---------- */
  const cg = $('svg.cg');
  if (cg && !reduce) {
    const draw = s => $$(s, cg), tl = gsap.timeline({ paused: true });
    draw('line, path, circle.ra').forEach(e => { e.style.strokeDasharray = 1; e.style.strokeDashoffset = 1; });
    gsap.set(draw('text, .dot, .sp'), { opacity: 0 }); gsap.set(draw('.gp'), { fillOpacity: 0 });
    tl.to(draw('.gr line'), { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', stagger: 0.006 }, 0)
      .to(draw('.gl line'), { strokeDashoffset: 0, duration: 1.1, ease: 'expo.inOut', stagger: 0.08 }, 0.5)
      .to(draw('.gp'), { strokeDashoffset: 0, duration: 1.9, ease: 'power2.inOut', stagger: 0.12 }, 0.8)
      .to(draw('.gp'), { fillOpacity: i => i > 3 ? 0.24 : 0.1, duration: 0.8 }, 2.4)
      .to(draw('.dmg line, .dmg path, .dmg circle.ra'), { strokeDashoffset: 0, duration: 0.8, ease: 'power2.out', stagger: 0.06 }, 2.2)
      .to(draw('text, .dot, .sp'), { opacity: 1, duration: 0.5, stagger: 0.03 }, 2.3)
      .set(draw('line, path, circle.ra'), { strokeDasharray: 'none' });
    ScrollTrigger.create({ trigger: cg.closest('.pg'), start: 'top 55%', once: true, onEnter: () => tl.play() });
  }
  /* ---------- the X: the near road drives over the far one ---------- */
  const bx = $('.xbig svg');
  if (bx && !reduce) {
    const tl = gsap.timeline({ paused: true });
    tl.from($('.bx-a1', bx), { x: -9, y: -12, opacity: 0, duration: 1, ease: EXPO }, 0.2).from($('.bx-a2', bx), { x: 9, y: 12, opacity: 0, duration: 1, ease: EXPO }, 0.2)
      .fromTo($('.bx-road', bx), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.5, ease: 'expo.inOut' }, 0.5);
    ScrollTrigger.create({ trigger: bx.closest('.pg'), start: 'top 55%', once: true, onEnter: () => tl.play() });
  }

  /* ---------- the slogan lights up letter by letter ---------- */
  const sl = $('.sgw svg');
  if (sl && !reduce) {
    const tl = gsap.timeline({ paused: true }), L = $$('.sl', sl);
    tl.from($$('.sgl', sl), { opacity: 0, duration: 0.9, ease: 'power2.out' }, 0.1)
      .from(L, { opacity: 0, duration: 0.3, stagger: 0.035, ease: 'none' }, 0.7)
      .fromTo(L, { fill: '#F27A3D' }, { fill: '#FFFFFF', duration: 0.9, stagger: 0.035, ease: 'power2.in' }, 0.7)
      .from($$('.sgd', sl), { opacity: 0, duration: 0.6, stagger: 0.05 }, 2);
    ScrollTrigger.create({ trigger: sl.closest('.pg'), start: 'top 55%', once: true, onEnter: () => tl.play() });
  }

  /* ---------- social profiles: one look and one cover type for every card; the looks take turns until someone chooses ---------- */
  const so = $('#f-social');
  if (so) {
    const LK = $$('[data-look]', so), CV = $$('[data-cover]', so), pics = $$('img[data-lk]', so);
    let look = 'night', cover = '1', auto = !reduce, seen = false;
    const show = () => {
      pics.forEach(i => i.classList.toggle('on', i.dataset.lk === look && (i.dataset.sg || cover) === cover));
      LK.forEach(b => { const on = b.dataset.look === look; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      CV.forEach(b => { const on = b.dataset.cover === cover; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    };
    LK.forEach(b => b.addEventListener('click', () => { look = b.dataset.look; auto = false; show(); }));
    CV.forEach(b => b.addEventListener('click', () => { cover = b.dataset.cover; auto = false; show(); }));
    ScrollTrigger.create({ trigger: so, start: 'top 50%', end: 'bottom 50%', onToggle: s => { seen = s.isActive; } });
    setInterval(() => { if (auto && seen && !document.hidden) { look = LK[(LK.findIndex(b => b.dataset.look === look) + 1) % LK.length].dataset.look; show(); } }, 3600);
    show();
  }

  /* ---------- colour codes copy on click ---------- */
  const toast = $('.toast'); let tt;
  const say = s => { toast.textContent = s; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 1600); };
  $$('[data-hex]').forEach(b => b.addEventListener('click', () => {
    const h = b.dataset.hex;
    (navigator.clipboard ? navigator.clipboard.writeText(h) : Promise.reject()).then(() => say(`${h} copied`), () => say(h));
  }));

  /* ---------- opening film ---------- */
  const open = $('#open'), txt = $$('[data-cv]');
  const playOpen = () => { if (reduce) return; open.currentTime = 0; open.play().catch(() => {}); };
  $('#replay').addEventListener('click', () => { open.currentTime = 0; open.play().catch(() => {}); });
  ScrollTrigger.create({ trigger: '#f-cover', start: 'top bottom', end: 'bottom top', onLeave: () => open.pause() });

  /* ---------- clips load and play only while their page is in view ---------- */
  $$('video[data-src]:not(#film video)').forEach(v => {
    if (reduce) return;
    const once = 'once' in v.dataset;
    ScrollTrigger.create({ trigger: v.closest('.pg'), start: 'top 65%', end: 'bottom 30%',
      onToggle: s => {
        if (!s.isActive) { v.pause(); return; }
        if (!v.src) v.src = v.dataset.src;
        if (!(once && v.ended)) v.play().catch(() => {});
      } });
    ScrollTrigger.create({ trigger: v.closest('.pg'), start: 'top 160%', once: true, onEnter: () => { if (!v.src) { v.preload = 'auto'; v.src = v.dataset.src; } } });
  });

  /* ---------- film player ---------- */
  const film = $('#film');
  if (film) {
    const v = $('video', film), fill = $('.fm-bar i', film), tm = $('.tm', film), bar = $('.fm-bar', film), btn = $('.fm-play', film);
    const glow = $('.fm-glow'), g = glow.getContext('2d'), mm = s => `${Math.floor(s / 60)}:${pad(Math.floor(s % 60))}`;
    const load = () => { if (!v.src) v.src = v.dataset.src; }, dur = () => v.duration || 8.5;
    const play = () => { load(); v.play().catch(() => {}); }, toggle = () => v.paused ? play() : v.pause();
    const sync = () => {
      film.classList.toggle('playing', !v.paused);
      btn.innerHTML = v.paused ? '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
    };
    const tick = () => { fill.style.width = (v.currentTime || 0) / dur() * 100 + '%'; tm.textContent = `${mm(v.currentTime || 0)} / ${mm(dur())}`; };
    let last = 0; const amb = t => { if (!v.paused && v.readyState >= 2 && t - last > 90) { last = t; g.drawImage(v, 0, 0, glow.width, glow.height); tick(); } requestAnimationFrame(amb); };
    requestAnimationFrame(amb);
    const im = new Image(); im.onload = () => g.drawImage(im, 0, 0, glow.width, glow.height); im.src = v.poster;
    btn.addEventListener('click', toggle); v.addEventListener('click', toggle);
    $('.fm-fs', film).addEventListener('click', () => { load(); (v.requestFullscreen || v.webkitEnterFullscreen || (() => {})).call(v); });
    bar.addEventListener('click', e => { load(); const r = bar.getBoundingClientRect(); v.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * dur(); tick(); });
    ['play', 'pause', 'ended'].forEach(n => v.addEventListener(n, sync)); v.addEventListener('timeupdate', tick); v.addEventListener('loadedmetadata', tick); sync(); tick();
    let held = false; btn.addEventListener('click', () => { held = v.paused; }); v.addEventListener('click', () => { held = v.paused; });
    ScrollTrigger.create({ trigger: film.closest('.pg'), start: 'top 55%', end: 'bottom 45%', onToggle: s => { if (s.isActive) { if (!held && !reduce && !v.ended) play(); } else v.pause(); } });
    $$('.sb [data-t]').forEach(b => b.addEventListener('click', () => { load(); const t = +b.dataset.t, seek = () => { v.currentTime = t; play(); }; v.readyState >= 1 ? seek() : v.addEventListener('loadedmetadata', seek, { once: true }); }));
    if (!reduce) gsap.fromTo('.fm-scr', { rotateX: 16, scale: 0.9 }, { rotateX: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: film.closest('.pg'), start: 'top bottom', end: 'top 20%', scrub: true } });
  }

  /* ---------- keyboard: arrows, page keys and space move one page ---------- */
  addEventListener('keydown', e => {
    if (!['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '].includes(e.key)) return;
    if (e.key === ' ' && e.target.closest && e.target.closest('button, a')) return;   // space still presses a focused button
    const y = scrollY + innerHeight * 0.3, cur = pages.findIndex(p => p.offsetTop + p.offsetHeight > y);
    e.preventDefault(); go(pages[(e.key === 'ArrowUp' || e.key === 'PageUp') ? Math.max(0, cur - 1) : Math.min(TOTAL - 1, cur + 1)]);
  });

  /* ---------- loader: the X fills with light, then the film starts ---------- */
  const loader = $('#loader'), lfr = $('#lfr'), st = { v: 0 };
  const fillTo = v => gsap.to(st, { v, duration: 0.6, ease: 'power2.out', onUpdate: () => lfr.setAttribute('width', st.v * 84) });
  if (!reduce) gsap.set(txt, { opacity: 0, y: 14 });
  fillTo(0.55);
  const ready = new Promise(r => { if (open.readyState >= 4) r(); else { open.addEventListener('canplaythrough', r, { once: true }); open.addEventListener('error', r, { once: true }); } });
  Promise.race([Promise.all([document.fonts.ready, ready]), new Promise(r => setTimeout(r, 6000))]).then(() => {
    fillTo(1);
    gsap.to(loader, { opacity: 0, duration: 0.7, delay: 0.7, ease: 'power2.inOut', onComplete: () => { loader.remove(); ScrollTrigger.refresh(); } });
    gsap.delayedCall(0.8, () => { if (scrollY < innerHeight) playOpen(); });
    if (!reduce) gsap.to(txt, { opacity: 1, y: 0, duration: 1.2, ease: EXPO, stagger: 0.12, delay: 1.6 });
  });
  addEventListener('load', () => ScrollTrigger.refresh());
  window.rxReady = true;
})();
