// Q9 (operation 9). A customer reviews a delivered order that has no review yet.
const customerId = ObjectId("6943a1f0c2b4d5e6f7a80201");
const reviewed = db.reviews.distinct("orderId", { "customer._id": customerId });
const order = db.orders.findOne({ "customer._id": customerId, status: "delivered", _id: { $nin: reviewed } });

// Step 1: save the review.
const review = { _id: new ObjectId(), orderId: order._id, restaurantId: order.restaurant._id,
  customer: { _id: customerId, name: "Aigerim S." }, score: 5, text: "Hot food, thank you!", createdAt: new Date() };
printjson(db.reviews.insertOne(review));

// Step 2: add it to the rating and to the five latest reviews of the restaurant.
db.restaurants.updateOne({ _id: order.restaurant._id }, {
  $inc: { "rating.count": 1, "rating.sum": review.score },
  $push: { recentReviews: {
    $each: [{ reviewId: review._id, customerName: review.customer.name, score: review.score,
              text: review.text, createdAt: review.createdAt }],
    $position: 0, $slice: 5 } }
});
// Step 3: calculate the average from the new sum and count (a pipeline can read other fields).
db.restaurants.updateOne({ _id: order.restaurant._id },
  [{ $set: { "rating.avg": { $round: [{ $divide: ["$rating.sum", "$rating.count"] }, 2] } } }]);
const after = db.restaurants.findOne({ _id: order.restaurant._id });
print(after.name + ": " + JSON.stringify(after.rating));
console.table(after.recentReviews.map((r) => ({ customerName: r.customerName, score: r.score, text: r.text })));
