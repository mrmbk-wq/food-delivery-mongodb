// Creates the five collections with validators and unique indexes.
// Run on an empty database:  mongosh food_delivery --file schema/create_collections.js

// ---------- parts used in several collections ----------
const text = (min, max) => ({ bsonType: "string", minLength: min, maxLength: max });
const id = { bsonType: "objectId" };
const date = { bsonType: "date" };
const phone = { bsonType: "string", pattern: "^\\+7 [0-9]{3,4} [0-9]{3} [0-9]{3,4}$" };

const point = {
  bsonType: "object",
  required: ["type", "coordinates"],
  properties: {
    type: { enum: ["Point"] },
    coordinates: {                       // [longitude, latitude]
      bsonType: "array", minItems: 2, maxItems: 2,
      items: [
        { bsonType: "number", minimum: -180, maximum: 180 },
        { bsonType: "number", minimum: -90, maximum: 90 }
      ]
    }
  }
};

// Extended Reference: _id plus the copied name and phone
const person = {
  bsonType: "object",
  required: ["_id", "name", "phone"],
  properties: { _id: id, name: text(2, 80), phone: phone }
};

const statuses = ["placed", "confirmed", "cooking", "ready", "picked_up", "delivered", "cancelled"];

function create(name, validator) {
  db.createCollection(name, { validator, validationLevel: "strict", validationAction: "error" });
  print("created " + name);
}

// ---------- restaurants ----------
create("restaurants", { $jsonSchema: {
  bsonType: "object",
  required: ["name", "phone", "address", "location", "cuisines", "isOpen", "rating", "menu", "recentReviews"],
  properties: {
    name: text(2, 80),
    phone: phone,
    address: text(3, 200),
    location: point,
    cuisines: {
      bsonType: "array", minItems: 1, maxItems: 5, uniqueItems: true,
      items: { enum: ["kazakh", "grill", "pizza", "burgers", "sushi", "georgian", "coffee", "vegetarian"] }
    },
    isOpen: { bsonType: "bool" },
    rating: {
      bsonType: "object",
      required: ["avg", "count", "sum"],
      properties: {
        avg: { bsonType: "number", minimum: 0, maximum: 5 },
        count: { bsonType: "int", minimum: 0 },
        sum: { bsonType: "int", minimum: 0 }
      }
    },
    menu: {
      bsonType: "array", maxItems: 200,
      items: {
        bsonType: "object",
        required: ["itemId", "name", "category", "price", "isAvailable"],
        properties: {
          itemId: id,
          name: text(2, 80),
          category: { enum: ["starter", "main", "bakery", "dessert", "drink"] },
          price: { bsonType: "int", minimum: 50, maximum: 200000 },
          isAvailable: { bsonType: "bool" }
        }
      }
    },
    recentReviews: {
      bsonType: "array", maxItems: 5,
      items: {
        bsonType: "object",
        required: ["reviewId", "customerName", "score", "createdAt"],
        properties: {
          reviewId: id,
          customerName: text(2, 80),
          score: { bsonType: "int", minimum: 1, maximum: 5 },
          text: text(1, 500),
          createdAt: date
        }
      }
    }
  }
}});

// ---------- customers ----------
create("customers", { $jsonSchema: {
  bsonType: "object",
  required: ["name", "phone", "addresses", "createdAt"],
  properties: {
    name: text(2, 80),
    phone: phone,
    email: { bsonType: "string", pattern: "^[^@ ]+@[^@ ]+\\.[^@ ]+$" },
    addresses: {
      bsonType: "array", maxItems: 10,
      items: {
        bsonType: "object",
        required: ["label", "street", "building", "location"],
        properties: {
          label: text(1, 30), street: text(2, 100), building: text(1, 10), flat: text(1, 10), location: point
        }
      }
    },
    createdAt: date
  }
}});

// ---------- couriers ----------
create("couriers", { $jsonSchema: {
  bsonType: "object",
  required: ["name", "phone", "vehicle", "status", "location", "locationUpdatedAt"],
  properties: {
    name: text(2, 80),
    phone: phone,
    vehicle: { enum: ["foot", "bicycle", "scooter", "car"] },
    status: { enum: ["free", "busy", "offline"] },
    location: point,
    locationUpdatedAt: date
  }
}});

// ---------- orders ----------
// $jsonSchema cannot compare two fields, so $expr checks: total = sum(price * qty) + deliveryFee
create("orders", {
  $jsonSchema: {
    bsonType: "object",
    required: ["number", "status", "restaurant", "customer", "deliveryAddress", "items",
               "deliveryFee", "total", "paymentMethod", "statusHistory", "createdAt"],
    properties: {
      number: { bsonType: "string", pattern: "^A-[0-9]{4}-[0-9A-Za-z]{6}$" },
      status: { enum: statuses },
      restaurant: person,
      customer: person,
      courier: person,                   // optional: absent until a courier is assigned
      deliveryAddress: {
        bsonType: "object",
        required: ["street", "building", "location"],
        properties: { street: text(2, 100), building: text(1, 10), flat: text(1, 10), location: point }
      },
      items: {
        bsonType: "array", minItems: 1, maxItems: 30,
        items: {
          bsonType: "object",
          required: ["itemId", "name", "price", "qty"],
          properties: {
            itemId: id,
            name: text(2, 80),
            price: { bsonType: "int", minimum: 50, maximum: 200000 },
            qty: { bsonType: "int", minimum: 1, maximum: 50 }
          }
        }
      },
      deliveryFee: { bsonType: "int", minimum: 0 },
      total: { bsonType: "int", minimum: 0 },
      paymentMethod: { enum: ["card", "cash"] },
      statusHistory: {
        bsonType: "array", minItems: 1, maxItems: 7,
        items: {
          bsonType: "object",
          required: ["status", "at"],
          properties: { status: { enum: statuses }, at: date }
        }
      },
      createdAt: date
    }
  },
  $expr: { $eq: ["$total", { $add: ["$deliveryFee", { $sum: { $map: {
    input: "$items", as: "line", in: { $multiply: ["$$line.price", "$$line.qty"] }
  } } }] }] }
});

// ---------- reviews ----------
create("reviews", { $jsonSchema: {
  bsonType: "object",
  required: ["orderId", "restaurantId", "customer", "score", "createdAt"],
  properties: {
    orderId: id,
    restaurantId: id,
    customer: {
      bsonType: "object",
      required: ["_id", "name"],
      properties: { _id: id, name: text(2, 80) }
    },
    score: { bsonType: "int", minimum: 1, maximum: 5 },
    text: text(1, 500),
    createdAt: date
  }
}});

// ---------- rules that need an index: no duplicates ----------
db.orders.createIndex({ number: 1 }, { unique: true });
db.customers.createIndex({ phone: 1 }, { unique: true });
db.couriers.createIndex({ phone: 1 }, { unique: true });
db.reviews.createIndex({ orderId: 1 }, { unique: true });   // one review per order
print("unique indexes created");
