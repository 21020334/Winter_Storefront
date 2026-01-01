import { useWishlists, useRemoveFromWishlist } from "@/hooks/use-wishlist";
import { useAuth } from "@/hooks/use-auth";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Heart, ShoppingBag } from "lucide-react";
import { Link, useLocation } from "wouter";

export default function Wishlist() {
  const [, setLocation] = useLocation();
  const { user, isLoading: authLoading } = useAuth();
  const { data: wishlists, isLoading } = useWishlists();

  if (authLoading) return null;

  if (!user) {
    setLocation("/login");
    return null;
  }

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Heart className="w-8 h-8 text-red-500" />
            <h1 className="font-display text-3xl font-bold">Danh sách yêu thích</h1>
          </div>
          <p className="text-muted-foreground">
            Các sản phẩm bạn đã đánh dấu yêu thích
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-4">
                <div className="aspect-[3/4] bg-secondary/50 rounded-2xl animate-pulse" />
                <div className="h-4 bg-secondary/50 rounded w-3/4 animate-pulse" />
                <div className="h-4 bg-secondary/50 rounded w-1/2 animate-pulse" />
              </div>
            ))}
          </div>
        ) : wishlists && wishlists.length > 0 ? (
          <>
            <div className="mb-8">
              <p className="text-muted-foreground">
                {wishlists.length} sản phẩm trong danh sách yêu thích
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {/* Note: We need to fetch product details for each wishlist item */}
              {/* For now, we'll show a placeholder */}
              <div className="col-span-full text-center py-12">
                <Heart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-display text-xl font-bold mb-2">
                  Tính năng đang phát triển
                </h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  Trang wishlist đang được hoàn thiện. Hiện tại bạn có thể thêm/xóa sản phẩm khỏi wishlist từ trang sản phẩm.
                </p>
                <Button asChild>
                  <Link href="/products">
                    <ShoppingBag className="w-4 h-4 mr-2" />
                    Tiếp tục mua sắm
                  </Link>
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-20">
            <Heart className="w-24 h-24 text-muted-foreground mx-auto mb-6" />
            <h2 className="font-display text-3xl font-bold mb-4">
              Danh sách yêu thích trống
            </h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              Bạn chưa thêm sản phẩm nào vào danh sách yêu thích.
              Hãy khám phá bộ sưu tập của chúng tôi và đánh dấu những món đồ bạn yêu thích!
            </p>
            <Button asChild size="lg" className="rounded-full">
              <Link href="/products">
                <ShoppingBag className="w-4 h-4 mr-2" />
                Khám phá sản phẩm
              </Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
