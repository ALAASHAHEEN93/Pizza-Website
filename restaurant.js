/* =========================================================
   Forno Nero: restaurant details, shared by every page.
   Change the address, contact or opening hours here only.
   ========================================================= */

const RESTAURANT = {
  street: "12 Oven Street",
  city: "Your City",
  phone: "+00 123 456 789",
  email: "hello@forno-nero.example",
  // Where the oven is, for the delivery map and the "do you deliver to me?" check.
  // Placeholder: set these to the restaurant's real location (right-click it in Google Maps to copy them).
  lat: 40.8518,
  lng: 14.2681,
  deliveryKm: 3,
  // Opening hours per weekday (0 = Sunday) as ["HH:MM", "HH:MM"], or null when closed
  hours: {
    0: ["13:00", "21:00"],
    1: null,
    2: ["12:00", "22:00"],
    3: ["12:00", "22:00"],
    4: ["12:00", "22:00"],
    5: ["12:00", "23:30"],
    6: ["12:00", "23:30"],
  },
};
RESTAURANT.address = `${RESTAURANT.street}, ${RESTAURANT.city}`;

// The same hours in minutes from midnight, e.g. { 2: [720, 1320], 1: null, ... }
const toMinutes = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
RESTAURANT.minutes = Object.fromEntries(
  Object.entries(RESTAURANT.hours).map(([d, h]) => [d, h && h.map(toMinutes)])
);

const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// "Tue–Thu 12:00–22:00", "Mon closed"... grouping days in a row that share the same hours (week starts Tuesday)
function hoursLines() {
  const order = [2, 3, 4, 5, 6, 0, 1];
  const key = (d) => (RESTAURANT.hours[d] || ["closed"]).join("–");
  const lines = [];
  for (let i = 0; i < order.length; ) {
    let j = i;
    while (j + 1 < order.length && key(order[j + 1]) === key(order[i])) j++;
    const days = DAY_SHORT[order[i]] + (j > i ? "–" + DAY_SHORT[order[j]] : "");
    const h = RESTAURANT.hours[order[i]];
    lines.push(h ? `${days} ${h[0]}–${h[1]}` : `${days} closed`);
    i = j + 1;
  }
  return lines;
}

// { open: true, until: "22:00" } or { open: false, opensDay: "Tomorrow", opensAt: "12:00" }
function openStatus(now = new Date()) {
  const m = now.getHours() * 60 + now.getMinutes();
  const today = RESTAURANT.minutes[now.getDay()];
  if (today && m >= today[0] && m < today[1]) return { open: true, until: RESTAURANT.hours[now.getDay()][1] };
  for (let offset = 0; offset < 8; offset++) {
    const d = (now.getDay() + offset) % 7;
    const h = RESTAURANT.minutes[d];
    if (!h || (offset === 0 && m >= h[0])) continue;
    const opensDay = offset === 0 ? "today" : offset === 1 ? "tomorrow" : DAY_SHORT[d];
    return { open: false, opensDay, opensAt: RESTAURANT.hours[d][0] };
  }
  return { open: false };
}
