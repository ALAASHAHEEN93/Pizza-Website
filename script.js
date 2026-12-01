/* =========================================================
   Forno Nero: landing page + pizza builder
   ========================================================= */

// ---------- Data ----------
const BASE_PRICE = 11;
const TOPPING_PRICE = 1.5; // charged once per topping type

const SAUCES = {
  marinara: { name: "Marinara", color: "#b8261d", dark: "#8f1a13" },
  garlic: { name: "Garlic cream", color: "#f3e7cf", dark: "#e2d2b1" },
  pesto: { name: "Basil pesto", color: "#4d7a2a", dark: "#355a1a" },
  bbq: { name: "Smoky BBQ", color: "#6e2a12", dark: "#4b1a09" },
};

// Each topping: display name, size on pizza (% of pizza width), pieces per tap, SVG art (100x100)
const TOPPINGS = {
  pepperoni: {
    name: "Pepperoni", size: 11, scatter: 7,
    svg: `<circle cx="50" cy="50" r="46" fill="#9e1f17"/><circle cx="50" cy="50" r="40" fill="#c4372a"/>
      <circle cx="36" cy="38" r="5" fill="#e8806f" opacity=".7"/><circle cx="62" cy="58" r="6" fill="#e8806f" opacity=".6"/>
      <circle cx="58" cy="32" r="3.5" fill="#8a1a12"/><circle cx="40" cy="64" r="4" fill="#8a1a12"/><circle cx="70" cy="42" r="3" fill="#8a1a12"/>`,
  },
  mozzarella: {
    name: "Mozzarella", size: 13, scatter: 7,
    svg: `<path d="M50 6c18 0 30 9 38 22 9 15 6 34-6 46-12 13-30 21-46 16C19 85 7 70 6 52 5 34 14 18 28 11c7-3 14-5 22-5z" fill="#fbf6e9"/>
      <path d="M30 30c8-6 22-8 32-2" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9"/>
      <ellipse cx="62" cy="62" rx="12" ry="8" fill="#f0e3c4" opacity=".7"/>`,
  },
  mushroom: {
    name: "Mushrooms", size: 11, scatter: 6,
    svg: `<path d="M10 52c0-24 18-40 40-40s40 16 40 40c0 5-4 8-9 8H19c-5 0-9-3-9-8z" fill="#cfa47a"/>
      <path d="M18 50c2-18 16-30 32-30s30 12 32 30" stroke="#e6c8a4" stroke-width="5" fill="none"/>
      <path d="M38 60h24l-3 26c0 4-4 6-9 6s-9-2-9-6z" fill="#e8d3b8"/><path d="M38 60h24" stroke="#8f6440" stroke-width="3"/>`,
  },
  basil: {
    name: "Fresh basil", size: 12, scatter: 5,
    svg: `<path d="M50 94C20 80 8 50 20 22 26 10 40 4 50 6c10-2 24 4 30 16 12 28 0 58-30 72z" fill="#3f8a2f"/>
      <path d="M50 92V12" stroke="#2b6b20" stroke-width="3"/><path d="M50 40l-16-10M50 56l-20-10M50 40l16-10M50 56l20-10M50 72l-14-8M50 72l14-8" stroke="#2b6b20" stroke-width="2"/>
      <path d="M30 24c6-8 14-12 20-12" stroke="#6bb555" stroke-width="3" fill="none" opacity=".7"/>`,
  },
  olives: {
    name: "Black olives", size: 7.5, scatter: 9,
    svg: `<circle cx="50" cy="50" r="33" fill="none" stroke="#232020" stroke-width="26"/>
      <path d="M28 34a28 28 0 0 1 18-14" stroke="#5c5752" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  },
  onion: {
    name: "Red onion", size: 11, scatter: 6,
    svg: `<path d="M14 62a38 38 0 0 1 72 0" stroke="#8f3d86" stroke-width="9" fill="none" stroke-linecap="round"/>
      <path d="M22 62a30 30 0 0 1 56 0" stroke="#efd3ea" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  },
  peppers: {
    name: "Green pepper", size: 10, scatter: 6,
    svg: `<path d="M50 12c14-6 30 4 34 18 6 18-2 38-18 48-12 8-28 6-38-4C16 62 12 42 20 28c6-10 18-14 30-16z" fill="none" stroke="#3b9636" stroke-width="12"/>
      <path d="M34 26c6-4 14-6 22-4" stroke="#7fcf6b" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  },
  tomato: {
    name: "Cherry tomato", size: 10, scatter: 6,
    svg: `<circle cx="50" cy="50" r="44" fill="#e2483a"/><circle cx="50" cy="50" r="34" fill="#f06a53"/>
      <path d="M50 18v64M18 50h64" stroke="#e2483a" stroke-width="5"/><g fill="#f7d47a"><circle cx="36" cy="36" r="4"/><circle cx="64" cy="36" r="4"/><circle cx="36" cy="64" r="4"/><circle cx="64" cy="64" r="4"/></g>`,
  },
};

// Signature pizzas: used by the hero carousel, the menu, and "Customize" presets for the builder
const SIGNATURES = [
  { id: "margherita", name: "Margherita", price: 12, img: "images/margherita.jpg", zoom: 1.1, tag: "The classic",
    desc: "San Marzano tomatoes, fior di latte and fresh basil on a blistered, wood-fired crust.",
    chips: ["San Marzano tomatoes", "Fior di latte", "Basil"], sauce: "marinara", toppings: { mozzarella: 10, tomato: 5, basil: 7 } },
  { id: "diavola", name: "Diavola", price: 14, img: "images/diavola.jpg", tag: "Spicy",
    desc: "Spicy salami that crisps into little cups, over tomato and melted mozzarella.",
    chips: ["Spicy salami", "Mozzarella", "Chili oil"], sauce: "marinara", toppings: { mozzarella: 6, pepperoni: 16 } },
  { id: "verde", name: "Verde", price: 15, img: "images/verde.jpg", tag: "Veggie",
    desc: "Garlic cream, wilted greens and spoonfuls of fresh ricotta. Creamy, green, a little smoky.",
    chips: ["Garlic cream", "Greens", "Ricotta"], sauce: "garlic", toppings: { basil: 12, mozzarella: 9 } },
  { id: "napoletana", name: "Napoletana", price: 13, img: "images/rustica.jpg", tag: "Neapolitan",
    desc: "Our 48-hour dough at its most honest: crushed tomato, mozzarella and basil on a leopard-spotted crust.",
    chips: ["Crushed tomato", "Mozzarella", "Basil", "Olive oil"], sauce: "marinara", toppings: { mozzarella: 8, basil: 5 } },
  { id: "capricciosa", name: "Capricciosa", price: 16, img: "images/capricciosa.jpg", tag: "House fave",
    desc: "Ham, mushrooms, black olives and peppers. Something for everyone at the table.",
    chips: ["Ham", "Mushrooms", "Olives", "Peppers"], sauce: "marinara", toppings: { pepperoni: 6, mushroom: 8, olives: 9, peppers: 6 } },
];

const MAX_PIES = 3;

// ---------- Helpers ----------
const $ = (s, el = document) => el.querySelector(s);
const euro = (n) => "€" + n.toFixed(2);
const svgFor = (type) => `<svg viewBox="0 0 100 100" aria-hidden="true">${TOPPINGS[type].svg}</svg>`;

// Seeded RNG so menu pizzas look the same on every load
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);

// A random point inside the sauce area. Coordinates are in units of pizza radius (-1..1).
const SAUCE_R = 0.7;
function randomSpot(rand = Math.random) {
  const r = Math.sqrt(rand()) * SAUCE_R;
  const a = rand() * Math.PI * 2;
  return { x: Math.cos(a) * r, y: Math.sin(a) * r, rot: Math.floor(rand() * 360) };
}

function makePieces(toppings, rand = Math.random) {
  const pieces = [];
  for (const [type, n] of Object.entries(toppings)) {
    for (let i = 0; i < n; i++) pieces.push({ type, ...randomSpot(rand) });
  }
  return pieces;
}

// ---------- Pizza rendering ----------
function pieceEl(p, index, animate) {
  const t = TOPPINGS[p.type];
  const el = document.createElement("div");
  el.className = "piece" + (animate ? " pop" : "");
  el.style.left = 50 + p.x * 50 + "%";
  el.style.top = 50 + p.y * 50 + "%";
  el.style.setProperty("--s", t.size + "%");
  el.style.setProperty("--r", p.rot + "deg");
  el.dataset.index = index;
  el.title = t.name + " (tap to remove)";
  el.innerHTML = svgFor(p.type);
  return el;
}

function renderPizza(el, sauce, pieces, { animateFrom = Infinity } = {}) {
  const s = SAUCES[sauce];
  el.dataset.sauce = sauce;
  el.style.setProperty("--sauce", s.color);
  el.style.setProperty("--sauce-2", s.dark);
  el.replaceChildren(...pieces.map((p, i) => pieceEl(p, i, i >= animateFrom)));
}

// ---------- Hero: pizzas sit around a wooden board that rotates to the next one ----------
const hero = { index: 0, turns: 0 }; // turns = total steps taken, so the board keeps spinning the same way
const STEP = 360 / SIGNATURES.length;

function initHero() {
  const board = $("#board");
  board.innerHTML = SIGNATURES.map((sig, i) => `
    <div class="slice" style="--a:${i * STEP}deg;--z:${sig.zoom || 1}" data-slide="${i}">
      <img src="${sig.img}" alt="${sig.name} pizza" ${i > 1 ? 'loading="lazy"' : ""} draggable="false" />
    </div>`).join("");
  $("#slideTotal").textContent = String(SIGNATURES.length).padStart(2, "0");

  $("#prevSlide").addEventListener("click", () => goSlide(-1));
  $("#nextSlide").addEventListener("click", () => goSlide(1));
  board.addEventListener("click", (e) => {
    const slice = e.target.closest("[data-slide]");
    if (!slice) return;
    const i = Number(slice.dataset.slide);
    if (i === hero.index) return customize(SIGNATURES[i]);
    // pick the shortest way round
    let d = (i - hero.index + SIGNATURES.length) % SIGNATURES.length;
    if (d > SIGNATURES.length / 2) d -= SIGNATURES.length;
    goSlide(d);
  });
  $("#heroAdd").addEventListener("click", () => addSignatureToCart(SIGNATURES[hero.index]));
  $("#detailsPill").addEventListener("click", () => customize(SIGNATURES[hero.index]));
  $("#heroPanel").addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") goSlide(1);
    if (e.key === "ArrowLeft") goSlide(-1);
  });

  // swipe on touch screens
  let sx = null;
  board.addEventListener("pointerdown", (e) => { sx = e.clientX; });
  board.addEventListener("pointerup", (e) => {
    if (sx !== null && Math.abs(e.clientX - sx) > 50) goSlide(e.clientX < sx ? 1 : -1);
    sx = null;
  });

  showSlideText(false);
}

function goSlide(delta) {
  if (!delta) return;
  const n = SIGNATURES.length;
  hero.turns += delta;
  hero.index = ((hero.index + delta) % n + n) % n;
  $("#board").style.setProperty("--rot", `${-hero.turns * STEP}deg`);
  const panel = $("#heroPanel");
  panel.classList.add("spinning");
  clearTimeout(hero.t);
  hero.t = setTimeout(() => panel.classList.remove("spinning"), 1000);
  showSlideText(true);
}

function showSlideText(animate) {
  const sig = SIGNATURES[hero.index];
  const copy = $("#heroCopy");
  const apply = () => {
    $("#heroName").textContent = sig.name;
    $("#heroDesc").textContent = sig.desc;
    $("#heroChips").innerHTML = sig.chips.map((c) => `<li>${c}</li>`).join("");
    $("#heroPrice").textContent = euro(sig.price);
    $("#slideNum").textContent = String(hero.index + 1).padStart(2, "0");
    document.querySelectorAll(".slice").forEach((el) => el.classList.toggle("active", Number(el.dataset.slide) === hero.index));
    copy.classList.remove("swap-out");
  };
  if (!animate) return apply();
  copy.classList.add("swap-out");
  setTimeout(apply, 280);
}

// ---------- Menu ----------
function initMenu() {
  const grid = $("#menuGrid");
  for (const sig of SIGNATURES) {
    const card = document.createElement("article");
    card.className = "menu-card";
    card.innerHTML = `
      <img class="photo" style="--z:${sig.zoom || 1}" src="${sig.img}" alt="${sig.name} pizza" loading="lazy" />
      <span class="tag">${sig.tag}</span>
      <header><h3>${sig.name}</h3><span class="price">${euro(sig.price)}</span></header>
      <p>${sig.desc}</p>
      <div class="card-actions">
        <button class="btn btn-red btn-sm" data-add="${sig.id}">Add to order</button>
        <button class="btn btn-ghost btn-sm" data-sig="${sig.id}">Customize</button>
      </div>`;
    grid.append(card);
  }
  const byo = document.createElement("article");
  byo.className = "menu-card byo";
  byo.innerHTML = `
    <div class="pizza"></div>
    <h3>Your own <span class="red">pie.</span></h3>
    <p>Start from a blank base and pick every topping yourself. From ${euro(BASE_PRICE)}.</p>
    <a href="#build" class="btn btn-red btn-sm">Build your own</a>`;
  renderPizza($(".pizza", byo), "marinara", makePieces({ mozzarella: 7, pepperoni: 5, basil: 3, olives: 4 }, rng(7)));
  grid.append(byo);

  grid.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) return addSignatureToCart(SIGNATURES.find((s) => s.id === add.dataset.add));
    const btn = e.target.closest("[data-sig]");
    if (btn) customize(SIGNATURES.find((s) => s.id === btn.dataset.sig));
  });
}

function customize(sig) {
  loadSignature(sig);
  $("#build").scrollIntoView({ behavior: "smooth" });
}

// ---------- Cart / order drawer ----------
const cart = []; // { key, name, detail, price, qty, img?, pie? }
let customCount = 0;

function addToCart(item) {
  const existing = cart.find((c) => c.key === item.key);
  if (existing) existing.qty++;
  else cart.push({ ...item, qty: 1 });
  renderCart();
  const btn = $("#cartBtn");
  btn.classList.remove("bump"); void btn.offsetWidth; btn.classList.add("bump");
}

function addSignatureToCart(sig) {
  addToCart({ key: sig.id, name: sig.name, detail: sig.chips.join(", "), price: sig.price, img: sig.img });
  toast(`${sig.name} added to your order`);
}

function renderCart() {
  const count = cart.reduce((n, c) => n + c.qty, 0);
  $("#cartCount").textContent = count;
  $("#cartEmpty").hidden = cart.length > 0;
  $("#checkoutBtn").disabled = cart.length === 0;
  $("#cartTotal").textContent = euro(cart.reduce((s, c) => s + c.price * c.qty, 0));
  const list = $("#cartList");
  list.innerHTML = "";
  cart.forEach((c, i) => {
    const li = document.createElement("li");
    li.innerHTML = `
      ${c.img ? `<img class="thumb" src="${c.img}" alt="" />` : `<div class="thumb pizza"></div>`}
      <div><div class="c-name">${c.name}</div><div class="c-detail">${c.detail}</div><div class="c-price">${euro(c.price)}</div></div>
      <div class="qty"><button data-dec="${i}" aria-label="One less ${c.name}">−</button>${c.qty}<button data-inc="${i}" aria-label="One more ${c.name}">+</button></div>`;
    if (c.pie) renderPizza($(".thumb.pizza", li), c.pie.sauce, c.pie.pieces);
    list.append(li);
  });
}

function openDrawer() { $("#drawer").hidden = false; $("#drawerScrim").hidden = false; $("#drawerClose").focus(); }
function closeDrawer() { $("#drawer").hidden = true; $("#drawerScrim").hidden = true; }
$("#cartBtn").addEventListener("click", openDrawer);
$("#drawerClose").addEventListener("click", closeDrawer);
$("#drawerScrim").addEventListener("click", closeDrawer);
$("#cartList").addEventListener("click", (e) => {
  const inc = e.target.closest("[data-inc]");
  const dec = e.target.closest("[data-dec]");
  if (inc) cart[inc.dataset.inc].qty++;
  if (dec) { const i = Number(dec.dataset.dec); if (--cart[i].qty <= 0) cart.splice(i, 1); }
  renderCart();
});
$("#checkoutBtn").addEventListener("click", () => {
  toast("Checkout isn't connected yet. This is a demo 🍕");
});

// ---------- Builder state ----------
const state = {
  pies: [newPie()],
  current: 0,
  boxed: false,
};
function newPie() { return { sauce: "marinara", pieces: [] }; }
const pie = () => state.pies[state.current];

const pricePie = (p) => BASE_PRICE + new Set(p.pieces.map((x) => x.type)).size * TOPPING_PRICE;

// ---------- Builder UI ----------
const buildPizza = $("#buildPizza");
buildPizza.classList.add("editable");

function renderSauces() {
  const list = $("#sauceList");
  list.innerHTML = Object.entries(SAUCES).map(([id, s]) => `
    <button class="sauce-opt" role="radio" aria-checked="${pie().sauce === id}" data-sauce="${id}">
      <span class="swatch" style="background:radial-gradient(circle at 35% 35%, ${s.color}, ${s.dark})"></span>
      ${s.name}<span class="mark">${pie().sauce === id ? "✓" : "+"}</span>
    </button>`).join("");
}

function renderToppingPalette() {
  $("#toppingGrid").innerHTML = Object.entries(TOPPINGS).map(([id, t]) => `
    <button class="topping" data-topping="${id}" aria-label="Add ${t.name}">
      <span class="grip">⋮⋮</span><span class="count" data-count="${id}"></span>
      ${svgFor(id)}<span class="name">${t.name}</span>
    </button>`).join("");
}

function counts(p = pie()) {
  const c = {};
  for (const x of p.pieces) c[x.type] = (c[x.type] || 0) + 1;
  return c;
}

function renderSummary() {
  const p = pie();
  const c = counts();
  $("#pieLabel").textContent = `PIE ${String(state.current + 1).padStart(2, "0")}`;
  $("#sumSauce").textContent = SAUCES[p.sauce].name;
  $("#sumToppings").innerHTML = Object.entries(c).map(([type, n]) => `
    <li>${TOPPINGS[type].name}<span class="n">×${n}</span>
      <button data-remove="${type}" aria-label="Remove all ${TOPPINGS[type].name}">×</button></li>`).join("");
  $("#sumEmpty").hidden = Object.keys(c).length > 0;
  $("#piePrice").textContent = euro(pricePie(p));
  document.querySelectorAll("[data-count]").forEach((el) => { el.textContent = c[el.dataset.count] ? c[el.dataset.count] : ""; });
}

function renderTabs() {
  const tabs = state.pies.map((_, i) => `<button class="pie-tab" role="tab" aria-selected="${i === state.current}" data-pie="${i}">Pie ${i + 1}</button>`);
  if (state.pies.length < MAX_PIES) tabs.push(`<button class="pie-tab add" data-pie="new" aria-label="Add another pie">+ Pie</button>`);
  $("#pieTabs").innerHTML = tabs.join("");
}

function renderAll({ animateFrom } = {}) {
  renderPizza(buildPizza, pie().sauce, pie().pieces, { animateFrom });
  renderSauces();
  renderSummary();
  renderTabs();
  $("#lidSticker").textContent = state.current + 1;
}

function addPieces(newOnes) {
  const from = pie().pieces.length;
  pie().pieces.push(...newOnes);
  renderAll({ animateFrom: from });
}

function loadSignature(sig) {
  if (state.boxed) unbox();
  pie().sauce = sig.sauce;
  pie().pieces = [];
  addPieces(makePieces(sig.toppings));
  toast(`${sig.name} is on the prep table. Make it yours!`);
}

// ---------- Events ----------
$("#sauceList").addEventListener("click", (e) => {
  const b = e.target.closest("[data-sauce]");
  if (!b || state.boxed) return;
  pie().sauce = b.dataset.sauce;
  renderAll();
renderCart();
});

$("#sumToppings").addEventListener("click", (e) => {
  const b = e.target.closest("[data-remove]");
  if (!b || state.boxed) return;
  pie().pieces = pie().pieces.filter((p) => p.type !== b.dataset.remove);
  renderAll();
});

buildPizza.addEventListener("click", (e) => {
  const el = e.target.closest(".piece");
  if (!el || state.boxed) return;
  pie().pieces.splice(Number(el.dataset.index), 1);
  renderAll();
});

$("#pieTabs").addEventListener("click", (e) => {
  const b = e.target.closest("[data-pie]");
  if (!b) return;
  if (state.boxed) unbox();
  if (b.dataset.pie === "new") {
    state.pies.push(newPie());
    state.current = state.pies.length - 1;
  } else {
    state.current = Number(b.dataset.pie);
  }
  renderAll();
});

$("#clearBtn").addEventListener("click", () => {
  if (state.boxed) unbox();
  pie().pieces = [];
  renderAll();
});

$("#boxBtn").addEventListener("click", boxIt);

// ---------- Drag & drop toppings (pointer events: mouse + touch) ----------
let drag = null;

$("#toppingGrid").addEventListener("pointerdown", (e) => {
  const tile = e.target.closest("[data-topping]");
  if (!tile || state.boxed) return;
  e.preventDefault();
  drag = { type: tile.dataset.topping, startX: e.clientX, startY: e.clientY, moved: false, ghost: null, tile };
  tile.setPointerCapture(e.pointerId);
});

document.addEventListener("pointermove", (e) => {
  if (!drag) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 6) {
    drag.moved = true;
    drag.ghost = document.createElement("div");
    drag.ghost.className = "drag-ghost";
    drag.ghost.innerHTML = svgFor(drag.type);
    document.body.append(drag.ghost);
  }
  if (drag.moved) {
    drag.ghost.style.left = e.clientX + "px";
    drag.ghost.style.top = e.clientY + "px";
    buildPizza.classList.toggle("drop-ok", !!spotOnPizza(e.clientX, e.clientY));
  }
});

document.addEventListener("pointerup", (e) => {
  if (!drag) return;
  const { type, moved, ghost } = drag;
  drag = null;
  buildPizza.classList.remove("drop-ok");
  ghost?.remove();
  if (!moved) {
    // Tap = scatter a handful
    addPieces(Array.from({ length: TOPPINGS[type].scatter }, () => ({ type, ...randomSpot() })));
    return;
  }
  const spot = spotOnPizza(e.clientX, e.clientY);
  if (spot) addPieces([{ type, ...spot, rot: Math.floor(Math.random() * 360) }]);
});

document.addEventListener("pointercancel", () => {
  drag?.ghost?.remove();
  drag = null;
  buildPizza.classList.remove("drop-ok");
});

// Returns pizza-relative coordinates if (x, y) is over the sauce area, else null
function spotOnPizza(x, y) {
  const r = buildPizza.getBoundingClientRect();
  const half = r.width / 2;
  const ux = (x - (r.left + half)) / half;
  const uy = (y - (r.top + half)) / half;
  const d = Math.hypot(ux, uy);
  if (d > 0.82) return null;
  // nudge pieces dropped on the rim back onto the sauce
  const k = d > SAUCE_R ? SAUCE_R / d : 1;
  return { x: ux * k, y: uy * k };
}

// ---------- Box it + receipt ----------
function boxIt() {
  if (state.boxed) return;
  if (pie().pieces.length === 0 && !confirm("This pie has no toppings yet. Box it anyway?")) return;
  state.boxed = true;
  $("#box").classList.add("closed");
  $("#tableHint").textContent = "Boxed and ready!";
  $("#boxBtn").disabled = true;
  setTimeout(showReceipt, 1500);
}

function unbox() {
  state.boxed = false;
  $("#box").classList.remove("closed");
  $("#receiptWrap").hidden = true;
  $("#tableHint").textContent = "Drag toppings onto the pizza";
  $("#boxBtn").disabled = false;
}

function showReceipt() {
  if (!state.boxed) return;
  const total = state.pies.reduce((s, p) => s + pricePie(p), 0);
  const order = Math.floor(1000 + Math.random() * 9000);
  const rows = state.pies.map((p, i) => {
    const c = counts(p);
    const tops = Object.entries(c).map(([t, n]) => `${TOPPINGS[t].name} ×${n}`).join(", ") || "No toppings";
    return `<div class="r-pie">
      <div class="r-row"><strong>Pie ${i + 1}: 12" ${SAUCES[p.sauce].name}</strong><span>${euro(pricePie(p))}</span></div>
      <div class="r-detail">${tops}</div></div>`;
  }).join("");
  $("#receipt").innerHTML = `
    <h4 id="receiptTitle">FORNO<span>NERO</span></h4>
    <p class="r-sub">Order #${order} · ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
    <hr />${rows}<hr />
    <div class="r-row r-total"><span>Total</span><span>${euro(total)}</span></div>
    <p class="r-sub" style="margin-top:10px">Ready in about 15 min</p>
    <div class="r-actions">
      <button class="btn btn-red" id="placeOrder">Add to order · ${euro(total)}</button>
      ${state.pies.length < MAX_PIES ? `<button class="btn btn-ghost" id="anotherPie">Add another pie</button>` : ""}
      <button class="btn btn-ghost" id="keepEditing">Keep editing</button>
    </div>`;
  $("#receiptWrap").hidden = false;
  $("#placeOrder").focus();
}

$("#receipt").addEventListener("click", (e) => {
  if (e.target.id === "keepEditing") unbox();
  if (e.target.id === "anotherPie") {
    unbox();
    state.pies.push(newPie());
    state.current = state.pies.length - 1;
    renderAll();
  }
  if (e.target.id === "placeOrder") {
    for (const p of state.pies) {
      const tops = Object.entries(counts(p)).map(([t]) => TOPPINGS[t].name).join(", ") || "No toppings";
      addToCart({ key: `custom-${++customCount}`, name: "Your custom pizza", detail: `${SAUCES[p.sauce].name} · ${tops}`,
        price: pricePie(p), pie: JSON.parse(JSON.stringify(p)) });
    }
    unbox();
    state.pies = [newPie()];
    state.current = 0;
    renderAll();
    openDrawer();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!$("#drawer").hidden) closeDrawer();
  else if (!$("#receiptWrap").hidden) unbox();
});

// ---------- Toast ----------
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2800);
}

// ---------- Init ----------
initHero();
initMenu();
renderToppingPalette();
renderAll();
renderCart();
