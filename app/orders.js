// Write: operation 2, place an order (query Q3).
const { ObjectId } = require("mongodb");

// lines: [{ dish: "Manty", qty: 2 }]
async function placeOrder(db, { restaurantName, customerPhone, lines }) {
  const restaurant = await db.collection("restaurants").findOne({ name: restaurantName });
  const customer = await db.collection("customers").findOne({ phone: customerPhone });
  if (!restaurant || !restaurant.isOpen) throw new Error("The restaurant is closed or does not exist");
  if (!customer) throw new Error("Customer not found");

  // the price always comes from the database, never from the user
  const items = lines.map(({ dish, qty }) => {
    const item = restaurant.menu.find((m) => m.name === dish && m.isAvailable);
    if (!item) throw new Error(`"${dish}" is not available`);
    return { itemId: item.itemId, name: item.name, price: item.price, qty };
  });

  const { label, ...deliveryAddress } = customer.addresses[0];
  const deliveryFee = 700;
  const now = new Date();
  const order = {
    number: "A-2026-" + new ObjectId().toString().slice(-6),
    status: "placed",
    restaurant: { _id: restaurant._id, name: restaurant.name, phone: restaurant.phone },
    customer: { _id: customer._id, name: customer.name, phone: customer.phone },
    deliveryAddress, items, deliveryFee,
    total: items.reduce((sum, i) => sum + i.price * i.qty, deliveryFee),
    paymentMethod: "card",
    statusHistory: [{ status: "placed", at: now }],
    createdAt: now
  };
  await db.collection("orders").insertOne(order, { writeConcern: { w: "majority" } });
  return order;
}

module.exports = { placeOrder };
