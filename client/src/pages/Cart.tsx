import { useCart } from "@/hooks/use-cart";
import { useCreateOrder } from "@/hooks/use-orders";
import { Button } from "@/components/ui/button";
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

export default function Cart() {
  const { items, removeItem, updateQuantity, total, clearCart } = useCart();
  const { mutate: createOrder, isPending } = useCreateOrder();
  const { user } = useAuth();
  const { toast } = useToast();

  const handleCheckout = () => {
    if (!user) {
      window.location.href = "/login";
      return;
    }

    // Redirect to checkout page for full order process
    window.location.href = "/checkout";
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <div className="w-24 h-24 bg-secondary/50 rounded-full flex items-center justify-center mb-6">
          <ShoppingBag className="w-10 h-10 text-muted-foreground" />
        </div>
        <h1 className="text-2xl font-display font-bold mb-2">Giỏ hàng trống</h1>
        <p className="text-muted-foreground mb-8 text-center max-w-md">
          Có vẻ như bạn chưa thêm sản phẩm nào vào giỏ hàng. Hãy khám phá bộ sưu tập mới của chúng tôi.
        </p>
        <Button asChild size="lg" className="rounded-full">
          <Link href="/products">Tiếp tục mua sắm</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4">
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-10">Giỏ hàng của bạn</h1>

        <div className="grid lg:grid-cols-3 gap-12">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-6">
            {items.map((item) => (
              <div 
                key={item.productId} 
                className="flex gap-4 sm:gap-6 p-4 sm:p-6 bg-white rounded-2xl shadow-sm border border-border/50 items-center"
              >
                <div className="w-20 h-24 sm:w-24 sm:h-32 bg-secondary/30 rounded-lg overflow-hidden flex-shrink-0">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-lg text-foreground truncate mb-1">
                    {item.name}
                  </h3>
                  <p className="text-primary font-bold">
                    {Number(item.price).toLocaleString('vi-VN')}₫
                  </p>
                </div>

                <div className="flex flex-col items-end gap-4">
                  <div className="flex items-center bg-secondary/30 rounded-full">
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      className="p-2 hover:text-primary transition-colors"
                      disabled={item.quantity <= 1}
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      className="p-2 hover:text-primary transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(item.productId)}
                    className="text-muted-foreground hover:text-destructive transition-colors p-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-card rounded-2xl p-6 shadow-lg border border-border sticky top-24">
              <h2 className="font-display text-xl font-bold mb-6">Tổng đơn hàng</h2>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-muted-foreground">
                  <span>Tạm tính</span>
                  <span>{total.toLocaleString('vi-VN')}₫</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Vận chuyển</span>
                  <span>Miễn phí</span>
                </div>
                <div className="h-px bg-border my-4" />
                <div className="flex justify-between text-xl font-bold text-foreground">
                  <span>Tổng cộng</span>
                  <span className="text-primary">{total.toLocaleString('vi-VN')}₫</span>
                </div>
              </div>

              <div className="space-y-3">
                <Button
                  size="lg"
                  className="w-full rounded-full h-12 text-lg shadow-lg shadow-primary/20"
                  onClick={handleCheckout}
                  disabled={isPending}
                >
                  {isPending ? "Đang xử lý..." : "Mua ngay"}
                  {!isPending && <ArrowRight className="w-4 h-4 ml-2" />}
                </Button>

                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="w-full rounded-full h-12"
                >
                  <Link href="/checkout">Thanh toán chi tiết</Link>
                </Button>
              </div>
              
              {!user && (
                <p className="text-xs text-muted-foreground text-center mt-4">
                  Bạn cần đăng nhập để thanh toán
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
