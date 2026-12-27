# Food delivery platform: MongoDB project

Semester project for Advanced Databases (NoSQL), RBDNoSQL 2217.
Student: Samenkhan Meirambek, SE-2505. Topic 2, Food delivery platform.

## Structure

- `docs/a3/`: Assignment 3 report, ERD and CRD (PNG, SVG and editable draw.io files), Step 5 queries, screenshots of the runs
- `data/samples/`: one sample document per collection (Extended JSON)

## Try the Assignment 3 queries

Needs MongoDB Server, mongosh and MongoDB Database Tools. Run from the repository root:

```
mongoimport --db food_delivery --collection restaurants --file data/samples/restaurants.json
mongoimport --db food_delivery --collection customers --file data/samples/customers.json
mongoimport --db food_delivery --collection couriers --file data/samples/couriers.json
mongoimport --db food_delivery --collection orders --file data/samples/orders.json
mongoimport --db food_delivery --collection reviews --file data/samples/reviews.json
mongosh --file docs/a3/step5_queries.js
```
