// Q2 (operation 5). Which open restaurants within 4 km of the customer cook kazakh or
// georgian food, have more than 2 reviews and nothing sold out? Best rating first, at most 5.
const customerPoint = [71.4128, 51.1206];
const found = db.restaurants.find(
  { isOpen: true,
    cuisines: { $in: ["kazakh", "georgian"] },
    "rating.count": { $gt: 2 },
    menu: { $not: { $elemMatch: { isAvailable: false } } },
    location: { $geoWithin: { $centerSphere: [customerPoint, 4 / 6378.1] } } },
  { _id: 0, name: 1, cuisines: 1, "rating.avg": 1, "rating.count": 1 }
).sort({ "rating.avg": -1 }).limit(5).toArray();
console.table(found.map((r) => ({ name: r.name, cuisines: r.cuisines.join(", "),
  rating: r.rating.avg, reviews: r.rating.count })));
