import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "@shared/schema";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set. Please check your .env file");
}

// Create connection pool
const pool = mysql.createPool({
  uri: process.env.DATABASE_URL,
});

export const db = drizzle(pool, { schema, mode: "default" });
