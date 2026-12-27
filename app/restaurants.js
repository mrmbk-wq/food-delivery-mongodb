// Read: operation 1, open a restaurant page (query Q1).
async function openRestaurantPage(db, name) {
  return db.collection("restaurants").findOne(
    { name },
    { projection: { name: 1, isOpen: 1, rating: 1, menu: 1, recentReviews: 1 } }
  );
}

module.exports = { openRestaurantPage };
