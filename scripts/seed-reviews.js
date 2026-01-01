import dotenv from "dotenv";
import mysql from "mysql2/promise";

// Load environment variables
dotenv.config();

async function seedReviews() {
  try {
    // Create connection
    const connection = await mysql.createConnection({
      uri: process.env.DATABASE_URL,
    });

    console.log("🔄 Connecting to database...");

    // Check if reviews already exist
    const [existingReviews] = await connection.execute(
      "SELECT COUNT(*) as count FROM reviews"
    );

    if (existingReviews[0].count > 0) {
      console.log("✅ Reviews already exist, skipping...");
      connection.end();
      return;
    }

    console.log("📝 Creating sample reviews...");

    // Get user and product IDs
    const [users] = await connection.execute("SELECT id FROM users LIMIT 2");
    const [products] = await connection.execute("SELECT id FROM products LIMIT 4");

    if (users.length < 2 || products.length < 4) {
      console.log("❌ Not enough users or products to create reviews");
      connection.end();
      return;
    }

    const userIds = users.map(u => u.id);
    const productIds = products.map(p => p.id);

    // Sample reviews data
    const reviews = [
      {
        userId: userIds[0],
        productId: productIds[0],
        rating: 5,
        comment: "Sản phẩm rất đẹp và chất lượng tốt. Đúng như mô tả, giao hàng nhanh chóng. Mình sẽ mua thêm các sản phẩm khác của shop!"
      },
      {
        userId: userIds[1],
        productId: productIds[0],
        rating: 4,
        comment: "Chất liệu tốt, ấm áp. Size vừa vặn. Giao hàng hơi chậm nhưng sản phẩm ok."
      },
      {
        userId: userIds[0],
        productId: productIds[1],
        rating: 5,
        comment: "Khăn quàng cổ rất đẹp, chất liệu mềm mại. Phù hợp cho mùa đông."
      },
      {
        userId: userIds[1],
        productId: productIds[2],
        rating: 5,
        comment: "Áo khoác da chất lượng cao, phong cách hiện đại. Rất hài lòng!"
      },
      {
        userId: userIds[0],
        productId: productIds[3],
        rating: 4,
        comment: "Mũ len đẹp, ấm áp. Phù hợp cho mùa đông Hà Nội."
      }
    ];

    // Insert reviews
    for (const review of reviews) {
      await connection.execute(
        "INSERT INTO reviews (user_id, product_id, rating, comment) VALUES (?, ?, ?, ?)",
        [review.userId, review.productId, review.rating, review.comment]
      );
    }

    // Update product ratings
    for (const productId of productIds) {
      const [productReviews] = await connection.execute(
        "SELECT AVG(rating) as avgRating, COUNT(*) as count FROM reviews WHERE product_id = ?",
        [productId]
      );

      const avgRating = productReviews[0].avgRating || 0;
      const reviewCount = productReviews[0].count || 0;

      await connection.execute(
        "UPDATE products SET rating = ?, review_count = ? WHERE id = ?",
        [avgRating, reviewCount, productId]
      );
    }

    console.log("✅ Successfully created sample reviews and updated ratings!");
    console.log(`📊 Created ${reviews.length} reviews for ${products.length} products`);

    connection.end();
  } catch (error) {
    console.error("❌ Error seeding reviews:", error);
    process.exit(1);
  }
}

seedReviews();
