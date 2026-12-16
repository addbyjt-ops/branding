/* KAIROX cover — real-time 3D Kick mark */
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/jsm/RoomEnvironment.js';

const canvas = document.getElementById('hero3d');
if (canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 100);
  camera.position.set(0, 0, 13);

  /* mark geometry: same 100-unit drawing as the SVG, sheared 12° */
  const SK = 0.2126;
  const pt = (x, y) => new THREE.Vector2(x + (100 - y) * SK - 50, 50 - y);   // y down → up, centred
  const shapeOf = pts => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(...pt(x, y).toArray()) : s.moveTo(...pt(x, y).toArray())); s.closePath(); return s; };
  const stem = shapeOf([[0, 0], [22, 0], [22, 100], [0, 100]]);
  const chev = shapeOf([[28, 0], [60, 0], [100, 50], [60, 100], [28, 100], [68, 50]]);
  const extrude = { depth: 26, bevelEnabled: true, bevelThickness: 2.2, bevelSize: 1.6, bevelSegments: 6, curveSegments: 4 };

  const volt = new THREE.MeshPhysicalMaterial({ color: 0xc8ff2e, metalness: 0.55, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, emissive: 0x3a5a00, emissiveIntensity: 0.25 });
  const dark = new THREE.MeshPhysicalMaterial({ color: 0x15171b, metalness: 0.9, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15 });

  const logo = new THREE.Group();
  const gStem = new THREE.ExtrudeGeometry(stem, extrude); gStem.translate(0, 0, -13);
  const gChev = new THREE.ExtrudeGeometry(chev, extrude); gChev.translate(0, 0, -13);
  const mStem = new THREE.Mesh(gStem, [dark, dark]);
  const mChev = new THREE.Mesh(gChev, [volt, dark]);
  logo.add(mStem, mChev);
  logo.scale.setScalar(0.031);
  scene.add(logo);

  /* rim + key light */
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-4, 5, 6); scene.add(key);
  const rim = new THREE.PointLight(0xc8ff2e, 60, 30); rim.position.set(4, -1, -3); scene.add(rim);
  const fill = new THREE.PointLight(0x8fa7ff, 8, 30); fill.position.set(-6, -3, 4); scene.add(fill);

  /* chevron particles */
  const pShape = shapeOf([[28, 0], [60, 0], [100, 50], [60, 100], [28, 100], [68, 50]]);
  const pGeo = new THREE.ShapeGeometry(pShape); pGeo.scale(0.0042, 0.0042, 0.0042);
  const N = 90;
  const pMat = new THREE.MeshBasicMaterial({ color: 0xc8ff2e, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false });
  const parts = new THREE.InstancedMesh(pGeo, pMat, N);
  const seeds = [...Array(N)].map(() => ({ x: (Math.random() - 0.5) * 22, y: (Math.random() - 0.5) * 12, z: -Math.random() * 14 + 2, s: 0.4 + Math.random() * 1.4, v: 0.4 + Math.random() * 1.2 }));
  scene.add(parts);
  const dummy = new THREE.Object3D();

  /* speed lines */
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xc8ff2e, transparent: true, opacity: 0.0, depthWrite: false });
  const lines = [...Array(10)].map((_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.012), lineMat.clone()); m.position.set(0, (i - 5) * 0.45, -3 - i * 0.3); m.rotation.z = 0.21; scene.add(m); return m; });

  let W = 0, H = 0;
  const resize = () => {
    W = canvas.clientWidth; H = canvas.clientHeight;
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    logo.position.x = 3.4; logo.position.y = 0.15;
  };
  resize(); addEventListener('resize', resize);

  let mx = 0, my = 0, tx = 0, ty = 0;
  canvas.closest('.pg').addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - 0.5) * 2; ty = ((e.clientY - r.top) / r.height - 0.5) * 2; });

  /* intro: fly in from the side, turn toward the viewer */
  const intro = { p: 0 };
  const startIntro = () => window.gsap ? gsap.to(intro, { p: 1, duration: 2.6, ease: 'expo.out', delay: 0.6 }) : (intro.p = 1);
  /* the cover is now frame 02: play the intro once the page is ready AND the cover is in view */
  let ready = false, seen = false, played = false;
  const tryIntro = () => { if (ready && seen && !played) { played = true; startIntro(); } };
  addEventListener('kx:ready', () => { ready = true; tryIntro(); }, { once: true });
  setTimeout(() => { ready = true; tryIntro(); }, 5000);
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen = true; tryIntro(); } }, { threshold: 0.4 }).observe(canvas);

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) requestAnimationFrame(loop); }).observe(canvas);

  const clock = new THREE.Clock();
  function loop() {
    if (!visible) return;
    const t = clock.getElapsedTime();
    mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
    const p = intro.p;
    logo.rotation.y = (1 - p) * -1.9 + Math.sin(t * 0.5) * 0.18 + mx * 0.45 - 0.35;
    logo.rotation.x = Math.sin(t * 0.7) * 0.06 + my * 0.25;
    logo.position.z = (1 - p) * -8;
    logo.position.y = 0.15 + Math.sin(t * 1.1) * 0.08;
    mStem.position.x = (1 - p) * -40; // stem slides in to meet the chevron
    rim.position.x = 4 + Math.sin(t * 0.8) * 3;
    seeds.forEach((s, i) => {
      s.x += 0.012 * s.v; if (s.x > 11) s.x = -11;
      dummy.position.set(s.x + mx * s.z * -0.08, s.y - my * s.z * -0.05, s.z);
      dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(s.s * p);
      dummy.updateMatrix(); parts.setMatrixAt(i, dummy.matrix);
    });
    parts.instanceMatrix.needsUpdate = true;
    lines.forEach((l, i) => { l.material.opacity = 0.35 * p * (0.5 + 0.5 * Math.sin(t * 3 + i)); l.position.x = ((t * (2 + i * 0.3) + i * 3) % 18) - 9; });
    camera.position.x = mx * 0.4; camera.position.y = -my * 0.3; camera.lookAt(0.4, 0, 0);
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
