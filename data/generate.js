// Generates the data of the food delivery platform. No packages needed: node data/generate.js
// The random numbers come from a fixed seed, so every run writes exactly the same files.
// All people, phones and restaurants are invented.
const fs = require("fs");
const path = require("path");

const N = { restaurants: 40, customers: 300, couriers: 30, orders: 2000 };
const START = Date.UTC(2026, 6, 1);              // 1 July 2026
const NOW = Date.UTC(2026, 11, 27, 14, 0);       // 27 December 2026, 19:00 in Astana
const MIN = 60 * 1000, DAY = 24 * 60 * MIN;

// ---------- random helpers ----------
let seed = 2505;
function rnd() {                                  // mulberry32, a small seeded generator
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (list) => list[int(0, list.length - 1)];
function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function weighted(weights) {                      // returns an index, large weights more often
  let r = rnd() * weights.reduce((s, w) => s + w, 0);
  for (let i = 0; i < weights.length; i++) { r -= weights[i]; if (r < 0) return i; }
  return weights.length - 1;
}
let counter = 0;
const newId = () => "6a" + (++counter).toString(16).padStart(6, "0") +
  Array.from({ length: 16 }, () => int(0, 15).toString(16)).join("");

// ---------- Extended JSON ----------
const oid = (s) => ({ $oid: s });
const date = (ms) => ({ $date: new Date(ms).toISOString() });
const point = () => ({ type: "Point", coordinates: [
  +(71.36 + rnd() * 0.14).toFixed(4), +(51.08 + rnd() * 0.10).toFixed(4)] });

// ---------- dictionaries ----------
const FIRST = ["Aigerim", "Daniyar", "Aruzhan", "Nurlan", "Madina", "Yerlan", "Dana", "Timur", "Asel", "Ruslan",
  "Kamila", "Arman", "Zhanna", "Sanzhar", "Alina", "Bekzat", "Dinara", "Olzhas", "Saule", "Miras"];
const LAST = ["Serik", "Omar", "Akhmet", "Tulegen", "Kasym", "Bolat", "Iskak", "Zhunus", "Nurgali", "Abdra",
  "Sadyk", "Muratbek", "Kenzhe", "Yessen", "Ospan"];
const STREETS = ["Turan Ave", "Dostyk St", "Mangilik El Ave", "Kabanbay Batyr Ave", "Abay Ave", "Respublika Ave",
  "Syganak St", "Kenesary St", "Saryarqa Ave", "Imanov St"];
const A = ["Golden", "Old", "Blue", "Steppe", "Silk", "Little", "Northern", "Green", "River", "Sunny"];
const B = { kazakh: "Yurt", grill: "Grill", pizza: "Pizzeria", burgers: "Burgers", sushi: "Sushi",
  georgian: "Khinkali", coffee: "Coffee", vegetarian: "Garden" };
const DISHES = {                                  // [name, category, usual price in tenge]
  kazakh: [["Beshbarmak with beef", "main", 3400], ["Kuyrdak", "main", 2900], ["Samsa with lamb", "bakery", 750],
    ["Baursak", "bakery", 600], ["Manty", "main", 2300], ["Lagman", "main", 2400], ["Kespe soup", "starter", 1700]],
  grill: [["Lamb shashlik", "main", 2800], ["Chicken shashlik", "main", 2100], ["Beef steak", "main", 6900],
    ["Grilled vegetables", "starter", 1800], ["Lula kebab", "main", 2400], ["Ribs", "main", 5200]],
  pizza: [["Margherita", "main", 2600], ["Pepperoni", "main", 3200], ["Four cheeses", "main", 3600],
    ["Mushroom pizza", "main", 3000], ["Garlic bread", "bakery", 900], ["Calzone", "main", 3100]],
  burgers: [["Classic burger", "main", 2200], ["Cheeseburger", "main", 2400], ["Chicken burger", "main", 2100],
    ["French fries", "starter", 900], ["Onion rings", "starter", 1100], ["Double burger", "main", 3300]],
  sushi: [["Philadelphia roll", "main", 3500], ["California roll", "main", 3100], ["Salmon nigiri", "main", 1500],
    ["Miso soup", "starter", 1400], ["Baked roll", "main", 2900], ["Sushi set for two", "main", 9800]],
  georgian: [["Khinkali", "main", 2500], ["Khachapuri", "bakery", 2700], ["Kharcho", "starter", 2100],
    ["Chakhokhbili", "main", 3000], ["Lobio", "main", 1900]],
  coffee: [["Cappuccino", "drink", 1100], ["Latte", "drink", 1200], ["Croissant", "bakery", 950],
    ["Cheesecake", "dessert", 1900], ["Chicken sandwich", "main", 1800], ["Granola", "main", 1600]],
  vegetarian: [["Falafel plate", "main", 2300], ["Hummus", "starter", 1600], ["Lentil soup", "starter", 1500],
    ["Vegetable curry", "main", 2600], ["Quinoa salad", "starter", 2200]]
};
const COMMON = [["Black tea", "drink", 500], ["Lemonade", "drink", 900], ["Water", "drink", 350],
  ["Honey cake", "dessert", 1500], ["Fresh salad", "starter", 1500], ["Ice cream", "dessert", 1000]];
const TEXTS = { 5: ["Hot food, the courier was on time.", "Everything was delicious.", "Best in the city, thank you!"],
  4: ["Good food, but the wait was long.", "Tasty, the portion is a little small."],
  3: ["Average. The soup was not hot.", "Normal, nothing special."],
  2: ["One dish was missing.", "The food arrived cold."], 1: ["The order was wrong and very late."] };

const phone = (code, i) => `+7 ${code} 555 ${String(1000 + i).padStart(4, "0")}`;

// ---------- restaurants ----------
// The first restaurant and the first customer keep the _id values of the Assignment 3 samples.
const usedNames = new Set(["Saryarqa Grill"]);
const kinds = Object.keys(DISHES);
const restaurants = Array.from({ length: N.restaurants }, (_, i) => {
  const main = i === 0 ? "kazakh" : pick(kinds);
  const cuisines = i === 0 ? ["kazakh", "grill"] : rnd() < 0.45 ? [main, pick(kinds.filter((k) => k !== main))] : [main];
  let name = "Saryarqa Grill";
  while (usedNames.has(name) && i > 0) name = `${pick(A)} ${B[main]}`;
  usedNames.add(name);
  const level = 0.8 + rnd() * 0.6;                // cheap and expensive places
  const dishes = [...cuisines.flatMap((c) => DISHES[c]), ...shuffle(COMMON).slice(0, int(4, 6))];
  return {
    _id: oid(i === 0 ? "6943a1f0c2b4d5e6f7a80101" : newId()),
    name, phone: `+7 7172 550 ${142 + i}`, address: `${pick(STREETS)} ${int(1, 90)}, Astana`,
    location: point(), cuisines, isOpen: i === 0 || rnd() < 0.85,
    rating: { avg: 0, count: 0, sum: 0 },
    menu: dishes.map(([dish, category, price]) => ({
      itemId: oid(newId()), name: dish, category,
      price: i === 0 ? price : Math.round((price * level) / 50) * 50, isAvailable: rnd() < 0.95 })),
    recentReviews: [],
    quality: 0.35 + rnd() * 0.6                   // used only here, removed before writing
  };
});

// ---------- customers and couriers ----------
const person = (i) => `${FIRST[i % FIRST.length]} ${LAST[Math.floor(i / FIRST.length) % LAST.length]}`;
const customers = Array.from({ length: N.customers }, (_, i) => {
  const name = i === 0 ? "Aigerim Serikova" : person(i);
  const address = (label) => {
    const a = { label, street: pick(STREETS), building: String(int(1, 90)) };
    if (rnd() < 0.85) a.flat = String(int(1, 220));
    return { ...a, location: point() };
  };
  const c = { _id: oid(i === 0 ? "6943a1f0c2b4d5e6f7a80201" : newId()), name, phone: phone(701, i) };
  if (rnd() < 0.8) c.email = `${name.toLowerCase().replace(" ", ".")}${i}@example.com`;
  c.addresses = i === 0 || rnd() < 0.5 ? [address("home"), address("work")] : [address("home")];
  return c;
});
const couriers = Array.from({ length: N.couriers }, (_, i) => ({
  _id: oid(newId()), name: `${FIRST[(i * 7 + 3) % 20]} ${LAST[(i * 4 + 1) % 15]}`, phone: phone(702, i),
  vehicle: ["scooter", "scooter", "car", "bicycle", "foot"][weighted([4, 3, 4, 2, 1])],
  status: rnd() < 0.6 ? "free" : "offline", location: point(), locationUpdatedAt: date(NOW - int(0, 40) * 1000)
}));

// ---------- orders ----------
// Few popular restaurants, regular customers and dishes, many rare ones: weight = 1 / rank^k
const zipf = (n, k) => Array.from({ length: n }, (_, i) => 1 / Math.pow(i + 1, k));
const wRest = zipf(N.restaurants, 0.8), wCust = zipf(N.customers, 0.5);
const days = Math.floor((NOW - START) / DAY);
const wDay = Array.from({ length: days }, (_, d) =>       // the service grows, weekends are busier
  (1 + d / days) * ([0, 6].includes(new Date(START + d * DAY).getUTCDay()) ? 1.5 : 1));
const wHour = [2, 2, 5, 7, 6, 4, 4, 5, 9, 11, 10, 7, 3];  // local hours 10:00-22:00, evening peak
const FLOW = ["placed", "confirmed", "cooking", "ready", "picked_up", "delivered"];

const active = 25;                                        // orders of the last hour, still on the way
const times = Array.from({ length: N.orders - active }, () =>
  START + weighted(wDay) * DAY + (10 + weighted(wHour) - 5) * 60 * MIN + int(0, 59) * MIN + int(0, 59) * 1000);
for (let i = 0; i < active; i++) times.push(NOW - int(3, 75) * MIN);
times.sort((a, b) => a - b);

const orders = times.map((t, i) => {
  const isActive = i >= N.orders - active;
  const r = restaurants[isActive && i % 4 === 0 ? 0 : weighted(wRest)];
  const c = customers[weighted(wCust)];
  const { label, ...deliveryAddress } = pick(c.addresses);
  const count = 1 + weighted([5, 6, 4, 2, 1]);
  const wDish = zipf(r.menu.length, 0.6), lines = new Set();
  while (lines.size < count) lines.add(weighted(wDish));
  const items = [...lines].map((k) => ({ itemId: r.menu[k].itemId, name: r.menu[k].name,
    price: r.menu[k].price, qty: 1 + weighted([12, 4, 1, 1]) }));
  const deliveryFee = pick([500, 700, 700, 900, 1200]);

  let steps = isActive ? int(1, 5) : 6;
  const cancelled = !isActive && rnd() < 0.05;
  if (cancelled) steps = int(1, 2);
  let at = t;
  const statusHistory = FLOW.slice(0, steps).map((status, s) => {
    if (s > 0) at += (isActive ? 0.4 : [0, 2, 4, 18, 6, 15][s] * (0.6 + rnd())) * MIN;
    return { status, at: date(Math.round(at)) };
  });
  if (cancelled) statusHistory.push({ status: "cancelled", at: date(at + 3 * MIN) });

  const ref = (x) => ({ _id: x._id, name: x.name, phone: x.phone });
  const order = { _id: oid(newId()), number: `A-2026-${String(100001 + i)}`,
    status: statusHistory.at(-1).status, restaurant: ref(r), customer: ref(c) };
  if (steps >= 4) {                                       // a courier is assigned when the food is ready
    const courier = pick(couriers);
    order.courier = ref(courier);
    if (isActive) courier.status = "busy";
  }
  return { ...order, deliveryAddress, items, deliveryFee,
    total: items.reduce((s, x) => s + x.price * x.qty, 0) + deliveryFee,
    paymentMethod: rnd() < 0.8 ? "card" : "cash", statusHistory, createdAt: date(t) };
});

for (const c of customers) {                              // an account is older than its first order
  const first = orders.find((o) => o.customer._id.$oid === c._id.$oid);
  c.createdAt = date((first ? Date.parse(first.createdAt.$date) : NOW) - int(5, 20 * 24 * 60) * MIN);
}

// ---------- reviews, then the computed rating and the five latest reviews ----------
const reviews = [];
for (const o of orders) {
  if (o.status !== "delivered" || rnd() > 0.2) continue;
  const at = Date.parse(o.statusHistory.at(-1).at.$date) + int(10, 1500) * MIN;
  if (at > NOW) continue;
  const r = restaurants.find((x) => x._id.$oid === o.restaurant._id.$oid);
  const score = rnd() < r.quality ? 5 : 1 + weighted([1, 1, 3, 6]);
  const [first, last] = o.customer.name.split(" ");
  const review = { _id: oid(newId()), orderId: o._id, restaurantId: r._id,
    customer: { _id: o.customer._id, name: `${first} ${last[0]}.` }, score };
  if (rnd() < 0.7) review.text = pick(TEXTS[score]);
  review.createdAt = date(at);
  reviews.push(review);
}
for (const r of restaurants) {
  const own = reviews.filter((x) => x.restaurantId.$oid === r._id.$oid)
    .sort((a, b) => Date.parse(b.createdAt.$date) - Date.parse(a.createdAt.$date));
  const sum = own.reduce((s, x) => s + x.score, 0);
  r.rating = { avg: own.length ? +(sum / own.length).toFixed(2) : 0, count: own.length, sum };
  r.recentReviews = own.slice(0, 5).map(({ _id, customer, score, text, createdAt }) =>
    ({ reviewId: _id, customerName: customer.name, score, ...(text && { text }), createdAt }));
  delete r.quality;
}

// ---------- write one JSON array per collection, one document per line ----------
for (const [name, docs] of Object.entries({ restaurants, customers, couriers, orders, reviews })) {
  fs.writeFileSync(path.join(__dirname, name + ".json"), "[\n" + docs.map((d) => JSON.stringify(d)).join(",\n") + "\n]\n");
  console.log(`${name}.json: ${docs.length} documents`);
}
