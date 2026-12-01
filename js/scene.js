// carry 3D: the real box (fictional-sponsor print art) and pillow stick packs, rendered with three.js.
// new CarryScene(el, { mode: "hero" | "box" | "sticks" | "sponsor" })
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const K = 0.8, BW = 6.5 * K, BH = 4.34 * K, BD = 3.16 * K;   // box: 6.5 x 4.34 x 3.16 in (long sides 6.5 x 4.34, top 6.5 x 3.16, ends 4.34 tall x 3.16 deep)
const PX = 150;                                              // canvas pixels per inch for the printed faces
const SW = 1.44, SH = 6.0;              // stick pack
const loader = new THREE.TextureLoader();
const texCache = new Map();
function tex(name) {
  if (!texCache.has(name)) {
    const t = loader.load(`assets/tex/${name}.jpg`);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    texCache.set(name, t);
  }
  return texCache.get(name);
}
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x) => x * x * (3 - 2 * x);

// ---------- printed faces, drawn in code at true proportions ----------
const GRAD = ["#8DCCF3", "#B7BDF0", "#FFA3B6"];
export const DEFAULT_ADS = {   // fictional sample sponsors only
  sideA: [{ brand: "Nestwell", headline: "Room to grow.", sub: "Cribs that become big-kid beds.", bg: "#DCEFE6", accent: "#9FD5BD", ink: "#1D4D3A", icon: "crib" },
          { brand: "Little Stroll", headline: "Every walk, easier.", sub: "Strollers that fold with one hand.", bg: "#F7E7D6", accent: "#F4B88A", ink: "#5B3A1E", icon: "stroll" }],
  sideB: [{ brand: "Bloom Registry", headline: "Make the list.", sub: "One registry for everything.", bg: "#FFE3EA", accent: "#FFA3B6", ink: "#7A1E3E", icon: "list" },
          { brand: "Hushwell", headline: "Sleep, sorted.", sub: "Sound machines for little ones.", bg: "#E3E7FB", accent: "#B7BDF0", ink: "#1F2A5C", icon: "moon" }],
  top: [{ brand: "Pebble & Pine", headline: "Soft from day one.", sub: "Organic cotton basics.", bg: "#FFF3C9", accent: "#F7C948", ink: "#4A3B00", icon: "heart" },
        { brand: "Cradlecove", headline: "Rides made simple.", sub: "Car seats that click in.", bg: "#1F2A5C", accent: "#4FA3E0", ink: "#FFFFFF", icon: "car" }],
};
const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.round(w * PX); c.height = Math.round(h * PX); return c; };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
function brandBg(g, w, h, vertical) {
  const gr = vertical ? g.createLinearGradient(0, 0, 0, h) : g.createLinearGradient(0, 0, w, h);
  gr.addColorStop(0, GRAD[0]); gr.addColorStop(0.52, GRAD[1]); gr.addColorStop(1, GRAD[2]);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}
function iconPath(g, k, x, y, s, col) {
  g.save(); g.translate(x, y); g.scale(s / 48, s / 48); g.strokeStyle = col; g.lineWidth = 3.4; g.lineCap = g.lineJoin = "round";
  const P = {
    crib: "M6 40V14M42 40V14M6 18h36M6 34h36M14 18v16M22 18v16M30 18v16M38 18v16",
    stroll: "M8 10h6l6 18h18l4-12H18M20 36a4 4 0 1 0 0 .1M36 36a4 4 0 1 0 0 .1",
    list: "M12 8h24v32H12zM18 17h12M18 24h12M18 31h8",
    moon: "M34 30A14 14 0 0 1 18 10a14 14 0 1 0 16 20Z",
    heart: "M24 41S6 30 6 18a9 9 0 0 1 18-4 9 9 0 0 1 18 4c0 12-18 23-18 23Z",
    car: "M6 30l4-10h28l4 10v8H6zM14 38a4 4 0 1 0 0 .1M34 38a4 4 0 1 0 0 .1",
  };
  g.stroke(new Path2D(P[k] || P.heart)); g.restore();
}
function fit(g, text, maxW, size, weight, family) {   // shrink a line until it fits
  let s = size; do { g.font = `${weight} ${s}px ${family}`; s -= 2; } while (g.measureText(text).width > maxW && s > 10); return s + 2;
}
// one ad, in inches on the face: x, y, w, h
export function drawAd(g, x, y, w, h, ad) {
  x *= PX; y *= PX; w *= PX; h *= PX; const pad = h * 0.09;
  g.save(); rr(g, x, y, w, h, h * 0.07); g.clip();
  g.fillStyle = ad.bg; g.fillRect(x, y, w, h);
  const cx = x + w - h * 0.42, cy = y + h * 0.42, r = h * 0.28;
  g.fillStyle = ad.accent; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  if (ad.logo) { const s = Math.min((r * 1.5) / ad.logo.width, (r * 1.5) / ad.logo.height); g.drawImage(ad.logo, cx - (ad.logo.width * s) / 2, cy - (ad.logo.height * s) / 2, ad.logo.width * s, ad.logo.height * s); }
  else iconPath(g, ad.icon, cx - r * 0.62, cy - r * 0.62, r * 1.24, ad.ink);
  g.fillStyle = ad.ink; g.textBaseline = "alphabetic";
  g.globalAlpha = 0.65; g.font = `700 ${h * 0.055}px 'DM Sans', sans-serif`; g.fillText("SPONSORED · SAMPLE AD", x + pad, y + pad + h * 0.05); g.globalAlpha = 1;
  const tw = w - h * 0.78 - pad * 1.6, hs = fit(g, ad.headline || "Your headline.", tw, h * 0.16, 800, "'Bricolage Grotesque', sans-serif");
  // headline may wrap to two lines
  const words = (ad.headline || "Your headline.").split(/\s+/); let l1 = "", l2 = "";
  g.font = `800 ${h * 0.155}px 'Bricolage Grotesque', sans-serif`;
  for (const wd of words) { const t = l1 ? l1 + " " + wd : wd; if (!l2 && g.measureText(t).width <= tw) l1 = t; else l2 = l2 ? l2 + " " + wd : wd; }
  let hsz = l2 ? h * 0.155 : hs;
  if (l2) { g.font = `800 ${hsz}px 'Bricolage Grotesque', sans-serif`; while (Math.max(g.measureText(l1).width, g.measureText(l2).width) > tw && hsz > 10) { hsz -= 2; g.font = `800 ${hsz}px 'Bricolage Grotesque', sans-serif`; } }
  g.font = `800 ${hsz}px 'Bricolage Grotesque', sans-serif`;
  g.fillText(l2 ? l1 : (ad.headline || "Your headline."), x + pad, y + h * 0.36); if (l2) g.fillText(l2, x + pad, y + h * 0.36 + hsz * 1.02);
  g.globalAlpha = 0.85; fit(g, ad.sub || "", w - pad * 2, h * 0.075, 500, "'DM Sans', sans-serif"); g.fillText(ad.sub || "", x + pad, y + h * 0.74); g.globalAlpha = 1;
  fit(g, ad.brand || "Your brand", w * 0.6, h * 0.11, 800, "'Bricolage Grotesque', sans-serif"); g.fillText(ad.brand || "Your brand", x + pad, y + h - pad);
  g.restore();
}
function mark(g, x, y, size, col = "#1F2A5C") { g.fillStyle = col; g.font = `800 ${size}px 'Bricolage Grotesque', sans-serif`; g.fillText("carry", x, y); }
// long side 6.5 x 4.34: two 3 x 2 ads
export function drawSide(c, ads) {
  const g = c.getContext("2d"), W = c.width, H = c.height; brandBg(g, W, H);
  const gap = 0.18, x0 = (6.5 - 6 - gap) / 2, y0 = 0.82;
  drawAd(g, x0, y0, 3, 2, ads[0]); drawAd(g, x0 + 3 + gap, y0, 3, 2, ads[1]);
  g.textBaseline = "alphabetic"; mark(g, x0 * PX, 0.58 * PX, 0.4 * PX);
  g.font = `700 ${0.11 * PX}px 'DM Sans', sans-serif`; g.fillStyle = "#1F2A5C"; g.fillText("PRENATAL DRINK MIX · THIS BOX IS BROUGHT TO YOU BY", (x0 + 1.3) * PX, 0.53 * PX);
  g.font = `600 ${0.1 * PX}px 'DM Sans', sans-serif`; g.fillText("Sponsors help keep carry affordable. Sponsors never get your data.", x0 * PX, 3.25 * PX);
}
// top 6.5 x 3.16: two 3 x 1.5 ads
export function drawTop(c, ads) {
  const g = c.getContext("2d"), W = c.width, H = c.height; brandBg(g, W, H);
  const gap = 0.18, x0 = (6.5 - 6 - gap) / 2, y0 = 1.05;
  g.textBaseline = "alphabetic"; mark(g, x0 * PX, 0.72 * PX, 0.45 * PX);
  g.font = `700 ${0.11 * PX}px 'DM Sans', sans-serif`; g.fillStyle = "#1F2A5C"; g.fillText("30 STICK PACKS · TART WATERMELON · OPEN HERE", (x0 + 1.4) * PX, 0.68 * PX);
  drawAd(g, x0, y0, 3, 1.5, ads[0]); drawAd(g, x0 + 3 + gap, y0, 3, 1.5, ads[1]);
}
// front end 3.16 wide x 4.34 tall: carry branding, identity and net quantity
export function drawFront(c) {
  const g = c.getContext("2d"), W = c.width, H = c.height; brandBg(g, W, H, true);
  g.fillStyle = "#fff"; g.beginPath(); g.arc(W / 2, H * 0.36, W * 0.4, 0, Math.PI * 2); g.fill();
  g.textAlign = "center"; g.textBaseline = "alphabetic"; mark(g, W / 2, H * 0.37, W * 0.26);
  g.fillStyle = "#E0457B"; g.font = `italic 700 ${W * 0.062}px Georgia, serif`; g.fillText("Affordable nutrition", W / 2, H * 0.44); g.fillText("for pregnant women", W / 2, H * 0.49);
  g.fillStyle = "#1F2A5C"; g.font = `800 ${W * 0.075}px 'DM Sans', sans-serif`; g.fillText("PRENATAL DRINK MIX", W / 2, H * 0.68);
  g.font = `600 ${W * 0.05}px 'DM Sans', sans-serif`; g.fillText("Dietary supplement · Tart watermelon", W / 2, H * 0.745);
  ["Folic acid", "Iron 27 mg", "Choline 450 mg", "Iodine"].forEach((t, i) => { const x = W * (0.27 + (i % 2) * 0.46), y = H * (0.8 + Math.floor(i / 2) * 0.065); g.fillStyle = "rgba(255,255,255,.75)"; rr(g, x - W * 0.2, y - H * 0.035, W * 0.4, H * 0.05, H * 0.025); g.fill(); g.fillStyle = "#1F2A5C"; g.font = `700 ${W * 0.045}px 'DM Sans', sans-serif`; g.fillText(t, x, y); });
  g.font = `700 ${W * 0.05}px 'DM Sans', sans-serif`; g.fillText("30 STICK PACKS · NET WT [—] OZ", W / 2, H * 0.965);
  g.textAlign = "left";
}
// back end: Supplement Facts and warnings
export function drawBack(c) {
  const g = c.getContext("2d"), W = c.width, H = c.height; g.fillStyle = "#FBF8FF"; g.fillRect(0, 0, W, H);
  const m = W * 0.07, w = W - m * 2; let y = m;
  g.strokeStyle = "#111"; g.lineWidth = 3; g.strokeRect(m, y, w, H * 0.6);
  g.fillStyle = "#111"; g.font = `900 ${W * 0.1}px Helvetica, Arial, sans-serif`; g.fillText("Supplement Facts", m + 10, y + W * 0.11);
  g.font = `${W * 0.04}px Helvetica, Arial, sans-serif`; g.fillText("Serving size 1 stick pack · 30 servings", m + 10, y + W * 0.17);
  g.fillRect(m, y + W * 0.19, w, 8);
  const rows = [["Folate (folic acid)", "[—] mcg DFE"], ["Iron (bisglycinate)", "27 mg"], ["Iodine", "[—] mcg"], ["Choline (bitartrate)", "450 mg"], ["Sodium · Potassium", "[—]"]];
  rows.forEach(([a, b], i) => { const yy = y + W * 0.27 + i * W * 0.085; g.font = `700 ${W * 0.045}px Helvetica, Arial, sans-serif`; g.fillText(a, m + 10, yy); g.textAlign = "right"; g.font = `${W * 0.045}px Helvetica, Arial, sans-serif`; g.fillText(b, m + w - 10, yy); g.textAlign = "left"; g.fillRect(m, yy + W * 0.025, w, 1.5); });
  g.font = `${W * 0.032}px Helvetica, Arial, sans-serif`; const tx = (t, yy) => wrap(g, t, m, yy, w, W * 0.042);
  tx("Other ingredients: citric acid, natural watermelon flavor, zero-calorie sweetener.", H * 0.68);
  tx("Directions: mix one stick into 16 oz of water daily. Ask your provider if you also take a prenatal vitamin.", H * 0.75);
  g.font = `700 ${W * 0.032}px Helvetica, Arial, sans-serif`;
  tx("WARNING: Accidental overdose of iron-containing products is a leading cause of fatal poisoning in children under 6. Keep out of reach of children.", H * 0.84);
}
function texOf(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

// pillow-shaped stick pack: a gently bulged face with flat crimped ends, front and back halves
function stickGeometry(back) {
  const g = new THREE.PlaneGeometry(SW, SH, 28, 80);
  const p = g.attributes.position, hw = SW / 2, crimp = 0.26;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    const ax = Math.min(1, Math.abs(x) / hw);
    const dEnd = SH / 2 - Math.abs(y);
    const ey = dEnd <= crimp ? 0 : smooth(Math.min(1, (dEnd - crimp) / 0.45));
    let z = 0.13 * Math.pow(Math.max(0, 1 - Math.pow(ax, 2.6)), 0.5) * ey;
    if (dEnd <= crimp) z = 0.006 * Math.abs(Math.sin(y * 90));
    z += 0.004 * ey * Math.sin(x * 9 + y * 3) * Math.sin(y * 5.7 - x * 2);
    if (back && Math.abs(x) < 0.08 && dEnd > crimp) z += 0.02;
    p.setZ(i, back ? -z : z);
  }
  if (back) { g.scale(-1, 1, 1); g.attributes.position.needsUpdate = true; }
  g.computeVertexNormals();
  return g;
}

export class CarryScene {
  constructor(el, opts = {}) {
    this.el = el; this.mode = opts.mode || "hero";
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 0.95;
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(this.renderer.domElement);

    const scene = (this.scene = new THREE.Scene());
    const pm = new THREE.PMREMGenerator(this.renderer);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    this.camera.position.set(0, 1.2, 19);

    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(5, 9, 7); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 }); key.shadow.radius = 8; key.shadow.bias = -0.0005;
    scene.add(key, new THREE.HemisphereLight(0xf3eaff, 0xffd6e2, 0.7));
    const rim = new THREE.DirectionalLight(0xffb3c6, 1.4); rim.position.set(-6, 3, -6); scene.add(rim);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.16 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -BH / 2 - 0.02; floor.receiveShadow = true; scene.add(floor);
    this.floor = floor;

    this.rig = new THREE.Group(); scene.add(this.rig);
    this.yaw = -0.5; this.pitch = 0.06; this.vYaw = 0; this.target = { yaw: null, pitch: null };
    this.t0 = performance.now(); this.drag = null; this.visible = true; this.hoverX = 0; this.hoverY = 0;

    if (this.mode !== "sticks") this.buildBox();
    if (this.mode === "hero" || this.mode === "sticks") this.buildSticks();
    if (this.mode === "hero") this.buildSparkles();
    this.layout();

    this.onResize = () => this.resize(); addEventListener("resize", this.onResize); this.resize();
    this.bindPointer();
    this.io = new IntersectionObserver(([e]) => (this.visible = e.isIntersecting)); this.io.observe(el);
    this.loop = this.loop.bind(this); this.raf = requestAnimationFrame(this.loop);
  }

  mat(map, extra = {}) { return new THREE.MeshPhysicalMaterial(Object.assign({ map, roughness: 0.5, clearcoat: 0.2, clearcoatRoughness: 0.4, envMapIntensity: 0.55 }, extra)); }

  buildBox() {
    const geo = new RoundedBoxGeometry(BW, BH, BD, 4, 0.03);
    this.ads = JSON.parse(JSON.stringify(DEFAULT_ADS));
    this.faces = { sideA: canvas(6.5, 4.34), sideB: canvas(6.5, 4.34), top: canvas(6.5, 3.16), front: canvas(3.16, 4.34), back: canvas(3.16, 4.34) };
    this.tex = {}; for (const k in this.faces) this.tex[k] = texOf(this.faces[k]);
    this.paint();
    document.fonts.ready.then(() => Promise.all([document.fonts.load("800 40px 'Bricolage Grotesque'"), document.fonts.load("600 20px 'DM Sans'")])).then(() => this.paint());
    // BoxGeometry material order: +x, -x, +y, -y, +z, -z
    const mats = [this.mat(this.tex.front), this.mat(this.tex.back), this.mat(this.tex.top), this.mat(null, { color: 0xc9c3e8 }), this.mat(this.tex.sideA), this.mat(this.tex.sideB)];
    const box = new THREE.Mesh(geo, mats); box.castShadow = true; box.receiveShadow = true;
    this.box = box; this.rig.add(box);
  }
  paint(which) {
    const F = this.faces, A = this.ads, all = !which;
    if (all || which === "sideA") drawSide(F.sideA, A.sideA);
    if (all || which === "sideB") drawSide(F.sideB, A.sideB);
    if (all || which === "top") drawTop(F.top, A.top);
    if (all) { drawFront(F.front); drawBack(F.back); }
    for (const k in this.tex) if (all || k === which) this.tex[k].needsUpdate = true;
  }
  // replace one ad: face "sideA" | "sideB" | "top", slot 0 | 1
  setAd(face, slot, ad) { if (!this.ads) return; this.ads[face][slot] = Object.assign({}, this.ads[face][slot], ad); this.paint(face); }

  buildSticks() {
    const gF = stickGeometry(false), gB = stickGeometry(true), back = this.mat(tex("stick-back"), { metalness: 0.15 });
    this.sticks = ["stick1", "stick2", "stick3"].map((n) => {
      const s = new THREE.Group();
      const f = new THREE.Mesh(gF, this.mat(tex(n), { metalness: 0.12, roughness: 0.35 })); const b = new THREE.Mesh(gB, back);
      f.castShadow = b.castShadow = true; s.add(f, b); this.rig.add(s); return s;
    });
  }

  buildSparkles() {
    const n = 140, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const r = 4 + Math.random() * 5, a = Math.random() * Math.PI * 2; pos.set([Math.cos(a) * r, (Math.random() - 0.5) * 9, Math.sin(a) * r], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d");
    const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(.3, "rgba(255,163,182,.9)"); gr.addColorStop(1, "rgba(255,163,182,0)");
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    this.sparkles = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.22, map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.scene.add(this.sparkles);
  }

  layout() {
    if (this.mode === "sticks") { this.camera.position.set(0, 0.6, 17); this.floor.position.y = -SH / 2 - 0.4; }
    if (this.mode === "sponsor" || this.mode === "box") { this.yaw = -0.45; this.camera.position.set(0, 0.6, 15); }
  }

  // turn to a face: "sideA" | "sideB" | "top" | "front"
  view(face) {
    const base = Math.round(this.yaw / (Math.PI * 2)) * Math.PI * 2;
    const yaw = { sideA: -0.3, sideB: Math.PI - 0.3, top: -0.25, front: -Math.PI / 2 + 0.35 }[face] ?? -0.45;
    this.target.yaw = base + yaw; this.target.pitch = face === "top" ? 0.78 : 0.06;
  }
  spinTo(yaw) { this.target.yaw = yaw; }

  bindPointer() {
    const c = this.renderer.domElement;
    c.addEventListener("pointerdown", (e) => { this.drag = { x: e.clientX, y: e.clientY, yaw: this.yaw, pitch: this.pitch, t: performance.now() }; this.target.yaw = null; this.target.pitch = null; c.setPointerCapture(e.pointerId); });
    c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect(); this.hoverX = ((e.clientX - r.left) / r.width - 0.5) * 2; this.hoverY = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!this.drag) return;
      const dx = e.clientX - this.drag.x, dy = e.clientY - this.drag.y;
      const ny = this.drag.yaw + dx * 0.009; this.vYaw = (ny - this.yaw) * 0.9; this.yaw = ny;
      this.pitch = clamp(this.drag.pitch + dy * 0.004, -0.35, 0.85);
    });
    const up = () => { this.drag = null; }; c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
    c.addEventListener("pointerleave", () => { this.hoverX = this.hoverY = 0; });
  }

  resize() {
    const w = this.el.clientWidth || 600, h = this.el.clientHeight || 600;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h;
    const narrow = w / h < 0.85; this.camera.fov = narrow ? 40 : 30; this.camera.updateProjectionMatrix();
    if (this.mode === "box" || this.mode === "sponsor") this.camera.position.z = w / h < 1 ? 19 : w / h < 1.3 ? 17 : 15;
  }

  loop(now) {
    this.raf = requestAnimationFrame(this.loop);
    if (!this.visible) return;
    const t = (now - this.t0) / 1000, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!this.drag) {
      if (this.target.yaw !== null) { this.yaw += (this.target.yaw - this.yaw) * 0.08; if (Math.abs(this.target.yaw - this.yaw) < 0.002) this.target.yaw = null; }
      else { this.vYaw *= 0.94; this.yaw += this.vYaw + (reduce ? 0 : 0.0032); }
      this.pitch += ((this.target.pitch ?? 0.06) - this.pitch) * 0.05;
    }
    const intro = smooth(clamp(t / 1.6));
    this.rig.rotation.set(this.pitch + this.hoverY * 0.04, this.yaw + this.hoverX * 0.12, 0);
    if (this.box) {
      this.box.position.y = (this.mode === "hero" ? 0.15 * Math.sin(t * 1.2) : 0) + (1 - intro) * -1.5;
      this.box.scale.setScalar(0.6 + 0.4 * intro);
    }
    if (this.sticks) {
      this.sticks.forEach((s, i) => {
        if (this.mode === "hero") {
          const a = t * 0.35 + i * (Math.PI * 2 / 3), r = 4.2 * intro;
          s.position.set(Math.cos(a) * r, 0.8 * Math.sin(t * 0.9 + i * 2) + (i - 1) * 0.6, Math.sin(a) * r);
          s.rotation.set(0.25 * Math.sin(t + i), -a + Math.PI / 2 + 0.4, 0.35 * Math.sin(t * 0.7 + i));
          s.scale.setScalar(0.55 * intro);
        } else {
          const k = i - 1;
          s.position.set(k * 1.75 * intro, 0.15 * Math.sin(t * 1.3 + i), -Math.abs(k) * 0.4);
          s.rotation.set(0, k * 0.18 + 0.12 * Math.sin(t * 0.8 + i), -k * 0.12 * intro);
        }
      });
    }
    if (this.sparkles) { this.sparkles.rotation.y = t * 0.05; this.sparkles.position.y = Math.sin(t * 0.4) * 0.3; }
    this.camera.lookAt(0, this.mode === "sticks" ? 0 : 0.1, 0);
    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    cancelAnimationFrame(this.raf); removeEventListener("resize", this.onResize); this.io.disconnect();
    this.scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach((m) => m.dispose()); });
    this.renderer.dispose(); this.renderer.forceContextLoss?.(); this.renderer.domElement.remove();
  }
}

function wrap(g, text, x, y, max, lh) {
  let line = ""; for (const w of text.split(/\s+/)) { const t = line ? line + " " + w : w; if (g.measureText(t).width > max && line) { g.fillText(line, x, y); line = w; y += lh; } else line = t; }
  if (line) g.fillText(line, x, y);
}
