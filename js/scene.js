// carry 3D: the real box (fictional-sponsor print art) and pillow stick packs, rendered with three.js.
// new CarryScene(el, { mode: "hero" | "box" | "sticks" | "sponsor" })
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const BW = 3.0, BH = 6.56, BD = 1.31;   // box (matches the print art: front 960x2100, sides 420x2100)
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

function lidTexture() {
  const c = document.createElement("canvas"); c.width = 960; c.height = 420;
  const g = c.getContext("2d");
  const gr = g.createLinearGradient(0, 0, 960, 0);
  gr.addColorStop(0, "#8DCCF3"); gr.addColorStop(.52, "#B7BDF0"); gr.addColorStop(1, "#FFA3B6");
  g.fillStyle = gr; g.fillRect(0, 0, 960, 420);
  g.fillStyle = "#1F2A5C"; g.font = "800 190px 'Bricolage Grotesque', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("carry", 480, 200);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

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
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.05;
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
    this.yaw = -0.5; this.pitch = 0.06; this.vYaw = 0; this.target = { yaw: null };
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

  mat(map, extra = {}) { return new THREE.MeshPhysicalMaterial(Object.assign({ map, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 }, extra)); }

  buildBox() {
    const geo = new RoundedBoxGeometry(BW, BH, BD, 4, 0.035);
    this.frontMat = this.mat(tex("front"));
    const mats = [this.mat(tex("side-carry")), this.mat(tex("facts")), this.mat(lidTexture()), this.mat(null, { color: 0xb7bdf0 }), this.frontMat, this.mat(tex("back"))];
    const box = new THREE.Mesh(geo, mats); box.castShadow = true; box.receiveShadow = true;
    this.box = box; this.rig.add(box);
  }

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
    if (this.mode === "sponsor" || this.mode === "box") { this.yaw = -0.35; this.camera.position.set(0, 0.3, 15.5); }
  }

  // swap the box front for a live canvas (the sponsor ad builder)
  setFront(canvas) {
    if (!this.frontMat) return;
    if (!this.frontTex || this.frontTex.image !== canvas) { this.frontTex = new THREE.CanvasTexture(canvas); this.frontTex.colorSpace = THREE.SRGBColorSpace; this.frontTex.anisotropy = 8; this.frontMat.map = this.frontTex; this.frontMat.needsUpdate = true; }
    else this.frontTex.needsUpdate = true;
  }
  spinTo(yaw) { this.target.yaw = yaw; }

  bindPointer() {
    const c = this.renderer.domElement;
    c.addEventListener("pointerdown", (e) => { this.drag = { x: e.clientX, y: e.clientY, yaw: this.yaw, pitch: this.pitch, t: performance.now() }; this.target.yaw = null; c.setPointerCapture(e.pointerId); });
    c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect(); this.hoverX = ((e.clientX - r.left) / r.width - 0.5) * 2; this.hoverY = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!this.drag) return;
      const dx = e.clientX - this.drag.x, dy = e.clientY - this.drag.y;
      const ny = this.drag.yaw + dx * 0.009; this.vYaw = (ny - this.yaw) * 0.9; this.yaw = ny;
      this.pitch = clamp(this.drag.pitch + dy * 0.004, -0.35, 0.45);
    });
    const up = () => { this.drag = null; }; c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
    c.addEventListener("pointerleave", () => { this.hoverX = this.hoverY = 0; });
  }

  resize() {
    const w = this.el.clientWidth || 600, h = this.el.clientHeight || 600;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h;
    const narrow = w / h < 0.85; this.camera.fov = narrow ? 40 : 30; this.camera.updateProjectionMatrix();
  }

  loop(now) {
    this.raf = requestAnimationFrame(this.loop);
    if (!this.visible) return;
    const t = (now - this.t0) / 1000, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!this.drag) {
      if (this.target.yaw !== null) { this.yaw += (this.target.yaw - this.yaw) * 0.08; if (Math.abs(this.target.yaw - this.yaw) < 0.002) this.target.yaw = null; }
      else { this.vYaw *= 0.94; this.yaw += this.vYaw + (reduce ? 0 : 0.0032); }
      this.pitch += (0.06 - this.pitch) * 0.03;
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
          const a = t * 0.35 + i * (Math.PI * 2 / 3), r = 3.9 * intro;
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

// ---------- sponsor front panel (same zones as the printed box: ad on top, carry identity strip at the bottom) ----------
export async function drawSponsorFront(canvas, o) {
  await Promise.all([document.fonts.load("800 100px 'Bricolage Grotesque'"), document.fonts.load("500 40px 'DM Sans'")]);
  const W = (canvas.width = 960), H = (canvas.height = 2100), g = canvas.getContext("2d");
  g.fillStyle = o.bg; g.fillRect(0, 0, W, H);
  // soft shape behind the logo
  g.fillStyle = o.accent; g.globalAlpha = 0.9; g.beginPath(); g.arc(W * 0.62, 520, 230, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
  if (o.logo) {
    const s = Math.min(420 / o.logo.width, 300 / o.logo.height);
    g.drawImage(o.logo, W / 2 - (o.logo.width * s) / 2, 520 - (o.logo.height * s) / 2, o.logo.width * s, o.logo.height * s);
  } else {
    g.fillStyle = o.ink; g.font = "800 150px 'Bricolage Grotesque'"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText((o.brand || "Brand").slice(0, 1).toUpperCase(), W / 2, 530);
  }
  g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillStyle = o.ink; g.globalAlpha = 0.7;
  g.font = "600 30px 'DM Sans'"; g.fillText("SPONSORED · SAMPLE AD", 80, 150); g.globalAlpha = 1;
  // headline, wrapped
  g.font = "800 128px 'Bricolage Grotesque'"; const words = (o.headline || "Your headline here.").split(/\s+/); let line = "", y = 1060;
  const lines = [];
  for (const w of words) { const test = line ? line + " " + w : w; if (g.measureText(test).width > W - 160 && line) { lines.push(line); line = w; } else line = test; }
  lines.push(line); lines.slice(0, 4).forEach((l, i) => g.fillText(l, 80, y + i * 128));
  y += Math.min(lines.length, 4) * 128 + 30;
  g.font = "500 44px 'DM Sans'"; g.globalAlpha = 0.85; wrap(g, o.sub || "", 80, y + 20, W - 160, 56); g.globalAlpha = 1;
  g.font = "800 64px 'Bricolage Grotesque'"; g.fillText(o.brand || "Your brand", 80, 1820);
  // carry identity strip (FDA: statement of identity and net quantity on the front)
  const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, "#8DCCF3"); gr.addColorStop(.52, "#B7BDF0"); gr.addColorStop(1, "#FFA3B6");
  g.fillStyle = gr; g.fillRect(0, 1900, W, 200);
  g.fillStyle = "#1F2A5C"; g.font = "800 92px 'Bricolage Grotesque'"; g.fillText("carry", 60, 2030);
  g.font = "600 26px 'DM Sans'"; g.fillText("PRENATAL DRINK MIX · DIETARY SUPPLEMENT", 340, 1990); g.fillText("30 STICK PACKS · NET WT [—] OZ", 340, 2034);
}
function wrap(g, text, x, y, max, lh) {
  let line = ""; for (const w of text.split(/\s+/)) { const t = line ? line + " " + w : w; if (g.measureText(t).width > max && line) { g.fillText(line, x, y); line = w; y += lh; } else line = t; }
  if (line) g.fillText(line, x, y);
}
