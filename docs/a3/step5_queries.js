// Assignment 3, Step 5: queries for the three most important operations.
// Load the five files from data/samples/ into the database "food_delivery" first.
db = db.getSiblingDB("food_delivery");

// Operation 1: open a restaurant page with its full menu, rating and latest reviews
printjson(db.restaurants.findOne(
  { _id: ObjectId("6943a1f0c2b4d5e6f7a80101") },
  { name: 1, isOpen: 1, rating: 1, menu: 1, recentReviews: 1 }
));

// Operation 2: place an order (one atomic insert, acknowledged by the majority)
printjson(db.orders.insertOne({
  number: "A-2026-718950", status: "placed",
  restaurant: { _id: ObjectId("6943a1f0c2b4d5e6f7a80101"), name: "Saryarqa Grill", phone: "+7 7172 550 142" },
  customer: { _id: ObjectId("6943a1f0c2b4d5e6f7a80201"), name: "Aigerim Serikova", phone: "+7 701 555 0123" },
  deliveryAddress: { street: "Turan Ave", building: "18", flat: "45",
                     location: { type: "Point", coordinates: [71.4019, 51.1247] } },
  items: [{ itemId: ObjectId("6943a1f0c2b4d5e6f7a80a02"), name: "Samsa with lamb", price: 750, qty: 4 }],
  deliveryFee: 700, total: 3700, paymentMethod: "card",
  statusHistory: [{ status: "placed", at: new Date() }],
  createdAt: new Date()
}, { writeConcern: { w: "majority" } }));

// Operation 3: track an order (two reads by _id: the order, then the courier's position)
const order = db.orders.findOne(
  { _id: ObjectId("6944b2c0c2b4d5e6f7a80401") },
  { status: 1, statusHistory: 1, courier: 1, "deliveryAddress.location": 1 }
);
printjson(order);
printjson(db.couriers.findOne({ _id: order.courier._id }, { location: 1, locationUpdatedAt: 1 }));
