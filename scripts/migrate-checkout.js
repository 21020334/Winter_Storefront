import dotenv from "dotenv";
import mysql from "mysql2/promise";

// Load environment variables
dotenv.config();

async function migrateCheckout() {
  try {
    // Create connection
    const connection = await mysql.createConnection({
      uri: process.env.DATABASE_URL,
    });

    console.log("🔄 Connecting to database...");

    // Add shipping columns to orders table
    console.log("📦 Adding shipping columns to orders table...");

    const columns = [
      "ADD COLUMN shipping_name VARCHAR(100)",
      "ADD COLUMN shipping_phone VARCHAR(20)",
      "ADD COLUMN shipping_address TEXT",
      "ADD COLUMN shipping_city VARCHAR(100)",
      "ADD COLUMN shipping_district VARCHAR(100)",
      "ADD COLUMN shipping_ward VARCHAR(100)",
      "ADD COLUMN payment_method VARCHAR(50) DEFAULT 'cod'",
      "ADD COLUMN notes TEXT"
    ];

    for (const column of columns) {
      try {
        await connection.execute(`ALTER TABLE orders ${column}`);
        console.log(`✅ Added ${column.split(' ')[2]}`);
      } catch (error) {
        if (error.code === 'ER_DUP_FIELDNAME') {
          console.log(`ℹ️ Column ${column.split(' ')[2]} already exists, skipping...`);
        } else {
          throw error;
        }
      }
    }

    console.log("🎉 Checkout migration completed successfully!");

    connection.end();
  } catch (error) {
    console.error("❌ Error during checkout migration:", error);
    process.exit(1);
  }
}

migrateCheckout();
