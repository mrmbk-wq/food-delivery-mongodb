// Q8 (operation 10). The restaurant makes one dish 100 tenge more expensive and puts it on sale.
// $ is the position of the array element that matched the filter.
const filter = { _id: ObjectId("6943a1f0c2b4d5e6f7a80101"), "menu.name": "Samsa with lamb" };
const show = () => printjson(db.restaurants.findOne(filter, { _id: 0, "menu.$": 1 }).menu[0]);
show();
const result = db.restaurants.updateOne(
  filter,
  { $inc: { "menu.$.price": 100 }, $set: { "menu.$.isAvailable": true } }
);
printjson(result);
show();
