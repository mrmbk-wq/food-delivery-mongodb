// Q6 (operation 4). The kitchen starts to cook a confirmed order.
// The filter repeats the old status, so two employees cannot make the same step twice.
const order = db.orders.findOne({ "restaurant._id": ObjectId("6943a1f0c2b4d5e6f7a80101"), status: "confirmed" });
const result = db.orders.updateOne(
  { _id: order._id, status: "confirmed" },
  { $set: { status: "cooking" },
    $push: { statusHistory: { status: "cooking", at: new Date() } } },
  { writeConcern: { w: "majority" } }
);
printjson(result);
printjson(db.orders.findOne({ _id: order._id }, { _id: 0, number: 1, status: 1, "statusHistory.status": 1 }));
