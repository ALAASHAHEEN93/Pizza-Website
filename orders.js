/* =========================================================
   Forno Nero: placed orders, shared by every page.
   Demo only: orders live in this browser's localStorage,
   and the status is worked out from the clock.
   ========================================================= */

const ORDERS_KEY = "forno-nero-orders";
const ORDERS_KEPT = 10;
const MIN = 6e4;

function loadOrders() {
  try { return JSON.parse(localStorage.getItem(ORDERS_KEY)) || []; } catch { return []; }
}

function saveOrder(order) {
  const orders = [order, ...loadOrders().filter((o) => o.number !== order.number)].slice(0, ORDERS_KEPT);
  try { localStorage.setItem(ORDERS_KEY, JSON.stringify(orders)); } catch {}
}

const findOrder = (number) => loadOrders().find((o) => o.number === number);

// The steps an order goes through, each with the time it starts.
// Times count back from when it should be ready, but never before it was placed.
function orderSteps(order) {
  const placed = order.placedAt, ready = order.readyAt;
  const at = (minsBefore) => Math.max(placed + MIN, ready - minsBefore * MIN);
  const done = { pickup: "Ready at the counter", dinein: "At your table", delivery: "Delivered" }[order.mode];
  const steps = [
    { id: "received", label: "Order received", note: "We've got it.", at: placed },
    { id: "prep", label: "Stretching the dough", note: "Hand-stretched, topped to order.", at: at(order.mode === "delivery" ? 30 : 15) },
    { id: "oven", label: "In the oven", note: "About 90 seconds at 450 °C.", at: at(order.mode === "delivery" ? 20 : 5) },
  ];
  if (order.mode === "delivery") steps.push({ id: "road", label: "On the way", note: "Our rider is heading to you.", at: at(15) });
  steps.push({ id: "done", label: done, note: order.mode === "pickup" ? "Come and get it while it's hot." : "Buon appetito!", at: ready });
  // Keep the steps in order even when the order was placed with little time to spare
  for (let i = 1; i < steps.length; i++) steps[i].at = Math.max(steps[i].at, steps[i - 1].at);
  return steps;
}

// Index of the step the order is on right now
function currentStep(order, now = Date.now()) {
  const steps = orderSteps(order);
  let i = 0;
  while (i + 1 < steps.length && now >= steps[i + 1].at) i++;
  return i;
}

// The most recent order that isn't finished yet (or finished in the last 30 min)
function activeOrder(now = Date.now()) {
  const o = loadOrders()[0];
  return o && now < o.readyAt + 30 * MIN ? o : null;
}
