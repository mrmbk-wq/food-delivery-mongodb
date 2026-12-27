// Q7 (operation 7). What are the last 10 orders of a customer, without cancelled ones?
const history = db.orders.find(
  { "customer._id": ObjectId("6943a1f0c2b4d5e6f7a80201"), status: { $ne: "cancelled" } },
  { _id: 0, number: 1, "restaurant.name": 1, total: 1, createdAt: 1 }
).sort({ createdAt: -1 }).limit(10).toArray();
console.table(history.map((o) => ({ number: o.number, restaurant: o.restaurant.name,
  total: o.total, createdAt: o.createdAt.toISOString().slice(0, 16) })));
