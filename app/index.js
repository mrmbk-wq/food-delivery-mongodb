// node --env-file=../.env index.js menu  "Saryarqa Grill"
// node --env-file=../.env index.js order "Saryarqa Grill" "Manty" 2
const { withDb } = require("./db");
const { openRestaurantPage } = require("./restaurants");
const { placeOrder } = require("./orders");

const [command, restaurantName = "Saryarqa Grill", dish = "Manty", qty = "1"] = process.argv.slice(2);

async function main() {
  await withDb(async (db) => {
    if (command === "menu") {
      const page = await openRestaurantPage(db, restaurantName);
      if (!page) throw new Error("Restaurant not found");
      console.log(`${page.name}, rating ${page.rating.avg} (${page.rating.count} reviews)`);
      console.table(page.menu.map(({ name, category, price, isAvailable }) => ({ name, category, price, isAvailable })));
    } else if (command === "order") {
      const order = await placeOrder(db, { restaurantName, customerPhone: "+7 701 555 1000",
        lines: [{ dish, qty: Number(qty) }] });
      console.log(`Order ${order.number} is placed: ${order.items[0].name} x ${order.items[0].qty}, total ${order.total} tenge`);
    } else {
      console.log('Usage: index.js menu "<restaurant>"  |  index.js order "<restaurant>" "<dish>" <qty>');
    }
  });
}

main().catch((error) => { console.error("Error: " + error.message); process.exitCode = 1; });
