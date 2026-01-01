import dotenv from "dotenv";
import mysql from "mysql2/promise";

// Load environment variables
dotenv.config();

async function migrateUserRoles() {
  try {
    // Create connection
    const connection = await mysql.createConnection({
      uri: process.env.DATABASE_URL,
    });

    console.log("🔄 Connecting to database...");

    // Add role column to users table
    console.log("👥 Adding role column to users table...");

    try {
      await connection.execute(`
        ALTER TABLE users
        ADD COLUMN role VARCHAR(50) DEFAULT 'user' NOT NULL
      `);
      console.log("✅ Added role column to users table");
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log("ℹ️ Role column already exists, skipping...");
      } else {
        throw error;
      }
    }

    // Update admin user
    await connection.execute(`
      UPDATE users SET role = 'admin' WHERE email = 'admin@admin.com'
    `);

    console.log("✅ Updated admin user role");
    console.log("🎉 User roles migration completed successfully!");

    connection.end();
  } catch (error) {
    console.error("❌ Error during user roles migration:", error);
    process.exit(1);
  }
}

migrateUserRoles();
