import { mysqlTable, text, int, varchar, datetime, json, decimal } from "drizzle-orm/mysql-core";
import { relations, sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table for custom auth
export const users = mysqlTable("users", {
  id: int("id").primaryKey().autoincrement(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  password: text("password").notNull(),
  firstName: varchar("first_name", { length: 100 }),
  lastName: varchar("last_name", { length: 100 }),
  role: varchar("role", { length: 50 }).default("user").notNull(),
  createdAt: datetime("created_at").default(sql`CURRENT_TIMESTAMP`),
});

// Sessions table for user sessions
export const sessions = mysqlTable("sessions", {
  id: varchar("id", { length: 255 }).primaryKey(),
  userId: int("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: datetime("expires_at").notNull(),
  createdAt: datetime("created_at").default(sql`CURRENT_TIMESTAMP`),
});

// Products table
export const products = mysqlTable("products", {
  id: int("id").primaryKey().autoincrement(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  imageUrl: text("image_url").notNull(),
  images: json("images").$defaultFn(() => []), // Array of image URLs
  category: varchar("category", { length: 100 }).notNull(),
  stock: int("stock").notNull().default(0),
  rating: decimal("rating", { precision: 2, scale: 1 }).default("0.0"),
  reviewCount: int("review_count").default(0),
});

// Orders table
export const orders = mysqlTable("orders", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  total: decimal("total", { precision: 10, scale: 2 }).notNull(),
  createdAt: datetime("created_at").default(sql`CURRENT_TIMESTAMP`),
  items: json("items").notNull(),
  // Shipping information
  shippingName: varchar("shipping_name", { length: 100 }),
  shippingPhone: varchar("shipping_phone", { length: 20 }),
  shippingAddress: text("shipping_address"),
  shippingCity: varchar("shipping_city", { length: 100 }),
  shippingDistrict: varchar("shipping_district", { length: 100 }),
  shippingWard: varchar("shipping_ward", { length: 100 }),
  paymentMethod: varchar("payment_method", { length: 50 }).default("cod"),
  notes: text("notes"),
});

// Wishlist table
export const wishlists = mysqlTable("wishlists", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  productId: int("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  createdAt: datetime("created_at").default(sql`CURRENT_TIMESTAMP`),
});

// Reviews table
export const reviews = mysqlTable("reviews", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  productId: int("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  rating: int("rating").notNull(), // 1-5 stars
  comment: text("comment"),
  createdAt: datetime("created_at").default(sql`CURRENT_TIMESTAMP`),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  orders: many(orders),
  sessions: many(sessions),
  wishlists: many(wishlists),
}));

export const ordersRelations = relations(orders, ({ one }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export const productsRelations = relations(products, ({ many }) => ({
  wishlists: many(wishlists),
  reviews: many(reviews),
}));

export const wishlistsRelations = relations(wishlists, ({ one }) => ({
  user: one(users, {
    fields: [wishlists.userId],
    references: [users.id],
  }),
  product: one(products, {
    fields: [wishlists.productId],
    references: [products.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  user: one(users, {
    fields: [reviews.userId],
    references: [users.id],
  }),
  product: one(products, {
    fields: [reviews.productId],
    references: [products.id],
  }),
}));

// Schemas
export const insertUserSchema = z.object({
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
});

export const insertProductSchema = createInsertSchema(products).omit({ id: true, rating: true, reviewCount: true });
export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  userId: true,
}).extend({
  total: z.number().min(0),
});

// Types
export type User = typeof users.$inferSelect;
export type Session = typeof sessions.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;

// Checkout types
export type ShippingInfo = {
  name: string;
  phone: string;
  address: string;
  city: string;
  district: string;
  ward: string;
};

export type PaymentMethod = "cod" | "bank_transfer" | "credit_card";

export type CheckoutData = {
  items: CartItem[];
  shippingInfo: ShippingInfo;
  paymentMethod: PaymentMethod;
  notes?: string;
  total: number;
};
export type Wishlist = typeof wishlists.$inferSelect;
export type InsertWishlist = {
  userId: number;
  productId: number;
};
export type Review = typeof reviews.$inferSelect;
export type ReviewWithUser = Review & {
  user?: {
    id: number;
    firstName: string | null;
    lastName: string | null;
    email: string;
  } | null;
  product?: {
    id: number;
    name: string;
  } | null;
};
export type InsertReview = {
  userId: number;
  productId: number;
  rating: number;
  comment?: string;
};

// Cart Item Type
export type CartItem = {
  productId: number;
  quantity: number;
  price: number;
  name: string;
  imageUrl: string;
};
