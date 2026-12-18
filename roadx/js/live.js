/* RoadX Glass in the browser: facets lit by a moving light, with glowing roads between them */
(() => {
  const cv = document.getElementById('live'); if (!cv) return;
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false }) || cv.getContext('webgl', { antialias: false, alpha: false });
  const fallback = () => { const i = new Image(); i.src = 'assets/img/level-2.webp'; i.className = 'full'; i.style.objectFit = 'contain'; i.alt = 'RoadX Glass logo'; cv.replaceWith(i); };
  if (!gl) { fallback(); return; }
  const BOX = [290.497, 48], PAD = 14, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LIGHTS = { copper: [[122, 36, 8], [242, 104, 42], [255, 206, 156]], emerald: [[4, 64, 31], [23, 201, 100], [190, 255, 218]], ice: [[11, 46, 102], [58, 160, 255], [214, 236, 255]], platinum: [[58, 61, 68], [201, 206, 214], [255, 255, 255]] };

  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;
uniform sampler2D N,G;uniform vec2 R,L,A;uniform vec3 C0,C1,C2,W;uniform float T,V,U;
const vec2 BX=vec2(290.497,48.),PD=vec2(14.);
vec3 ramp(float x){x=clamp(x,0.,1.);return x<.3?C0*(x/.3):x<.7?mix(C0,C1,(x-.3)/.4):mix(C1,C2,(x-.7)/.3);}
float inb(vec2 u){vec2 s=step(vec2(0.),u)*step(u,vec2(1.));return s.x*s.y;}
vec4 tn(vec2 u){return texture2D(N,u);} vec4 tg(vec2 u){return texture2D(G,u)*inb(u);}
vec2 toUv(vec2 p){return (p+BX*.5+PD)/(BX+2.*PD);}
float wave(vec2 p){float d=length(p-W.xy)-W.z;return exp(-d*d/420.)*step(.01,W.z);}
float boost(vec2 p){vec2 q=(p-L)/vec2(62.,44.);return V*(.72+.10*sin(T*.9+p.x*.035))+V*.95*exp(-dot(q,q))+2.4*wave(p);}
vec3 shade(vec2 p,vec3 v,out float sil){
  vec2 uv=toUv(p);vec4 a=tn(uv),g=tg(uv);sil=g.b;
  vec2 lean=a.rg*2.-1.;vec3 n=normalize(vec3(lean*1.55,1.));
  vec3 ld=vec3(L-p,30.);float dd=dot(ld,ld);ld/=sqrt(dd);float att=1./(1.+dd/2600.);
  vec3 h=normalize(ld+v);float nh=max(dot(n,h),0.),df=max(dot(n,ld),0.);
  vec3 r=reflect(-v,n);
  // two soft studio bands that travel with the light
  float bx=L.x*.0022,b1=smoothstep(.20,.0,abs(r.x+r.y*.45-bx-.17)),b2=smoothstep(.10,.0,abs(r.x-r.y*.3-bx+.30));
  float rim=smoothstep(.86,.97,a.b),tone=clamp(a.b/.78,0.,1.);
  vec3 base=mix(vec3(.018,.027,.042),vec3(.135,.210,.305),tone);
  vec3 c=base*(.50+2.1*df*att)+vec3(.80,.88,1.)*(b1*.17+b2*.09)*(.35+.65*tone)+vec3(1.,.93,.86)*(pow(nh,160.)*1.1+pow(nh,18.)*.16)*att;
  vec3 m=vec3(.24,.27,.32)+vec3(.62,.68,.76)*(b1*.6+b2*.4)+vec3(1.,.94,.88)*pow(nh,22.)*1.15*att;
  c=mix(c,m,rim);
  // roads sit below the glass, so they slide a little when the logo tilts
  vec2 dp=p-v.xy*3.2;vec4 s=tg(toUv(dp));float k=boost(p);
  float e=s.r*k;c+=ramp(.16+e*.82)*smoothstep(.02,.35,s.r)*(.55+e*1.35)*(1.-rim);
  c+=ramp(.45+.3*s.g)*s.g*s.g*.62*k*(1.-.55*rim);
  return c;}
void main(){
  vec2 q=(gl_FragCoord.xy-R*.5)/U; q.y-=6.;
  // a camera 420 units away looks at a plate that leans with the pointer
  vec3 ro=vec3(0.,0.,420.),rd=normalize(vec3(q,-420.));
  float cx=cos(A.x),sx=sin(A.x),cy=cos(A.y),sy=sin(A.y);
  vec3 ex=vec3(cy,0.,-sy),ey=vec3(sx*sy,cx,sx*cy),ez=cross(ex,ey);
  float t=-dot(ro,ez)/dot(rd,ez);vec3 hp=ro+rd*t;vec2 p=vec2(dot(hp,ex),dot(hp,ey));
  vec3 v=normalize(vec3(dot(-rd,ex),dot(-rd,ey),dot(-rd,ez)));
  vec3 bg=vec3(.0353,.0392,.0510);vec2 f=(p-L)/vec2(150.,90.);bg+=vec3(.020,.026,.036)*exp(-dot(f,f));
  // glow on the wall behind
  vec4 w=tg(toUv(p-v.xy*9.));vec3 c=bg+ramp(.5)*w.g*w.g*.30*boost(p);
  // reflection on a dark floor
  float fy=-27.5;if(p.y<fy){vec2 m=vec2(p.x,2.*fy-p.y);float dq=(fy-p.y);float s;vec3 rf=vec3(0.);float j=fract(sin(dot(gl_FragCoord.xy,vec2(41.31,289.17)))*24634.63);
    for(int i=0;i<7;i++){float o=(float(i)+j-3.5)*(.14+dq*.060);vec3 k=shade(m+vec2(o,o*1.3),v,s);rf+=k*s;}
    c+=rf/7.*.40*exp(-dq*.050);}
  float sil;vec3 l=shade(p,v,sil);c=mix(c,l,sil);
  c=c/(1.+.18*max(max(c.r,c.g),c.b)*step(1.,max(max(c.r,c.g),c.b)));
  float gr=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+T)*43758.5453);
  gl_FragColor=vec4(c+(gr-.5)*.012,1.);}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  let pr;
  try { pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); }
  catch (e) { console.error('live glass', e); fallback(); return; }
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  const u = {}; ['N', 'G', 'R', 'L', 'A', 'C0', 'C1', 'C2', 'W', 'T', 'V', 'U'].forEach(n => u[n] = gl.getUniformLocation(pr, n));
  let loaded = 0;
  const tex = (unit, src) => { const im = new Image(); im.onload = () => {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); const two = 'WebGL2RenderingContext' in window && gl instanceof WebGL2RenderingContext;
    if (two) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, two ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); loaded++; kick(); }; im.src = src; };
  gl.uniform1i(u.N, 0); gl.uniform1i(u.G, 1);

  const S = { lx: -60, ly: 18, tx: -60, ty: 18, ax: 0, ay: 0, lv: 1, tv: 1, wr: 0, wx: 0, wy: 0, c: LIGHTS.copper.map(c => c.slice()), goal: LIGHTS.copper, idle: true, scale: 5 };
  const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.6), w = Math.round(r.width * d), h = Math.round(r.height * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } S.scale = w / 372; };
  const unit = e => { const r = cv.getBoundingClientRect(), k = r.width / 372; return [(e.clientX - r.left - r.width / 2) / k, -(e.clientY - r.top - r.height / 2) / k - 6]; };
  let idleT; const wake = () => { S.idle = false; clearTimeout(idleT); idleT = setTimeout(() => { S.idle = true; }, 2600); };
  const pgEl = cv.closest('.pg');
  pgEl.addEventListener('pointermove', e => { [S.tx, S.ty] = unit(e); wake(); kick(); });
  const ignite = (x, y) => { S.wx = x; S.wy = y; S.wr = 0.02; kick(); };
  cv.addEventListener('click', e => { const p = unit(e); [S.tx, S.ty] = p; wake(); ignite(...p); });
  const pick = (sel, fn) => { const bs = [...document.querySelectorAll(sel)]; bs.forEach(b => b.addEventListener('click', () => { bs.forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); fn(b); kick(); })); bs.forEach(b => b.setAttribute('aria-pressed', b.classList.contains('on'))); };
  pick('[data-l]', b => { S.goal = LIGHTS[b.dataset.l]; ignite(0, 0); });
  pick('[data-v]', b => { S.tv = +b.dataset.v; if (S.tv > 1.5) ignite(0, 0); });

  let on = false, raf = 0, t0 = 0;
  const mixTo = (a, b, k) => a + (b - a) * k;
  const frame = t => {
    raf = 0; const dt = Math.min(50, t - (t0 || t)) / 16.67; t0 = t; size();
    if (S.idle && !reduce) { S.tx = Math.sin(t * 0.00042) * 118; S.ty = Math.sin(t * 0.00071) * 20 + 6; }
    const k = 1 - Math.pow(0.9, dt); S.lx = mixTo(S.lx, S.tx, k); S.ly = mixTo(S.ly, S.ty, k); S.lv = mixTo(S.lv, S.tv, k);
    S.ax = mixTo(S.ax, -S.ly / 105 * 0.20, k * 0.7); S.ay = mixTo(S.ay, S.lx / 186 * 0.24, k * 0.7);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) S.c[i][j] = mixTo(S.c[i][j], S.goal[i][j], k);
    if (S.wr > 0) { S.wr += dt * 4.6; if (S.wr > 420) S.wr = 0; }
    gl.uniform2f(u.R, cv.width, cv.height); gl.uniform2f(u.L, S.lx, S.ly); gl.uniform2f(u.A, S.ax, S.ay); gl.uniform3f(u.W, S.wx, S.wy, S.wr); gl.uniform1f(u.T, t / 1000 % 1000); gl.uniform1f(u.V, S.lv); gl.uniform1f(u.U, S.scale);
    ['C0', 'C1', 'C2'].forEach((n, i) => gl.uniform3f(u[n], ...S.c[i].map(x => x / 255)));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (on && (!reduce || S.wr > 0 || Math.abs(S.lx - S.tx) > 0.3)) raf = requestAnimationFrame(frame);
  };
  function kick() { if (on && loaded === 2 && !raf) { t0 = 0; raf = requestAnimationFrame(frame); } }
  let first = true;
  new IntersectionObserver(es => { on = es[0].isIntersecting; if (on && first) { first = false; tex(0, 'assets/live/word-n.png'); tex(1, 'assets/live/word-l.png'); setTimeout(() => ignite(0, 0), 900); } kick(); }, { rootMargin: '10% 0px' }).observe(cv);
  addEventListener('resize', kick);
})();
