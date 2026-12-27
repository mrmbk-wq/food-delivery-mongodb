// Checks the loaded data. Every "orphans" and "wrong" number must be 0.
//   mongosh food_delivery --file data/check_data.js
const orphans = (from, field, to) => {
  const [r] = db[from].aggregate([
    { $match: { [field]: { $exists: true } } },
    { $lookup: { from: to, localField: field, foreignField: "_id", as: "found" } },
    { $match: { found: { $size: 0 } } },
    { $count: "n" }
  ]).toArray();
  return { reference: `${from}.${field} -> ${to}`, orphans: r ? r.n : 0 };
};
console.table(["restaurants", "customers", "couriers", "orders", "reviews"]
  .map((name) => ({ collection: name, documents: db[name].countDocuments() })));
console.table([
  orphans("orders", "restaurant._id", "restaurants"),
  orphans("orders", "customer._id", "customers"),
  orphans("orders", "courier._id", "couriers"),
  orphans("reviews", "orderId", "orders"),
  orphans("reviews", "restaurantId", "restaurants"),
  orphans("reviews", "customer._id", "customers")
]);

// the stored rating must equal the rating counted from the reviews
let wrong = 0;
db.restaurants.find({}, { rating: 1 }).forEach((r) => {
  const scores = db.reviews.find({ restaurantId: r._id }).toArray().map((x) => x.score);
  const sum = scores.reduce((a, b) => a + b, 0);
  if (sum !== r.rating.sum || scores.length !== r.rating.count) wrong++;
});
print("restaurants with a wrong rating: " + wrong);
