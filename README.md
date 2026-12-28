# Food delivery platform: MongoDB project

Semester project for Advanced Databases (NoSQL), RBDNoSQL 2217.
Students: Samenkhan Meirambek, Matzhan Arlan, SE-2505. Topic 2, Food delivery platform.

## What you need

| Tool | Tested version |
|---|---|
| MongoDB Community Server | 9.0.8 |
| mongosh | 2.14.1 |
| MongoDB Database Tools (mongoimport) | 100.20.1 |
| Node.js | 26.14.0 |

The commands use a local server, `mongodb://127.0.0.1:27017`, and the database `food_delivery`.
Run them from the root folder of the repository. They work in PowerShell and in bash.
For Atlas put the connection string in place of `food_delivery` in the mongosh commands
(`mongosh "mongodb+srv://.../food_delivery"`) and add `--uri "mongodb+srv://..."` to mongoimport.

## Rebuild the database

0. If the database already exists, delete it. **This removes everything in `food_delivery`.**

```
mongosh food_delivery --eval "db.dropDatabase()"
```

1. Create the five collections with validators and unique indexes.

```
mongosh food_delivery --file schema/create_collections.js
```

2. Generate the data. The seed is fixed, so the files are always the same.

```
node data/generate.js
```

3. Load restaurants, customers and orders with mongoimport.

```
mongoimport --db food_delivery --collection restaurants --file data/restaurants.json --jsonArray
mongoimport --db food_delivery --collection customers --file data/customers.json --jsonArray
mongoimport --db food_delivery --collection orders --file data/orders.json --jsonArray
```

4. Load couriers and reviews with insertMany.

```
mongosh food_delivery --file data/insert_many.js
```

5. Check the number of documents, the references and the ratings. All `orphans` must be 0.

```
mongosh food_delivery --file data/check_data.js
```

Expected: 40 restaurants, 300 customers, 30 couriers, 2000 orders, 373 reviews.

## Rejected insert

```
mongosh food_delivery --file schema/rejected_insert.js
```

## Queries

Each file starts with its business question and the number of the workload operation.
Q3, Q4, Q6, Q8, Q9, Q11 and Q12 change data; Q12 deletes the review that Q9 adds.

```
mongosh food_delivery --file queries/midterm/q01_open_restaurant_page.js
mongosh food_delivery --file queries/midterm/q02_find_nearby_restaurants.js
mongosh food_delivery --file queries/midterm/q03_place_order.js
mongosh food_delivery --file queries/midterm/q04_place_group_order.js
mongosh food_delivery --file queries/midterm/q05_track_order.js
mongosh food_delivery --file queries/midterm/q06_change_order_status.js
mongosh food_delivery --file queries/midterm/q07_order_history.js
mongosh food_delivery --file queries/midterm/q08_change_menu_item.js
mongosh food_delivery --file queries/midterm/q09_leave_review.js
mongosh food_delivery --file queries/midterm/q10_late_orders.js
mongosh food_delivery --file queries/midterm/q11_change_restaurant_phone.js
mongosh food_delivery --file queries/midterm/q12_delete_review.js
```

## Application

The connection string is read from `MONGODB_URI`. The file `.env` is not committed.

```
cp .env.example .env
cd app
npm install
node --env-file=../.env index.js menu "Saryarqa Grill"
node --env-file=../.env index.js order "Saryarqa Grill" "Manty" 2
```

## Structure

- `docs/a3/`: Assignment 3 report, ERD, CRD, screenshots
- `docs/midterm/`: Midterm report, slides, UML diagrams, final CRD, screenshots
- `data/`: generator, generated JSON files, loading and checking scripts, `samples/` from Assignment 3
- `schema/`: collections with validators, an example of a rejected insert
- `queries/midterm/`: 12 queries
- `app/`: Node.js driver script
