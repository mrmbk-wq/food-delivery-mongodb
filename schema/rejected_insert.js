// Shows that the validator works: this review breaks one rule, score must be 1-5.
//   mongosh food_delivery --file schema/rejected_insert.js
try {
  db.reviews.insertOne({
    orderId: new ObjectId(),
    restaurantId: ObjectId("6943a1f0c2b4d5e6f7a80101"),
    customer: { _id: ObjectId("6943a1f0c2b4d5e6f7a80201"), name: "Aigerim S." },
    score: 9,
    text: "Great food",
    createdAt: new Date()
  });
  print("PROBLEM: the document was accepted");
} catch (e) {
  print(e.message + " (code " + e.code + ")");
  const rule = e.errInfo.details.schemaRulesNotSatisfied[0].propertiesNotSatisfied[0];
  print("field: " + rule.propertyName);
  printjson(rule.details[0]);
}
