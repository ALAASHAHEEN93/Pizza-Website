/* =========================================================
   Forno Nero: checkout (demo, no payment is taken)
   Reads the order saved by script.js in localStorage.
   ========================================================= */

const CART_KEY = "forno-nero-cart";
const DELIVERY_FEE = 2.5;
const FREE_DELIVERY_FROM = 30;
const PICKUP_MIN = 20, DELIVERY_MIN = 35;
const ADDRESS = "12 Oven Street, Your City";

// Opening hours per weekday (0 = Sunday), in minutes from midnight
const HOURS = {
  0: [13 * 60, 21 * 60], 1: null, 2: [12 * 60, 22 * 60], 3: [12 * 60, 22 * 60],
  4: [12 * 60, 22 * 60], 5: [12 * 60, 23 * 60 + 30], 6: [12 * 60, 23 * 60 + 30],
};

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
function totals() {
  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const delivery = mode() === "delivery" && subtotal > 0 && subtotal < FREE_DELIVERY_FROM ? DELIVERY_FEE : 0;
  const tip = Math.round(subtotal * Number(form.elements.tip.value)) / 100;
  return { subtotal, delivery, tip, total: subtotal + delivery + tip };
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
  if (e.target.name === "mode") refreshMode();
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

function confirmOrder() {
  const t = totals();
  const delivery = mode() === "delivery";
  const lead = delivery ? DELIVERY_MIN : PICKUP_MIN;
  const time = when() === "later" ? new Date(val("slot")) : new Date(Date.now() + lead * 6e4);
  const number = "FN-" + Math.floor(1000 + Math.random() * 9000);

  $("#doneName").textContent = val("name").split(" ")[0];
  const dinein = mode() === "dinein";
  const table = val("tableNo");
  $("#doneLede").textContent = delivery
    ? "Your pizza is going into the oven. Our rider will bring it to your door."
    : dinein
      ? `Your pizza is going into the oven. We'll bring it to ${table ? `table ${table}` : "your table"}${val("guests") ? ` for ${val("guests")}` : ""}.`
      : "Your pizza is going into the oven. We'll have it ready at the counter.";
  $("#doneNumber").textContent = number;
  $("#doneWhenLabel").textContent = delivery ? "Arrives around" : "Ready around";
  $("#doneWhen").textContent = `${fmtDay(time)}, ${fmtTime(time)}`;
  $("#doneWhereLabel").textContent = delivery ? "Delivering to" : dinein ? "Dine in at" : "Pickup at";
  $("#doneWhere").textContent = delivery ? `${val("street")}, ${val("postcode")} ${val("city")}` : dinein && table ? `Table ${table} · ${ADDRESS}` : ADDRESS;
  $("#doneTotal").textContent = `${euro(t.total)} · pay ${delivery ? "at the door" : dinein ? "at the table" : "at pickup"}`;
  $("#doneItems").innerHTML = cart.map((c) => `<li><span>${c.qty}× ${c.name}</span><span>${euro(c.price * c.qty)}</span></li>`).join("");

  cart = [];
  saveCart();
  $("#checkout").hidden = true;
  $("#coDone").hidden = false;
  window.scrollTo({ top: 0 });
}

// ---------- Init ----------
renderItems();
refreshMode();
