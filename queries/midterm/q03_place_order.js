// Q3 (operation 2). A customer orders the first two available dishes of a restaurant.
// Names and prices are read from the database, then copied into the order.
const restaurant = db.restaurants.findOne({ _id: ObjectId("6943a1f0c2b4d5e6f7a80101") });
const customer = db.customers.findOne({ _id: ObjectId("6943a1f0c2b4d5e6f7a80201") });
const { label, ...deliveryAddress } = customer.addresses[0];
const items = restaurant.menu.filter((m) => m.isAvailable).slice(0, 2)
  .map((m) => ({ itemId: m.itemId, name: m.name, price: m.price, qty: 1 }));
const deliveryFee = 700, now = new Date();

const result = db.orders.insertOne({
  number: "A-2026-" + new ObjectId().toString().slice(-6),
  status: "placed",
  restaurant: { _id: restaurant._id, name: restaurant.name, phone: restaurant.phone },
  customer: { _id: customer._id, name: customer.name, phone: customer.phone },
  deliveryAddress, items, deliveryFee,
  total: items.reduce((sum, i) => sum + i.price * i.qty, deliveryFee),
  paymentMethod: "card",
  statusHistory: [{ status: "placed", at: now }],
  createdAt: now
}, { writeConcern: { w: "majority" } });
printjson(result);
printjson(db.orders.findOne({ _id: result.insertedId }, { _id: 0, number: 1, status: 1, items: 1, total: 1 }));
