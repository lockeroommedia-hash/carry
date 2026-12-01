// Page content and behavior. Each page: { title, html(), mount(el, ui) -> cleanup }
import { CarryScene } from "./scene.js";
import { PLANS, FLAVORS, add, totals, getCart, placeOrder, money, FREE_SHIP } from "./store.js";

const I = {
  drop: '<path d="M24 6s14 15 14 25a14 14 0 0 1-28 0C10 21 24 6 24 6Z"/>',
  leaf: '<path d="M10 38C10 18 22 8 40 8c0 18-10 30-30 30Z"/><path d="M10 38 28 20"/>',
  heart: '<path d="M24 41S6 30 6 18a9 9 0 0 1 18-4 9 9 0 0 1 18 4c0 12-18 23-18 23Z"/>',
  box: '<path d="M8 15 24 7l16 8v18l-16 8-16-8Z"/><path d="M8 15l16 8 16-8M24 23v18"/>',
  stick: '<rect x="16" y="4" width="16" height="40" rx="3"/><path d="M16 11h16M16 37h16"/>',
  qr: '<rect x="7" y="7" width="13" height="13" rx="2"/><rect x="28" y="7" width="13" height="13" rx="2"/><rect x="7" y="28" width="13" height="13" rx="2"/><path d="M28 28h5v5h-5zM36 36h5v5h-5zM36 28h5M28 41h5"/>',
  gift: '<rect x="7" y="18" width="34" height="23" rx="3"/><path d="M5 12h38v7H5zM24 12v29M24 12c-4-7-12-7-12-2s12 2 12 2c4-7 12-7 12-2s-12 2-12 2"/>',
  shield: '<path d="M24 5 8 11v12c0 10 7 17 16 20 9-3 16-10 16-20V11Z"/><path d="m17 24 5 5 9-10"/>',
  people: '<circle cx="17" cy="15" r="6"/><circle cx="33" cy="17" r="5"/><path d="M5 40v-4a12 12 0 0 1 24 0v4M29 40v-3a9 9 0 0 1 14-7"/>',
  clinic: '<rect x="7" y="7" width="34" height="34" rx="8"/><path d="M24 15v18M15 24h18"/>',
  spark: '<path d="M24 4v10M24 34v10M4 24h10M34 24h10M10 10l7 7M31 31l7 7M38 10l-7 7M17 31l-7 7"/>',
  pin: '<path d="M24 43s14-13 14-24a14 14 0 0 0-28 0c0 11 14 24 14 24Z"/><circle cx="24" cy="19" r="5"/>',
  mail: '<rect x="5" y="10" width="38" height="28" rx="4"/><path d="m6 12 18 14 18-14"/>',
  coin: '<circle cx="24" cy="24" r="17"/><path d="M28 17h-6a4 4 0 0 0 0 8h4a4 4 0 0 1 0 8h-7M24 13v4M24 33v3"/>',
};
const icon = (k, c = "#1F2A5C", s = 28) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`;
const kick = (t) => `<div class="kicker">${t}</div>`;
const est = '<span class="est" title="Planning estimate, not a confirmed figure">EST.</span>';

function stage(id, hint = "Drag to turn") {
  return `<div class="stage3d" id="${id}"><div class="loading3d">Loading 3D…</div><div class="stage-hint">${icon("spark", "#6B7299", 16)} ${hint}</div></div>`;
}
function mountScene(el, id, opts) {
  const host = el.querySelector("#" + id); if (!host) return null;
  try { const s = new CarryScene(host, opts); host.querySelector(".loading3d")?.remove(); return s; }
  catch (e) { host.querySelector(".loading3d").textContent = "3D needs WebGL, which this browser has turned off."; return null; }
}

// ======================================================================= HOME
const home = {
  title: "Prenatal drink mix",
  html: () => `
  <div class="hero">
    <div>
      ${kick("Prenatal drink mix · Tart watermelon")}
      <h1><span class="line"><span>Prenatals,</span></span><span class="line"><span>in a <span class="grad">drink.</span></span></span></h1>
      <p class="lead">Carry gives expecting moms key prenatal nutrients in one stick pack a day. It stays affordable because brands that want to reach new parents pay to advertise on the box.</p>
      <div class="row"><a class="btn btn-primary" href="#/shop">Shop carry · ${money(PLANS.sub.price)}/mo</a><a class="btn btn-ghost" href="#/sponsors">Advertise with us</a></div>
      <div class="hero-badges">
        <span class="pill">${icon("leaf", "#E0457B", 18)} Choline 450 mg</span>
        <span class="pill">${icon("drop", "#4FA3E0", 18)} Iron 27 mg</span>
        <span class="pill">${icon("heart", "#E0457B", 18)} 0 g sugar</span>
      </div>
    </div>
    ${stage("heroStage", "Drag to turn the box")}
  </div>
  <div class="marquee" aria-hidden="true"><div class="marquee-track">${Array(2).fill(["Choline", "Iron bisglycinate", "Folic acid", "Iodine", "Electrolytes", "0 g sugar", "Tart watermelon", "30 sticks a box"].map((w) => `<span>${w}</span>`).join("")).join("")}</div></div>

  <section class="wrap">
    ${kick("The daily ritual")}
    <h2 class="rv">Tear. Pour. Shake. <em class="serif">Sip.</em></h2>
    <p class="lead rv d1" style="margin-top:18px">No more hard pills to swallow. Hover over each step.</p>
    <div class="ritual">
      ${[
        ["01", "Tear", `<svg viewBox="0 0 200 120" class="anim"><rect x="80" y="30" width="40" height="84" rx="5" fill="#B7BDF0"/><g class="tear"><rect x="80" y="10" width="40" height="18" rx="4" fill="#FFA3B6"/></g><path d="M80 30l5-4 5 4 5-4 5 4 5-4 5 4 5-4 5 4" stroke="#1F2A5C" stroke-width="2" fill="none"/></svg>`, "Rip the top off one stick."],
        ["02", "Pour", `<svg viewBox="0 0 200 120" class="anim"><rect x="60" y="6" width="26" height="54" rx="4" fill="#B7BDF0" transform="rotate(-35 73 33)"/><path class="stream" d="M88 50 C 98 70, 100 80, 102 96" stroke="#FFA3B6" stroke-width="6" stroke-dasharray="6 8" fill="none" stroke-linecap="round"/><rect x="84" y="78" width="40" height="40" rx="6" fill="none" stroke="#1F2A5C" stroke-width="3"/></svg>`, "Into 16 oz of water."],
        ["03", "Shake", `<svg viewBox="0 0 200 120" class="anim"><g class="shaker"><rect x="78" y="22" width="44" height="90" rx="12" fill="#fff" stroke="#1F2A5C" stroke-width="3"/><rect x="88" y="10" width="24" height="14" rx="3" fill="#E0457B"/><rect x="82" y="56" width="36" height="52" rx="8" fill="#FFA3B6" opacity=".8"/></g></svg>`, "Cap it and shake for ten seconds."],
        ["04", "Sip", `<svg viewBox="0 0 200 120" class="anim"><path d="M70 20h60l-8 94H78Z" fill="none" stroke="#1F2A5C" stroke-width="3"/><path class="liquid" d="M74 50h52l-5 62H79Z" fill="#FF8FA8"/><circle cx="96" cy="80" r="3" fill="#fff"/><circle cx="108" cy="94" r="2" fill="#fff"/></svg>`, "A tart watermelon drink with no sugar."],
      ].map(([n, h, svg, p], i) => `<div class="card step rv d${i + 1} tilt"><div><div class="num">${n}</div><h3>${h}</h3></div>${svg}<p class="muted">${p}</p></div>`).join("")}
    </div>
  </section>

  <section class="wrap">
    ${kick("Why it matters")}
    <h2 class="rv" style="max-width:900px">Prenatal pills leave real <span class="grad">gaps.</span></h2>
    <div class="stats" style="margin-top:44px">
      ${[
        [92, "%", "of pregnant women in the U.S. get less choline than recommended", "NHANES 2005–2014, <i>Nutrients</i> (2017)"],
        [74, "%", "of prenatal vitamins tested didn't list choline at all", "35 of 47 products, <i>Am J Clin Nutr</i> (2024)"],
        [65, "%", "felt less nauseous after stopping iron-containing prenatal pills", "63 of 97 women, Gill et al., <i>J Clin Pharmacol</i> (2009)"],
        [85, "%", "of pregnant women have nausea or vomiting (70–85%)", "ACOG Practice Bulletin (2004)"],
      ].map(([n, u, p, s], i) => `<div class="card stat rv d${i + 1}"><div class="big grad" data-count="${n}">0${u}</div><p>${p}</p><div class="src">${s}</div></div>`).join("")}
    </div>
  </section>

  <section class="wrap">
    <div class="grid2">
      <div>
        ${kick("How it stays cheap")}
        <h2 class="rv">Brands help pay for the box, <em class="serif">so you pay less.</em></h2>
        <p class="lead rv d1" style="margin:20px 0 28px">Every box carries an ad from a sponsor that wants to reach expecting parents: baby gear, registries, retailers. Their money keeps your price low. We screen every sponsor.</p>
        <a class="btn btn-ghost rv d2" href="#/cheap">See the math</a>
      </div>
      <div class="flow rv d2">
        <div class="card"><div class="ico">${icon("people")}</div><b>Sponsors</b><p class="muted">buy ad space on the box ${est}</p></div>
        <div class="card"><div class="ico">${icon("box")}</div><b>carry</b><p class="muted">makes and ships the box</p></div>
        <div class="card"><div class="ico">${icon("heart")}</div><b>You</b><p class="muted">pay ${money(PLANS.sub.price)} a month ${est}</p></div>
        <div class="coin"></div><div class="coin" style="animation-delay:-1.1s"></div><div class="coin" style="animation-delay:-2.2s"></div>
      </div>
    </div>
  </section>

  <section class="wrap">
    <div class="grid2">
      <div class="photo rv tilt" style="aspect-ratio:4/3"><img src="assets/img/baby-hands.jpg" alt="A newborn held in a parent's hands" loading="lazy" /></div>
      <div>
        ${kick("We give back")}
        <h2 class="rv"><span class="grad" data-count="10">0%</span> of revenue to postpartum depression research.</h2>
        <p class="lead rv d1" style="margin-top:20px">It's built into the business model, so it doesn't get cut when margins get tight.</p>
      </div>
    </div>
  </section>

  <section class="wrap">
    <div class="card pad rv" style="text-align:center;background:linear-gradient(120deg,rgba(141,204,243,.5),rgba(183,189,240,.5),rgba(255,163,182,.55))">
      <h2>Start your first box.</h2>
      <p class="lead" style="margin:16px auto 28px">30 sticks, one a day. Ask your provider first, especially if you already take a prenatal vitamin.</p>
      <div class="row" style="justify-content:center"><a class="btn btn-primary" href="#/shop">Shop now</a><a class="btn btn-ghost" href="#/formula">See the formula</a></div>
    </div>
  </section>`,
  mount(el) {
    const s = mountScene(el, "heroStage", { mode: "hero" });
    return () => s?.destroy();
  },
};

// ======================================================================= SHOP
const shop = {
  title: "Shop",
  html: () => `
  <div class="wrap shop">
    <div class="stage3d card" id="shopStage" style="background:radial-gradient(90% 80% at 50% 40%,rgba(255,255,255,.95),rgba(236,228,246,.5))">
      <div class="viewer-tabs"><button class="on" data-view="box">The box</button><button data-view="sticks">Stick packs</button></div>
      <div class="loading3d">Loading 3D…</div><div class="stage-hint">${icon("spark", "#6B7299", 16)} Drag to turn</div>
    </div>
    <div>
      ${kick("Prenatal drink mix")}
      <h1 style="font-size:clamp(44px,6vw,76px)">carry <span class="grad">daily</span></h1>
      <p class="lead" style="margin-top:16px">30 stick packs of tart watermelon drink mix with choline, iron, folic acid, iodine and electrolytes. One a day in 16 oz of water.</p>
      <div class="flavor">${Object.entries(FLAVORS).map(([k, f]) => `<button class="swatch on" data-flavor="${k}"><i style="background:${f.color}"></i>${f.name}</button>`).join("")}<button class="swatch" disabled title="Coming later"><i style="background:linear-gradient(135deg,#FFE29A,#FFB36B)"></i>Citrus · soon</button></div>
      <div class="plans" role="radiogroup" aria-label="Plan">
        ${Object.values(PLANS).map((p, i) => `<div class="plan ${i === 0 ? "on" : ""}" role="radio" tabindex="0" aria-checked="${i === 0}" data-plan="${p.id}"><span class="dot"></span><div><b>${p.name}</b>${p.tag ? `<span class="tag">${p.tag}</span>` : ""}<small>${p.note}</small></div><div class="price">${money(p.price)}${p.was ? `<s>${money(p.was)}</s>` : ""}<small style="font:500 12px var(--body);color:var(--muted)">${p.every}</small></div></div>`).join("")}
      </div>
      <div class="row">
        <div class="qty"><button data-q="-1" aria-label="Fewer">−</button><span id="qv">1</span><button data-q="1" aria-label="More">+</button></div>
        <button class="btn btn-primary" id="addBtn" style="flex:1">Add to cart · <span id="addPrice">${money(PLANS.sub.price)}</span></button>
      </div>
      <p class="fine" style="margin-top:10px">Planned launch prices ${est}. This is a demo store: no orders ship and no payment is taken.</p>
      <div class="perks">
        <div class="perk"><i>✓</i>Free shipping on subscriptions and orders over ${money(FREE_SHIP)}</div>
        <div class="perk"><i>✓</i>Pause, skip or cancel anytime</div>
        <div class="perk"><i>✓</i>0 g sugar, no pill to swallow</div>
        <div class="perk"><i>✓</i>10% of revenue to postpartum depression research</div>
      </div>
      <div class="warn"><b>Before you buy:</b> each stick has 27 mg of iron. Don't combine carry with another iron-containing prenatal unless your provider says so (the upper limit is 45 mg a day). Keep out of reach of children.</div>
    </div>
  </div>
  <section class="wrap">
    <div class="grid3">
      ${[["box", "A box that pays for itself", "Sponsor ads on the outside keep the price at about $15 a month."], ["shield", "Screened sponsors", "No formula, alcohol, gambling or payday lenders. Ever."], ["qr", "Small ads, outside only", "Six small sponsor spots on the box plus the stick packs. Sponsors never get your data."]].map(([k, h, p], i) => `<div class="card pad rv d${i + 1} tilt"><div class="ico" style="width:54px;height:54px;border-radius:16px;background:var(--grad);display:grid;place-items:center;margin-bottom:14px">${icon(k)}</div><h3>${h}</h3><p class="muted" style="margin-top:8px">${p}</p></div>`).join("")}
    </div>
  </section>`,
  mount(el, ui) {
    let scene = null, plan = "sub", qty = 1;
    const host = el.querySelector("#shopStage");
    const show = (mode) => { scene?.destroy(); host.querySelector("canvas")?.remove(); try { scene = new CarryScene(host, { mode }); host.querySelector(".loading3d")?.remove(); } catch { } };
    show("box");
    el.querySelectorAll("[data-view]").forEach((b) => b.onclick = () => { el.querySelectorAll("[data-view]").forEach((x) => x.classList.toggle("on", x === b)); show(b.dataset.view); });
    const price = () => (el.querySelector("#addPrice").textContent = money(PLANS[plan].price * qty));
    el.querySelectorAll(".plan").forEach((p) => {
      const pick = () => { plan = p.dataset.plan; el.querySelectorAll(".plan").forEach((x) => { x.classList.toggle("on", x === p); x.setAttribute("aria-checked", x === p); }); price(); scene?.spinTo?.(scene.yaw + Math.PI * 2); };
      p.onclick = pick; p.onkeydown = (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), pick());
    });
    el.querySelectorAll("[data-q]").forEach((b) => b.onclick = () => { qty = Math.max(1, Math.min(9, qty + +b.dataset.q)); el.querySelector("#qv").textContent = qty; price(); });
    el.querySelector("#addBtn").onclick = (e) => { add(plan, "watermelon", qty); ui.flyToCart(e.currentTarget); ui.toast(`Added ${PLANS[plan].name}${qty > 1 ? " × " + qty : ""}`); setTimeout(() => ui.openCart(), 650); };
    return () => scene?.destroy();
  },
};

// ======================================================================= CHECKOUT
const checkout = {
  title: "Checkout",
  html: () => {
    const items = getCart();
    if (!items.length) return `<div class="wrap confirm"><h2>Your cart is empty.</h2><p class="lead" style="margin:16px auto 26px">Pick a plan first.</p><a class="btn btn-primary" href="#/shop">Go to shop</a></div>`;
    const t = totals();
    return `
    <div class="wrap checkout">
      <form class="card pad" id="coForm" novalidate>
        <div class="steps"><span class="on"></span><span id="st2"></span><span id="st3"></span></div>
        ${kick("Checkout · demo")}
        <h2 style="font-size:44px;margin-bottom:24px">Where should it go?</h2>
        ${field("name", "Full name", "text", "autocomplete=\"name\"")}
        ${field("email", "Email", "email", "autocomplete=\"email\"")}
        ${field("addr", "Street address", "text", "autocomplete=\"street-address\"")}
        <div class="two">${field("city", "City", "text", "autocomplete=\"address-level2\"")}${field("zip", "ZIP code", "text", "inputmode=\"numeric\" maxlength=\"5\" autocomplete=\"postal-code\"")}</div>
        <div class="field"><label for="due">Due date (optional)</label><input id="due" name="due" type="month" /><span class="muted" style="font-size:12.5px">Only used to time reminders in this demo. It never goes to sponsors.</span></div>
        <label class="check"><input type="checkbox" id="ack" /> <span>I'll ask my provider about carry, especially if I take another prenatal vitamin.</span></label>
        <label class="check"><input type="checkbox" id="offers" /> <span>Email me occasional offers from carry\'s sponsors. (Optional: you get the same price either way.)</span></label>
        <div class="pay-demo" style="margin:18px 0">${icon("shield", "#6B7299", 20)} <b>Payment:</b> this is a class demo, so there's no payment step and nothing is charged. At launch, payment would go through a hosted checkout (for example, Stripe), never through this page.</div>
        <button class="btn btn-primary" style="width:100%" id="placeBtn">Place demo order · ${money(t.total)}</button>
      </form>
      <aside class="card pad" style="position:sticky;top:100px">
        <h3 style="margin-bottom:12px">Order summary</h3>
        ${items.map((l) => `<div class="line-item"><div class="thumb">carry</div><div><b>${PLANS[l.plan].name}</b><small>${FLAVORS[l.flavor].name} · qty ${l.qty}</small></div><b>${money(PLANS[l.plan].price * l.qty)}</b></div>`).join("")}
        <div style="margin-top:14px">
          <div class="sum-row"><span>Subtotal</span><span>${money(t.sub)}</span></div>
          <div class="sum-row"><span>Shipping</span><span>${t.ship ? money(t.ship) : "Free"}</span></div>
          <div class="sum-row"><span>Sponsors chipped in</span><span style="color:var(--rose-d)">about $10–14 a box ${est}</span></div>
          <div class="sum-row total"><span>Total</span><span>${money(t.total)}</span></div>
          ${t.hasSub ? `<p class="fine">Subscription renews every 30 days at ${money(PLANS.sub.price)}. Cancel anytime.</p>` : ""}
        </div>
      </aside>
    </div>`;
  },
  mount(el, ui) {
    const f = el.querySelector("#coForm"); if (!f) return;
    const rules = { name: (v) => v.trim().length > 1, email: (v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v), addr: (v) => v.trim().length > 4, city: (v) => v.trim().length > 1, zip: (v) => /^\d{5}$/.test(v) };
    const check = (k) => { const i = f.elements[k], ok = rules[k](i.value); i.closest(".field").classList.toggle("bad", !ok); return ok; };
    Object.keys(rules).forEach((k) => f.elements[k].addEventListener("blur", () => { check(k); progress(); }));
    const progress = () => { const done = Object.keys(rules).filter((k) => rules[k](f.elements[k].value)).length; el.querySelector("#st2").classList.toggle("on", done >= 3); el.querySelector("#st3").classList.toggle("on", done === 5 && el.querySelector("#ack").checked); };
    f.addEventListener("input", progress); el.querySelector("#ack").onchange = progress;
    f.onsubmit = (e) => {
      e.preventDefault();
      const ok = Object.keys(rules).map(check).every(Boolean);
      if (!ok) { ui.toast("Please fix the highlighted fields"); f.querySelector(".bad input")?.focus(); return; }
      if (!el.querySelector("#ack").checked) { ui.toast("Please confirm you'll check with your provider"); return; }
      const o = placeOrder({ name: f.elements.name.value.trim().split(" ")[0], city: f.elements.city.value.trim() });
      sessionStorage.setItem("carry-last", JSON.stringify(o)); location.hash = "#/thanks";
    };
  },
};
function field(id, label, type, extra = "") { return `<div class="field"><label for="${id}">${label}</label><input id="${id}" name="${id}" type="${type}" ${extra} /><span class="err">Please check this field.</span></div>`; }

const thanks = {
  title: "Thank you",
  html: () => {
    let o = null; try { o = JSON.parse(sessionStorage.getItem("carry-last")); } catch {}
    return `<div class="wrap confirm">
      <svg class="ring" viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="none" stroke="url(#tg)" stroke-width="8" stroke-linecap="round"/><path d="M38 62l15 15 30-32" fill="none" stroke="#1F2A5C" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><defs><linearGradient id="tg"><stop offset="0" stop-color="#8DCCF3"/><stop offset=".5" stop-color="#B7BDF0"/><stop offset="1" stop-color="#FFA3B6"/></linearGradient></defs></svg>
      <h2>Thank you${o?.name ? ", " + o.name : ""}!</h2>
      <p class="lead" style="margin:18px auto">Demo order <b>${o?.id || ""}</b> for ${o ? money(o.total) : ""} is saved in this browser. Nothing was charged and nothing will ship. This is a class prototype.</p>
      <p class="muted" style="max-width:560px;margin:0 auto 28px">At launch, your first box would ship within a few days${o?.city ? " to " + o.city : ""}, and 10% of this order would go to postpartum depression research.</p>
      <div class="row" style="justify-content:center"><a class="btn btn-primary" href="#/">Back home</a><a class="btn btn-ghost" href="#/science">Read the science</a></div>
    </div>`;
  },
  mount(el, ui) { ui.confetti(); },
};

// ======================================================================= FORMULA
const NUTS = [
  { k: "choline", sym: "Ch", name: "Choline", form: "as choline bitartrate", amt: "450 mg", pct: 100, ref: "of the 450 mg/day Adequate Intake in pregnancy", color: "#E0457B",
    why: ["Supports normal fetal brain and spinal cord development*", "Most prenatal vitamins contain little or none", "About 9 in 10 pregnant women get less than recommended (NHANES)"] },
  { k: "iron", sym: "Fe", name: "Iron", form: "ferrous bisglycinate chelate, micro-encapsulated", amt: "27 mg", pct: 100, ref: "of the 27 mg/day RDA in pregnancy", color: "#1F2A5C",
    why: ["Helps build red blood cells as blood volume grows*", "Chelated, micro-encapsulated form chosen for taste and to be easier on the stomach", "Upper limit is 45 mg/day: don't stack with another iron prenatal without your provider"] },
  { k: "folate", sym: "Fa", name: "Folic acid", form: "amount pending formulation", amt: "400 mcg", pct: 100, ref: "target: the CDC recommends 400 mcg daily", color: "#4FA3E0", pending: true,
    why: ["Supports normal neural tube development*", "Recommended before and during pregnancy (CDC)", "Final amount set with a food scientist"] },
  { k: "iodine", sym: "I", name: "Iodine", form: "amount pending formulation", amt: "150 mcg", pct: 100, ref: "target: the American Thyroid Association recommends 150 mcg daily in pregnancy", color: "#8C7BE0", pending: true,
    why: ["Supports normal thyroid function and fetal development*", "Many prenatal vitamins don't include it", "Final amount set with a food scientist"] },
  { k: "lytes", sym: "Na K", name: "Electrolytes", form: "sodium + potassium, amounts pending", amt: "—", pct: 35, ref: "light hydration support, not a sports drink", color: "#FF8FA8", pending: true,
    why: ["Makes it a hydration drink, not just a supplement", "Kept low: carry is never marketed for energy or performance", "Amounts set during formulation"] },
];
const formula = {
  title: "Formula",
  html: () => `
  <section class="wrap" style="padding-top:60px">
    ${kick("The formula")}
    <h1 style="font-size:clamp(44px,7vw,96px)">Five things. <em class="serif">Nothing extra.</em></h1>
    <p class="lead" style="margin-top:18px">Each stick pack is built around the nutrients prenatal pills often miss, in a tart watermelon drink with zero sugar. Tap a nutrient to see why it's there.</p>
    <div class="facts-wrap">
      <div class="nutrients">${NUTS.map((n, i) => `<button class="nut ${i === 0 ? "on" : ""}" data-k="${n.k}"><span class="sym" style="background:${n.color}">${n.sym}</span><span><b>${n.name}</b><small>${n.form}</small></span><span class="amt">${n.amt}${n.pending ? "<small><br>target</small>" : ""}</span></button>`).join("")}</div>
      <div class="card pad detail" id="detail"></div>
    </div>
  </section>
  <section class="wrap">
    <div class="grid2" style="align-items:start">
      <div>
        ${kick("Label preview")}
        <h2 class="rv">Supplement Facts</h2>
        <p class="lead rv d1" style="margin:16px 0">Carry is a dietary supplement, so it carries a Supplement Facts panel. Amounts marked [—] are still being set with a food scientist.</p>
        <p class="muted rv d2"><b>Other ingredients:</b> citric acid, natural watermelon flavor, zero-calorie sweetener.<br/><b>Directions:</b> Mix one stick into 16 oz of water once a day. Ask your provider if you also take a prenatal vitamin.</p>
      </div>
      <div class="facts-panel rv d2">
        <h4>Supplement Facts</h4>
        <div class="r" style="font-size:13px">Serving size 1 stick pack · 30 servings</div>
        <div class="r thick" style="font-weight:700"><span>Amount per serving</span><span>% DV</span></div>
        <div class="r"><b>Folate</b> <span>[—] mcg DFE (folic acid)</span><span>[—]</span></div>
        <div class="r"><b>Iron</b> <span>27 mg (as ferrous bisglycinate chelate)</span><span>[—]</span></div>
        <div class="r"><b>Iodine</b> <span>[—] mcg</span><span>[—]</span></div>
        <div class="r"><b>Choline</b> <span>450 mg (as choline bitartrate)</span><span>[—]</span></div>
        <div class="r thick"><b>Sodium · Potassium</b> <span>[—]</span><span>[—]</span></div>
        <div class="sm">%DV for pregnant and lactating women. Draft for a class project, not a final label.</div>
        <div class="sm"><b>WARNING:</b> Accidental overdose of iron-containing products is a leading cause of fatal poisoning in children under 6. Keep this product out of reach of children. In case of accidental overdose, call a doctor or poison control center immediately.</div>
      </div>
    </div>
  </section>`,
  mount(el) {
    const d = el.querySelector("#detail"), C = 2 * Math.PI * 70;
    const show = (k) => {
      const n = NUTS.find((x) => x.k === k);
      d.innerHTML = `<div class="ringbox"><svg class="ringsvg" viewBox="0 0 170 170"><circle cx="85" cy="85" r="70" fill="none" stroke="#EEE8F6" stroke-width="16"/><circle class="arc" cx="85" cy="85" r="70" fill="none" stroke="${n.color}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 85 85)"/><text x="85" y="82" text-anchor="middle" font-family="Bricolage Grotesque" font-weight="800" font-size="36" fill="#1F2A5C">${n.amt}</text><text x="85" y="106" text-anchor="middle" font-size="12" fill="#6B7299">${n.pending ? "target" : "per stick"}</text></svg>
        <div><div class="kicker">${n.form}</div><h3>${n.name}</h3><p class="muted">${n.pct === 100 ? "100% " : ""}${n.ref}</p></div></div>
        <ul>${n.why.map((w) => `<li>${w}</li>`).join("")}</ul>
        <p class="fine" style="margin-top:16px">*These statements have not been evaluated by the FDA. This product is not intended to diagnose, treat, cure, or prevent any disease.</p>`;
      requestAnimationFrame(() => requestAnimationFrame(() => (d.querySelector(".arc").style.strokeDashoffset = C * (1 - n.pct / 100))));
      d.animate([{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 450, easing: "cubic-bezier(.2,.8,.2,1)" });
    };
    el.querySelectorAll(".nut").forEach((b) => b.onclick = () => { el.querySelectorAll(".nut").forEach((x) => x.classList.toggle("on", x === b)); show(b.dataset.k); });
    show("choline");
  },
};

// ======================================================================= SCIENCE
const science = {
  title: "Science",
  html: () => `
  <section class="wrap" style="padding-top:60px">
    ${kick("The science")}
    <h1 style="font-size:clamp(44px,7vw,96px)">Why a <span class="grad">drink</span>, and why these nutrients.</h1>
  </section>
  <section class="wrap" style="padding-top:0">
    <div class="compare card">
      <div><h3 style="margin-bottom:14px">A typical prenatal pill</h3><ul>
        <li><span class="no"></span>Often missing choline (35 of 47 didn't list it)</li>
        <li><span class="no"></span>A large pill to swallow when you're nauseous</li>
        <li><span class="no"></span>Iron forms that many women find hard on the stomach</li>
        <li><span class="no"></span>Premium powders can cost about $50 a month (team research)</li></ul></div>
      <div><h3 style="margin-bottom:14px">carry</h3><ul>
        <li><span class="yes"></span>450 mg choline in every stick</li>
        <li><span class="yes"></span>A drink: tear, pour, shake, sip</li>
        <li><span class="yes"></span>Chelated, micro-encapsulated iron</li>
        <li><span class="yes"></span>About $15 a month, with sponsors paying the rest ${est}</li></ul></div>
    </div>
  </section>
  <section class="wrap">
    ${kick("What the research says")}
    <div class="timeline">
      ${[
        ["Choline is the gap", "About 92% of pregnant women in the U.S. get less choline than the Adequate Intake of 450 mg a day.", "NHANES 2005–2014, published in <i>Nutrients</i> (2017)"],
        ["Prenatals rarely fill it", "In a 2024 review of 47 prenatal vitamins, 35 (74%) didn't list choline at all.", "<i>American Journal of Clinical Nutrition</i> (2024)"],
        ["Nausea is common", "70–85% of pregnant women have nausea or vomiting.", "ACOG Practice Bulletin No. 52 (2004)"],
        ["Pills can make it harder", "In one study, 63 of 97 women (65%) felt less nauseous after stopping their iron-containing prenatal pill.", "Gill et al., <i>Journal of Clinical Pharmacology</i> (2009)"],
        ["So we made a drink", "Carry puts choline, iron, folic acid and iodine in a daily hydration drink with zero sugar. We don't claim it treats or prevents nausea; it's simply not a pill.", "Formula details on the <a href=\"#/formula\" style=\"text-decoration:underline\">Formula</a> tab"],
      ].map(([h, p, s], i) => `<div class="tl-item card pad rv d${(i % 4) + 1}"><h3>${h}</h3><p style="margin:8px 0" class="lead">${p}</p><div class="src">Source: ${s}</div></div>`).join("")}
    </div>
  </section>
  <section class="wrap">
    <div class="grid2">
      <div>${kick("Recommended daily amounts in pregnancy")}<h2 class="rv">What the experts recommend.</h2></div>
      <div class="card pad rv d1"><table class="facts-table"><thead><tr><th>Nutrient</th><th>Daily amount</th><th>Who says</th></tr></thead><tbody>
        <tr><td><b>Choline</b></td><td>450 mg (Adequate Intake)</td><td>National Academies / NIH</td></tr>
        <tr><td><b>Iron</b></td><td>27 mg (RDA) · 45 mg upper limit</td><td>National Academies / NIH</td></tr>
        <tr><td><b>Folic acid</b></td><td>400 mcg</td><td>CDC</td></tr>
        <tr><td><b>Iodine</b></td><td>150 mcg (supplement)</td><td>American Thyroid Association</td></tr></tbody></table>
        <p class="fine" style="margin-top:14px">General information, not medical advice. Your provider knows your needs.</p></div>
    </div>
  </section>`,
};

// ======================================================================= SPONSORS
const PALETTES = [
  { bg: "#F7E7D6", accent: "#F4B88A", ink: "#5B3A1E" }, { bg: "#DCEFE6", accent: "#9FD5BD", ink: "#1D4D3A" },
  { bg: "#E3E7FB", accent: "#B7BDF0", ink: "#1F2A5C" }, { bg: "#FFE3EA", accent: "#FFA3B6", ink: "#7A1E3E" },
  { bg: "#1F2A5C", accent: "#4FA3E0", ink: "#FFFFFF" }, { bg: "#FFF3C9", accent: "#F7C948", ink: "#4A3B00" },
];
const sponsors = {
  title: "Sponsors",
  html: () => `
  <section class="wrap" style="padding-top:60px">
    <div class="grid2">
      <div>
        ${kick("For brands")}
        <h1 style="font-size:clamp(44px,6.5vw,88px)">Be in her kitchen <em class="serif">every day</em> for 30 days.</h1>
        <p class="lead" style="margin-top:18px">Carry boxes sit on the counter of an expecting parent for a month, and she opens one of your stick packs every morning. It's a placement she sees daily, from a brand she trusts.</p>
        <div class="row" style="margin-top:28px"><a class="btn btn-primary" href="#/contact?topic=sponsor">Request the media kit</a><a class="btn btn-ghost" href="#builder">Design your box</a></div>
      </div>
      <div class="card pad rv">
        <div class="big-num grad" data-count="84">0%</div>
        <p class="lead" style="color:var(--navy);font-weight:600;margin:10px 0">of women's health businesses have had ads rejected on Meta.</p>
        <p class="src">Source: Center for Intimacy Justice (2025)</p>
        <p class="muted" style="margin-top:14px">Reaching expecting parents online is hard. A physical placement in the box sidesteps ad-platform rejections and builds trust.</p>
      </div>
    </div>
  </section>
  <section class="wrap" style="padding-top:0">
    ${kick("Placements")}
    <div class="placements">
      ${[["box", "Side ads · 4 spots", "3 × 2 in, two on each long side of the box. On the counter all month.", "sideA", "about $1.50 a box"], ["gift", "Top ads · 2 spots", "3 × 1.5 in on the lid, seen every time she opens the box.", "top", "about $2 a box"], ["stick", "Stick-pack ads", "One sponsor across all 30 sticks, one opened every morning.", "sideB", "about $4 a box"], ["shield", "carry ends", "carry branding on the front end and Supplement Facts on the back. Not for sale.", "front", "not sold"]]
        .map(([k, h, p, face, price], i) => `<div class="card placement rv d${i + 1} ${i === 0 ? "on" : ""}" data-face="${face}"><div class="ico">${icon(k)}</div><h3>${h}</h3><p class="muted" style="margin-top:8px">${p}</p><p style="margin-top:10px;font-weight:700;color:var(--rose-d)">${price}${price === "not sold" ? "" : " " + est}</p></div>`).join("")}
    </div>
    <p class="fine" style="margin-top:12px">The box is 6.5 × 4.34 × 3.16 in: 6 box ads plus the stick packs. Sold in runs of 1,000 boxes; a fully sold box carries about $14 of sponsorship ${est}. No sponsor has signed yet; every brand shown on our boxes is a fictional sample.</p>
  </section>
  <section class="wrap" id="builder">
    ${kick("Try it")}
    <h2 class="rv">Design your box in 3D.</h2>
    <div class="builder">
      <div class="card pad">
        <div class="field"><label for="b-brand">Brand name</label><input id="b-brand" value="Nestwell" maxlength="20" /></div>
        <div class="field"><label for="b-head">Headline</label><input id="b-head" value="Room to grow." maxlength="30" /></div>
        <div class="field"><label for="b-sub">One line of copy</label><input id="b-sub" value="Cribs that become big-kid beds." maxlength="44" /></div>
        <div class="field"><label>Colors</label><div class="color-row">${PALETTES.map((p, i) => `<button data-pal="${i}" class="${i === 1 ? "on" : ""}" style="background:linear-gradient(135deg,${p.bg} 50%,${p.accent} 50%)" aria-label="Palette ${i + 1}"></button>`).join("")}</div></div>
        <div class="field"><label>Logo (optional)</label><label class="upload">${icon("spark", "#6B7299", 20)}<span id="upName">Upload a PNG or SVG. It stays on your computer.</span><input type="file" id="b-logo" accept="image/png,image/svg+xml,image/jpeg" hidden /></label></div>
        <div class="field"><label>Ad spot</label><div class="topic" id="b-slot" style="margin:0"><button type="button" class="on" data-slot="sideA">Side ad · 3 × 2 in</button><button type="button" data-slot="top">Top ad · 3 × 1.5 in</button></div></div>
        <div class="row" style="margin-top:6px"><button class="btn btn-ghost" id="viewSide">Show side</button><button class="btn btn-ghost" id="viewTop">Show top</button><button class="btn btn-ghost" id="viewFront">Show carry end</button></div>
        <p class="fine" style="margin-top:12px">carry branding stays on the front end and Supplement Facts on the back end of every box: the FDA requires the product name and net quantity on the front panel.</p>
      </div>
      ${stage("sponsorStage", "Drag to turn · your ad updates live")}
    </div>
  </section>
  <section class="wrap">
    <div class="grid2" style="align-items:start">
      <div>
        ${kick("Who we work with")}
        <h2 class="rv">We screen every sponsor.</h2>
        <p class="lead rv d1" style="margin-top:16px">The best sponsors benefit when families are healthy, not from the audience being vulnerable. We turn money down to keep that promise.</p>
      </div>
      <div class="card pad rv d1 policy">
        <ul><li class="yes">Baby gear and nursery</li><li class="yes">Registries and retailers</li><li class="yes">Health systems and insurers</li><li class="yes">Clinics and pharmacies</li><li class="yes">Local St. Louis businesses</li></ul>
        <ul><li class="no">Infant formula (WHO Code)</li><li class="no">Alcohol, tobacco, vaping</li><li class="no">Gambling and payday lenders</li><li class="no">Soda and fast food</li><li class="no">Political campaigns</li></ul>
      </div>
    </div>
    <div class="card pad rv" style="margin-top:20px"><b>Privacy promise:</b> sponsors get placement counts and offer redemptions in aggregate. We never sell or share customers' pregnancy information. Pregnancy data is sensitive health data, and we treat it that way.</div>
  </section>`,
  mount(el) {
    const scene = mountScene(el, "sponsorStage", { mode: "sponsor" });
    let pal = 1, logo = null, slot = "sideA";
    const ICONS = ["stroll", "crib", "moon", "list", "car", "heart"];
    const redraw = () => scene?.setAd(slot, 0, { ...PALETTES[pal], icon: ICONS[pal], brand: el.querySelector("#b-brand").value, headline: el.querySelector("#b-head").value, sub: el.querySelector("#b-sub").value, logo });
    ["#b-brand", "#b-head", "#b-sub"].forEach((s) => el.querySelector(s).addEventListener("input", () => { redraw(); scene?.view(slot); }));
    el.querySelectorAll("[data-slot]").forEach((b) => b.onclick = () => { slot = b.dataset.slot; el.querySelectorAll("[data-slot]").forEach((x) => x.classList.toggle("on", x === b)); redraw(); scene?.view(slot); });
    el.querySelectorAll("[data-pal]").forEach((b) => b.onclick = () => { pal = +b.dataset.pal; el.querySelectorAll("[data-pal]").forEach((x) => x.classList.toggle("on", x === b)); redraw(); });
    el.querySelector("#b-logo").onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      const img = new Image(); img.onload = () => { logo = img; redraw(); }; img.src = URL.createObjectURL(f);
      el.querySelector("#upName").textContent = f.name;
    };
    el.querySelector("#viewSide").onclick = () => scene?.view("sideA"); el.querySelector("#viewTop").onclick = () => scene?.view("top"); el.querySelector("#viewFront").onclick = () => scene?.view("front");
    el.querySelectorAll(".placement").forEach((p) => p.onclick = () => { el.querySelectorAll(".placement").forEach((x) => x.classList.toggle("on", x === p)); el.querySelector("#builder").scrollIntoView({ behavior: "smooth" }); scene?.view(p.dataset.face); });
    redraw();
    return () => scene?.destroy();
  },
};

// ======================================================================= WHY IT'S CHEAP
const cheap = {
  title: "Why it's $15",
  html: () => `
  <section class="wrap" style="padding-top:60px">
    ${kick("How we're cheap")}
    <h1 style="font-size:clamp(44px,7vw,96px)">A $15 box, <em class="serif">paid for twice.</em></h1>
    <p class="lead" style="margin-top:18px">You pay part of the cost. A sponsor pays the rest to be on the box. The box costs the same to make either way: move the two sliders to see how you and a sponsor split it. Every number here is a planning estimate ${est}.</p>
    <div class="calc">
      <div class="card pad">
        ${slider("price", "You pay per box", 5, 30, 1, 15)}
        ${slider("spon", "Sponsor pays per box", 0, 25, 0.5, 14)}
        <div class="muted" style="font-weight:600;margin:6px 0 8px">What those two payments cover, per box</div>
        <div class="sum-row"><span>Making the box (30 sticks + printed box)</span><span>$7.60</span></div>
        <div class="sum-row"><span>Shipping + packing (shipped 3 boxes at a time)</span><span>$4.85</span></div>
        <div class="sum-row"><span>Marketing (winning a customer)</span><span>$5</span></div>
        <div class="sum-row"><span>Payment fees (3%) + 10% give-back</span><span id="feesT"></span></div>
        <p class="fine" style="margin-top:10px">Sponsor money: the box has 4 side ads (~$1.50 each), 2 top ads (~$2 each) and a stick-pack ad (~$4), about $14 a box when every spot sells; plan on ~$10.50 at 75% sold. Costs assume quarterly shipping. All planning estimates; real quotes will replace them. 10% of revenue goes to postpartum depression research.</p>
      </div>
      <div class="card pad">
        <div class="bars">
          <div class="bar-row"><div class="lbl"><span>Money in, per box</span><span id="inT"></span></div><div class="stack" id="inBar"></div></div>
          <div class="bar-row"><div class="lbl"><span>Money out, per box</span><span id="outT"></span></div><div class="stack" id="outBar"></div></div>
        </div>
        <div class="legend"><span><i style="background:#FFA3B6"></i>You</span><span><i style="background:#8DCCF3"></i>Sponsor</span><span><i style="background:#B7BDF0"></i>Making it</span><span><i style="background:#F4C7A1"></i>Shipping</span><span><i style="background:#C9E4D4"></i>Marketing</span><span><i style="background:#E9D5F5"></i>Fees + 10% give-back</span></div>
        <div class="grid2" style="margin-top:28px;gap:16px">
          <div><div class="muted">Left over per box</div><div class="big-num" id="margin">$0</div></div>
          <div><div class="muted">Without a sponsor, you'd pay at least</div><div class="big-num grad" id="nospon">$0</div></div>
        </div>
        <p class="muted" id="verdict" style="margin-top:12px"></p>
      </div>
    </div>
  </section>
  <section class="wrap">
    ${kick("Compared with")}
    <div class="card pad rv"><div class="bars" id="cmp"></div><p class="fine" style="margin-top:12px">Premium prenatal powder subscription about $50 a month (team research). Carry ${est}.</p></div>
  </section>
  <section class="wrap">
    <div class="grid3">
      ${[["coin", "Ads, not markups", "Sponsors cover most of the cost, so we don't need a premium price to stay in business."], ["box", "Lean, travel-friendly packaging", "Paper box and slim foil sticks that slip into a purse, bag or diaper bag. No plastic tub, no scoop."], ["heart", "Give-back built in", "10% to postpartum depression research comes out of revenue, not out of what's left over."]].map(([k, h, p], i) => `<div class="card pad rv d${i + 1} tilt"><div class="ico" style="width:54px;height:54px;border-radius:16px;background:var(--grad);display:grid;place-items:center;margin-bottom:14px">${icon(k)}</div><h3>${h}</h3><p class="muted" style="margin-top:8px">${p}</p></div>`).join("")}
    </div>
    <p class="fine" style="margin-top:18px">Honest caveat: sponsor revenue per box is our least-tested number. It depends on signing sponsors and renewing them. We'll update this page as real quotes come in.</p>
  </section>`,
  mount(el) {
    const COST = { cogs: 7.6, ship: 4.85, cac: 5 };   // fixed planning estimates; only the two payers move
    const v = (k) => (k in COST ? COST[k] : +el.querySelector("#s-" + k).value);
    const seg = (parts, max) => parts.map(([val, c, t]) => `<i style="flex-grow:${Math.max(val, 0.0001)};background:${c}" title="${t}: ${money(val)}">${val / max > 0.12 ? t : ""}</i>`).join("") + `<i style="flex-grow:${Math.max(0.0001, max - parts.reduce((s, p) => s + p[0], 0))};background:transparent"></i>`;
    const update = () => {
      el.querySelectorAll("input[type=range]").forEach((r) => { r.style.setProperty("--p", ((r.value - r.min) / (r.max - r.min)) * 100 + "%"); el.querySelector(`output[for=${r.id}]`).textContent = money(+r.value); });
      const price = v("price"), spon = v("spon"), rev = price + spon, fees = 0.03 * price + 0.1 * rev;
      const out = v("cogs") + v("ship") + v("cac") + fees, left = rev - out, max = Math.max(rev, out, 1);
      el.querySelector("#inBar").innerHTML = seg([[price, "#FFA3B6", "You"], [spon, "#8DCCF3", "Sponsor"]], max);
      el.querySelector("#outBar").innerHTML = seg([[v("cogs"), "#B7BDF0", "Making"], [v("ship"), "#F4C7A1", "Shipping"], [v("cac"), "#C9E4D4", "Marketing"], [fees, "#E9D5F5", "Fees + give-back"]], max);
      el.querySelector("#feesT").textContent = money(Math.round(fees * 100) / 100);
      el.querySelector("#inT").textContent = money(rev); el.querySelector("#outT").textContent = money(out);
      const m = el.querySelector("#margin"); m.textContent = (left < 0 ? "−" : "") + money(Math.abs(left)); m.style.color = left < 0 ? "#B83466" : "#1F2A5C";
      const breakEven = (v("cogs") + v("ship") + v("cac") - 0.9 * spon) / 0.87;   // left = 0.87·price + 0.9·sponsor − costs
      el.querySelector("#nospon").textContent = money(Math.max(0, (v("cogs") + v("ship") + v("cac")) / 0.87));
      el.querySelector("#verdict").textContent = left >= 0 ? `At these numbers each box makes ${money(left)} (${Math.round((left / rev) * 100)}% of revenue).` : `At these numbers each box loses money. You'd need to charge about ${money(Math.max(0, breakEven))} or sign bigger sponsors.`;
      const cmp = [["Premium prenatal powder", 50, "#E9D5F5"], ["carry (you pay)", price, "#FFA3B6"]];
      el.querySelector("#cmp").innerHTML = cmp.map(([n, p, c]) => `<div class="bar-row"><div class="lbl"><span>${n}</span><span>${money(p)}/mo</span></div><div class="stack"><i style="flex-grow:${p};background:${c}"></i><i style="flex-grow:${Math.max(0.0001, 55 - p)};background:transparent"></i></div></div>`).join("");
    };
    el.querySelectorAll("input[type=range]").forEach((r) => r.addEventListener("input", update));
    update();
  },
};
function slider(id, label, min, max, step, val) { return `<div class="slider"><div class="top"><label for="s-${id}">${label}</label><output for="s-${id}"></output></div><input type="range" id="s-${id}" min="${min}" max="${max}" step="${step}" value="${val}" /></div>`; }

// ======================================================================= ABOUT
const about = {
  title: "About",
  html: () => `
  <section class="wrap" style="padding-top:60px">
    <div class="grid2">
      <div>
        ${kick("Our story")}
        <h1 style="font-size:clamp(44px,6.5vw,88px)">Built for mothers like <span class="grad">Maria.</span></h1>
        <p class="lead" style="margin-top:18px">Maria gave birth last week. Throughout her pregnancy she dealt with the daily challenge of managing nausea, getting the right nutrients and staying hydrated. Carry is our answer: a prenatal drink mix that's easy to stomach and cheap enough to keep taking.</p>
      </div>
      <div class="photo rv" style="aspect-ratio:4/3.2"><img src="assets/img/baby-basket.jpg" alt="A newborn sleeping in a woven basket" /></div>
    </div>
  </section>
  <section class="wrap">
    ${kick("What we believe")}
    <div class="values">
      ${[["heart", "Nutrition shouldn't depend on income", "Sponsors cover most of the cost so the price stays low for every expecting mom."], ["shield", "Honest claims only", "Every number is sourced. We don't claim carry treats or prevents anything."], ["people", "Ads that respect families", "We screen sponsors and never sell pregnancy data."]].map(([k, h, p], i) => `<div class="card value rv d${i + 1} tilt"><div class="ico">${icon(k)}</div><h3>${h}</h3><p class="muted" style="margin-top:8px">${p}</p></div>`).join("")}
    </div>
  </section>
  <section class="wrap">
    <div class="grid2" style="align-items:start">
      <div>
        ${kick("The team")}
        <h2 class="rv">Team carry.</h2>
        <p class="lead rv d1" style="margin-top:16px">We're a highly motivated, interdisciplinary team of students at Washington University in St. Louis. To build carry, we're looking for:</p>
        <div class="row rv d2" style="margin-top:18px">${["Marketing specialists", "Advertising agencies", "Women's health experts", "Nutritionists"].map((x) => `<span class="pill">${x}</span>`).join("")}</div>
        <a class="btn btn-primary rv d3" style="margin-top:26px" href="#/contact?topic=partner">Work with us</a>
      </div>
      <div class="card pad rv d1">
        <div class="sdg"><div class="badge">SDG 2<br>Zero<br>Hunger</div><div><h3>UN Sustainable Development Goal 2</h3><p class="muted" style="margin-top:6px">Target 2.2: end all forms of malnutrition, including the nutritional needs of pregnant and lactating women.</p></div></div>
        <hr style="border:0;border-top:1px solid var(--line);margin:22px 0" />
        <div class="sdg"><div class="badge" style="background:var(--grad);color:var(--navy)">${icon("pin")}</div><div><h3>Starting in St. Louis</h3><p class="muted" style="margin-top:6px">Our pilot works with local OB-GYN offices and family clinics, through free sample kits and a clinic partnership to track anemia rates.</p></div></div>
      </div>
    </div>
  </section>
  <section class="wrap">
    ${kick("Roadmap")}
    <h2 class="rv">What the prize money funds.</h2>
    <div class="timeline">
      ${[["1 · Operating costs", "Getting the company set up to run."], ["2 · Find a manufacturer", "A co-packer for stick packs and the box."], ["3 · Product testing", "Formulation, taste, stability and label review with a food scientist."], ["4 · Clinic partnership", "Partner with a St. Louis clinic to track anemia rates during the pilot."]].map(([h, p], i) => `<div class="tl-item card pad rv d${i + 1}"><h3>${h}</h3><p class="muted" style="margin-top:6px">${p}</p></div>`).join("")}
    </div>
  </section>`,
};

// ======================================================================= CONTACT
const TOPICS = { customer: "I'm expecting", sponsor: "Sponsor / brand", partner: "Clinic or partner", press: "Press", invest: "Investor or judge" };
const contact = {
  title: "Contact",
  html: (q) => `
  <section class="wrap" style="padding-top:60px">
    ${kick("Reach out")}
    <h1 style="font-size:clamp(44px,7vw,96px)">Let's <em class="serif">talk.</em></h1>
    <div class="contact-grid">
      <div class="grid3" style="grid-template-columns:1fr">
        ${[["mail", "Email", "hello@carry.example", "Placeholder address for the class prototype"], ["pin", "Where", "St. Louis, Missouri", "Washington University in St. Louis"], ["people", "Sponsors", "Ask for the media kit", "Placements, pricing, screening policy"]].map(([k, h, b, p], i) => `<div class="card pad rv d${i + 1}" style="display:flex;gap:16px;align-items:center"><div style="width:54px;height:54px;flex:none;border-radius:16px;background:var(--grad);display:grid;place-items:center">${icon(k)}</div><div><div class="muted" style="font-size:13px">${h}</div><b style="font-size:18px">${b}</b><div class="fine">${p}</div></div></div>`).join("")}
      </div>
      <form class="card pad" id="ctForm" novalidate>
        <div class="field"><label>What's this about?</label><div class="topic">${Object.entries(TOPICS).map(([k, t]) => `<button type="button" data-topic="${k}" class="${(q.get("topic") || "customer") === k ? "on" : ""}">${t}</button>`).join("")}</div></div>
        <div class="two">${field("cname", "Name", "text", "autocomplete=\"name\"")}${field("cemail", "Email", "email", "autocomplete=\"email\"")}</div>
        <div class="field" id="orgField" style="display:none"><label for="corg">Company</label><input id="corg" name="corg" /></div>
        <div class="field"><label for="cmsg">Message</label><textarea id="cmsg" name="cmsg" rows="5" placeholder="How can we help?"></textarea><span class="err">Please write a short message.</span></div>
        <button class="btn btn-primary" style="width:100%">Send message</button>
        <p class="fine" style="margin-top:10px">Demo: messages are saved in this browser only. Nothing is sent anywhere.</p>
      </form>
    </div>
  </section>
  <section class="wrap faq" style="padding-top:0">${kick("Quick answers")}${faqHTML(4)}<a class="btn btn-ghost" href="#/faq" style="margin-top:20px">All questions</a></section>`,
  mount(el, ui, q) {
    let topic = q.get("topic") || "customer";
    const org = () => (el.querySelector("#orgField").style.display = ["sponsor", "partner", "press", "invest"].includes(topic) ? "" : "none");
    el.querySelectorAll("[data-topic]").forEach((b) => b.onclick = () => { topic = b.dataset.topic; el.querySelectorAll("[data-topic]").forEach((x) => x.classList.toggle("on", x === b)); org(); });
    org();
    el.querySelector("#ctForm").onsubmit = (e) => {
      e.preventDefault(); const f = e.target; let ok = true;
      [["cname", (v) => v.trim().length > 1], ["cemail", (v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)], ["cmsg", (v) => v.trim().length > 4]].forEach(([k, r]) => { const bad = !r(f.elements[k].value); f.elements[k].closest(".field").classList.toggle("bad", bad); if (bad) ok = false; });
      if (!ok) return ui.toast("Please fill in the highlighted fields");
      try { const all = JSON.parse(localStorage.getItem("carry-msgs") || "[]"); all.unshift({ topic, at: Date.now(), msg: f.elements.cmsg.value.slice(0, 500) }); localStorage.setItem("carry-msgs", JSON.stringify(all.slice(0, 20))); } catch {}
      f.reset(); ui.toast("Thanks! We'll be in touch (demo: saved in your browser)."); ui.confetti(40);
    };
  },
};

// ======================================================================= FAQ / PRIVACY
const FAQ = [
  ["Is carry a replacement for my prenatal vitamin?", "Talk to your provider. Carry has choline, iron, folic acid and iodine, but it isn't a complete multivitamin. Don't combine it with another iron-containing prenatal unless your provider says so; the iron upper limit is 45 mg a day."],
  ["Why are there ads on the box?", "Sponsors pay to be on the box and the stick packs, which keeps carry at about $15 a month. You get the same price whether or not you use their offers."],
  ["Do sponsors get my information?", "No. Sponsors see only aggregate numbers, like how many boxes carried their ad or how many offers were redeemed. We never sell or share pregnancy information."],
  ["Which sponsors do you turn down?", "Infant formula, alcohol, tobacco and vaping, gambling, payday lenders, soda and fast food, and political campaigns."],
  ["Does carry help with nausea?", "We don't make that claim. Carry is a drink instead of a pill, which some people find easier to take. Talk to your provider about nausea."],
  ["What does it taste like?", "Tart watermelon with zero sugar. The iron is micro-encapsulated to keep the metallic taste out."],
  ["When can I buy it?", "Carry is a pre-launch class project at WashU. This store is a demo, so no orders ship and no payment is taken."],
  ["Is it a food or a supplement?", "A dietary supplement, with a Supplement Facts label. Some amounts are still being finalized with a food scientist."],
];
const faqHTML = (n = FAQ.length) => FAQ.slice(0, n).map(([q, a], i) => `<details class="rv d${(i % 4) + 1}"${i === 0 ? " open" : ""}><summary>${q}</summary><p>${a}</p></details>`).join("");
const faq = { title: "FAQ", html: () => `<section class="wrap faq" style="padding-top:60px">${kick("FAQ")}<h1 style="font-size:clamp(44px,7vw,96px);margin-bottom:30px">Questions, <em class="serif">answered.</em></h1>${faqHTML()}</section>` };
const privacy = {
  title: "Privacy", html: () => `<section class="wrap" style="padding-top:60px;max-width:820px">${kick("Privacy")}<h1 style="font-size:clamp(40px,6vw,76px);margin-bottom:24px">Your pregnancy is <em class="serif">your</em> business.</h1>
  <div class="card pad"><p class="lead" style="max-width:none">Pregnancy information is sensitive health data, and laws like the FTC Health Breach Notification Rule and Washington's My Health My Data Act treat it that way. So do we.</p>
  <ul style="margin:18px 0 0 20px;color:var(--ink2);line-height:1.9"><li>We collect only what we need to ship your box.</li><li>A due date is optional and only used for reminders.</li><li>Sponsors never receive personal or pregnancy information, only aggregate counts.</li><li>We never sell your data.</li><li>This demo site stores your cart and messages in your own browser only. Nothing is sent to a server.</li></ul></div></section>`,
};

export const PAGES = { "": home, shop, checkout, thanks, formula, science, sponsors, cheap, about, contact, faq, privacy };
