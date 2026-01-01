import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CheckCircle, Package, Truck, Home, ShoppingBag } from "lucide-react";

export default function CheckoutSuccess() {
  const [, setLocation] = useLocation();

  // Redirect to home if accessed directly without completing checkout
  useEffect(() => {
    const timer = setTimeout(() => {
      // Could check if there's a recent order in localStorage or state
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl p-8 text-center shadow-2xl">
        {/* Success Icon */}
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10 text-green-600" />
        </div>

        {/* Success Message */}
        <h1 className="font-display text-3xl font-bold mb-4">
          Đặt hàng thành công! 🎉
        </h1>

        <p className="text-muted-foreground mb-8 text-lg">
          Cảm ơn bạn đã tin tưởng và mua sắm tại Winter Shop.
          Đơn hàng của bạn đã được ghi nhận và đang được xử lý.
        </p>

        {/* Order Status Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle className="w-5 h-5" />
              <span className="text-sm font-medium">Đã đặt hàng</span>
            </div>

            <div className="w-8 h-px bg-border" />

            <div className="flex items-center gap-2 text-muted-foreground">
              <Package className="w-5 h-5" />
              <span className="text-sm">Đang xử lý</span>
            </div>

            <div className="w-8 h-px bg-border" />

            <div className="flex items-center gap-2 text-muted-foreground">
              <Truck className="w-5 h-5" />
              <span className="text-sm">Đang giao</span>
            </div>
          </div>
        </div>

        {/* Order Info */}
        <Card className="p-6 mb-8 bg-secondary/20">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" />
            Thông tin đơn hàng
          </h3>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Mã đơn hàng:</span>
              <span className="font-mono">#WS-{Date.now().toString().slice(-6)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Thời gian:</span>
              <span>{new Date().toLocaleString('vi-VN')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Trạng thái:</span>
              <span className="text-green-600 font-medium">Đang xử lý</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Phương thức thanh toán:</span>
              <span>Thanh toán khi nhận hàng (COD)</span>
            </div>
          </div>
        </Card>

        {/* What's Next */}
        <Card className="p-6 mb-8">
          <h3 className="font-semibold mb-4">Tiếp theo sẽ xảy ra gì?</h3>

          <div className="space-y-4 text-left">
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-semibold text-sm">1</span>
              </div>
              <div>
                <p className="font-medium text-sm">Xử lý đơn hàng</p>
                <p className="text-muted-foreground text-xs">
                  Chúng tôi sẽ kiểm tra và chuẩn bị hàng trong 1-2 ngày làm việc
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-semibold text-sm">2</span>
              </div>
              <div>
                <p className="font-medium text-sm">Giao hàng</p>
                <p className="text-muted-foreground text-xs">
                  Đơn hàng sẽ được giao đến địa chỉ của bạn trong 2-5 ngày
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-semibold text-sm">3</span>
              </div>
              <div>
                <p className="font-medium text-sm">Nhận hàng & thanh toán</p>
                <p className="text-muted-foreground text-xs">
                  Thanh toán bằng tiền mặt khi nhận hàng tại nhà
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild size="lg" className="rounded-full">
            <Link href="/profile">
              <Package className="w-4 h-4 mr-2" />
              Xem đơn hàng
            </Link>
          </Button>

          <Button asChild variant="outline" size="lg" className="rounded-full">
            <Link href="/products">
              <ShoppingBag className="w-4 h-4 mr-2" />
              Tiếp tục mua sắm
            </Link>
          </Button>

          <Button asChild variant="ghost" size="lg" className="rounded-full">
            <Link href="/">
              <Home className="w-4 h-4 mr-2" />
              Về trang chủ
            </Link>
          </Button>
        </div>

        {/* Contact Info */}
        <div className="mt-8 pt-6 border-t border-border">
          <p className="text-muted-foreground text-sm">
            Có câu hỏi? Liên hệ chúng tôi tại{" "}
            <a href="mailto:support@wintershop.vn" className="text-primary hover:underline">
              support@wintershop.vn
            </a>{" "}
            hoặc gọi{" "}
            <a href="tel:+84123456789" className="text-primary hover:underline">
              0123 456 789
            </a>
          </p>
        </div>
      </Card>
    </div>
  );
}
