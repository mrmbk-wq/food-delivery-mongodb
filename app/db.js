// Opens one connection, gives the database to the work function and always closes the connection.
const { MongoClient } = require("mongodb");

async function withDb(work) {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set. Copy .env.example to .env first.");
  const client = new MongoClient(uri);
  try {
    return await work(client.db("food_delivery"));
  } finally {
    await client.close();
  }
}

module.exports = { withDb };
