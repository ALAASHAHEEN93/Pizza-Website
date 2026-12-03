/* =========================================================
   Forno Nero: things a customer keeps between visits.
   Favourite pizzas, the loyalty stamp card and gift cards.
   Demo only: everything lives in this browser's localStorage,
   so it stays on the device it was made on.
   ========================================================= */

const FAV_KEY = "forno-nero-favourites";
const STAMP_KEY = "forno-nero-stamps";
const GIFT_KEY = "forno-nero-giftcards";
const STAMPS_FOR_FREE = 9;       // 9 stamps on the card, the 10th pizza is on us
const GIFT_AMOUNTS = [25, 50, 100];

const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} },
};

// ---------- Favourites: pizzas built in the builder ----------
const loadFavourites = () => store.get(FAV_KEY, []);
const saveFavourites = (list) => store.set(FAV_KEY, list.slice(0, 12));

// ---------- Stamp card ----------
const stampCount = () => store.get(STAMP_KEY, 0);
const setStamps = (n) => store.set(STAMP_KEY, Math.max(0, n));
const hasFreePizza = () => stampCount() >= STAMPS_FOR_FREE;

// How many pizzas a cart line holds: combos say so, sides, drinks and gift cards hold none
const pizzasIn = (item) => item.pizzas ?? (/^(x-|gift-)/.test(item.key) ? 0 : 1);

// The free pizza is the cheapest single pizza in the order (combos already carry a discount)
function freePizzaValue(items) {
  const singles = items.filter((i) => !i.combo && pizzasIn(i) === 1).map((i) => i.price);
  return singles.length ? Math.min(...singles) : 0;
}

// ---------- Gift cards ----------
const loadGiftCards = () => store.get(GIFT_KEY, []);
const saveGiftCards = (list) => store.set(GIFT_KEY, list);
const normCode = (code) => String(code).toUpperCase().replace(/[^A-Z0-9]/g, "");
const findGiftCard = (code) => loadGiftCards().find((g) => normCode(g.code) === normCode(code));

function newGiftCode() {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I to misread
  const part = () => Array.from({ length: 4 }, () => abc[Math.floor(Math.random() * abc.length)]).join("");
  return `FN-${part()}-${part()}`;
}

function issueGiftCard(amount) {
  const card = { code: newGiftCode(), amount, balance: amount, issuedAt: Date.now() };
  saveGiftCards([card, ...loadGiftCards()]);
  return card;
}

function spendGiftCard(code, amount) {
  const cards = loadGiftCards();
  const card = cards.find((g) => normCode(g.code) === normCode(code));
  if (!card) return;
  card.balance = Math.max(0, Math.round((card.balance - amount) * 100) / 100);
  saveGiftCards(cards);
}

// ---------- Delivery area ----------
// Straight-line distance in km between two { lat, lng } points
function distanceKm(a, b) {
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

// ---------- Installable app ----------
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
