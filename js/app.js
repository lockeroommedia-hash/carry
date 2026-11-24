// carry site: hash router, page transitions, cart drawer and the small motion details.
import { PAGES } from "./pages.js";
import { onCart, getCart, setQty, totals, count, money, PLANS, FLAVORS, FREE_SHIP } from "./store.js";

const view = document.getElementById("view");
const $ = (s, r = document) => r.querySelector(s);
let cleanup = null, current = null;

// ---------- UI helpers shared with pages ----------
const ui = {
  toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), 2600); },
  openCart() { renderCart(); $("#drawer").classList.add("open"); $("#drawer").setAttribute("aria-hidden", "false"); $("#scrim").classList.add("on"); },
  closeCart() { $("#drawer").classList.remove("open"); $("#drawer").setAttribute("aria-hidden", "true"); $("#scrim").classList.remove("on"); },
  flyToCart(from) {
    const a = from.getBoundingClientRect(), b = $("#cartBtn").getBoundingClientRect();
    const d = document.createElement("div");
    Object.assign(d.style, { position: "fixed", zIndex: 130, left: a.left + a.width / 2 - 18 + "px", top: a.top + a.height / 2 - 18 + "px", width: "36px", height: "36px", borderRadius: "12px", background: "linear-gradient(90deg,#8DCCF3,#B7BDF0,#FFA3B6)", boxShadow: "0 10px 30px rgba(31,42,92,.3)", pointerEvents: "none" });
    document.body.appendChild(d);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    d.animate([{ transform: "translate(0,0) scale(1) rotate(0)" }, { transform: `translate(${dx * 0.5}px,${dy - 120}px) scale(1.2) rotate(120deg)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) scale(.3) rotate(240deg)`, opacity: 0.4 }], { duration: 700, easing: "cubic-bezier(.5,0,.3,1)" }).onfinish = () => { d.remove(); const c = $("#cartBtn"); c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); };
  },
  confetti(n = 90) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cols = ["#8DCCF3", "#B7BDF0", "#FFA3B6", "#E0457B", "#1F2A5C", "#FFD36E"];
    for (let i = 0; i < n; i++) {
      const c = document.createElement("i"); c.className = "confetti"; c.style.background = cols[i % cols.length];
      c.style.left = innerWidth / 2 + "px"; c.style.top = innerHeight * 0.35 + "px"; document.body.appendChild(c);
      const ang = Math.random() * Math.PI * 2, sp = 200 + Math.random() * 420;
      c.animate([{ transform: "translate(0,0) rotate(0)", opacity: 1 }, { transform: `translate(${Math.cos(ang) * sp}px,${Math.sin(ang) * sp * 0.6 + 500}px) rotate(${Math.random() * 900}deg)`, opacity: 0 }], { duration: 1600 + Math.random() * 900, easing: "cubic-bezier(.15,.6,.4,1)" }).onfinish = () => c.remove();
    }
  },
};

// ---------- router ----------
function parse() {
  const h = location.hash.replace(/^#\/?/, "");
  if (h && !h.includes("/") && document.getElementById(h.split("?")[0])) return null;   // in-page anchor (e.g. #builder)
  const [path, qs] = h.split("?");
  return { name: path.replace(/\/$/, ""), q: new URLSearchParams(qs || "") };
}
async function route() {
  const r = parse(); if (!r) return;
  const page = PAGES[r.name] || PAGES[""];
  ui.closeCart();
  if (current) { current.classList.add("out"); await new Promise((res) => setTimeout(res, 240)); }
  cleanup?.(); cleanup = null;
  view.innerHTML = `<div class="page">${page.html(r.q)}</div>`;
  current = view.firstElementChild;
  document.title = `carry · ${page.title}`;
  scrollTo({ top: 0, behavior: "instant" });
  cleanup = page.mount?.(current, ui, r.q) || null;
  enhance(current);
  setTab(r.name);
  $(".tabs").classList.remove("open");
  view.focus({ preventScroll: true });
}
addEventListener("hashchange", route);

// sliding tab highlight
function setTab(name) {
  const tabs = [...document.querySelectorAll(".tabs a")], ink = $(".tab-ink");
  const on = tabs.find((a) => a.dataset.tab === name);
  tabs.forEach((a) => a.classList.toggle("on", a === on));
  if (on) { ink.style.left = on.offsetLeft + "px"; ink.style.width = on.offsetWidth + "px"; ink.style.opacity = 1; } else ink.style.opacity = 0;
}
addEventListener("resize", () => setTab(parse()?.name));

// ---------- motion: reveal, counters, tilt ----------
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.classList.add("in"); io.unobserve(e.target);
  e.target.querySelectorAll?.("[data-count]").forEach(countUp);
  if (e.target.dataset.count) countUp(e.target);
}), { threshold: 0.15 });
function countUp(el) {
  if (el._done) return; el._done = true;
  const to = +el.dataset.count, suffix = el.textContent.replace(/[\d.]/g, "") || "", t0 = performance.now(), dur = 1400;
  const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e) + suffix; if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function enhance(root) {
  root.querySelectorAll(".rv").forEach((el) => io.observe(el));
  root.querySelectorAll("[data-count]").forEach((el) => { if (!el.closest(".rv")) io.observe(el); });
  if (matchMedia("(hover: hover)").matches) root.querySelectorAll(".tilt").forEach((el) => {
    el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; el.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 8}deg) translateY(-4px)`; });
    el.addEventListener("pointerleave", () => (el.style.transform = ""));
  });
}

// ---------- cart drawer ----------
function renderCart() {
  const items = getCart(), body = $("#drawerBody"), foot = $("#drawerFoot");
  if (!items.length) {
    body.innerHTML = `<div class="empty"><svg width="70" height="70" viewBox="0 0 24 24" fill="none" stroke="#B7BDF0" stroke-width="1.5"><path d="M6 7h12l-1 13H7L6 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg><p style="margin:14px 0 20px">Your cart is empty.</p><a class="btn btn-primary" href="#/shop">Shop carry</a></div>`;
    foot.innerHTML = ""; return;
  }
  const t = totals(), need = Math.max(0, FREE_SHIP - t.sub);
  body.innerHTML = `<p class="muted" style="font-size:14px">${t.ship === 0 ? "You've got free shipping." : `Add ${money(need)} more for free shipping.`}</p><div class="progress"><i style="width:${t.ship === 0 ? 100 : (t.sub / FREE_SHIP) * 100}%"></i></div>` +
    items.map((l) => `<div class="line-item"><div class="thumb">carry</div><div><b>${PLANS[l.plan].name}</b><small>${FLAVORS[l.flavor].name} · ${PLANS[l.plan].note.split("·")[0]}</small><div class="mini-qty"><button data-k="${l.key}" data-d="-1" aria-label="Fewer">−</button><span style="min-width:22px;text-align:center;font-weight:700">${l.qty}</span><button data-k="${l.key}" data-d="1" aria-label="More">+</button></div><button class="rm" data-rm="${l.key}">Remove</button></div><b>${money(PLANS[l.plan].price * l.qty)}</b></div>`).join("");
  foot.innerHTML = `<div class="sum-row"><span>Subtotal</span><span>${money(t.sub)}</span></div><div class="sum-row"><span>Shipping</span><span>${t.ship ? money(t.ship) : "Free"}</span></div><div class="sum-row total"><span>Total</span><span>${money(t.total)}</span></div><a class="btn btn-primary" style="width:100%;margin-top:14px" href="#/checkout" id="toCheckout">Checkout</a><p class="fine" style="text-align:center;margin-top:8px">Demo store: no payment is taken.</p>`;
  body.querySelectorAll("[data-d]").forEach((b) => b.onclick = () => { const l = getCart().find((x) => x.key === b.dataset.k); setQty(l.key, Math.min(9, l.qty + +b.dataset.d)); });
  body.querySelectorAll("[data-rm]").forEach((b) => b.onclick = () => setQty(b.dataset.rm, 0));
  $("#toCheckout").onclick = () => ui.closeCart();
}
function syncCount() { const n = count(), c = $("#cartCount"); c.textContent = n; c.dataset.n = n; if ($("#drawer").classList.contains("open")) renderCart(); }
onCart(syncCount); syncCount();
$("#cartBtn").onclick = ui.openCart; $("#drawerClose").onclick = ui.closeCart; $("#scrim").onclick = ui.closeCart;
addEventListener("keydown", (e) => e.key === "Escape" && ui.closeCart());
$("#menuBtn").onclick = () => $(".tabs").classList.toggle("open");

// ---------- cursor glow ----------
const glow = $(".cursor-glow");
if (matchMedia("(hover: hover)").matches) addEventListener("pointermove", (e) => { glow.style.left = e.clientX + "px"; glow.style.top = e.clientY + "px"; }, { passive: true });
else glow.remove();

route();
