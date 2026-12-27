// Q11 (operations 3 and 7 read the copies). A restaurant changes its phone number.
// The phone is copied into orders (Extended Reference), so active orders are updated too.
// Finished orders keep the old phone on purpose, like a paper receipt.
const id = ObjectId("6943a1f0c2b4d5e6f7a80101");
const newPhone = "+7 7172 550 999";
const active = { "restaurant._id": id, status: { $nin: ["delivered", "cancelled"] } };

const step1 = db.restaurants.updateOne({ _id: id }, { $set: { phone: newPhone } });
const step2 = db.orders.updateMany(active, { $set: { "restaurant.phone": newPhone } });
printjson({ restaurantsChanged: step1.modifiedCount, activeOrdersChanged: step2.modifiedCount });
printjson({ activeOrdersWithOldPhone:
  db.orders.countDocuments({ ...active, "restaurant.phone": { $ne: newPhone } }) });
