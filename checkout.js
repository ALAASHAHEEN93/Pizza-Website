/* =========================================================
   Forno Nero: checkout (demo, no payment is taken)
   Reads the order saved by script.js in localStorage.
   ========================================================= */

const CART_KEY = "forno-nero-cart";
const DELIVERY_FEE = 2.5;
const FREE_DELIVERY_FROM = 30;
const PICKUP_MIN = 20, DELIVERY_MIN = 35;
const ADDRESS = RESTAURANT.address;

// Opening hours in minutes from midnight, from restaurant.js
const HOURS = RESTAURANT.minutes;

const $ = (s, el = document) => el.querySelector(s);
const euro = (n) => "€" + n.toFixed(2);
const form = $("#coForm");

let cart = [];
try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { cart = []; }
const saveCart = () => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {} };

const val = (name) => form.elements[name]?.value?.trim() ?? "";
const mode = () => form.elements.mode.value;
const when = () => form.elements.when.value;

// ---------- Money ----------
let useReward = true;   // the free 10th pizza, when the stamp card is full
let gift = null;        // { code, balance } once a gift card code is applied
const round2 = (n) => Math.round(n * 100) / 100;
const giftPurchases = () => cart.filter((c) => c.key.startsWith("gift-")).reduce((s, c) => s + c.price * c.qty, 0);

function totals() {
  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const reward = useReward && hasFreePizza() ? freePizzaValue(cart) : 0;
  const delivery = mode() === "delivery" && subtotal > 0 && subtotal < FREE_DELIVERY_FROM ? DELIVERY_FEE : 0;
  const tip = Math.round((subtotal - reward) * Number(form.elements.tip.value)) / 100;
  const due = subtotal - reward + delivery + tip;
  // A gift card pays for food, not for other gift cards
  const giftUsed = gift ? round2(Math.min(gift.balance, Math.max(0, due - giftPurchases()))) : 0;
  return { subtotal, reward, delivery, tip, gift: giftUsed, total: round2(due - giftUsed) };
}

// ---------- Time slots ----------
const fmtTime = (d) => d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const fmtDay = (d) => {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const day = new Date(d); day.setHours(0, 0, 0, 0);
  const diff = Math.round((day - today) / 864e5);
  return diff === 0 ? "Today" : diff === 1 ? "Tomorrow" : d.toLocaleDateString([], { weekday: "long" });
};

// Slots every 15 minutes on the next day we're open, starting at least `lead` minutes from now
function nextSlots(lead) {
  const now = new Date();
  for (let offset = 0; offset < 8; offset++) {
    const day = new Date(now); day.setDate(now.getDate() + offset); day.setHours(0, 0, 0, 0);
    const h = HOURS[day.getDay()];
    if (!h) continue;
    const earliest = offset === 0 ? now.getHours() * 60 + now.getMinutes() + lead : h[0] + lead;
    let start = Math.max(h[0] + lead, Math.ceil(earliest / 15) * 15);
    const slots = [];
    for (let m = start; m <= h[1] - 15; m += 15) {
      const d = new Date(day); d.setMinutes(m);
      slots.push(d);
    }
    if (slots.length) return slots;
  }
  return [];
}

function openNow(lead) {
  const now = new Date();
  const h = HOURS[now.getDay()];
  const m = now.getHours() * 60 + now.getMinutes();
  return !!h && m >= h[0] && m + lead <= h[1];
}

function refreshTimes() {
  const lead = mode() === "delivery" ? DELIVERY_MIN : PICKUP_MIN;
  const asapOK = openNow(lead);
  const asap = form.querySelector('input[name="when"][value="asap"]');
  asap.disabled = !asapOK;
  $("#asapChoice").classList.toggle("is-disabled", !asapOK);
  $("#asapLabel").textContent = asapOK ? `About ${lead} min (${fmtTime(new Date(Date.now() + lead * 6e4))})` : "We're closed right now";
  if (!asapOK && asap.checked) form.querySelector('input[name="when"][value="later"]').checked = true;

  const slots = nextSlots(lead);
  const sel = $("#slot");
  const prev = sel.value;
  sel.innerHTML = slots.length
    ? slots.map((d) => `<option value="${d.toISOString()}">${fmtDay(d)}, ${fmtTime(d)}</option>`).join("")
    : `<option value="">No slots available</option>`;
  if ([...sel.options].some((o) => o.value === prev)) sel.value = prev;
  $("#scheduleLabel").textContent = slots.length ? `First slot: ${fmtDay(slots[0])}, ${fmtTime(slots[0])}` : "No slots this week";
  $("#slotField").hidden = when() !== "later";
}

// ---------- Rendering ----------
function renderItems() {
  const list = $("#coItems");
  list.innerHTML = cart.map((c, i) => `
    <li>
      <img src="${c.img || "images/crust.jpg"}" alt="" />
      <div class="co-item-text">
        <strong>${c.name}</strong>
        <span>${c.detail}</span>
        <div class="qty">
          <button type="button" data-dec="${i}" aria-label="One less ${c.name}">−</button>${c.qty}
          <button type="button" data-inc="${i}" aria-label="One more ${c.name}">+</button>
        </div>
      </div>
      <b>${euro(c.price * c.qty)}</b>
    </li>`).join("");
  $("#coEmpty").hidden = cart.length > 0;
  $("#placeBtn").disabled = cart.length === 0;
  renderTotals();
}

function renderTotals() {
  const t = totals();
  $("#tSubtotal").textContent = euro(t.subtotal);
  $("#tDeliveryRow").hidden = mode() !== "delivery";
  $("#tDelivery").textContent = t.delivery ? euro(t.delivery) : "Free";
  $("#tTipRow").hidden = !t.tip;
  $("#tRewardRow").hidden = !t.reward;
  $("#tReward").textContent = "−" + euro(t.reward);
  $("#tGiftRow").hidden = !t.gift;
  $("#tGift").textContent = "−" + euro(t.gift);
  renderReward();
  $("#tTip").textContent = euro(t.tip);
  $("#tTotal").textContent = euro(t.total);
  $("#placeBtn").textContent = cart.length ? `Place order · ${euro(t.total)}` : "Place order";
  const left = FREE_DELIVERY_FROM - t.subtotal;
  $("#deliveryFeeLabel").textContent = left > 0 ? `€2.50 · free over €30 (${euro(left)} to go)` : "Free delivery on this order";
}

function refreshMode() {
  const delivery = mode() === "delivery";
  $("#addressFields").hidden = !delivery;
  $("#tableFields").hidden = mode() !== "dinein";
  $("#payOnArrivalTitle").textContent = { pickup: "Pay at pickup", dinein: "Pay at the table", delivery: "Pay at the door" }[mode()];
  refreshTimes();
  renderTotals();
}

// ---------- Stamp card reward ----------
function renderReward() {
  const box = $("#rewardBox");
  const n = stampCount(), pizzas = cart.reduce((s, c) => s + pizzasIn(c) * c.qty, 0);
  if (hasFreePizza() && freePizzaValue(cart)) {
    box.innerHTML = `<label class="reward-toggle"><input type="checkbox" id="useReward" ${useReward ? "checked" : ""} />
      <span><strong>Use your free pizza</strong><small>Your stamp card is full: ${euro(freePizzaValue(cart))} off the cheapest pizza in this order.</small></span></label>`;
  } else if (hasFreePizza()) {
    box.innerHTML = `<p class="reward-line">Your stamp card is full. Add a single pizza (not a deal) to get it free.</p>`;
  } else {
    box.innerHTML = `<p class="reward-line"><span class="mini-stamps" aria-hidden="true">${"●".repeat(n)}${"○".repeat(STAMPS_FOR_FREE - n)}</span>
      ${pizzas ? `This order adds <strong>${pizzas} stamp${pizzas > 1 ? "s" : ""}</strong> to your card.` : "Pizzas in this order earn stamps."} ${n}/${STAMPS_FOR_FREE} so far.</p>`;
  }
}
$("#rewardBox").addEventListener("change", (e) => {
  if (e.target.id === "useReward") { useReward = e.target.checked; renderTotals(); }
});

// ---------- Gift card ----------
function applyGift() {
  const code = val("giftCode");
  const err = form.querySelector('.error[data-for="giftCode"]');
  const ok = $("#giftOk");
  err.textContent = ""; ok.hidden = true; gift = null;
  if (code) {
    const card = findGiftCard(code);
    if (!card) err.textContent = "We don't know that code. Gift cards work on the device they were bought on in this demo.";
    else if (card.balance <= 0) err.textContent = "That gift card has been used up.";
    else {
      gift = { code: card.code, balance: card.balance };
      ok.hidden = false;
      ok.textContent = `✓ ${card.code}: ${euro(card.balance)} available`;
    }
  }
  renderTotals();
}
$("#giftApply").addEventListener("click", applyGift);
form.elements.giftCode.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); applyGift(); } });

// ---------- Delivery range ----------
// Looks the address up on OpenStreetMap (Nominatim, free, max ~1 request a second) and measures
// the straight-line distance to the oven. If the lookup fails we don't block the order.
let range = { key: "", km: null, state: "idle" };
const addressKey = () => [val("street"), val("postcode"), val("city")].join("|").toLowerCase();
let rangeTimer;
function scheduleRangeCheck() {
  clearTimeout(rangeTimer);
  if (mode() !== "delivery" || val("street").length < 3 || val("city").length < 2) { renderRange(); return; }
  rangeTimer = setTimeout(checkRange, 900);
}
async function checkRange() {
  const key = addressKey();
  if (key === range.key && range.state !== "error") return renderRange();
  range = { key, km: null, state: "checking" };
  renderRange();
  try {
    const q = new URLSearchParams({ format: "json", limit: "1", street: val("street"), postalcode: val("postcode"), city: val("city") });
    const res = await fetch(`https://nominatim.openstreetmap.org/search?${q}`, { headers: { "Accept-Language": navigator.language || "en" } });
    const [hit] = await res.json();
    if (key !== addressKey()) return; // address changed while we were looking
    range = hit
      ? { key, km: distanceKm({ lat: RESTAURANT.lat, lng: RESTAURANT.lng }, { lat: +hit.lat, lng: +hit.lon }), state: "found" }
      : { key, km: null, state: "unknown" };
  } catch {
    range = { key, km: null, state: "error" };
  }
  renderRange();
}
const outOfRange = () => mode() === "delivery" && range.state === "found" && range.key === addressKey() && range.km > RESTAURANT.deliveryKm;
function renderRange() {
  const el = $("#rangeCheck");
  const fresh = range.key === addressKey();
  el.className = "range-check";
  if (!fresh || range.state === "idle") { el.textContent = ""; return; }
  if (range.state === "checking") { el.classList.add("is-checking"); el.textContent = "Checking if we deliver there…"; return; }
  if (range.state === "found") {
    const ok = range.km <= RESTAURANT.deliveryKm;
    el.classList.add(ok ? "is-ok" : "is-out");
    el.textContent = ok
      ? `✓ About ${range.km.toFixed(1)} km from the oven. We deliver there.`
      : `✗ About ${range.km.toFixed(1)} km away, outside our ${RESTAURANT.deliveryKm} km delivery area. Pickup is always an option.`;
    return;
  }
  el.textContent = range.state === "unknown"
    ? "We couldn't find that address on the map. We'll call you if it's outside our area."
    : "Couldn't check the address right now. We'll call you if it's outside our area.";
}
["street", "postcode", "city"].forEach((n) => form.elements[n].addEventListener("input", scheduleRangeCheck));

// ---------- Validation ----------
function check() {
  const errors = {};
  if (val("name").length < 2) errors.name = "Please tell us your name.";
  if (val("phone").replace(/[^\d]/g, "").length < 7) errors.phone = "Please enter a phone number we can reach you on.";
  if (val("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val("email"))) errors.email = "That email doesn't look right.";
  if (mode() === "delivery") {
    if (val("street").length < 3) errors.street = "Where should we bring it?";
    if (!/^[A-Za-z0-9 -]{3,10}$/.test(val("postcode"))) errors.postcode = "Please enter your postcode.";
    if (val("city").length < 2) errors.city = "Please enter your city.";
    if (!errors.street && outOfRange()) errors.street = `Sorry, that's outside our ${RESTAURANT.deliveryKm} km delivery area. Try pickup instead?`;
  }
  if (mode() === "dinein" && val("tableNo") && !/^\d{1,3}$/.test(val("tableNo"))) errors.tableNo = "Table numbers are on the little card on your table.";
  if (when() === "later" && !val("slot")) errors.slot = "Please choose a time slot.";
  return errors;
}

function showErrors(errors) {
  form.querySelectorAll(".error").forEach((p) => {
    const name = p.dataset.for;
    const input = form.elements[name];
    p.textContent = errors[name] || "";
    if (input) input.setAttribute("aria-invalid", errors[name] ? "true" : "false");
  });
}

// ---------- Submit ----------
form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!cart.length) return;
  const errors = check();
  showErrors(errors);
  const first = Object.keys(errors)[0];
  if (first) {
    $("#formError").textContent = "Please check the highlighted fields.";
    const el = form.elements[first];
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.focus({ preventScroll: true });
    return;
  }
  $("#formError").textContent = "";
  confirmOrder();
});

// Clear a field's error as soon as the user fixes it
form.addEventListener("input", (e) => {
  const name = e.target.name;
  const p = form.querySelector(`.error[data-for="${name}"]`);
  if (p && p.textContent && !check()[name]) { p.textContent = ""; e.target.setAttribute("aria-invalid", "false"); }
});

form.addEventListener("change", (e) => {
  if (e.target.name === "mode") { refreshMode(); scheduleRangeCheck(); }
  if (e.target.name === "when") refreshTimes();
  if (e.target.name === "tip") renderTotals();
});

$("#coItems").addEventListener("click", (e) => {
  const inc = e.target.closest("[data-inc]");
  const dec = e.target.closest("[data-dec]");
  if (inc) cart[inc.dataset.inc].qty++;
  if (dec) { const i = Number(dec.dataset.dec); if (--cart[i].qty <= 0) cart.splice(i, 1); }
  if (inc || dec) { saveCart(); renderItems(); }
});

// Save the order in this browser and open its confirmation / tracking page
function confirmOrder() {
  const delivery = mode() === "delivery", dinein = mode() === "dinein";
  const lead = delivery ? DELIVERY_MIN : PICKUP_MIN;
  const placedAt = Date.now();
  const readyAt = when() === "later" ? new Date(val("slot")).getTime() : placedAt + lead * 6e4;
  const table = val("tableNo");
  const order = {
    number: "FN-" + Math.floor(1000 + Math.random() * 9000),
    placedAt, readyAt,
    mode: mode(), when: when(),
    name: val("name"),
    where: delivery ? `${val("street")}, ${val("postcode")} ${val("city")}`
      : dinein ? `${table ? `Table ${table} · ` : ""}${ADDRESS}${val("guests") ? ` · ${val("guests")} ${val("guests") === "1" ? "guest" : "guests"}` : ""}`
      : ADDRESS,
    kitchenNote: val("kitchenNote"),
    riderNote: delivery ? val("riderNote") : "",
    items: cart.map((c) => ({ ...c })),
    totals: totals(),
  };
  // Stamp card: a full card pays for one pizza, every other pizza earns a stamp
  const t = order.totals;
  const pizzas = cart.reduce((s, c) => s + pizzasIn(c) * c.qty, 0);
  const before = stampCount();
  const after = (t.reward ? before - STAMPS_FOR_FREE : before) + pizzas - (t.reward ? 1 : 0);
  setStamps(after);
  order.stamps = { earned: pizzas - (t.reward ? 1 : 0), total: Math.max(0, after), redeemed: !!t.reward };
  // Gift cards: spend the applied one, issue a code for each one bought
  if (t.gift && gift) { spendGiftCard(gift.code, t.gift); order.giftUsed = gift.code; }
  order.giftCards = cart.filter((c) => c.key.startsWith("gift-"))
    .flatMap((c) => Array.from({ length: c.qty }, () => issueGiftCard(c.price)))
    .map((g) => ({ code: g.code, amount: g.amount }));
  saveOrder(order);
  cart = [];
  saveCart();
  location.replace(`order.html?n=${encodeURIComponent(order.number)}`);
}

// ---------- Init ----------
renderItems();
refreshMode();
