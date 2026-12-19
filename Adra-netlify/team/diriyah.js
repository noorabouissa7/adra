/* أدرى — اكسبلور أدرى: ممشى ثلاثي الأبعاد داخل الدرعية ليلًا (three.js) */

import * as THREE from 'three';
const $ = s => document.querySelector(s);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TOPICS = [
  ['turaif', 'تأسيس الدولة السعودية الأولى', '1139هـ', 'platform.html#explore'],
  ['diriyah-old', 'اتفاق الدرعية', '1157هـ', 'platform.html#explore'],
  ['riyadh-old', 'ضم الرياض', '1187هـ', 'platform.html#explore'],
  ['camels', 'ضم الحجاز', '1218هـ', 'platform.html#explore'],
  ['woman', 'غالية البقمية والدفاع عن تربة', '1228هـ', 'topic.html'],
  ['pasha', 'حصار الدرعية', '1233هـ', 'platform.html#explore']
];
const NT = TOPICS.length;
let started = false, inView = false;
const sec = $('#walk');
new IntersectionObserver(es => es.forEach(e => { inView = e.isIntersecting; if (inView && !started) { started = true; (document.fonts ? document.fonts.load('800 58px AdraZain') : Promise.resolve()).catch(() => {}).then(() => { try { init(); } catch (err) { console.error(err); $('#wstage').insertAdjacentHTML('afterbegin', '<div class="fall"></div>'); $('#wveil').style.opacity = 0; } }); } }), { rootMargin: '800px 0px' }).observe(sec);

function init() {
const host = $('#wstage'), veil = $('#wveil');
const small = () => matchMedia('(max-width: 819px), (orientation: portrait) and (max-width: 1100px)').matches;
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.outputColorSpace = THREE.SRGBColorSpace;
host.prepend(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(56, 1, .05, 120);
const R = 18, RIN = 12.2, H = 5.4, PY = 2.15;

/* ---------- الأجواء ---------- */
const MODES = {
  night: { sky: ['#04060B', '#0B0F1A', '#1E150E'], fog: 0x0E0A07, wall: '#5C432B', wall2: '#3E2C1B', floor: ['#2A1F15', '#1A130D'], glow: 1, stars: 1, lamps: 1 },
  gold:  { sky: ['#3E5A7A', '#C98B52', '#F2C27A'], fog: 0x9A6C44, wall: '#C99766', wall2: '#A9784C', floor: ['#C7A274', '#9C7A52'], glow: .35, stars: 0, lamps: .25 }
};
let mode = 'night';
function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
function noise(g, w, h, a) { const d = g.getImageData(0, 0, w, h), p = d.data; for (let i = 0; i < p.length; i += 4) { const n = (Math.random() - .5) * a; p[i] += n; p[i + 1] += n * .9; p[i + 2] += n * .8; } g.putImageData(d, 0, 0); }
/* جدار طين نجدي: تلبيس + مزاريب + فتحات مثلثة */
function mudTex(M) { return canvasTex(1024, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, M.wall); gr.addColorStop(.75, M.wall); gr.addColorStop(1, M.wall2); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '60,38,20' : '255,230,190'},${Math.random() * .08})`; const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.ellipse(x, y, 20 + Math.random() * 70, 6 + Math.random() * 18, Math.random(), 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(50,30,15,.18)'; g.lineWidth = 2; for (let y = 60; y < h; y += 92) { g.beginPath(); g.moveTo(0, y + Math.sin(y) * 3); for (let x = 0; x <= w; x += 40) g.lineTo(x, y + Math.sin(x * .02 + y) * 3); g.stroke(); }
  g.fillStyle = 'rgba(25,15,8,.75)'; for (let x = 64; x < w; x += 256) for (const yy of [70]) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + 14, yy + 22); g.lineTo(x - 14, yy + 22); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x + 40, yy); g.lineTo(x + 54, yy + 22); g.lineTo(x + 26, yy + 22); g.closePath(); g.fill(); }
  noise(g, w, h, 26); }, [10, 1]); }
/* الشرفات المثلثة أعلى الجدار */
function crenTex(M) { return canvasTex(512, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = M.wall; g.fillRect(0, 96, w, 32); for (let x = 0; x < w; x += 128) { g.beginPath(); g.moveTo(x + 14, 100); g.lineTo(x + 14, 70); g.lineTo(x + 28, 70); g.lineTo(x + 28, 44); g.lineTo(x + 42, 44); g.lineTo(x + 64, 8); g.lineTo(x + 86, 44); g.lineTo(x + 100, 44); g.lineTo(x + 100, 70); g.lineTo(x + 114, 70); g.lineTo(x + 114, 100); g.closePath(); g.fill(); } g.fillStyle = 'rgba(20,12,6,.3)'; for (let x = 0; x < w; x += 128) { g.fillRect(x + 64, 30, 36, 70); } }); }
function skyTex(M) { return canvasTex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, M.sky[0]); gr.addColorStop(.55, M.sky[1]); gr.addColorStop(1, M.sky[2]); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); }
function floorTex(M) { return canvasTex(1024, 1024, (g, w, h) => { const gr = g.createRadialGradient(512, 512, 512 * RIN / R, 512, 512, 512); gr.addColorStop(0, M.floor[1]); gr.addColorStop(.5, M.floor[0]); gr.addColorStop(1, M.floor[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h); noise(g, w, h, 30); }); }

const mats = {};
const outer = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 200, 1, true), mats.outer = new THREE.MeshBasicMaterial({ side: THREE.BackSide })); outer.position.y = H / 2; scene.add(outer);
const inner = new THREE.Mesh(new THREE.CylinderGeometry(RIN, RIN, H, 160, 1, true), mats.inner = new THREE.MeshBasicMaterial({ side: THREE.FrontSide })); inner.position.y = H / 2; scene.add(inner);
const cO = new THREE.Mesh(new THREE.CylinderGeometry(R, R, .7, 200, 1, true), mats.cO = new THREE.MeshBasicMaterial({ side: THREE.BackSide, transparent: true, alphaTest: .5 })); cO.position.y = H + .35; scene.add(cO);
const cI = new THREE.Mesh(new THREE.CylinderGeometry(RIN, RIN, .7, 160, 1, true), mats.cI = new THREE.MeshBasicMaterial({ side: THREE.FrontSide, transparent: true, alphaTest: .5 })); cI.position.y = H + .35; scene.add(cI);
const floor = new THREE.Mesh(new THREE.CircleGeometry(R, 160), mats.floor = new THREE.MeshBasicMaterial()); floor.rotation.x = -Math.PI / 2; scene.add(floor);
const sky = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), mats.sky = new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false })); scene.add(sky);
/* نجوم */
const sg = new THREE.BufferGeometry(), sp = [];
for (let i = 0; i < 900; i++) { const th = Math.random() * Math.PI * 2, ph = Math.random() * Math.PI * .42; sp.push(55 * Math.cos(th) * Math.sin(ph), 55 * Math.cos(ph), 55 * Math.sin(th) * Math.sin(ph)); }
sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xF6EBD9, size: .12, fog: false, transparent: true })); scene.add(stars);

/* نخل خلف الجدران */
const palmT = new THREE.TextureLoader().load('../assets/palm.png', t => { t.colorSpace = THREE.SRGBColorSpace; });
const palmM = new THREE.SpriteMaterial({ map: palmT, transparent: true, depthWrite: false, color: 0x6A5A40 });
for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2 + Math.random() * .1, rr = R + 1.2 + Math.random() * 3; const s = new THREE.Sprite(palmM); const k = 5 + Math.random() * 3; s.scale.set(k * .64, k, 1); s.position.set(rr * Math.cos(a), H - 1 + k * .45, rr * Math.sin(a)); scene.add(s); }
for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + .2, rr = RIN - 2.5; const s = new THREE.Sprite(palmM); const k = 6 + Math.random() * 2; s.scale.set(k * .64, k, 1); s.position.set(rr * Math.cos(a), H - 1 + k * .45, rr * Math.sin(a)); scene.add(s); }

/* ---------- الصور والفوانيس ---------- */
const glowTex = canvasTex(256, 512, (g, w, h) => { const gr = g.createRadialGradient(128, 150, 0, 128, 150, 128); gr.addColorStop(0, 'rgba(255,190,110,.95)'); gr.addColorStop(.3, 'rgba(255,170,90,.55)'); gr.addColorStop(.7, 'rgba(255,150,70,.16)'); gr.addColorStop(1, 'rgba(255,150,70,0)'); g.save(); g.translate(0, 150); g.scale(1, 1.6); g.translate(0, -150); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.restore(); g.globalCompositeOperation = 'destination-in'; const m = g.createLinearGradient(0, 0, 0, h); m.addColorStop(0, '#000'); m.addColorStop(.45, '#000'); m.addColorStop(.75, 'rgba(0,0,0,.2)'); m.addColorStop(.92, 'rgba(0,0,0,0)'); g.fillStyle = m; g.fillRect(0, 0, w, h); });
const flameTex = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(.25, 'rgba(255,190,90,.9)'); gr.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const nicheTex = canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(128, 128, 60, 128, 128, 128); gr.addColorStop(0, 'rgba(30,18,8,.55)'); gr.addColorStop(.7, 'rgba(30,18,8,.25)'); gr.addColorStop(1, 'rgba(30,18,8,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const loader = new THREE.TextureLoader(), picks = [], glows = [], flames = [];
function plaqueTex(t) { return canvasTex(640, 220, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(28,18,10,.72)'; g.beginPath(); g.roundRect(0, 20, w, h - 40, 22); g.fill(); g.fillStyle = '#DFF15D'; g.font = '400 30px "IBM Plex Mono", monospace'; g.textAlign = 'right'; g.direction = 'rtl'; g.fillText(t[2], w - 34, 78); g.fillStyle = '#F6EBD9'; g.font = '800 58px AdraZain, Zain, sans-serif'; g.fillText(t[1], w - 34, 150); }); }
function bend(geo, rr, sign) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, p.getZ(i) + sign * (rr - Math.sqrt(rr * rr - x * x))); } p.needsUpdate = true; return geo; }
function addPiece(angle, wallR, sign, ti) {
  const t = TOPICS[ti], grp = new THREE.Group();
  grp.position.set(wallR * Math.cos(angle), 0, wallR * Math.sin(angle));
  grp.lookAt(sign > 0 ? 0 : 2 * grp.position.x, 0, sign > 0 ? 0 : 2 * grp.position.z);
  const tex = loader.load(`../assets/${t[0]}.jpg`, tx => { const a = tx.image.width / tx.image.height; const w = a >= 1 ? 2.2 : 2.2 * a * 1.0, hgt = a >= 1 ? 2.2 / a : 2.2; plane.geometry.dispose(); plane.geometry = new THREE.PlaneGeometry(Math.min(w, 2.6), Math.min(hgt, 2.4)); const pw = Math.min(w, 2.6), ph = Math.min(hgt, 2.4); niche.scale.set(pw + .6, ph + .6, 1); plaque.position.set(0, PY - ph / 2 - .42, .03); });
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const glow = new THREE.Mesh(bend(new THREE.PlaneGeometry(3.6, 5, 32, 1), wallR - .02, sign), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .8 }));
  glow.position.set(0, PY + 1.1, .01); grp.add(glow); glows.push(glow);
  /* تجويف داكن حول الصورة كأنها محفورة في الطين */
  const niche = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: nicheTex, transparent: true, depthWrite: false })); niche.position.set(0, PY, .02); grp.add(niche);
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(2, 1.5), new THREE.MeshBasicMaterial({ map: tex, color: 0xF0E2CC })); plane.position.set(0, PY, .04); plane.userData = { ti, angle, sign }; grp.add(plane); picks.push(plane);
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7 * 220 / 640), new THREE.MeshBasicMaterial({ map: plaqueTex(t), transparent: true })); plaque.position.set(0, PY - 1.3, .03); grp.add(plaque);
  /* فانوس معلّق فوق الصورة */
  const lamp = new THREE.Group(); lamp.position.set(0, PY + 1.75, .35);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.07, .1, .26, 6), new THREE.MeshBasicMaterial({ color: 0x2A1C10 })); lamp.add(body);
  const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); fl.scale.set(.7, .7, 1); lamp.add(fl); flames.push(fl);
  const rod = new THREE.Mesh(new THREE.BoxGeometry(.02, .02, .35), new THREE.MeshBasicMaterial({ color: 0x2A1C10 })); rod.position.set(0, .2, -.18); lamp.add(rod);
  grp.add(lamp);
  scene.add(grp);
}
const N_OUT = 24, N_IN = 18;
for (let s = 0; s < N_OUT; s++) addPiece(s * Math.PI * 2 / N_OUT, R - .02, 1, s % NT);
for (let k = 0; k < N_IN; k++) addPiece((k + .5) * Math.PI * 2 / N_IN, RIN + .02, -1, (k + 3) % NT);
/* أبواب خشبية بين الصور */
const doorTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#4A2E18'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2A190C'; g.lineWidth = 6; for (let x = 32; x < w; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.fillStyle = '#C8CF7C'; for (let y = 60; y < h; y += 90) for (let x = 40; x < w; x += 60) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10, y + 16); g.lineTo(x - 10, y + 16); g.closePath(); g.fill(); } noise(g, w, h, 20); });
for (let s = 0; s < N_OUT; s += 3) { const a = (s + .5) * Math.PI * 2 / N_OUT, gp = new THREE.Group(); gp.position.set((R - .03) * Math.cos(a), 0, (R - .03) * Math.sin(a)); gp.lookAt(0, 0, 0); const d = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.5), new THREE.MeshBasicMaterial({ map: doorTex })); d.position.set(0, 1.25, .01); gp.add(d); scene.add(gp); }

function applyMode(m) {
  mode = m; const M = MODES[m];
  mats.outer.map = mudTex(M); mats.inner.map = mudTex(M); mats.inner.map.repeat.set(7, 1);
  mats.cO.map = crenTex(M); mats.cO.map.wrapS = THREE.RepeatWrapping; mats.cO.map.repeat.set(36, 1);
  mats.cI.map = crenTex(M); mats.cI.map.wrapS = THREE.RepeatWrapping; mats.cI.map.repeat.set(24, 1);
  mats.floor.map = floorTex(M); mats.sky.map = skyTex(M);
  Object.values(mats).forEach(x => x.needsUpdate = true);
  scene.fog = new THREE.Fog(M.fog, m === 'night' ? 6 : 8, m === 'night' ? 34 : 40); scene.background = new THREE.Color(M.fog);
  stars.material.opacity = M.stars; glows.forEach(g => g.material.opacity = (m === 'night' ? 1 : .8) * M.glow); flames.forEach(f => f.material.opacity = M.lamps);
}
applyMode('night');

/* ---------- الكاميرا والمشي ---------- */
const STEP = Math.PI * 2 / N_OUT;
const WALK = () => small() ? { r: 15.2, yaw: -.42, y: 2.0, pitch: -.04 } : { r: 15.3, yaw: -.32, y: 2.0, pitch: -.02 };
const D = () => small() ? .14 + .9 * STEP : .14;
let th = D() + .16, target = D(), pose = { ...WALK(), r: WALK().r - .35 }, focus = null, glide = null;
function secP() { const r = sec.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))); }
const TOTAL = Math.PI * 1.5; let dragOff = 0;
target = D() - secP() * TOTAL; th = target + .16;
function setCam(p, t) { const tg = new THREE.Vector3(Math.sin(t), 0, -Math.cos(t)), nm = new THREE.Vector3(Math.cos(t), 0, Math.sin(t)); camera.position.set(p.r * Math.cos(t), p.y, p.r * Math.sin(t)); const dir = tg.multiplyScalar(Math.cos(p.yaw)).add(nm.multiplyScalar(Math.sin(p.yaw))); camera.lookAt(camera.position.clone().add(dir).add(new THREE.Vector3(0, p.pitch, 0))); }
function focusPose(pl) { const out = pl.userData.sign > 0, sm = small(); return { r: out ? R - (sm ? 5.4 : 4.4) : RIN + (sm ? 5.4 : 4.4), yaw: out ? Math.PI / 2 : -Math.PI / 2, y: PY - (sm ? .6 : .25), pitch: 0 }; }
const ease = { q4: t => 1 - Math.pow(1 - t, 4), q2: t => 1 - Math.pow(1 - t, 2), c3: t => 1 - Math.pow(1 - t, 3), ex: t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t) };
function startGlide(toPose, toTh, dur = 950, kind = 'focus') { glide = { from: { ...pose, th }, to: { ...toPose, th: toTh }, t0: performance.now(), dur: RM ? 0 : dur, kind }; }
function nearestAngle(a) { while (a - th > Math.PI) a -= Math.PI * 2; while (a - th < -Math.PI) a += Math.PI * 2; return a; }
function stepBack() { if (!focus) return; focus = null; startGlide(WALK(), th); $('#whint').innerHTML = 'انزل أو اسحب لتمشي في الدرعية<br>اضغط على صورة لتقترب منها'; $('#wpill').style.opacity = 0; }
/* البداية */
startGlide(WALK(), target, 1400, 'intro'); glide.from = { ...pose, th };
addEventListener('scroll', () => { if (!inView) return; if (focus) stepBack(); target = D() - secP() * TOTAL + dragOff; }, { passive: true });
let down = null, dragged = false;
host.addEventListener('pointerdown', e => { if (e.target.closest('button,.sheet,.grid,a')) return; if (focus === null && false) return; down = { x: e.clientX, y: e.clientY, t: target }; dragged = false; });
addEventListener('pointermove', e => { if (!down) return hover(e); const dx = e.clientX - down.x, dy = e.clientY - down.y; if (!dragged && Math.hypot(dx, dy) > 6) { dragged = true; host.classList.add('drag'); if (focus) stepBack(); down.t = target; } if (dragged) { const dd = (Math.abs(dx) > Math.abs(dy) ? -dx : 0) * (small() ? .0042 : .0022); target = down.t - dd; dragOff = target - (D() - secP() * TOTAL); } });
addEventListener('pointerup', e => { if (!down) return; const was = dragged; down = null; host.classList.remove('drag'); if (!was && !e.target.closest('button,.sheet,.grid,a')) click(e); });
const ray = new THREE.Raycaster(), mv = new THREE.Vector2();
function hitAt(e) { const r = renderer.domElement.getBoundingClientRect(); mv.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(mv, camera); return ray.intersectObjects(picks)[0]; }
function hover(e) { if (!started || !inView) return; const h = hitAt(e); host.style.cursor = h ? 'pointer' : ''; const p = $('#wpill'); if (focus && h && h.object === focus) { p.style.opacity = 1; const r = host.getBoundingClientRect(); p.style.left = (e.clientX - r.left) + 'px'; p.style.top = (e.clientY - r.top - 26) + 'px'; } else p.style.opacity = 0; }
function click(e) { const h = hitAt(e); if (!h) return stepBack(); const pl = h.object; if (focus === pl) return openSheet(pl.userData.ti); focus = pl; const a = nearestAngle(pl.userData.angle + (pl.userData.sign > 0 ? 0 : 0)); startGlide(focusPose(pl), a); $('#whint').innerHTML = 'اضغط على الصورة لتفتح الموضوع<br>Esc أو اضغط بعيد لترجع'; }
function snap(d) { if (focus) stepBack(); const r = sec.getBoundingClientRect(), H = r.height - innerHeight, dy = d * STEP / TOTAL * H; window.__lenis ? window.__lenis.scrollTo(scrollY + dy, { duration: .9 }) : scrollBy({ top: dy, behavior: 'smooth' }); }
$('#wnext').addEventListener('click', () => snap(1)); $('#wprev').addEventListener('click', () => snap(-1));
addEventListener('keydown', e => { if (!inView) return; if (e.key === 'Escape') { if ($('#wsheet').classList.contains('on')) return closeSheet(); if ($('#wgrid').classList.contains('on')) return toggleList(false); stepBack(); } });
function openSheet(ti) { const t = TOPICS[ti]; $('#wshI').src = `../assets/${t[0]}.jpg`; $('#wshT').textContent = t[2]; $('#wshH').textContent = t[1]; $('#wshA').href = t[3]; $('#wsheet').classList.add('on'); $('#wshX').focus(); }
function closeSheet() { $('#wsheet').classList.remove('on'); }
$('#wshX').addEventListener('click', closeSheet);
$('#wcards').innerHTML = TOPICS.map((t, i) => `<button type="button" class="cd" data-i="${i}"><img src="../assets/${t[0]}.jpg" alt=""><div><p class="tag" style="color:#DFF15D">${t[2]}</p><b class="z" style="font-size:22px">${t[1]}</b></div></button>`).join('');
function toggleList(on) { $('#wgrid').classList.toggle('on', on); $('#wlist').setAttribute('aria-pressed', on); }
$('#wlist').addEventListener('click', () => toggleList(!$('#wgrid').classList.contains('on'))); $('#wgx').addEventListener('click', () => toggleList(false));
$('#wcards').addEventListener('click', e => { const b = e.target.closest('.cd'); if (!b) return; toggleList(false); const pl = picks.find(p => p.userData.ti === +b.dataset.i && p.userData.sign > 0 && Math.abs(nearestAngle(p.userData.angle) - th) < Math.PI); focus = pl; startGlide(focusPose(pl), nearestAngle(pl.userData.angle)); });


addEventListener('scroll', () => { if (!inView) { closeSheet(); toggleList(false); } }, { passive: true });
function resize() { const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w >= h ? 56 : 70; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  if (!inView) { last = now; return; }
  const dt = Math.min(.1, (now - last) / 1000); last = now;
  if (glide) { const k = glide.dur ? Math.min(1, (now - glide.t0) / glide.dur) : 1, f = glide.from, t = glide.to;
    const e1 = glide.kind === 'intro' ? ease.ex(k) : ease.q4(k), e2 = glide.kind === 'intro' ? ease.ex(k) : ease.q2(k), e3 = glide.kind === 'intro' ? ease.ex(k) : ease.c3(k);
    th = f.th + (t.th - f.th) * e1; pose = { r: f.r + (t.r - f.r) * e3, yaw: f.yaw + (t.yaw - f.yaw) * e2, y: f.y + (t.y - f.y) * e3, pitch: f.pitch + (t.pitch - f.pitch) * e3 };
    if (k >= 1) { if (glide.kind === 'intro') target = D() - secP() * TOTAL + dragOff; glide = null; } }
  else if (!focus) { th += (target - th) * (RM ? 1 : 1 - Math.exp(-dt / .36)); }
  const fl = 1 + Math.sin(now * .012) * .04 + Math.sin(now * .031) * .03; flames.forEach(f => f.scale.set(.7 * fl, .7 * fl, 1));
  setCam(pose, th); renderer.render(scene, camera);
}
requestAnimationFrame(frame);
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { veil.style.opacity = 0; });
setTimeout(() => veil.style.opacity = 0, 2500);
}
