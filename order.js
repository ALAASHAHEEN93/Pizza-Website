/* =========================================================
   Forno Nero: order confirmation and tracking (demo)
   order.html?n=FN-1234 shows that order; without ?n it shows
   the most recent one placed in this browser.
   ========================================================= */

const $ = (s, el = document) => el.querySelector(s);
const euro = (n) => "€" + n.toFixed(2);
const esc = (t) => String(t).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
const fmtTime = (d) => new Date(d).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const fmtDay = (d) => {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const day = new Date(d); day.setHours(0, 0, 0, 0);
  const diff = Math.round((day - today) / 864e5);
  return diff === 0 ? "Today" : diff === 1 ? "Tomorrow" : diff === -1 ? "Yesterday" : day.toLocaleDateString([], { weekday: "long", day: "numeric", month: "short" });
};

const wanted = new URLSearchParams(location.search).get("n");
const order = wanted ? findOrder(wanted) : loadOrders()[0];

function renderStatic() {
  const delivery = order.mode === "delivery", dinein = order.mode === "dinein";
  document.title = `Order ${order.number} — Forno Nero`;
  $("#orderNumber").textContent = order.number;
  $("#orderName").textContent = order.name.split(" ")[0];
  $("#whereLabel").textContent = delivery ? "Delivering to" : dinein ? "Dine in at" : "Pickup at";
  $("#orderWhere").textContent = order.where;
  $("#orderPay").textContent = `${euro(order.totals.total)} ${delivery ? "at the door" : dinein ? "at the table" : "at pickup"}`;

  $("#orderItems").innerHTML = order.items.map((c) => `
    <li>
      <span><b>${c.qty}× ${esc(c.name)}</b>${c.detail ? `<small>${esc(c.detail)}</small>` : ""}</span>
      <span>${euro(c.price * c.qty)}</span>
    </li>`).join("");

  const t = order.totals;
  const rows = [["Subtotal", euro(t.subtotal)]];
  if (delivery) rows.push(["Delivery", t.delivery ? euro(t.delivery) : "Free"]);
  if (t.tip) rows.push(["Tip", euro(t.tip)]);
  rows.push(["Total", euro(t.total)]);
  $("#orderTotals").innerHTML = rows.map(([k, v], i) => `<div${i === rows.length - 1 ? ' class="grand"' : ""}><dt>${k}</dt><dd>${v}</dd></div>`).join("");

  const notes = [order.kitchenNote && `Kitchen: ${order.kitchenNote}`, order.riderNote && `Rider: ${order.riderNote}`].filter(Boolean);
  $("#orderNotes").hidden = !notes.length;
  $("#orderNotes").textContent = notes.join(" · ");

  const phone = $("#orderPhone");
  phone.textContent = RESTAURANT.phone;
  phone.href = "tel:" + RESTAURANT.phone.replace(/[^\d+]/g, "");
}

// Status, countdown and tracker: redrawn every 15 seconds
function renderLive() {
  const now = Date.now();
  const steps = orderSteps(order);
  const cur = currentStep(order, now);
  const finished = cur === steps.length - 1;
  const delivery = order.mode === "delivery";
  const scheduled = order.when === "later" && now < steps[1].at;

  $("#orderLede").textContent = finished
    ? (delivery ? "Your pizza should be with you. Enjoy it hot!" : order.mode === "dinein" ? "Your pizza is on its way to your table. Enjoy!" : "Your pizza is ready at the counter. Come and get it!")
    : scheduled
      ? `We'll start your pizza just in time for ${fmtTime(order.readyAt)}.`
      : `${steps[cur].label}. ${steps[cur].note}`;

  const mins = Math.max(0, Math.ceil((order.readyAt - now) / MIN));
  $("#etaLabel").textContent = finished ? (delivery ? "Delivered around" : "Ready since") : delivery ? "Arrives in" : "Ready in";
  $("#etaTime").textContent = finished
    ? fmtTime(order.readyAt)
    : mins >= 90 ? `${Math.floor(mins / 60)} h ${mins % 60} min` : `${mins} min`;
  $("#etaAt").textContent = `${fmtDay(order.readyAt)}, ${fmtTime(order.readyAt)}`;

  $("#tracker").innerHTML = steps.map((s, i) => {
    const state = i < cur || finished ? "done" : i === cur ? "now" : "next";
    return `<li class="is-${state}"${i === cur ? ' aria-current="step"' : ""}>
      <span class="dot" aria-hidden="true">${state === "done" ? "✓" : ""}</span>
      <span class="label">${s.label}</span>
      <span class="time">${state === "next" ? "~" : ""}${fmtTime(s.at)}</span>
    </li>`;
  }).join("");

  if (finished) clearInterval(timer);
  return finished;
}

// Put the same items back in the cart and go to checkout
$("#reorderBtn").addEventListener("click", () => {
  const CART_KEY = "forno-nero-cart";
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch {}
  for (const item of order.items) {
    const same = cart.find((c) => c.key === item.key);
    if (same) same.qty += item.qty; else cart.push({ ...item });
  }
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {}
  location.href = "checkout.html";
});

$("#printBtn").addEventListener("click", () => window.print());

let timer;
if (order) {
  renderStatic();
  if (!renderLive()) timer = setInterval(renderLive, 15000);
} else {
  $("#orderCard").hidden = true;
  $("#noOrder").hidden = false;
}
