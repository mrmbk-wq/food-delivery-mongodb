// Q1 (operation 1). What does a customer see when opening the page of a restaurant:
// the menu, the rating and the latest reviews?
const page = db.restaurants.findOne(
  { _id: ObjectId("6943a1f0c2b4d5e6f7a80101") },
  { _id: 0, name: 1, isOpen: 1, rating: 1,
    "menu.name": 1, "menu.price": 1, "menu.isAvailable": 1,
    "recentReviews.customerName": 1, "recentReviews.score": 1 }
);
const { menu, recentReviews, ...top } = page;
print(JSON.stringify(top));
console.table(menu);
console.table(recentReviews);
