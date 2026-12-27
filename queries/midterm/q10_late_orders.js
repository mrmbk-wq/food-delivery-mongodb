// Q10 (operation 4). Which orders need help now: not finished, and either placed 60 or more
// minutes ago, or waiting for a courier for 20 or more minutes? Oldest first, at most 10.
const now = ISODate("2026-12-27T14:00:00Z");   // the moment the generated data ends
const minutesAgo = (m) => new Date(now - m * 60000);
const late = db.orders.find(
  { $and: [
      { $nor: [{ status: "delivered" }, { status: "cancelled" }] },
      { $or: [
          { createdAt: { $lte: minutesAgo(60) } },
          { createdAt: { $lte: minutesAgo(20) }, courier: { $exists: false } }
      ] }
  ] },
  { _id: 0, number: 1, status: 1, "restaurant.name": 1, "restaurant.phone": 1, createdAt: 1 }
).sort({ createdAt: 1 }).limit(10).toArray();
console.table(late.map((o) => ({ number: o.number, status: o.status, restaurant: o.restaurant.name,
  phone: o.restaurant.phone, minutes: (now - o.createdAt) / 60000 })));
