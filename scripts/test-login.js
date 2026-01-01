import dotenv from "dotenv";

// Load environment variables
dotenv.config();

async function testLogin() {
  const accounts = [
    { email: "admin@admin.com", password: "admin123", role: "👑 Admin - Quản lý hệ thống" },
    { email: "user@example.com", password: "user123", role: "👤 User - Khách hàng" },
    { email: "test@test.com", password: "user123", role: "🧪 Test User - Thử nghiệm" },
    { email: "customer@example.com", password: "user123", role: "👤 Customer - Khách hàng" },
  ];

  console.log("🔐 Tài khoản demo Winter Storefront:");
  console.log("=====================================");
  console.log("");

  accounts.forEach(account => {
    console.log(`👤 ${account.role}:`);
    console.log(`   📧 Email: ${account.email}`);
    console.log(`   🔑 Password: ${account.password}`);
    console.log("");
  });

  console.log("🌐 URLs:");
  console.log(`   🏠 Website: http://localhost:5173`);
  console.log(`   📊 phpMyAdmin: http://localhost/phpmyadmin`);
  console.log(`   🔧 Backend API: http://localhost:5000`);
  console.log("");

  console.log("💡 Cách sử dụng:");
  console.log("   1. Mở http://localhost:5173");
  console.log("   2. Click 'Đăng nhập'");
  console.log("   3. Sử dụng tài khoản admin để quản lý sản phẩm");
  console.log("   4. Sử dụng tài khoản user để mua sắm");
  console.log("");

  console.log("🎯 Tính năng có sẵn:");
  console.log("   ✅ Xem sản phẩm, tìm kiếm, lọc");
  console.log("   ✅ Thêm vào giỏ hàng");
  console.log("   ✅ Đặt hàng và thanh toán (giả lập)");
  console.log("   ✅ Quản lý đơn hàng (Admin)");
  console.log("   ✅ Profile người dùng");
  console.log("");
}

testLogin();
