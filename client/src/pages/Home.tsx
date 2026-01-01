import { useProducts } from "@/hooks/use-products";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, Snowflake } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const { data: products, isLoading } = useProducts();

  const featuredProducts = products?.slice(0, 4) || [];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden bg-primary/5">
        {/* Abstract Winter Background */}
        <div className="absolute inset-0 w-full h-full">
          <div className="absolute top-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-[30rem] h-[30rem] bg-accent/20 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />
        </div>
        
        {/* Hero Content */}
        <div className="container relative z-10 px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/50 backdrop-blur-sm border border-white/40 text-sm font-medium text-primary mb-6 shadow-sm">
              <Snowflake className="w-4 h-4" />
              <span>Bộ sưu tập Mùa Đông 2024</span>
            </div>
            <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-bold text-foreground mb-6 leading-[1.1]">
              Phong cách <br className="hidden md:block" />
              <span className="text-primary relative inline-block">
                Mùa Đông
                <svg className="absolute w-full h-3 -bottom-1 left-0 text-accent/50 -z-10" viewBox="0 0 100 10" preserveAspectRatio="none">
                  <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="8" fill="none" />
                </svg>
              </span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              Khám phá sự ấm áp trong từng thiết kế. Bộ sưu tập mới nhất mang đến sự thoải mái và phong cách cho những ngày lạnh giá.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button asChild size="lg" className="rounded-full px-8 h-14 text-lg shadow-xl shadow-primary/20 hover:scale-105 transition-transform">
                <Link href="/products">Mua sắm ngay</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-full px-8 h-14 text-lg border-2 hover:bg-secondary/50">
                <Link href="/about">Tìm hiểu thêm</Link>
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Hero Image */}
        {/* unsplash photo of winter fashion model */}
        <div className="absolute right-0 bottom-0 w-1/3 h-2/3 opacity-20 md:opacity-100 md:w-1/4 md:h-3/4 -z-0 pointer-events-none">
           <img 
            src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&auto=format&fit=crop&q=60" 
            alt="Winter Fashion"
            className="w-full h-full object-cover object-center mask-image-gradient"
            style={{ maskImage: 'linear-gradient(to top, black 0%, transparent 100%)' }}
           />
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 container mx-auto px-4">
        <div className="flex items-end justify-between mb-12">
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">Sản phẩm nổi bật</h2>
            <p className="text-muted-foreground">Những lựa chọn tốt nhất cho mùa này</p>
          </div>
          <Link href="/products" className="hidden md:flex items-center gap-2 text-primary font-medium hover:underline">
            Xem tất cả <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-4">
                <div className="aspect-[3/4] bg-secondary/50 rounded-2xl animate-pulse" />
                <div className="h-4 bg-secondary/50 rounded w-3/4 animate-pulse" />
                <div className="h-4 bg-secondary/50 rounded w-1/2 animate-pulse" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        <div className="mt-12 text-center md:hidden">
          <Button asChild variant="outline" className="w-full">
            <Link href="/products">Xem tất cả sản phẩm</Link>
          </Button>
        </div>
      </section>

    </div>
  );
}
