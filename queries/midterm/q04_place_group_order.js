// Q4 (operation 2). A customer orders the same lunch to both saved addresses, home and work.
// Two addresses mean two deliveries, so two orders are inserted with one command.
const restaurant = db.restaurants.findOne({ _id: ObjectId("6943a1f0c2b4d5e6f7a80101") });
const customer = db.customers.findOne({ _id: ObjectId("6943a1f0c2b4d5e6f7a80201") });
const dish = restaurant.menu.find((m) => m.isAvailable);
const now = new Date();

const newOrders = customer.addresses.map(({ label, ...deliveryAddress }) => ({
  number: "A-2026-" + new ObjectId().toString().slice(-6),
  status: "placed",
  restaurant: { _id: restaurant._id, name: restaurant.name, phone: restaurant.phone },
  customer: { _id: customer._id, name: customer.name, phone: customer.phone },
  deliveryAddress,
  items: [{ itemId: dish.itemId, name: dish.name, price: dish.price, qty: 3 }],
  deliveryFee: 700, total: dish.price * 3 + 700, paymentMethod: "card",
  statusHistory: [{ status: "placed", at: now }], createdAt: now
}));
const result = db.orders.insertMany(newOrders, { writeConcern: { w: "majority" } });
printjson(result);
