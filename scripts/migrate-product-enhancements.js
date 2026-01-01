import dotenv from "dotenv";
import mysql from "mysql2/promise";

// Load environment variables
dotenv.config();

async function migrateProductEnhancements() {
  try {
    // Create connection
    const connection = await mysql.createConnection({
      uri: process.env.DATABASE_URL,
    });

    console.log("🔄 Connecting to database...");

    // Add new columns to products table
    console.log("📦 Adding columns to products table...");

    try {
      await connection.execute(`
        ALTER TABLE products
        ADD COLUMN images JSON DEFAULT ('[]'),
        ADD COLUMN rating DECIMAL(2,1) DEFAULT 0.0,
        ADD COLUMN review_count INT DEFAULT 0
      `);
      console.log("✅ Added columns to products table");
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log("ℹ️ Columns already exist, skipping...");
      } else {
        throw error;
      }
    }

    // Create reviews table
    console.log("📝 Creating reviews table...");

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS reviews (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        product_id INT NOT NULL,
        rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
        comment TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
        INDEX idx_user_product (user_id, product_id),
        INDEX idx_product_rating (product_id, rating)
      )
    `);

    console.log("✅ Created reviews table");

    // Update existing products with default images array
    await connection.execute(`
      UPDATE products
      SET images = JSON_ARRAY(image_url)
      WHERE images IS NULL OR JSON_LENGTH(images) = 0
    `);

    console.log("✅ Updated existing products with images array");

    connection.end();
    console.log("🎉 Migration completed successfully!");
  } catch (error) {
    console.error("❌ Error during migration:", error);
    process.exit(1);
  }
}

migrateProductEnhancements();
