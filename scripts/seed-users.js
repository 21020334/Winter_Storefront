import dotenv from "dotenv";
import mysql from "mysql2/promise";
import crypto from "crypto";

// Password hashing (same as auth.ts)
const SALT_LENGTH = 32;

function hashPassword(password) {
  const salt = crypto.randomBytes(SALT_LENGTH).toString("hex");
  const hash = crypto
    .pbkdf2Sync(password, salt, 100000, 64, "sha256")
    .toString("hex");
  return `${salt}:${hash}`;
}

// Load environment variables
dotenv.config();

async function seedUsers() {
  try {
    // Create connection
    const connection = await mysql.createConnection({
      uri: process.env.DATABASE_URL,
    });

    console.log("🔄 Connecting to database...");

    // Check if users already exist
    const [existingUsers] = await connection.execute(
      "SELECT COUNT(*) as count FROM users"
    );

    if (existingUsers[0].count > 0) {
      console.log("✅ Users already exist, skipping...");
      connection.end();
      return;
    }

    console.log("👤 Creating sample users...");

    // Hash passwords using same method as auth.ts
    const adminPassword = hashPassword("admin123");
    const userPassword = hashPassword("user123");

    // Insert admin user
    await connection.execute(
      "INSERT INTO users (email, password, first_name, last_name, role, created_at) VALUES (?, ?, ?, ?, ?, NOW())",
      ["admin@admin.com", adminPassword, "Admin", "Winter Shop", "admin"]
    );

    // Insert regular user
    await connection.execute(
      "INSERT INTO users (email, password, first_name, last_name, role, created_at) VALUES (?, ?, ?, ?, ?, NOW())",
      ["user@example.com", userPassword, "Nguyễn", "Minh", "user"]
    );

    // Insert test user
    await connection.execute(
      "INSERT INTO users (email, password, first_name, last_name, role, created_at) VALUES (?, ?, ?, ?, ?, NOW())",
      ["test@test.com", userPassword, "Test", "User", "user"]
    );

    // Insert another regular user
    await connection.execute(
      "INSERT INTO users (email, password, first_name, last_name, role, created_at) VALUES (?, ?, ?, ?, ?, NOW())",
      ["customer@example.com", userPassword, "Trần", "Linh", "user"]
    );

    console.log("✅ Successfully created sample users!");
    console.log("👑 Admin: admin@admin.com / admin123");
    console.log("👤 User: user@example.com / user123");
    console.log("🧪 Test: test@test.com / user123");
    console.log("👤 Customer: customer@example.com / user123");

    connection.end();
  } catch (error) {
    console.error("❌ Error seeding users:", error);
    process.exit(1);
  }
}

seedUsers();
