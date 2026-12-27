// Loads couriers and reviews with insertMany:  mongosh food_delivery --file data/insert_many.js
// EJSON.parse turns {"$oid": ...} and {"$date": ...} into a real ObjectId and Date.
const fs = require("fs");
for (const name of ["couriers", "reviews"]) {
  const docs = EJSON.parse(fs.readFileSync(`data/${name}.json`, "utf8"));
  const result = db[name].insertMany(docs);
  print(`${name}: ${Object.keys(result.insertedIds).length} documents inserted`);
}
