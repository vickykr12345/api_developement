const db = require("./db");

async function testDB() {
  try {
    const [rows] = await db.query("SELECT * FROM users");

    console.log("mysql connected succesfully");
    console.log(rows);
  } catch (error) {
    console.error("Error occurred while querying the database:", error);
  } finally {
    await db.end();
  }
}

testDB();
