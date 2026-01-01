import express, { type Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import {
  createUser,
  getUserByEmail,
  verifyPassword,
  createSession,
  getSession,
  deleteSession,
  getUserById
} from "./auth";
import bcrypt from "bcrypt";

// Extend Express Request interface
declare global {
  namespace Express {
    interface Request {
      userId?: number;
      userRole?: string;
      user?: any;
    }
  }
}
import { uploadSingle, uploadMultiple, getFileUrl } from "./upload";
import type { InsertUser } from "@shared/schema";
import { insertUserSchema, users } from "@shared/schema";
import { db } from "./db";

// Auth middleware
declare module "express" {
  interface Request {
    userId?: number;
    userRole?: string;
    user?: any;
  }
}

async function authMiddleware(req: Request, res: any, next: any) {
  const sessionId = req.cookies?.sessionId;
  if (!sessionId) {
    return next();
  }

  try {
    const session = await getSession(sessionId);
    if (session) {
      req.userId = session.user.id;
      req.userRole = session.user.role;
      req.user = session.user;
    }
  } catch (err) {
    console.error("Session validation error:", err);
  }
  next();
}

// Admin only middleware
function requireAdmin(req: Request, res: any, next: any) {
  if (!req.userId) {
    return res.status(401).json({ message: "Chưa đăng nhập" });
  }

  if (req.userRole !== 'admin') {
    return res.status(403).json({ message: "Không có quyền truy cập" });
  }

  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Middleware
  app.use(authMiddleware);

  // Static files for uploads
  app.use("/uploads", express.static("uploads"));

  // Upload Routes (Admin only)
  app.post("/api/upload/image", requireAdmin, uploadSingle, (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "Không có file nào được upload" });
      }

      const fileUrl = getFileUrl(req.file.filename);
      res.json({
        success: true,
        url: fileUrl,
        filename: req.file.filename,
        message: "Upload thành công"
      });
    } catch (error) {
      res.status(500).json({ message: "Lỗi upload file" });
    }
  });

  app.post("/api/upload/images", requireAdmin, uploadMultiple, (req, res) => {
    try {
      if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
        return res.status(400).json({ message: "Không có file nào được upload" });
      }

      const files = req.files as Express.Multer.File[];
      const urls = files.map(file => getFileUrl(file.filename));

      res.json({
        success: true,
        urls: urls,
        files: files.map(f => ({ filename: f.filename, url: getFileUrl(f.filename) })),
        message: `Upload thành công ${files.length} ảnh`
      });
    } catch (error) {
      res.status(500).json({ message: "Lỗi upload files" });
    }
  });

  // Auth Routes
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const input = insertUserSchema.parse(req.body);
      const existingUser = await getUserByEmail(input.email);
      
      if (existingUser) {
        return res.status(400).json({ message: "Email đã được đăng ký" });
      }

      const user = await createUser(input.email, input.password, input.firstName, input.lastName, 'user');
      const sessionId = await createSession(user.id);

      res.cookie("sessionId", sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      res.status(201).json({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
        });
      }
      res.status(500).json({ message: "Lỗi đăng ký" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: "Email và mật khẩu là bắt buộc" });
      }

      const user = await getUserByEmail(email);
      if (!user || !verifyPassword(password, user.password)) {
        return res.status(401).json({ message: "Email hoặc mật khẩu không đúng" });
      }

      const sessionId = await createSession(user.id);

      res.cookie("sessionId", sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      res.json({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      });
    } catch (err) {
      res.status(500).json({ message: "Lỗi đăng nhập" });
    }
  });

  app.post("/api/auth/logout", async (req, res) => {
    const sessionId = req.cookies?.sessionId;
    if (sessionId) {
      await deleteSession(sessionId);
    }
    res.clearCookie("sessionId");
    res.json({ success: true });
  });

  // Get reviews list (admin only)
  app.get("/api/reviews", requireAdmin, async (req, res) => {
    try {
      const reviews = await storage.getAllReviews();
      res.json(reviews);
    } catch (err) {
      console.error("Get reviews error:", err);
      res.status(500).json({ message: "Lỗi lấy danh sách reviews" });
    }
  });

  // Get users list (admin only)
  app.get("/api/users", requireAdmin, async (req, res) => {
    try {
      const users = await storage.getUsers();
      res.json(users);
    } catch (err) {
      console.error("Get users error:", err);
      res.status(500).json({ message: "Lỗi lấy danh sách users" });
    }
  });

  // Create user (admin only)
  app.post("/api/users", requireAdmin, async (req, res) => {
    try {
      const { email, password, firstName, lastName, role } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: "Email và mật khẩu là bắt buộc" });
      }

      // Check if user already exists
      const existingUser = await getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "Email đã được sử dụng" });
      }

      const user = await createUser(email, password, firstName, lastName, role || 'user');
      res.status(201).json({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      });
    } catch (err) {
      console.error("Create user error:", err);
      res.status(500).json({ message: "Lỗi tạo user" });
    }
  });

  app.get("/api/auth/user", async (req, res) => {
    if (!req.userId) {
      return res.status(401).json({ message: "Chưa đăng nhập" });
    }

    const user = await getUserById(req.userId);
    if (!user) {
      return res.status(401).json({ message: "Người dùng không tồn tại" });
    }

    res.json({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
    });
  });

  // Products Routes
  app.get(api.products.list.path, async (req, res) => {
    const products = await storage.getProducts();
    res.json(products);
  });

  app.get(api.products.get.path, async (req, res) => {
    const product = await storage.getProduct(Number(req.params.id));
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  });

  app.post(api.products.create.path, requireAdmin, async (req, res) => {

    try {
      const input = api.products.create.input.parse(req.body);
      const product = await storage.createProduct(input);
      res.status(201).json(product);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.products.update.path, requireAdmin, async (req, res) => {

    try {
      const input = api.products.update.input.parse(req.body);
      const product = await storage.updateProduct(Number(req.params.id), input);
      res.json(product);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.products.delete.path, requireAdmin, async (req, res) => {
    await storage.deleteProduct(Number(req.params.id));
    res.status(204).send();
  });

  // Orders Routes
  app.get(api.orders.list.path, async (req, res) => {
    if (!req.userId) {
      return res.status(401).json({ message: "Chưa đăng nhập" });
    }

    // Admin can see all orders, regular users only see their own
    const userId = req.userRole === 'admin' ? undefined : req.userId;
    const orders = await storage.getOrders(userId);

    // Add user info to orders for admin view
    if (req.userRole === 'admin') {
      const ordersWithUserInfo = await Promise.all(
        orders.map(async (order) => {
          const user = await getUserById(order.userId);
          return {
            ...order,
            customerName: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || `User ${order.userId}` : `User ${order.userId}`
          };
        })
      );
      res.json(ordersWithUserInfo);
    } else {
      res.json(orders);
    }
  });

  app.post(api.orders.create.path, async (req, res) => {
    if (!req.userId) {
      return res.status(401).json({ message: "Chưa đăng nhập" });
    }

    try {
      const input = api.orders.create.input.parse(req.body);
      const order = await storage.createOrder({ ...input, userId: req.userId });
      res.status(201).json(order);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.get(api.orders.get.path, async (req, res) => {
    if (!req.userId) {
      return res.status(401).json({ message: "Chưa đăng nhập" });
    }
    const order = await storage.getOrder(Number(req.params.id));
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    // Admin can view all orders, regular users can only view their own
    if (req.userRole !== 'admin' && order.userId !== req.userId) {
      return res.status(403).json({ message: "Không có quyền truy cập đơn hàng này" });
    }
    res.json(order);
  });

  // Wishlist Routes
  app.get("/api/wishlists", async (req, res) => {
    if (!req.userId) {
      return res.status(401).json({ message: "Chưa đăng nhập" });
    }
    const wishlists = await storage.getWishlists(req.userId);
    res.json(wishlists);
  });

  app.post("/api/wishlists", async (req, res) => {
    if (!req.userId) {
      return res.status(401).json({ message: "Chưa đăng nhập" });
    }

    try {
      const { productId } = req.body;
      if (!productId) {
        return res.status(400).json({ message: "Product ID là bắt buộc" });
      }

      const wishlist = await storage.addToWishlist({
        userId: req.userId,
        productId: Number(productId),
      });
      res.status(201).json(wishlist);
    } catch (err) {
      res.status(500).json({ message: "Lỗi thêm vào wishlist" });
    }
  });

  app.delete("/api/wishlists/:productId", async (req, res) => {
    if (!req.userId) {
      return res.status(401).json({ message: "Chưa đăng nhập" });
    }

    try {
      await storage.removeFromWishlist(req.userId, Number(req.params.productId));
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Lỗi xóa khỏi wishlist" });
    }
  });

  app.get("/api/wishlists/check/:productId", async (req, res) => {
    if (!req.userId) {
      return res.status(401).json({ message: "Chưa đăng nhập" });
    }

    try {
      const isInWishlist = await storage.isInWishlist(req.userId, Number(req.params.productId));
      res.json({ isInWishlist });
    } catch (err) {
      res.status(500).json({ message: "Lỗi kiểm tra wishlist" });
    }
  });

  // Reviews Routes
  app.get("/api/reviews/:productId", async (req, res) => {
    try {
      const reviews = await storage.getProductReviews(Number(req.params.productId));
      res.json(reviews);
    } catch (err) {
      res.status(500).json({ message: "Lỗi lấy đánh giá" });
    }
  });

  app.post("/api/reviews", async (req, res) => {
    if (!req.userId) {
      return res.status(401).json({ message: "Chưa đăng nhập" });
    }

    try {
      const { productId, rating, comment } = req.body;

      if (!productId || !rating) {
        return res.status(400).json({ message: "Product ID và rating là bắt buộc" });
      }

      if (rating < 1 || rating > 5) {
        return res.status(400).json({ message: "Rating phải từ 1 đến 5" });
      }

      const review = await storage.createReview({
        userId: req.userId,
        productId: Number(productId),
        rating: Number(rating),
        comment: comment || null,
      });

      // Update product rating
      await storage.updateProductRating(Number(productId));

      res.status(201).json(review);
    } catch (err: any) {
      if (err?.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ message: "Bạn đã đánh giá sản phẩm này rồi" });
      }
      res.status(500).json({ message: "Lỗi tạo đánh giá" });
    }
  });

  app.get("/api/reviews", async (req, res) => {
    try {
      const reviews = await storage.getAllReviews();
      res.json(reviews);
    } catch (err) {
      res.status(500).json({ message: "Lỗi lấy danh sách đánh giá" });
    }
  });

  app.put(api.orders.update.path, requireAdmin, async (req, res) => {

    try {
      const input = api.orders.update.input.parse(req.body);
      const order = await storage.updateOrderStatus(Number(req.params.id), input.status!);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  return httpServer;
}

export async function seedDatabase() {
  // Seed users
  const existingUsers = await db.select().from(users);
  if (existingUsers.length === 0) {
    // Hash passwords
    const adminPassword = await bcrypt.hash("admin123", 10);
    const userPassword = await bcrypt.hash("user123", 10);

    // Create admin user
    await db.insert(users).values({
      email: "admin@admin.com",
      password: adminPassword,
      firstName: "Admin",
      lastName: "Winter Shop",
    });

    // Create regular user
    await db.insert(users).values({
      email: "user@example.com",
      password: userPassword,
      firstName: "Nguyễn",
      lastName: "Minh",
    });

    // Create another test user
    await db.insert(users).values({
      email: "test@test.com",
      password: userPassword,
      firstName: "Test",
      lastName: "User",
    });

    console.log("✅ Created sample users: admin@admin.com, user@example.com, test@test.com");
  }

  // Seed products
  const products = await storage.getProducts();
  if (products.length === 0) {
    await storage.createProduct({
      name: "Áo Len Mùa Đông",
      description: "Áo len ấm áp cho những ngày lạnh giá. Chất liệu len cừu cao cấp.",
      price: "500000",
      imageUrl: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&q=80",
      images: JSON.stringify(["https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&q=80"]),
      category: "Áo",
      stock: 50
    });
    await storage.createProduct({
      name: "Khăn Quàng Cổ",
      description: "Khăn quàng cổ thời trang, mềm mại và giữ ấm tốt.",
      price: "150000",
      imageUrl: "https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=800&q=80",
      images: JSON.stringify(["https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=800&q=80"]),
      category: "Phụ kiện",
      stock: 100
    });
    await storage.createProduct({
      name: "Áo Khoác Da",
      description: "Áo khoác da sành điệu, phong cách hiện đại.",
      price: "1200000",
      imageUrl: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&q=80",
      images: JSON.stringify(["https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&q=80"]),
      category: "Áo Khoác",
      stock: 20
    });
    await storage.createProduct({
      name: "Mũ Len Beanie",
      description: "Mũ len Beanie đơn giản nhưng cá tính.",
      price: "80000",
      imageUrl: "https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?w=800&q=80",
      images: JSON.stringify(["https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?w=800&q=80"]),
      category: "Mũ",
      stock: 200
    });

    console.log("✅ Created sample products: 4 winter clothing items");
  }
}
