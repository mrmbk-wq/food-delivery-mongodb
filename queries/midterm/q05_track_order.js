// Q5 (operation 3). Where is my order now? The first read takes the order, the second
// follows the reference courier._id, because the position is stored only in couriers.
const order = db.orders.findOne(
  { status: "picked_up" },
  { number: 1, status: 1, courier: 1, "deliveryAddress.street": 1 }
);
const courier = db.couriers.findOne(
  { _id: order.courier._id },
  { _id: 0, vehicle: 1, "location.coordinates": 1, locationUpdatedAt: 1 }
);
printjson(order);
printjson(courier);
