// Demo store: planned prices (EST.), cart kept in this browser only. No payments are taken.
export const PLANS = {
  sub: { id: "sub", name: "Monthly subscription", short: "Subscribe", price: 15, every: "/ month", note: "30 sticks every 30 days · pause or cancel anytime", tag: "Best value" },
  bundle: { id: "bundle", name: "3-month bundle", short: "3 boxes", price: 42, every: "one time", note: "90 sticks · $14 a box", was: 45 },
  once: { id: "once", name: "One-time box", short: "1 box", price: 18, every: "one time", note: "30 sticks · try it first" },
};
export const FLAVORS = { watermelon: { name: "Tart watermelon", color: "linear-gradient(135deg,#FF8FA8,#E0457B)" } };
export const FREE_SHIP = 30, SHIP = 4.95;

const KEY = "carry-cart-v1", ORD = "carry-orders-v1";
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

let cart = read(KEY, []);
const subs = new Set();
const emit = () => { write(KEY, cart); subs.forEach((f) => f(cart)); };
export const onCart = (f) => (subs.add(f), () => subs.delete(f));
export const getCart = () => cart;
export function add(plan, flavor = "watermelon", qty = 1) {
  const key = plan + ":" + flavor, hit = cart.find((l) => l.key === key);
  if (hit) hit.qty = Math.min(9, hit.qty + qty); else cart.push({ key, plan, flavor, qty });
  emit();
}
export function setQty(key, qty) { cart = cart.map((l) => (l.key === key ? { ...l, qty } : l)).filter((l) => l.qty > 0); emit(); }
export function clear() { cart = []; emit(); }
export const count = () => cart.reduce((n, l) => n + l.qty, 0);
export function totals() {
  const sub = cart.reduce((s, l) => s + PLANS[l.plan].price * l.qty, 0);
  const hasSub = cart.some((l) => l.plan === "sub");
  const ship = sub === 0 || sub >= FREE_SHIP || hasSub ? 0 : SHIP;
  return { sub, ship, total: sub + ship, hasSub };
}
export function placeOrder(info) {
  const id = "CRY-" + Math.random().toString(36).slice(2, 7).toUpperCase();
  const order = { id, at: new Date().toISOString(), items: cart, ...totals(), name: info.name, city: info.city };
  write(ORD, [order, ...read(ORD, [])].slice(0, 20));
  clear();
  return order;
}
export const money = (n) => "$" + n.toFixed(2).replace(/\.00$/, "");
