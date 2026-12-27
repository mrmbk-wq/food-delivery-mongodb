// Q12 (operation 9, undone). A customer deletes their latest review.
const review = db.reviews.find({ "customer._id": ObjectId("6943a1f0c2b4d5e6f7a80201") })
  .sort({ createdAt: -1 }).limit(1).next();
printjson(db.reviews.deleteOne({ _id: review._id }));

// The rating and the five latest reviews are counted again from the reviews that are left.
const left = db.reviews.find({ restaurantId: review.restaurantId }).sort({ createdAt: -1 }).toArray();
const sum = left.reduce((total, r) => total + r.score, 0);
db.restaurants.updateOne({ _id: review.restaurantId }, { $set: {
  rating: { avg: left.length ? Math.round((sum / left.length) * 100) / 100 : 0, count: left.length, sum },
  recentReviews: left.slice(0, 5).map((r) => ({ reviewId: r._id, customerName: r.customer.name,
    score: r.score, ...(r.text && { text: r.text }), createdAt: r.createdAt }))
} });
printjson(db.restaurants.findOne({ _id: review.restaurantId }, { _id: 0, name: 1, rating: 1 }));
