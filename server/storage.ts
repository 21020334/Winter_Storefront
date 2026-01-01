import { db } from "./db";
import {
  products,
  orders,
  wishlists,
  reviews,
  users,
  type Product,
  type InsertProduct,
  type Order,
  type InsertOrder,
  type Review,
  type ReviewWithUser,
  type Wishlist,
  type InsertWishlist,
  type InsertReview,
  type User
} from "@shared/schema";
import { eq, desc, sql, and } from "drizzle-orm";

export interface IStorage {
  // Products
  getProducts(): Promise<Product[]>;
  getProduct(id: number): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: number, product: Partial<InsertProduct>): Promise<Product>;
  deleteProduct(id: number): Promise<void>;

  // Users
  getUsers(): Promise<User[]>;

  // Reviews
  getAllReviews(): Promise<Review[]>;

  // Orders
  getOrders(userId?: number): Promise<Order[]>;
  getOrder(id: number): Promise<Order | undefined>;
  createOrder(order: InsertOrder & { userId: number }): Promise<Order>;
  updateOrderStatus(id: number, status: string): Promise<Order | undefined>;

  // Wishlists
  getWishlists(userId: number): Promise<Wishlist[]>;
  addToWishlist(wishlist: InsertWishlist): Promise<Wishlist>;
  removeFromWishlist(userId: number, productId: number): Promise<void>;
  isInWishlist(userId: number, productId: number): Promise<boolean>;

  // Reviews
  getProductReviews(productId: number): Promise<ReviewWithUser[]>;
  createReview(review: InsertReview): Promise<Review>;
  getAllReviews(): Promise<ReviewWithUser[]>;
  updateProductRating(productId: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Products
  async getProducts(): Promise<Product[]> {
    return await db.select().from(products);
  }

  async getProduct(id: number): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    await db.insert(products).values({
      ...insertProduct,
      price: insertProduct.price,
      images: insertProduct.images || JSON.stringify([insertProduct.imageUrl]),
    });

    // Get the last inserted product (MySQL doesn't support RETURNING)
    const [product] = await db.select().from(products).orderBy(products.id, "desc").limit(1);
    return product!;
  }

  async updateProduct(id: number, updates: Partial<InsertProduct>): Promise<Product> {
    const updateData = { ...updates };
    if (updates.price !== undefined) {
      updateData.price = Number(updates.price);
    }
    await db
      .update(products)
      .set(updateData)
      .where(eq(products.id, id));

    // Get updated product
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product!;
  }

  async deleteProduct(id: number): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  // Users
  async getUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  // Reviews

  // Orders
  async getOrders(userId?: number): Promise<Order[]> {
    if (userId) {
      return await db
        .select()
        .from(orders)
        .where(eq(orders.userId, userId))
        .orderBy(desc(orders.createdAt));
    }
    return await db.select().from(orders).orderBy(desc(orders.createdAt));
  }

  async getOrder(id: number): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async createOrder(insertOrder: InsertOrder & { userId: number }): Promise<Order> {
    await db.insert(orders).values({
      ...insertOrder,
      total: insertOrder.total.toString(),
    });

    // Get the last inserted order (MySQL doesn't support RETURNING)
    const [order] = await db.select().from(orders).orderBy(orders.id, "desc").limit(1);
    return order!;
  }

  async updateOrderStatus(id: number, status: string): Promise<Order | undefined> {
    await db
      .update(orders)
      .set({ status })
      .where(eq(orders.id, id));

    // Get updated order
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  // Wishlists
  async getWishlists(userId: number): Promise<Wishlist[]> {
    return await db
      .select()
      .from(wishlists)
      .where(eq(wishlists.userId, userId))
      .orderBy(wishlists.createdAt);
  }

  async addToWishlist(wishlistData: InsertWishlist): Promise<Wishlist> {
    // Check if already in wishlist
    const existing = await db
      .select()
      .from(wishlists)
      .where(and(
        eq(wishlists.userId, wishlistData.userId),
        eq(wishlists.productId, wishlistData.productId)
      ));

    if (existing.length > 0) {
      return existing[0];
    }

    await db.insert(wishlists).values(wishlistData);
    // Get the inserted wishlist by finding the most recent one for this user/product combination
    const [wishlist] = await db
      .select()
      .from(wishlists)
      .where(sql`${wishlists.userId} = ${wishlistData.userId} AND ${wishlists.productId} = ${wishlistData.productId}`)
      .orderBy(desc(wishlists.createdAt))
      .limit(1);
    return wishlist!;
  }

  async removeFromWishlist(userId: number, productId: number): Promise<void> {
    await db
      .delete(wishlists)
      .where(eq(wishlists.userId, userId))
      .where(eq(wishlists.productId, productId));
  }

  async isInWishlist(userId: number, productId: number): Promise<boolean> {
    const result = await db
      .select()
      .from(wishlists)
      .where(eq(wishlists.userId, userId))
      .where(eq(wishlists.productId, productId));

    return result.length > 0;
  }

  // Reviews
  async getProductReviews(productId: number): Promise<ReviewWithUser[]> {
    return await db
      .select({
        id: reviews.id,
        userId: reviews.userId,
        productId: reviews.productId,
        rating: reviews.rating,
        comment: reviews.comment,
        createdAt: reviews.createdAt,
        user: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
        },
      })
      .from(reviews)
      .leftJoin(users, eq(reviews.userId, users.id))
      .where(eq(reviews.productId, productId))
      .orderBy(reviews.createdAt);
  }

  async createReview(reviewData: InsertReview): Promise<Review> {
    await db.insert(reviews).values(reviewData);
    // Get the inserted review by finding the most recent one for this user/product combination
    const [review] = await db
      .select()
      .from(reviews)
      .where(sql`${reviews.userId} = ${reviewData.userId} AND ${reviews.productId} = ${reviewData.productId}`)
      .orderBy(desc(reviews.createdAt))
      .limit(1);
    return review!;
  }

  async getAllReviews(): Promise<ReviewWithUser[]> {
    return await db
      .select({
        id: reviews.id,
        userId: reviews.userId,
        productId: reviews.productId,
        rating: reviews.rating,
        comment: reviews.comment,
        createdAt: reviews.createdAt,
        user: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
        },
        product: {
          id: products.id,
          name: products.name,
        },
      })
      .from(reviews)
      .leftJoin(users, eq(reviews.userId, users.id))
      .leftJoin(products, eq(reviews.productId, products.id))
      .orderBy(reviews.createdAt);
  }

  async updateProductRating(productId: number): Promise<void> {
    // Calculate new average rating and count
    const result = await db
      .select({
        avgRating: sql<number>`AVG(${reviews.rating})`,
        count: sql<number>`COUNT(*)`,
      })
      .from(reviews)
      .where(eq(reviews.productId, productId));

    const avgRating = result[0]?.avgRating || 0;
    const reviewCount = result[0]?.count || 0;

    await db
      .update(products)
      .set({
        rating: avgRating.toString(),
        reviewCount: reviewCount,
      })
      .where(eq(products.id, productId));
  }
}

export const storage = new DatabaseStorage();
