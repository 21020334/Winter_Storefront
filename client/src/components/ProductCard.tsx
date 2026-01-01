import { Link } from "wouter";
import { type Product } from "@shared/schema";
import { ShoppingBag, Eye, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { useAddToWishlist, useRemoveFromWishlist, useCheckWishlist } from "@/hooks/use-wishlist";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();
  const { data: isInWishlist } = useCheckWishlist(product.id);
  const { mutate: addToWishlist } = useAddToWishlist();
  const { mutate: removeFromWishlist } = useRemoveFromWishlist();

  // Debug logging for leather jacket
  if (product.name === "Áo Khoác Da") {
    console.log('Rendering leather jacket:', product);
    console.log('Image URL:', product.imageUrl);
  }

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      productId: product.id,
      quantity: 1,
      price: Number(product.price),
      name: product.name,
      imageUrl: product.imageUrl,
    });
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      window.location.href = "/login";
      return;
    }

    if (isInWishlist) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product.id);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="group relative bg-card rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-border/50"
    >
      {/* Image Container */}
      <div className="aspect-[3/4] overflow-hidden bg-secondary/30 relative">
        <Link href={`/product/${product.id}`}>
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              console.log('Image failed to load:', product.imageUrl, 'for product:', product.name);
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              // Show fallback placeholder
              const fallback = document.createElement('div');
              fallback.className = 'w-full h-full bg-gray-200 flex items-center justify-center';
              fallback.innerHTML = `<div class="text-center text-gray-500"><div class="text-2xl mb-2">📷</div><div class="text-sm">${product.name}</div></div>`;
              target.parentElement?.appendChild(fallback);
            }}
          />
        </Link>
        
        {/* Overlay Actions */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
          <Button
            size="icon"
            variant="secondary"
            className="rounded-full shadow-lg hover:scale-110 transition-transform"
            onClick={handleAddToCart}
          >
            <ShoppingBag className="w-4 h-4 text-primary" />
          </Button>
          <Link href={`/product/${product.id}`}>
            <Button
              size="icon"
              variant="secondary"
              className="rounded-full shadow-lg hover:scale-110 transition-transform"
            >
              <Eye className="w-4 h-4 text-primary" />
            </Button>
          </Link>
          <Button
            size="icon"
            variant="secondary"
            className={`rounded-full shadow-lg hover:scale-110 transition-transform ${
              isInWishlist ? "bg-red-100 hover:bg-red-200" : ""
            }`}
            onClick={handleToggleWishlist}
          >
            <Heart
              className={`w-4 h-4 ${
                isInWishlist ? "text-red-500 fill-red-500" : "text-primary"
              }`}
            />
          </Button>
        </div>

        {/* Stock Badge */}
        {product.stock < 5 && product.stock > 0 && (
          <span className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">
            Sắp hết
          </span>
        )}
        {product.stock === 0 && (
          <span className="absolute top-3 left-3 bg-gray-500 text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">
            Hết hàng
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1 font-medium">
          {product.category}
        </div>
        <Link href={`/product/${product.id}`} className="block">
          <h3 className="font-display font-semibold text-lg text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-1">
            {product.name}
          </h3>
        </Link>
        <div className="flex items-center justify-between mt-2">
          <span className="text-primary font-bold text-lg">
            {Number(product.price).toLocaleString('vi-VN')}₫
          </span>
        </div>
      </div>
    </motion.div>
  );
}
