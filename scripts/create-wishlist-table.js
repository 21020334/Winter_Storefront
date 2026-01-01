import dotenv from "dotenv";
import mysql from "mysql2/promise";

// Load environment variables
dotenv.config();

async function createWishlistTable() {
  try {
    // Create connection
    const connection = await mysql.createConnection({
      uri: process.env.DATABASE_URL,
    });

    console.log("🔄 Connecting to database...");

    // Create wishlists table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS wishlists (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        product_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
        UNIQUE KEY unique_wishlist (user_id, product_id)
      )
    `);

    console.log("✅ Created wishlists table successfully!");
    connection.end();
  } catch (error) {
    console.error("❌ Error creating wishlists table:", error);
    process.exit(1);
  }
}

createWishlistTable();
