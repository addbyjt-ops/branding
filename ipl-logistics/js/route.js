/* IPL Logistics — Kochi → Lakshadweep route animation (MapLibre GL + OpenFreeMap tiles) */
(() => {
  const STYLE = 'https://tiles.openfreemap.org/styles/liberty';
  const C = { teal: '#006991', blue: '#00A2DC', yel: '#EFAD00', navy: '#0B2233', lag: '#2FD6C0',
    land: '#D3F6EC', land2: '#B5EEDD', bld: '#9ADFCC', sea0: '#0A4C8C', sea1: '#1488D3' };

  /* real geometry, traced from OpenStreetMap data */
  const OFFICE = [76.26618, 9.96172];
  const VAN = [OFFICE, [76.26672, 9.96177], [76.26714, 9.96057], [76.26774, 9.95862], [76.2684, 9.95642],
    [76.26845, 9.95521], [76.26844, 9.95363], [76.26846, 9.9488], [76.26795, 9.94879], [76.267, 9.94878],
    [76.26693, 9.94884], [76.26692, 9.94954], [76.26672, 9.94958]];
  const BERTH = [76.26605, 9.94985];
  const HARBOUR = [BERTH, [76.2648, 9.9522], [76.26234, 9.95576], [76.26121, 9.96165], [76.25912, 9.96666],
    [76.25561, 9.97011], [76.24926, 9.9724], [76.24478, 9.97195], [76.24029, 9.97181], [76.2246, 9.97379],
    [76.21339, 9.97453], [76.15, 9.985]];
  const KAV = [72.6395, 10.5672], KAV_ANCH = [72.6645, 10.5655];
  const KAL = [73.6445, 10.0755], KAL_ANCH = [73.6262, 10.0905];
  const SEA = [[76.15, 9.985], [75.4, 10.12], [74.3, 10.33], [73.3, 10.5], KAV_ANCH];
  const HOP = [KAV_ANCH, [72.95, 10.42], [73.3, 10.24], KAL_ANCH];
  const ISLANDS = [
    ['Kavaratti', 72.6395, 10.5672, 1], ['Kalpeni', 73.6445, 10.0755, 1], ['Agatti', 72.1888, 10.8583],
    ['Amini', 72.7306, 11.1233], ['Androth', 73.6747, 10.8178], ['Kadmat', 72.7861, 11.2256],
    ['Kiltan', 73.0, 11.4861], ['Chetlat', 72.7111, 11.6944], ['Bitra', 72.1833, 11.6], ['Minicoy', 73.0458, 8.2833]];

  /* geo helpers */
  const R = 6371;
  const rad = d => d * Math.PI / 180;
  const hav = (a, b) => { const dLa = rad(b[1] - a[1]), dLo = rad(b[0] - a[0]);
    const h = Math.sin(dLa / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dLo / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h)); };
  const brg = (a, b) => { const y = Math.sin(rad(b[0] - a[0])) * Math.cos(rad(b[1]));
    const x = Math.cos(rad(a[1])) * Math.sin(rad(b[1])) - Math.sin(rad(a[1])) * Math.cos(rad(b[1])) * Math.cos(rad(b[0] - a[0]));
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360; };
  function line(pts) {
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + hav(pts[i - 1], pts[i]));
    const len = cum[cum.length - 1];
    return { pts, len, at(t) {
      const d = Math.min(Math.max(t, 0), 1) * len; let i = 1; while (i < pts.length - 1 && cum[i] < d) i++;
      const a = pts[i - 1], b = pts[i], f = (d - cum[i - 1]) / Math.max(cum[i] - cum[i - 1], 1e-9);
      const p = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      return { p, hd: brg(a, b), sub: [...pts.slice(0, i), p] };
    } };
  }
  const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  const angLerp = (a, b, f) => a + ((((b - a) % 360) + 540) % 360 - 180) * f;
  const fc = coords => ({ type: 'Feature', geometry: { type: 'LineString', coordinates: coords } });

  /* top-down tokens */
  const VAN_SVG = `<svg viewBox="0 0 40 80"><defs><filter id="vs" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#04131d" flood-opacity=".45"/></filter></defs><g filter="url(#vs)"><rect x="3" y="2" width="34" height="76" rx="7" fill="#fff"/><rect x="3" y="2" width="34" height="20" rx="7" fill="${C.teal}"/><rect x="7" y="7" width="26" height="9" rx="3" fill="${C.navy}"/><rect x="3" y="26" width="34" height="5" fill="${C.blue}"/><rect x="9" y="36" width="5" height="28" rx="1.5" fill="${C.teal}"/><path d="M17 36h12a9 9 0 0 1 0 18h-3a9 9 0 0 1-9-9z" fill="${C.blue}"/><rect x="17" y="57" width="10" height="7" rx="3.5" fill="${C.yel}"/></g></svg>`;
  const SHIP_SVG = `<svg viewBox="0 0 60 160"><defs><filter id="ss" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#021627" flood-opacity=".5"/></filter></defs><g filter="url(#ss)"><path d="M30 2C44 18 54 40 54 62v84a10 10 0 0 1-10 10H16a10 10 0 0 1-10-10V62C6 40 16 18 30 2z" fill="#F6FBFF"/><path d="M30 10c10 12 17 30 18 46H12c1-16 8-34 18-46z" fill="${C.navy}" opacity=".12"/>${[0,1,2,3,4].map(r=>[0,1,2].map(c=>`<rect x="${12+c*12.4}" y="${58+r*13}" width="11" height="11.5" rx="1.6" fill="${[C.teal,C.blue,C.yel][(r+c)%3]}"/>`).join('')).join('')}<rect x="12" y="126" width="36" height="22" rx="3" fill="${C.navy}"/><rect x="16" y="130" width="28" height="5" rx="1.5" fill="${C.lag}"/></g></svg>`;

  const STEPS = [
    ['01', 'IPL garage', 'Willingdon Island, Kochi', 'Parcels are received, weighed and given a 100 × 50 mm QR sticker.'],
    ['02', 'On the road', 'Indira Gandhi Road', 'The IPL van runs the short hop to the Lakshadweep wharf.'],
    ['03', 'Ship loading', 'Lakshadweep Passenger Terminal', 'Each sticker is scanned OUT as it goes on board.'],
    ['04', 'Departure', 'Mattancherry channel → harbour mouth', 'Out between Fort Kochi and Vypin into the Arabian Sea.'],
    ['05', 'Open sea', 'Arabian Sea', 'Roughly 400 km of open water to the islands.'],
    ['06', 'Kavaratti', 'Capital of Lakshadweep', 'Island partner scans every parcel IN and starts doorstep delivery.'],
    ['07', 'Kalpeni', 'Next island on the run', 'The same scan-in, same promise: Better. Safer. Faster.'],
    ['08', 'The network', 'Kochi + 10 inhabited islands', 'One route board for every island IPL serves.']
  ];

  function restyle(map) {
    const st = map.getStyle();
    for (const l of st.layers) {
      const id = l.id, set = (k, v) => { try { map.setPaintProperty(id, k, v); } catch (e) {} };
      const hide = () => map.setLayoutProperty(id, 'visibility', 'none');
      if (id === 'background') set('background-color', C.land);
      else if (id === 'natural_earth') hide();
      else if (id === 'water') set('fill-color', ['interpolate', ['linear'], ['zoom'], 4, C.sea0, 9, '#0F6FB8', 14, C.sea1]);
      else if (/^waterway/.test(id) && l.type === 'line') set('line-color', C.sea1);
      else if (/^(park|landcover|landuse)/.test(id) && l.type === 'fill') { set('fill-color', id === 'landcover_sand' ? '#F3EEDC' : C.land2); set('fill-opacity', .7); }
      else if (/outline/.test(id) && l.type === 'line') set('line-color', '#93DCC6');
      else if (id === 'building') set('fill-color', C.bld);
      else if (id === 'building-3d') { set('fill-extrusion-color', ['interpolate', ['linear'], ['get', 'render_height'], 0, '#A5E5D3', 40, '#6FCDB6']); set('fill-extrusion-opacity', .92); }
      else if (/^aeroway/.test(id)) l.type === 'fill' ? set('fill-color', '#BDEFE1') : set('line-color', '#fff');
      else if (/rail|one_way|shield|^poi|^airport|label_other|boundary_disputed/.test(id)) hide();
      else if (/casing/.test(id)) set('line-color', '#7FD0BB');
      else if (l.type === 'line' && /^(road|bridge|tunnel)/.test(id)) set('line-color', /motorway|trunk|primary/.test(id) ? '#FFFFFF' : '#F4FFFB');
      else if (/^boundary/.test(id)) set('line-color', '#4FB49E');
      else if (l.type === 'symbol') {
        const water = /water/.test(id);
        set('text-color', water ? '#DDF3FF' : C.navy); set('text-halo-color', water ? 'rgba(10,76,140,.8)' : 'rgba(255,255,255,.85)');
      }
    }
  }

  const afterWater = map => { const L = map.getStyle().layers; return L[L.findIndex(l => l.id === 'water') + 1].id; };

  function addLayers(map) {
    map.addSource('lagoon', { type: 'geojson', data: { type: 'FeatureCollection', features: ISLANDS.map(i => ({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [i[1], i[2]] } })) } });
    map.addLayer({ id: 'lagoon-glow', type: 'circle', source: 'lagoon', paint: {
      'circle-color': C.lag, 'circle-blur': 1, 'circle-opacity': ['interpolate', ['linear'], ['zoom'], 5, .85, 10, .55, 13, .25],
      'circle-radius': ['interpolate', ['exponential', 2], ['zoom'], 5, 7, 10, 120, 13, 900] } }, afterWater(map));

    const empty = { type: 'FeatureCollection', features: [] };
    ['plan', 'done', 'net'].forEach(s => map.addSource(s, { type: 'geojson', data: empty, lineMetrics: true }));
    map.addLayer({ id: 'net', type: 'line', source: 'net', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#FFFFFF', 'line-opacity': .75, 'line-width': 1.6, 'line-dasharray': [1, 2.2] } });
    map.addLayer({ id: 'plan', type: 'line', source: 'plan', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#FFFFFF', 'line-opacity': .9, 'line-width': ['interpolate', ['linear'], ['zoom'], 6, 2, 16, 5], 'line-dasharray': [.6, 1.6] } });
    map.addLayer({ id: 'done-glow', type: 'line', source: 'done', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': C.yel, 'line-opacity': .35, 'line-blur': 6, 'line-width': ['interpolate', ['linear'], ['zoom'], 6, 10, 16, 22] } });
    map.addLayer({ id: 'done', type: 'line', source: 'done', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': C.yel, 'line-width': ['interpolate', ['linear'], ['zoom'], 6, 3.2, 16, 8] } });

    map.addSource('isl', { type: 'geojson', data: { type: 'FeatureCollection', features: ISLANDS.map(i => ({ type: 'Feature', properties: { n: i[0], k: i[3] || 0 }, geometry: { type: 'Point', coordinates: [i[1], i[2]] } })) } });
    map.addLayer({ id: 'isl-dot', type: 'circle', source: 'isl', maxzoom: 10.5, paint: { 'circle-radius': ['case', ['==', ['get', 'k'], 1], 6, 4], 'circle-color': ['case', ['==', ['get', 'k'], 1], C.yel, '#FFFFFF'], 'circle-stroke-color': C.navy, 'circle-stroke-width': 2 } });
    map.addLayer({ id: 'isl-lab', type: 'symbol', source: 'isl', maxzoom: 10.5, layout: { 'text-field': ['get', 'n'], 'text-font': ['Noto Sans Bold'], 'text-size': ['case', ['==', ['get', 'k'], 1], 15, 12], 'text-offset': [0, 1.2], 'text-anchor': 'top', 'text-allow-overlap': true }, paint: { 'text-color': '#FFFFFF', 'text-halo-color': 'rgba(11,34,51,.85)', 'text-halo-width': 1.6 } });
  }

  function build(root) {
    root.classList.add('rt');
    root.innerHTML = `
      <div class="rt-map"></div>
      <div class="rt-vig"></div>
      <div class="rt-top"><span class="rt-live"><i></i>Live route</span><b>Kochi → Lakshadweep</b></div>
      <ol class="rt-steps">${STEPS.map(s => `<li><em>${s[0]}</em>${s[1]}</li>`).join('')}</ol>
      <div class="rt-card"><em class="rt-n">01</em><div><b class="rt-t"></b><span class="rt-s"></span><p class="rt-d"></p></div></div>
      <div class="rt-stats"><div><small>Distance</small><b class="rt-km">0</b><i>km</i></div><div><small>Parcels</small><b class="rt-pc">0</b></div><div><small>Status</small><b class="rt-st">Received</b></div></div>
      <div class="rt-bar"><i></i></div>
      <button class="rt-play" type="button" aria-label="Replay route"><svg viewBox="0 0 24 24"><path d="M12 5V2L7 6l5 4V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z"/></svg><span>Replay</span></button>
      <div class="rt-boxes"></div>
      <div class="rt-fail"><b>Map needs a connection</b><span>The live route map loads OpenStreetMap tiles. Connect to the internet and reload.</span></div>`;
    return root;
  }

  window.IPLRoute = function (root, opts = {}) {
    if (!window.maplibregl) { root.classList.add('rt-off'); return null; }
    build(root);
    const q = s => root.querySelector(s);
    const map = new maplibregl.Map({ container: q('.rt-map'), style: STYLE, center: OFFICE, zoom: 13.6, pitch: 0, bearing: 0,
      interactive: false, attributionControl: { compact: true }, fadeDuration: 0, maxPitch: 75, preserveDrawingBuffer: !!opts.capture });
    root._map = map;
    let ready = false, run = 0, paused = true;
    const failT = setTimeout(() => { if (!ready) root.classList.add('rt-off'); }, 15000);

    const vanEl = document.createElement('div'); vanEl.className = 'rt-van'; vanEl.innerHTML = VAN_SVG;
    const shipEl = document.createElement('div'); shipEl.className = 'rt-ship'; shipEl.innerHTML = SHIP_SVG;
    const hqEl = document.createElement('div'); hqEl.className = 'rt-hq'; hqEl.innerHTML = `<i></i><img src="${opts.mark || 'assets/logo/mark.svg'}" alt=""><span>IPL Logistics HQ</span>`;
    const van = new maplibregl.Marker({ element: vanEl, rotationAlignment: 'map', pitchAlignment: 'map' }).setLngLat(OFFICE);
    const ship = new maplibregl.Marker({ element: shipEl, rotationAlignment: 'map', pitchAlignment: 'map' }).setLngLat(BERTH);
    const hq = new maplibregl.Marker({ element: hqEl, anchor: 'bottom' }).setLngLat(OFFICE);

    const setData = (s, coords) => map.getSource(s).setData(coords ? fc(coords) : { type: 'FeatureCollection', features: [] });
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const alive = id => id === run;
    const fly = (o, id) => new Promise(res => { if (!alive(id)) return res(); map.flyTo({ ...o, essential: true }); map.once('moveend', res); });
    let done = [];
    const ui = (i, extra = {}) => {
      const s = STEPS[i]; q('.rt-n').textContent = s[0]; q('.rt-t').textContent = s[1]; q('.rt-s').textContent = s[2]; q('.rt-d').textContent = s[3];
      root.querySelectorAll('.rt-steps li').forEach((li, k) => { li.classList.toggle('on', k === i); li.classList.toggle('ok', k < i); });
      q('.rt-bar i').style.transform = `scaleX(${(i + 1) / STEPS.length})`;
      if (extra.st) q('.rt-st').textContent = extra.st;
      const c = q('.rt-card'); c.classList.remove('in'); void c.offsetWidth; c.classList.add('in');
    };
    const km = v => q('.rt-km').textContent = Math.round(v).toLocaleString('en-IN');
    const pcs = v => q('.rt-pc').textContent = Math.round(v).toLocaleString('en-IN');

    function anim(dur, fn, id) {
      return new Promise(res => { const t0 = performance.now();
        const tick = now => { if (!alive(id)) return res(); const t = Math.min((now - t0) / dur, 1); fn(t); if (t < 1) requestAnimationFrame(tick); else res(); };
        requestAnimationFrame(tick); });
    }

    function boxes(fromLL, toLL, n, id) {
      const layer = q('.rt-boxes'); const a = map.project(fromLL), b = map.project(toLL);
      for (let k = 0; k < n; k++) {
        const el = document.createElement('i'); layer.appendChild(el);
        const dx = b.x - a.x, dy = b.y - a.y;
        el.animate([{ transform: `translate(${a.x}px,${a.y}px) scale(.4)`, opacity: 0 },
          { transform: `translate(${a.x + dx * .5}px,${a.y + dy * .5 - 70}px) scale(1)`, opacity: 1, offset: .5 },
          { transform: `translate(${b.x}px,${b.y}px) scale(.5)`, opacity: 0 }],
          { duration: 900, delay: k * 140, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'both' }).onfinish = () => el.remove();
      }
    }

    async function play() {
      const id = ++run; paused = false; root.classList.add('rt-run');
      let total = 0; done = [];
      setData('done'); setData('plan', [...VAN, ...HARBOUR, ...SEA.slice(1), ...HOP.slice(1)]); setData('net');
      ship.remove(); van.setLngLat(OFFICE).setRotation(brg(VAN[0], VAN[1])).addTo(map); hq.addTo(map);
      km(0); pcs(0); q('.rt-st').textContent = 'Received';
      map.jumpTo({ center: OFFICE, zoom: 14.2, pitch: 0, bearing: 0 });

      ui(0, { st: 'Received' });
      await fly({ center: OFFICE, zoom: 17.3, pitch: 62, bearing: 160, duration: 3200 }, id);
      await anim(1400, t => pcs(248 * ease(t)), id);

      ui(1, { st: 'Out for port' });
      const v = line(VAN); let b = map.getBearing();
      await anim(7600, t => { const e = ease(t), r = v.at(e);
        van.setLngLat(r.p).setRotation(r.hd); b = angLerp(b, r.hd, .05);
        map.jumpTo({ center: r.p, bearing: b, zoom: 17.3 - .3 * Math.sin(Math.PI * e), pitch: 64 });
        setData('done', r.sub); km(v.len * e); }, id);
      total = v.len; done = [...VAN];

      ui(2, { st: 'Loading' });
      ship.setLngLat(BERTH).setRotation(brg(HARBOUR[0], HARBOUR[1])).addTo(map);
      shipEl.classList.remove('pop'); void shipEl.offsetWidth; shipEl.classList.add('pop');
      await fly({ center: [76.2664, 9.9497], zoom: 17.6, pitch: 58, bearing: 250, duration: 2200 }, id);
      boxes(VAN[VAN.length - 1], BERTH, 9, id); await wait(2200);
      van.remove(); hq.remove();

      ui(3, { st: 'Sailed' });
      const h = line(HARBOUR); b = map.getBearing();
      await anim(9000, t => { const e = ease(t), r = h.at(e);
        ship.setLngLat(r.p).setRotation(r.hd); b = angLerp(b, r.hd, .04);
        map.jumpTo({ center: r.p, bearing: b, zoom: 16.4 - 3 * e, pitch: 58 - 18 * e });
        setData('done', [...done, ...r.sub]); km(total + h.len * e); }, id);
      total += h.len; done = [...done, ...HARBOUR];

      ui(4, { st: 'At sea' });
      await fly({ center: [74.45, 10.3], zoom: 6.75, pitch: 28, bearing: -8, duration: 3800, curve: 1.6 }, id);
      const s = line(SEA);
      await anim(9000, t => { const e = ease(t), r = s.at(e); ship.setLngLat(r.p).setRotation(r.hd);
        setData('done', [...done, ...r.sub]); km(total + s.len * e); }, id);
      total += s.len; done = [...done, ...SEA];

      ui(5, { st: 'Arrived · Kavaratti' });
      await fly({ center: [72.646, 10.562], zoom: 13.1, pitch: 56, bearing: -24, duration: 4200, curve: 1.5 }, id);
      boxes(KAV_ANCH, KAV, 7, id); await wait(2600);

      ui(6, { st: 'Sailing · Kalpeni' });
      await fly({ center: [73.15, 10.33], zoom: 8.3, pitch: 30, bearing: 0, duration: 2800 }, id);
      const k = line(HOP);
      await anim(5200, t => { const e = ease(t), r = k.at(e); ship.setLngLat(r.p).setRotation(r.hd);
        setData('done', [...done, ...r.sub]); km(total + k.len * e); }, id);
      total += k.len; done = [...done, ...HOP];
      await fly({ center: [73.638, 10.082], zoom: 13.1, pitch: 54, bearing: 18, duration: 3600, curve: 1.4 }, id);
      boxes(KAL_ANCH, KAL, 7, id); await wait(2400);

      ui(7, { st: 'Delivered' });
      ship.remove();
      setData('net'); map.getSource('net').setData({ type: 'FeatureCollection', features: ISLANDS.map(i => fc([[76.15, 9.985], [i[1], i[2]]])) });
      await fly({ center: [74.2, 10.0], zoom: 6.15, pitch: 0, bearing: 0, duration: 4200, curve: 1.5 }, id);
      if (alive(id)) { root.classList.remove('rt-run'); root.classList.add('rt-end'); paused = true; root.dispatchEvent(new Event('routeend')); }
    }

    map.on('load', () => {
      ready = true; clearTimeout(failT); restyle(map); addLayers(map); root.classList.add('rt-ok');
      if (opts.autoplay) play();
    });
    q('.rt-play').addEventListener('click', () => { root.classList.remove('rt-end'); play(); });
    return { map, play: () => ready ? play() : map.once('load', play), stop: () => { run++; }, get ready() { return ready; } };
  };
})();
