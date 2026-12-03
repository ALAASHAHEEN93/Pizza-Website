/* =========================================================
   Forno Nero: landing page + pizza builder
   (pizza-art.js draws the dough, sauces and toppings)
   ========================================================= */

// ---------- Data ----------
// Sizes: base price includes the sauce; toppings are priced per portion
const SIZES = {
  S: { label: "Small", inch: 10, base: 9, scale: 0.72 },
  M: { label: "Medium", inch: 12, base: 12, scale: 0.86 },
  L: { label: "Large", inch: 14, base: 15, scale: 1 },
};
const MAX_PORTIONS = 3;

const SAUCES = {
  marinara: { name: "Marinara", color: "#c8321f", dark: "#8f1a10" },
  garlic: { name: "Garlic cream", color: "#fbf7ee", dark: "#d8c9aa" },
  pesto: { name: "Basil pesto", color: "#5f8a2c", dark: "#2f4d14" },
  bbq: { name: "Smoky BBQ", color: "#7a3015", dark: "#3e1506" },
};

// size = % of pizza width, scatter = pieces per tap, price = charged once per topping
// Each topping is a real photo cut-out: images/toppings/<id>-<n>.png, n < variants
// (made by images/toppings/source/cut.py), so neighbouring pieces don't look cloned
const TOPPINGS = {
  pepperoni: { name: "Pepperoni", size: 12, scatter: 8, price: 2.0, variants: 2 },
  mozzarella: { name: "Mozzarella", size: 14, scatter: 7, price: 1.75, variants: 1 },
  mushroom: { name: "Mushrooms", size: 11, scatter: 6, price: 1.5, variants: 3 },
  basil: { name: "Fresh basil", size: 11, scatter: 5, price: 1.0, variants: 2 },
  olives: { name: "Black olives", size: 7, scatter: 9, price: 1.5, variants: 3 },
  redpepper: { name: "Red pepper", size: 11, scatter: 7, price: 1.0, variants: 3 },
  peppers: { name: "Green pepper", size: 11, scatter: 7, price: 1.25, variants: 3 },
  tomato: { name: "Cherry tomato", size: 9, scatter: 6, price: 1.5, variants: 2 },
};

// Signature pizzas: used by the hero carousel, the menu, and "Customize" presets for the builder
const SIGNATURES = [
  { id: "margherita", diet: ["veg"], name: "Margherita", price: 12, img: "images/margherita.jpg", zoom: 1.1, tag: "The classic",
    desc: "San Marzano tomatoes, fior di latte and fresh basil on a blistered, wood-fired crust.",
    chips: ["San Marzano tomatoes", "Fior di latte", "Basil"], sauce: "marinara", toppings: { mozzarella: 10, tomato: 5, basil: 7 } },
  { id: "diavola", diet: ["spicy","meat"], name: "Diavola", price: 14, img: "images/diavola.jpg", tag: "Spicy",
    desc: "Spicy salami that crisps into little cups, over tomato and melted mozzarella.",
    chips: ["Spicy salami", "Mozzarella", "Chili oil"], sauce: "marinara", toppings: { mozzarella: 6, pepperoni: 16 } },
  { id: "verde", diet: ["veg"], name: "Verde", price: 15, img: "images/verde.jpg", tag: "Veggie",
    desc: "Garlic cream, wilted greens and spoonfuls of fresh ricotta. Creamy, green, a little smoky.",
    chips: ["Garlic cream", "Greens", "Ricotta"], sauce: "garlic", toppings: { basil: 12, mozzarella: 9 } },
  { id: "napoletana", diet: ["veg"], name: "Napoletana", price: 13, img: "images/rustica.jpg", tag: "Neapolitan",
    desc: "Our 48-hour dough at its most honest: crushed tomato, mozzarella and basil on a leopard-spotted crust.",
    chips: ["Crushed tomato", "Mozzarella", "Basil", "Olive oil"], sauce: "marinara", toppings: { mozzarella: 8, basil: 5 } },
  { id: "capricciosa", diet: ["meat"], name: "Capricciosa", price: 16, img: "images/capricciosa.jpg", tag: "House fave",
    desc: "Ham, mushrooms, black olives and peppers. Something for everyone at the table.",
    chips: ["Ham", "Mushrooms", "Olives", "Peppers"], sauce: "marinara", toppings: { pepperoni: 6, mushroom: 8, olives: 9, peppers: 6 } },
];

// Labels shown on menu cards; the pizza filters use the same keys
const DIET = {
  veg: { label: "Veg", title: "Vegetarian" },
  vegan: { label: "Vegan", title: "Vegan" },
  spicy: { label: "Spicy", title: "Spicy" },
  meat: { label: "Meat", title: "Contains meat" },
};

// Sides, desserts and drinks. `mark` is the letter drawn on the round thumbnail
const EXTRAS = {
  sides: [
    { id: "garlic-bread", name: "Garlic bread", price: 5, mark: "G", diet: ["veg"], desc: "Our pizza dough, garlic butter, parsley, sea salt. Straight from the oven." },
    { id: "garlic-bread-cheese", name: "Cheesy garlic bread", price: 6.5, mark: "G", diet: ["veg"], desc: "The same, under a blanket of melted mozzarella." },
    { id: "burrata", name: "Burrata & tomatoes", price: 9, mark: "B", diet: ["veg"], desc: "Creamy burrata, cherry tomatoes, basil oil and warm bread." },
    { id: "rocket-salad", name: "Rocket salad", price: 6, mark: "R", diet: ["vegan"], desc: "Rocket, cherry tomatoes, toasted pine nuts, lemon and olive oil." },
    { id: "wings", name: "Wood-fired wings", price: 8.5, mark: "W", diet: ["spicy", "meat"], desc: "Six wings roasted in the oven, tossed in chili honey." },
    { id: "olives", name: "Warm olives", price: 4, mark: "O", diet: ["vegan"], desc: "Mixed olives warmed with orange peel, garlic and rosemary." },
  ],
  desserts: [
    { id: "tiramisu", name: "Tiramisù", price: 6, mark: "T", diet: ["veg"], desc: "Made every morning with mascarpone, espresso and a little marsala." },
    { id: "nutella-calzone", name: "Nutella calzone", price: 7, mark: "N", diet: ["veg"], desc: "A small folded pizza filled with Nutella and dusted with sugar. Share it, or don't." },
    { id: "panna-cotta", name: "Panna cotta", price: 5.5, mark: "P", diet: ["veg"], desc: "Vanilla panna cotta with a sour cherry compote." },
    { id: "gelato", name: "Gelato, 2 scoops", price: 4.5, mark: "G", diet: ["veg"], desc: "Pistachio, fior di latte or dark chocolate. Ask for a vegan sorbet." },
  ],
  drinks: [
    { id: "lemonade", name: "House lemonade", price: 3.5, mark: "L", diet: ["vegan"], desc: "Fresh lemons, a little mint, lightly sweet. 400 ml." },
    { id: "cola", name: "Cola", price: 2.5, mark: "C", diet: ["vegan"], desc: "Regular or zero, 330 ml can." },
    { id: "sparkling-water", name: "Sparkling water", price: 2, mark: "W", diet: ["vegan"], desc: "500 ml bottle." },
    { id: "chinotto", name: "Chinotto", price: 3, mark: "C", diet: ["vegan"], desc: "Bittersweet Italian citrus soda, 275 ml." },
    { id: "peroni", name: "Peroni", price: 4.5, mark: "P", diet: [], desc: "Italian lager, 330 ml. 18+ only, ID checked on delivery." },
    { id: "red-wine", name: "House red, glass", price: 5.5, mark: "V", diet: ["vegan"], desc: "Montepulciano d'Abruzzo, 150 ml. 18+ only." },
  ],
};

// Bundles: one cart line at the bundle price. Items are "signature id" or "category:extra id"
const DEALS = [
  { id: "solo", name: "Lunch for one", tag: "Tue–Fri lunch", price: 13,
    pizzas: ["napoletana"], extras: ["drinks:cola"], desc: "A Napoletana and a cold drink. Quick, honest, done." },
  { id: "duo", name: "The Duo", tag: "For two", price: 29, hot: true,
    pizzas: ["margherita", "diavola"], extras: ["sides:garlic-bread", "drinks:lemonade", "drinks:lemonade"], desc: "One classic, one spicy, bread to share and two lemonades." },
  { id: "family", name: "Family Friday", tag: "Feeds 4", price: 52,
    pizzas: ["margherita", "capricciosa", "verde"], extras: ["sides:garlic-bread-cheese", "desserts:tiramisu", "desserts:tiramisu"], desc: "Three pizzas, cheesy garlic bread and tiramisù for afters." },
];

// Photos for the "Inside the oven" gallery.
// Placeholders: swap in photos of your own oven, team and dining room (e.g. images/gallery/oven.jpg).
const GALLERY = [
  { src: "images/rustica.jpg", cap: "Leopard spots from 90 seconds of oak fire", wide: true },
  { src: "images/crust.jpg", cap: "48-hour dough, stretched by hand" },
  { src: "images/margherita.jpg", cap: "Margherita, straight off the peel" },
  { src: "images/diavola.jpg", cap: "Salami that crisps into little cups" },
  { src: "images/verde.jpg", cap: "Garlic cream and greens for the Verde" },
  { src: "images/capricciosa.jpg", cap: "The Capricciosa, everyone's favourite", wide: true },
];

// ---------- Helpers ----------
const $ = (s, el = document) => el.querySelector(s);
const euro = (n) => "€" + n.toFixed(2);
const dietBadges = (diet = []) => diet.map((d) => `<span class="diet-badge ${d}" title="${DIET[d].title}">${DIET[d].label}</span>`).join("");
// Round thumbnail for items without a photo, as an image so the cart and checkout can show it like any other
const markImg = (letter) => "data:image/svg+xml," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><circle cx="28" cy="28" r="28" fill="#372b25"/><circle cx="28" cy="28" r="24" fill="none" stroke="#d93a22" stroke-opacity=".45"/><text x="28" y="37" text-anchor="middle" font-family="Georgia,serif" font-size="26" fill="#ff7d5e">${letter}</text></svg>`);
const svgFor = (type, v = 0) => `<img src="images/toppings/${type}-${v % TOPPINGS[type].variants}.png" alt="" draggable="false" />`;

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

// Coordinates are in units of pizza radius (-1..1); the sauce ends at about 0.74.
const SAUCE_R = 0.66;
const SAUCE_EDGE = 0.72;

// Picks a spot for one piece that keeps it clear of what's already on the pizza
// (best of many random candidates). Pieces of the same topping push each other away
// hardest, so each topping spreads over the whole pizza instead of clumping.
function evenSpot(type, existing, rand = Math.random) {
  const rad = TOPPINGS[type].size / 100;          // piece radius in pizza units
  const maxR = SAUCE_EDGE - rad * 0.85;           // keep pieces on the sauce, off the crust
  let best = null, bestScore = -Infinity;
  for (let i = 0; i < 40; i++) {
    const r = Math.sqrt(rand()) * maxR, a = rand() * Math.PI * 2;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    let score = Infinity;
    for (const p of existing) {
      if (!TOPPINGS[p.type]) continue;
      const gap = Math.hypot(p.x - x, p.y - y) - (rad + TOPPINGS[p.type].size / 100) * 0.8;
      score = Math.min(score, p.type === type ? gap : gap + 0.06); // other toppings may sit a bit closer
    }
    if (score > bestScore) { bestScore = score; best = { x, y }; }
  }
  return { ...best, rot: Math.floor(rand() * 360) };
}

// Adds n pieces of a topping, each one placed around the pieces already there
function spreadPieces(type, n, existing = [], rand = Math.random) {
  const all = [...existing], added = [];
  for (let i = 0; i < n; i++) {
    const p = { type, ...evenSpot(type, all, rand) };
    all.push(p); added.push(p);
  }
  return added;
}

// Bigger toppings first (cheese at the bottom), smaller ones fill the gaps on top
function makePieces(toppings, rand = Math.random) {
  const pieces = [];
  const order = Object.entries(toppings).sort(([a], [b]) => (a === "mozzarella" ? -1 : b === "mozzarella" ? 1 : TOPPINGS[b].size - TOPPINGS[a].size));
  for (const [type, n] of order) pieces.push(...spreadPieces(type, n, pieces, rand));
  return pieces;
}

// ---------- Pizza rendering ----------
PizzaArt.installSprite();

function pieceEl(p, index, animate, order = 0) {
  const t = TOPPINGS[p.type];
  const el = document.createElement("div");
  el.className = "piece" + (animate ? " pop" : "");
  el.style.left = 50 + p.x * 50 + "%";
  el.style.top = 50 + p.y * 50 + "%";
  el.style.setProperty("--s", t.size + "%");
  el.style.setProperty("--r", p.rot + "deg");
  el.style.zIndex = p.type === "mozzarella" ? 0 : p.type === "basil" ? 2 : 1; // cheese under, basil on top
  // Variety from the piece's own rotation, so saved pizzas look the same on reload:
  // which photo, a size within ±12%, and a mirror flip on about half the pieces
  el.style.setProperty("--k", (0.88 + ((p.rot * 7) % 25) / 100).toFixed(2));
  el.style.setProperty("--fx", p.rot % 2 ? -1 : 1);
  if (animate) el.style.animationDelay = Math.min(order, 12) * 25 + "ms";
  el.dataset.index = index;
  el.title = t.name + " (tap to remove)";
  el.innerHTML = svgFor(p.type, Math.floor(p.rot / 3));
  return el;
}

// Draws dough + sauce + toppings into `el`. With spread: true, a ladle spreads the new sauce in a spiral.
function renderPizza(el, sauce, pieces, { animateFrom = Infinity, spread = false } = {}) {
  if (!el.dataset.ready) {
    el.dataset.ready = "1";
    el.classList.add("pizza");
    const seed = Number(el.dataset.seed) || Math.floor(Math.random() * 1e6);
    el.innerHTML = `<svg class="dough" viewBox="0 0 200 200" aria-hidden="true">${PizzaArt.dough(seed)}</svg>
      <div class="sauce-stack"></div>
      <img class="crust" src="images/crust.jpg" alt="" draggable="false" style="--spin:${seed % 360}deg" />
      <div class="toppings"></div>`;
  }
  const stack = $(".sauce-stack", el);
  if (!sauce) {
    stack.dataset.sauce = "";
    stack.replaceChildren();
    el.querySelectorAll(".ladle").forEach((l) => l.remove());
  } else if (stack.dataset.sauce !== sauce) {
    stack.dataset.sauce = sauce;
    const layer = document.createElement("div");
    layer.className = "sauce-layer";
    layer.innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true">${PizzaArt.sauce(sauce)}</svg>`;
    if (spread) {
      layer.classList.add("spread");
      const ladle = document.createElement("div");
      ladle.className = "ladle";
      ladle.innerHTML = `<div class="ladle-arm"><svg viewBox="-20 -60 160 160"><use href="#t-ladle"/></svg></div>`;
      el.querySelectorAll(".ladle").forEach((l) => l.remove());
      stack.append(layer);
      el.append(ladle); // above the toppings
      clearTimeout(stack._t);
      stack._t = setTimeout(() => {
        [...stack.children].forEach((c) => c !== layer && c.remove());
        layer.classList.remove("spread");
        ladle.remove();
      }, 1400);
    } else {
      stack.replaceChildren(layer);
    }
  }
  // (skip any topping that no longer exists, e.g. from an order saved by an older version)
  $(".toppings", el).replaceChildren(...pieces.map((p, i) => TOPPINGS[p.type] && pieceEl(p, i, i >= animateFrom, i - animateFrom)).filter(Boolean));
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
    card.dataset.diet = sig.diet.join(" ");
    card.innerHTML = `
      <img class="photo" style="--z:${sig.zoom || 1}" src="${sig.img}" alt="${sig.name} pizza" loading="lazy" />
      <div class="card-tags"><span class="tag">${sig.tag}</span>${dietBadges(sig.diet)}</div>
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
    <p>Start from a blank base and pick every topping yourself. From ${euro(SIZES.S.base)}.</p>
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

// Pizza filters: hide cards that don't carry the chosen label (the build-your-own card always stays)
function initFilters() {
  const bar = $("#menuFilters");
  bar.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-filter]");
    if (!btn) return;
    const f = btn.dataset.filter;
    bar.querySelectorAll("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    let shown = 0;
    document.querySelectorAll("#menuGrid .menu-card:not(.byo)").forEach((card) => {
      const match = f === "all" || card.dataset.diet.split(" ").includes(f);
      card.hidden = !match;
      shown += match;
    });
    $("#menuEmpty").hidden = shown > 0;
  });
}

// ---------- Sides, desserts & drinks ----------
function initExtras() {
  const panel = $("#extrasPanel");
  const tabs = [...document.querySelectorAll("#sides [role=tab]")];
  const show = (tab, focus) => {
    tabs.forEach((t) => { const on = t === tab; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; });
    panel.setAttribute("aria-labelledby", tab.id);
    panel.innerHTML = EXTRAS[tab.dataset.cat].map((x) => `
      <li class="extra">
        <img src="${markImg(x.mark)}" alt="" />
        <div class="extra-text">
          <header><h3>${x.name}</h3><span class="price">${euro(x.price)}</span></header>
          <p>${x.desc}</p>
          ${x.diet.length ? `<div class="card-tags">${dietBadges(x.diet)}</div>` : ""}
        </div>
        <button class="add-round" data-extra="${tab.dataset.cat}:${x.id}" aria-label="Add ${x.name} to order, ${euro(x.price)}">+</button>
      </li>`).join("");
    if (focus) tab.focus();
  };
  tabs.forEach((t) => t.addEventListener("click", () => show(t)));
  // Arrow keys move between tabs
  $("#sides [role=tablist]").addEventListener("keydown", (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i < 0 || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const n = tabs.length;
    const next = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + n) % n;
    show(tabs[next], true);
  });
  panel.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-extra]");
    if (!btn) return;
    const [cat, id] = btn.dataset.extra.split(":");
    const x = EXTRAS[cat].find((it) => it.id === id);
    addToCart({ key: "x-" + x.id, name: x.name, detail: x.desc.split(".")[0], price: x.price, img: markImg(x.mark), pizzas: 0 });
    toast(`${x.name} added to your order`);
  });
  show(tabs[0]);
}

function customize(sig) {
  loadSignature(sig);
  $("#build").scrollIntoView({ behavior: "smooth" });
}

// ---------- Cart / order drawer ----------
// The order is saved in localStorage so checkout.html can read it
const CART_KEY = "forno-nero-cart";
const cart = (() => { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; } })(); // { key, name, detail, price, qty, img?, pie? }
const saveCart = () => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {} };

function addToCart(item) {
  const existing = cart.find((c) => c.key === item.key);
  if (existing) existing.qty++;
  else cart.push({ ...item, qty: 1 });
  renderCart();
  const btn = $("#cartBtn");
  btn.classList.remove("bump"); void btn.offsetWidth; btn.classList.add("bump");
}

function addSignatureToCart(sig) {
  addToCart({ key: sig.id, name: sig.name, detail: sig.chips.join(", "), price: sig.price, img: sig.img, pizzas: 1 });
  toast(`${sig.name} added to your order`);
}

function renderCart() {
  saveCart();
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
  if (cart.length) location.href = "checkout.html";
});
// ---------- Builder state ----------
const MAX_PIES = 3;
const state = { pies: [newPie()], current: 0, boxed: false };
function newPie() { return { size: "M", sauce: null, pieces: [] }; } // starts as plain floured dough
const sizeOf = (p) => SIZES[p.size] || SIZES.M;
const sauceName = (p) => (p.sauce ? SAUCES[p.sauce].name : "No sauce");
const pie = () => state.pies[state.current];

function counts(p = pie()) {
  const c = {};
  for (const x of p.pieces) c[x.type] = (c[x.type] || 0) + 1;
  return c;
}
// A portion is one tap's worth of pieces; single dragged pieces round up to a portion
const portionsOf = (n, type) => Math.ceil(n / TOPPINGS[type].scatter);
function portions(p = pie()) {
  const c = counts(p), out = {};
  for (const t in c) out[t] = portionsOf(c[t], t);
  return out;
}
const pricePie = (p) => sizeOf(p).base + Object.entries(portions(p)).reduce((s, [t, n]) => s + TOPPINGS[t].price * n, 0);
const sizeText = (p) => `${sizeOf(p).label} ${sizeOf(p).inch}"`;
const pieDetail = (p) => `${sizeOf(p).inch}" · ${sauceName(p)} · ${
  Object.entries(portions(p)).map(([t, n]) => TOPPINGS[t].name + (n > 1 ? ` ×${n}` : "")).join(", ") || "No toppings"}`;

// Undo: snapshot the current pie before every change
const history = [];
function snapshot() {
  history.push({ i: state.current, pie: structuredClone(pie()) });
  if (history.length > 60) history.shift();
  updateUndo();
}
function undo() {
  const h = history.pop();
  if (!h) return;
  if (state.boxed) unbox();
  state.current = Math.min(h.i, state.pies.length - 1);
  state.pies[state.current] = h.pie;
  renderAll({ spread: true });
  updateUndo();
}
function updateUndo() { $("#undoBtn").disabled = history.length === 0; }

// ---------- Builder UI ----------
const buildPizza = $("#buildPizza");
buildPizza.dataset.seed = 2026;

function renderSauces() {
  $("#sauceList").innerHTML = Object.entries(SAUCES).map(([id, s]) => `
    <button class="sauce-opt" role="radio" aria-checked="${pie().sauce === id}" data-sauce="${id}">
      <span class="swatch" style="--c1:${s.color};--c2:${s.dark}"></span>
      ${s.name}<span class="mark">${pie().sauce === id ? "✓" : "+"}</span>
    </button>`).join("");
}

function renderToppingPalette() {
  $("#toppingGrid").innerHTML = Object.entries(TOPPINGS).map(([id, t]) => `
    <div class="topping" data-tile="${id}">
      <button class="topping-add" data-topping="${id}" aria-label="Add ${t.name}, ${euro(t.price)} a portion">
        <span class="img-wrap">${svgFor(id)}<span class="count" data-count="${id}"></span></span>
        <span class="name">${t.name}</span><span class="t-price">+${euro(t.price)}</span>
      </button>
      <button class="topping-minus" data-minus="${id}" aria-label="One less portion of ${t.name}" hidden>−</button>
    </div>`).join("");
}

function renderSummary() {
  const p = pie();
  const c = portions();
  $("#pieLabel").textContent = `PIE ${String(state.current + 1).padStart(2, "0")}`;
  $("#sumSauce").textContent = sauceName(p);
  $("#sumToppings").innerHTML = Object.entries(c).map(([type, n]) => `
    <li>${TOPPINGS[type].name}<span class="n">×${n}</span><span class="p">${euro(TOPPINGS[type].price * n)}</span>
      <button data-remove="${type}" aria-label="Remove all ${TOPPINGS[type].name}">×</button></li>`).join("");
  $("#sumEmpty").hidden = Object.keys(c).length > 0;
  $("#piePrice").textContent = euro(pricePie(p));
  $("#sumSize").textContent = `${sizeText(p)} hand-stretched`;
  document.querySelectorAll("[data-count]").forEach((el) => { el.textContent = c[el.dataset.count] || ""; });
  document.querySelectorAll("[data-tile]").forEach((el) => {
    const n = c[el.dataset.tile] || 0;
    el.classList.toggle("on", n > 0);
    el.classList.toggle("full", n >= MAX_PORTIONS);
    el.querySelector("[data-minus]").hidden = n === 0;
  });
  document.querySelectorAll("[data-size]").forEach((b) => b.setAttribute("aria-checked", b.dataset.size === (p.size || "M")));
  buildPizza.style.setProperty("--size-scale", sizeOf(p).scale);
  const pieceCount = Object.keys(c).length;
  $("#barPrice").textContent = euro(pricePie(p));
  $("#barInfo").textContent = `${sizeText(p)} · ${pieceCount ? `${pieceCount} topping${pieceCount > 1 ? "s" : ""}` : "no toppings yet"}`;
}

function renderTabs() {
  const tabs = state.pies.map((_, i) => `<button class="pie-tab" role="tab" aria-selected="${i === state.current}" data-pie="${i}">Pie ${i + 1}</button>`);
  if (state.pies.length < MAX_PIES) tabs.push(`<button class="pie-tab add" data-pie="new" aria-label="Add another pie">+ Pie</button>`);
  $("#pieTabs").innerHTML = tabs.join("");
}

function updateHint() {
  if (state.boxed) return;
  $("#tableHint").textContent = pie().sauce ? "Tap a topping to add a portion, or drag single pieces on" : "Choose a sauce, then tap your toppings";
}

function renderAll({ animateFrom, spread } = {}) {
  renderPizza(buildPizza, pie().sauce, pie().pieces, { animateFrom, spread });
  updateHint();
  renderSauces();
  renderSummary();
  renderTabs();
}

function addPieces(newOnes) {
  snapshot();
  const from = pie().pieces.length;
  pie().pieces.push(...newOnes);
  renderAll({ animateFrom: from });
}

function loadSignature(sig) {
  if (state.boxed) unbox();
  snapshot();
  pie().sauce = sig.sauce;
  pie().pieces = makePieces(sig.toppings);
  renderAll({ animateFrom: 0, spread: true });
  toast(`${sig.name} is on the prep table. Make it yours!`);
}

// ---------- Events ----------
$("#sauceList").addEventListener("click", (e) => {
  const b = e.target.closest("[data-sauce]");
  if (!b || state.boxed || b.dataset.sauce === pie().sauce) return;
  snapshot();
  pie().sauce = b.dataset.sauce;
  renderAll({ spread: true });
});

$("#sizeSwitch").addEventListener("click", (e) => {
  const b = e.target.closest("[data-size]");
  if (!b || state.boxed || b.dataset.size === (pie().size || "M")) return;
  snapshot();
  pie().size = b.dataset.size;
  renderAll();
});

// Remove the last portion of a topping
function removePortion(type) {
  const n = counts()[type] || 0;
  if (!n || state.boxed) return;
  snapshot();
  let drop = n - (portionsOf(n, type) - 1) * TOPPINGS[type].scatter;
  for (let i = pie().pieces.length - 1; i >= 0 && drop > 0; i--) {
    if (pie().pieces[i].type === type) { pie().pieces.splice(i, 1); drop--; }
  }
  renderAll();
}
$("#toppingGrid").addEventListener("click", (e) => {
  const b = e.target.closest("[data-minus]");
  if (b) removePortion(b.dataset.minus);
});
const isFull = (type) => (portions()[type] || 0) >= MAX_PORTIONS && (counts()[type] % TOPPINGS[type].scatter === 0);

$("#sumToppings").addEventListener("click", (e) => {
  const b = e.target.closest("[data-remove]");
  if (!b || state.boxed) return;
  snapshot();
  pie().pieces = pie().pieces.filter((p) => p.type !== b.dataset.remove);
  renderAll();
});

buildPizza.addEventListener("click", (e) => {
  const el = e.target.closest(".piece");
  if (!el || state.boxed) return;
  snapshot();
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
  if (!pie().pieces.length) return;
  snapshot();
  pie().pieces = [];
  renderAll();
});
$("#undoBtn").addEventListener("click", undo);
$("#bakeBtn").addEventListener("click", bake);

// ---------- Drag & drop toppings (pointer events: mouse + touch) ----------
let drag = null;

$("#toppingGrid").addEventListener("pointerdown", (e) => {
  const tile = e.target.closest("[data-topping]");
  if (!tile || state.boxed) return;
  e.preventDefault();
  drag = { type: tile.dataset.topping, startX: e.clientX, startY: e.clientY, moved: false, ghost: null };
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
    // Tap = one more portion (a handful of pieces)
    if ((portions()[type] || 0) >= MAX_PORTIONS) return toast(`${TOPPINGS[type].name} is at ${MAX_PORTIONS} portions, the most we can fit.`);
    addPieces(spreadPieces(type, TOPPINGS[type].scatter, pie().pieces));
    return;
  }
  const spot = spotOnPizza(e.clientX, e.clientY);
  if (spot && isFull(type)) return toast(`${TOPPINGS[type].name} is at ${MAX_PORTIONS} portions, the most we can fit.`);
  if (spot) addPieces([{ type, ...spot, rot: Math.floor(Math.random() * 360) }]);
});

document.addEventListener("pointercancel", () => {
  drag?.ghost?.remove();
  drag = null;
  buildPizza.classList.remove("drop-ok");
});

// Returns pizza-relative coordinates if (x, y) is over the pizza, else null
function spotOnPizza(x, y) {
  const r = buildPizza.getBoundingClientRect();
  const half = r.width / 2;
  const ux = (x - (r.left + half)) / half;
  const uy = (y - (r.top + half)) / half;
  const d = Math.hypot(ux, uy);
  if (d > 0.9) return null;
  const k = d > SAUCE_R ? SAUCE_R / d : 1; // nudge pieces dropped on the crust back onto the sauce
  return { x: ux * k, y: uy * k };
}

// ---------- Bake: close the box, count down, print the bill ----------
let bakeTimers = [];
const later = (ms, fn) => bakeTimers.push(setTimeout(fn, ms));

function bake() {
  if (state.boxed) return;
  state.boxed = true;
  $("#box").classList.add("closed");
  $("#bakeBtn").disabled = true;
  $("#bakeBtn").textContent = "Baking…";
  $("#barBake").disabled = true;
  $("#tableHint").textContent = "Into the oven…";
  const badge = $("#bakeBadge"), num = $("#bakeNum");
  [3, 2, 1].forEach((n, i) => later(1000 + i * 750, () => {
    num.textContent = n;
    badge.classList.add("show");
    num.classList.remove("tick"); void num.offsetWidth; num.classList.add("tick");
  }));
  later(1000 + 3 * 750, () => { badge.classList.remove("show"); $("#tableHint").textContent = "Fresh out the oven!"; });
  later(1000 + 3 * 750 + 450, showBill);
}

function unbox() {
  bakeTimers.forEach(clearTimeout);
  bakeTimers = [];
  state.boxed = false;
  $("#box").classList.remove("closed");
  $("#bakeBadge").classList.remove("show");
  $("#receiptWrap").hidden = true;
  updateHint();
  $("#bakeBtn").disabled = false;
  $("#bakeBtn").textContent = "Bake pizza";
  $("#barBake").disabled = false;
}

function billLines(p) {
  const c = portions(p);
  return `
    <div class="r-row"><span>${sizeText(p)} pizza</span><span>${euro(sizeOf(p).base)}</span></div>
    <div class="r-row"><span>${sauceName(p)}</span><span>Included</span></div>
    ${Object.entries(c).map(([t, n]) => `<div class="r-row"><span>${TOPPINGS[t].name} <i>×${n}</i></span><span>${euro(TOPPINGS[t].price * n)}</span></div>`).join("")}`;
}

function showBill() {
  if (!state.boxed) return;
  const total = state.pies.reduce((s, p) => s + pricePie(p), 0);
  const many = state.pies.length > 1;
  const body = state.pies.map((p, i) => `
    ${many ? `<p class="r-pie-title">Pie ${i + 1}</p>` : ""}${billLines(p)}
    ${many ? `<div class="r-row r-subtotal"><span>Subtotal</span><span>${euro(pricePie(p))}</span></div>` : ""}`).join(many ? "<hr />" : "");
  $("#receipt").innerHTML = `
    <h4 id="receiptTitle">FORNO <span>NERO</span></h4>
    <p class="r-title">Your bill</p>
    <p class="r-sub">${many ? `${state.pies.length} pies` : "Pie 1"} · ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
    <hr />${body}<hr />
    <div class="r-row r-total"><span>Total due</span><span>${euro(total)}</span></div>
    <p class="r-sub r-demo">Demo order #${Math.floor(1000 + Math.random() * 9000)}</p>
    <div class="r-actions">
      <button class="btn btn-red" id="addBill">Add to order · ${euro(total)}</button>
      <div class="r-actions-row">
        <button class="btn btn-ghost btn-sm" id="printBill">Print bill</button>
        <button class="btn btn-ghost btn-sm" id="keepEditing">Keep editing</button>
      </div>
      ${state.pies.length < MAX_PIES ? `<button class="r-link" id="anotherPie">+ Bake another pie</button>` : ""}
    </div>`;
  $("#receiptWrap").hidden = false;
  $("#addBill").focus();
}

$("#receipt").addEventListener("click", (e) => {
  const id = e.target.id;
  if (id === "printBill") window.print();
  if (id === "keepEditing") unbox();
  if (id === "anotherPie") {
    unbox();
    state.pies.push(newPie());
    state.current = state.pies.length - 1;
    renderAll();
  }
  if (id === "addBill") {
    for (const p of state.pies) {
      addToCart({ key: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name: `${sizeOf(p).label} custom pizza`, detail: pieDetail(p),
        price: pricePie(p), pie: structuredClone(p), pizzas: 1 });
    }
    unbox();
    state.pies = [newPie()];
    state.current = 0;
    history.length = 0;
    updateUndo();
    renderAll();
    openDrawer();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!$("#drawer").hidden) closeDrawer();
  else if (!$("#receiptWrap").hidden) unbox();
});

// ---------- Sticky order bar (phones) ----------
$("#barBake").addEventListener("click", () => {
  $("#table").scrollIntoView({ behavior: "smooth", block: "center" });
  bake();
});
new IntersectionObserver(([entry]) => $("#buildBar").classList.toggle("show", entry.isIntersecting), { rootMargin: "-30% 0px -30% 0px" })
  .observe($("#build"));

// ---------- Toast ----------
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2800);
}

// ---------- Restaurant details (from restaurant.js) ----------
function initVisitInfo() {
  const esc = (t) => t.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
  $("#visitAddress").innerHTML = `${esc(RESTAURANT.street)}<br />${esc(RESTAURANT.city)}`;
  $("#visitHours").innerHTML = hoursLines().map(esc).join("<br />");
  const faqPhone = $("#faqPhone");
  faqPhone.href = "tel:" + RESTAURANT.phone.replace(/[^\d+]/g, "");
  faqPhone.textContent = RESTAURANT.phone;
  $("#visitContact").innerHTML = `<a href="tel:${RESTAURANT.phone.replace(/[^\d+]/g, "")}">${esc(RESTAURANT.phone)}</a><br />
    <a href="mailto:${esc(RESTAURANT.email)}">${esc(RESTAURANT.email)}</a>`;
}

// "Open now · until 22:00" / "Closed · opens tomorrow 12:00", refreshed every minute
function updateOpenBadge() {
  const s = openStatus();
  const badge = $("#openBadge");
  badge.hidden = false;
  badge.classList.toggle("is-open", s.open);
  badge.innerHTML = s.open
    ? `<span class="dot" aria-hidden="true"></span>Open<span class="now"> now</span><span class="more"> · until ${s.until}</span>`
    : `<span class="dot" aria-hidden="true"></span>Closed${s.opensAt ? `<span class="more"> · opens ${s.opensDay} ${s.opensAt}</span>` : ""}`;
}

// ---------- Footer: hours with today marked, contact, embers, wordmark glow ----------
function initFooter() {
  const esc = (t) => t.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
  const today = new Date().getDay();
  $("#footHours").innerHTML = [1, 2, 3, 4, 5, 6, 0].map((d) => {
    const h = RESTAURANT.hours[d];
    return `<li class="${d === today ? "is-today" : ""}"><span>${DAY_SHORT[d]}${d === today ? " <em>today</em>" : ""}</span><span>${h ? `${h[0]}–${h[1]}` : "Closed"}</span></li>`;
  }).join("");
  const tel = RESTAURANT.phone.replace(/[^\d+]/g, "");
  $("#footContact").innerHTML = `${esc(RESTAURANT.street)}<br />${esc(RESTAURANT.city)}<br /><br />
    <a href="tel:${tel}">${esc(RESTAURANT.phone)}</a><br /><a href="mailto:${esc(RESTAURANT.email)}">${esc(RESTAURANT.email)}</a>`;

  // Sparks drifting up from the bottom of the footer (desktop only, see CSS)
  const embers = $("#embers");
  for (let i = 0; i < 22; i++) {
    const s = document.createElement("i");
    s.style.cssText = `left:${Math.random() * 100}%;--d:${6 + Math.random() * 7}s;--delay:${-Math.random() * 12}s;--x:${(Math.random() - 0.5) * 120}px;--s:${2 + Math.random() * 4}px`;
    embers.append(s);
  }

  // The giant wordmark lights up like coals where the pointer is
  const footer = $("#siteFooter"), word = $("#footerWord");
  footer.addEventListener("pointermove", (e) => {
    const r = word.getBoundingClientRect();
    word.style.setProperty("--mx", `${e.clientX - r.left}px`);
    word.style.setProperty("--my", `${e.clientY - r.top}px`);
    word.classList.add("lit");
  });
  footer.addEventListener("pointerleave", () => word.classList.remove("lit"));
}
function updateFooterStatus() {
  const s = openStatus();
  const el = $("#footStatus");
  el.classList.toggle("is-open", s.open);
  el.innerHTML = s.open
    ? `<span class="dot" aria-hidden="true"></span>Open now · until ${s.until}`
    : `<span class="dot" aria-hidden="true"></span>Closed${s.opensAt ? ` · opens ${s.opensDay} ${s.opensAt}` : ""}`;
}

// ---------- Deals ----------
const findItem = (ref) => {
  if (!ref.includes(":")) { const s = SIGNATURES.find((x) => x.id === ref); return { name: s.name, price: s.price, img: s.img }; }
  const [cat, id] = ref.split(":");
  const x = EXTRAS[cat].find((it) => it.id === id);
  return { name: x.name, price: x.price, img: markImg(x.mark) };
};
// "2× House lemonade" style list, keeping the order items first appear in
function dealLines(deal) {
  const counted = new Map();
  for (const ref of [...deal.pizzas, ...deal.extras]) counted.set(ref, (counted.get(ref) || 0) + 1);
  return [...counted].map(([ref, n]) => `${n > 1 ? `${n}× ` : ""}${findItem(ref).name}`);
}
const dealFull = (deal) => [...deal.pizzas, ...deal.extras].reduce((s, ref) => s + findItem(ref).price, 0);

function initDeals() {
  $("#dealGrid").innerHTML = DEALS.map((d) => {
    const full = dealFull(d);
    return `
    <li class="deal${d.hot ? " is-hot" : ""}">
      <div class="deal-pies" aria-hidden="true">${d.pizzas.map((id, i) => `<img src="${findItem(id).img}" alt="" style="--i:${i}" loading="lazy" />`).join("")}</div>
      <span class="deal-save">Save ${euro(full - d.price)}</span>
      <p class="deal-tag">${d.tag}</p>
      <h3>${d.name}</h3>
      <p class="deal-desc">${d.desc}</p>
      <ul class="deal-items">${dealLines(d).map((l) => `<li>${l}</li>`).join("")}</ul>
      <div class="deal-foot">
        <p class="deal-price"><strong>${euro(d.price)}</strong><s>${euro(full)}</s></p>
        <button class="btn btn-red btn-sm" data-deal="${d.id}" aria-label="Add the ${d.name} deal to your order, ${euro(d.price)}">Add the deal</button>
      </div>
    </li>`;
  }).join("");
  $("#dealGrid").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-deal]");
    if (!btn) return;
    const d = DEALS.find((x) => x.id === btn.dataset.deal);
    addToCart({ key: "deal-" + d.id, name: `${d.name} deal`, detail: dealLines(d).join(", "), price: d.price,
      img: findItem(d.pizzas[0]).img, pizzas: d.pizzas.length, combo: true });
    toast(`${d.name} added: ${dealLines(d).length} items, one tap`);
  });
}

// ---------- Your Forno: stamp card, order again, favourites, gift cards ----------
function renderStamps() {
  const n = stampCount();
  const shown = Math.min(n, STAMPS_FOR_FREE);
  $("#stamps").innerHTML = Array.from({ length: STAMPS_FOR_FREE + 1 }, (_, i) => {
    const free = i === STAMPS_FOR_FREE;
    const on = free ? n >= STAMPS_FOR_FREE : i < shown;
    return `<li class="${on ? "on" : ""}${free ? " free" : ""}" style="--r:${(i * 37) % 24 - 12}deg"><span>${free ? "Free" : on ? "F." : i + 1}</span></li>`;
  }).join("");
  $("#stamps").setAttribute("aria-label", `${shown} of ${STAMPS_FOR_FREE} stamps collected`);
  $("#stampNote").innerHTML = n >= STAMPS_FOR_FREE
    ? `<strong>Your next pizza is free.</strong> We take it off at checkout.`
    : n === 0 ? "One stamp for every pizza you order. Fill the card and the 10th is on us."
    : `${STAMPS_FOR_FREE - n} more pizza${STAMPS_FOR_FREE - n > 1 ? "s" : ""} until a free one.`;
}

function renderAgain() {
  const last = loadOrders()[0];
  const body = $("#againBody");
  if (!last) {
    body.innerHTML = `<p class="muted small">Nothing yet. Once you've ordered, getting the same again is one tap.</p>`;
    return;
  }
  const when = new Date(last.placedAt).toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" });
  body.innerHTML = `
    <p class="again-meta mono">${last.number} · ${when}</p>
    <ul class="again-items">${last.items.slice(0, 4).map((c) => `<li><b>${c.qty}×</b> ${c.name}</li>`).join("")}
      ${last.items.length > 4 ? `<li class="muted">+ ${last.items.length - 4} more</li>` : ""}</ul>
    <div class="again-foot">
      <strong>${euro(last.items.reduce((s, c) => s + c.price * c.qty, 0))}</strong>
      <button class="btn btn-red btn-sm" id="againBtn">Order this again</button>
    </div>`;
}

function renderFavourites() {
  const favs = loadFavourites();
  $("#favEmpty").hidden = favs.length > 0;
  const list = $("#favList");
  list.innerHTML = favs.map((f) => `
    <li data-fav="${f.id}">
      <div class="thumb pizza" aria-hidden="true"></div>
      <div class="fav-text"><strong>${f.name}</strong><span>${pieDetail(f)}</span></div>
      <span class="price">${euro(pricePie(f))}</span>
      <div class="fav-actions">
        <button class="add-round" data-fav-add aria-label="Add ${f.name} to order">+</button>
        <button class="r-link" data-fav-edit>Edit</button>
        <button class="r-link" data-fav-del aria-label="Remove ${f.name} from favourites">Remove</button>
      </div>
    </li>`).join("");
  list.querySelectorAll("[data-fav]").forEach((li, i) => renderPizza($(".pizza", li), favs[i].sauce, favs[i].pieces));
}

let giftAmount = 50;
const giftImg = "data:image/svg+xml," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><rect width="56" height="56" rx="28" fill="#d93a22"/><rect x="12" y="19" width="32" height="20" rx="3" fill="none" stroke="#fff8f0" stroke-width="2.5"/><path d="M12 25h32" stroke="#fff8f0" stroke-width="2.5"/></svg>`);

function renderGifts() {
  $("#giftAmounts").innerHTML = GIFT_AMOUNTS.map((a) =>
    `<button role="radio" aria-checked="${a === giftAmount}" data-gift="${a}">€${a}</button>`).join("");
  $("#giftPreview").textContent = `€${giftAmount}`;
  const owned = loadGiftCards().filter((g) => g.balance > 0);
  $("#giftOwned").innerHTML = owned.length
    ? `<li class="muted small">Your gift cards</li>` + owned.map((g) => `
      <li><code>${g.code}</code><span>${euro(g.balance)} left</span><button class="r-link" data-copy="${g.code}">Copy</button></li>`).join("")
    : "";
}

function saveFavourite() {
  const p = pie();
  if (!p.sauce && !p.pieces.length) return toast("Add a sauce or some toppings first");
  const sig = (x) => JSON.stringify([x.size, x.sauce, portions(x)]);
  const favs = loadFavourites();
  if (favs.some((f) => sig(f) === sig(p))) return toast("That one's already in your favourites");
  const tops = Object.entries(portions(p)).sort((a, b) => b[1] - a[1]).map(([t]) => TOPPINGS[t].name.toLowerCase());
  const name = tops.length ? (tops.length > 1 ? `${tops[0]} & ${tops[1]}` : tops[0]) : `${sauceName(p)} only`;
  favs.unshift({ id: Date.now().toString(36), name: name[0].toUpperCase() + name.slice(1), size: p.size, sauce: p.sauce, pieces: structuredClone(p.pieces), savedAt: Date.now() });
  saveFavourites(favs);
  renderFavourites();
  const btn = $("#favBtn");
  btn.textContent = "♥ Saved";
  setTimeout(() => { btn.textContent = "♡ Save as favourite"; }, 2000);
  toast("Saved. Find it under Your Forno");
}

function initYours() {
  renderStamps(); renderAgain(); renderFavourites(); renderGifts();
  $("#favBtn").addEventListener("click", saveFavourite);

  $("#againCard").addEventListener("click", (e) => {
    if (e.target.id !== "againBtn") return;
    for (const item of loadOrders()[0].items.filter((c) => !c.key.startsWith("gift-"))) { // gift cards aren't re-bought
      const same = cart.find((c) => c.key === item.key);
      if (same) same.qty += item.qty; else cart.push({ ...item });
    }
    renderCart();
    openDrawer();
  });

  $("#favList").addEventListener("click", (e) => {
    const li = e.target.closest("[data-fav]");
    if (!li) return;
    const favs = loadFavourites();
    const f = favs.find((x) => x.id === li.dataset.fav);
    if (e.target.closest("[data-fav-add]")) {
      addToCart({ key: "fav-" + f.id, name: f.name, detail: pieDetail(f), price: pricePie(f), pie: { size: f.size, sauce: f.sauce, pieces: f.pieces }, pizzas: 1 });
      toast(`${f.name} added to your order`);
    } else if (e.target.closest("[data-fav-edit]")) {
      if (state.boxed) unbox();
      snapshot();
      Object.assign(pie(), { size: f.size, sauce: f.sauce, pieces: structuredClone(f.pieces) });
      renderAll({ animateFrom: 0, spread: true });
      $("#build").scrollIntoView({ behavior: "smooth" });
      toast(`${f.name} is back on the prep table`);
    } else if (e.target.closest("[data-fav-del]")) {
      saveFavourites(favs.filter((x) => x !== f));
      renderFavourites();
    }
  });

  $("#giftAmounts").addEventListener("click", (e) => {
    const b = e.target.closest("[data-gift]");
    if (!b) return;
    giftAmount = Number(b.dataset.gift);
    renderGifts();
  });
  $("#giftAdd").addEventListener("click", () => {
    addToCart({ key: `gift-${giftAmount}`, name: `Gift card €${giftAmount}`, detail: "Code issued when you order", price: giftAmount, img: giftImg, pizzas: 0 });
    toast(`€${giftAmount} gift card added to your order`);
  });
  $("#giftOwned").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-copy]");
    if (!b) return;
    try { await navigator.clipboard.writeText(b.dataset.copy); toast("Code copied"); } catch { toast(b.dataset.copy); }
  });
}

// ---------- Gallery + lightbox ----------
function initGallery() {
  $("#gallery").innerHTML = GALLERY.map((g, i) => `
    <li class="${g.wide ? "wide" : ""}"><button data-photo="${i}" aria-label="Open photo: ${g.cap}">
      <img src="${g.src}" alt="${g.cap}" loading="lazy" /><span>${g.cap}</span></button></li>`).join("");
  const box = $("#lightbox");
  let at = 0;
  const show = (i) => {
    at = (i + GALLERY.length) % GALLERY.length;
    $("#lightboxImg").src = GALLERY[at].src;
    $("#lightboxImg").alt = GALLERY[at].cap;
    $("#lightboxCap").textContent = `${GALLERY[at].cap} · ${at + 1} / ${GALLERY.length}`;
  };
  $("#gallery").addEventListener("click", (e) => {
    const b = e.target.closest("[data-photo]");
    if (!b) return;
    show(Number(b.dataset.photo));
    box.showModal();
  });
  $("#lightboxPrev").addEventListener("click", () => show(at - 1));
  $("#lightboxNext").addEventListener("click", () => show(at + 1));
  $("#lightboxClose").addEventListener("click", () => box.close());
  box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(at - 1);
    if (e.key === "ArrowRight") show(at + 1);
  });
}

// ---------- Delivery map (Leaflet + OpenStreetMap, drawn when it scrolls into view) ----------
function initMap() {
  const el = $("#deliveryMap");
  if (!window.L) { el.closest(".delivery-map-wrap").hidden = true; return; }
  new IntersectionObserver(([entry], obs) => {
    if (!entry.isIntersecting) return;
    obs.disconnect();
    const home = [RESTAURANT.lat, RESTAURANT.lng];
    const map = L.map(el, { scrollWheelZoom: false }).setView(home, 13);
    // Standard OpenStreetMap tiles (free, attribution required), darkened in CSS to match the site
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19, className: "map-tiles",
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    L.circle(home, { radius: RESTAURANT.deliveryKm * 1000, color: "#ff7d5e", weight: 2, fillColor: "#d93a22", fillOpacity: 0.14, dashArray: "6 6" }).addTo(map);
    L.marker(home, { icon: L.divIcon({ className: "map-pin", html: "<span>F.</span>", iconSize: [40, 40], iconAnchor: [20, 20] }), title: "Forno Nero" })
      .addTo(map).bindPopup(`<strong>Forno Nero</strong><br />${RESTAURANT.address}`);
    map.fitBounds(L.latLng(home).toBounds(RESTAURANT.deliveryKm * 2000), { padding: [16, 16] });
  }, { rootMargin: "200px" }).observe(el);
}

// ---------- Install as an app ----------
function initInstall() {
  const btn = $("#installBtn");
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  if (standalone) return;
  let deferred = null;
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; btn.hidden = false; });
  addEventListener("appinstalled", () => { btn.hidden = true; toast("Forno Nero is on your home screen"); });
  // iPhone and iPad have no install prompt: explain the Share menu instead
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (ios) btn.hidden = false;
  btn.addEventListener("click", async () => {
    if (deferred) { deferred.prompt(); await deferred.userChoice; deferred = null; btn.hidden = true; }
    else toast("Tap the Share button, then “Add to Home Screen”");
  });
}

// ---------- Mobile nav ----------
const navToggle = $("#navToggle");
function setNav(open) {
  navToggle.setAttribute("aria-expanded", open);
  $("#navLinks").classList.toggle("open", open);
}
navToggle.addEventListener("click", () => setNav(navToggle.getAttribute("aria-expanded") !== "true"));
$("#navLinks").addEventListener("click", (e) => { if (e.target.closest("a")) setNav(false); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") { setNav(false); navToggle.focus(); }
});
document.addEventListener("click", (e) => {
  if (!e.target.closest("#navLinks, #navToggle")) setNav(false);
});

// ---------- Init ----------
initVisitInfo();
updateOpenBadge();
setInterval(updateOpenBadge, 60_000);
initFooter();
updateFooterStatus();
setInterval(updateFooterStatus, 60_000);

// "Track order · 12 min" in the nav while an order placed here is still on its way
function updateTrackPill() {
  const pill = $("#trackPill");
  const o = activeOrder();
  pill.hidden = !o;
  if (!o) return;
  const steps = orderSteps(o);
  const finished = currentStep(o) === steps.length - 1;
  const mins = Math.max(0, Math.ceil((o.readyAt - Date.now()) / MIN));
  pill.href = `order.html?n=${encodeURIComponent(o.number)}`;
  pill.innerHTML = `<span class="dot" aria-hidden="true"></span>${finished ? "Ready" : "Track"}<span class="word"> order</span><span class="more"> · ${finished ? o.number : mins >= 90 ? fmtReady(o.readyAt) : `${mins} min`}</span>`;
}
const fmtReady = (t) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
updateTrackPill();
setInterval(updateTrackPill, 30_000);
initHero();
initMenu();
initFilters();
initExtras();
initDeals();
initYours();
initGallery();
initMap();
initInstall();
renderToppingPalette();
renderAll();
renderCart();
updateUndo();
