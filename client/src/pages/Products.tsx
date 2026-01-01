import { useProducts } from "@/hooks/use-products";
import { ProductCard } from "@/components/ProductCard";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Filter, Search, X } from "lucide-react";

export default function Products() {
  const { data: products, isLoading } = useProducts();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000000]);
  const [showFilters, setShowFilters] = useState<boolean>(false);

  const categories = ["all", ...Array.from(new Set(products?.map((p) => p.category) || []))];

  const filteredProducts = useMemo(() => {
    let filtered = products || [];

    // Filter by category
    if (selectedCategory !== "all") {
      filtered = filtered.filter((p) => p.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter((p) =>
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query)
      );
    }

    // Filter by price range
    filtered = filtered.filter((p) => {
      const price = Number(p.price);
      return price >= priceRange[0] && price <= priceRange[1];
    });

    return filtered;
  }, [products, selectedCategory, searchQuery, priceRange]);

  const clearFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
    setPriceRange([0, 10000000]);
  };

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">Cửa hàng</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Khám phá bộ sưu tập quần áo mùa đông chất lượng cao, thiết kế hiện đại và ấm áp.
          </p>
        </div>

        {/* Search and Filters */}
        <div className="mb-12 space-y-6">
          {/* Search Bar */}
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Tìm kiếm sản phẩm..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 h-12 rounded-full border-2 focus:border-primary bg-background/50 backdrop-blur-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="flex flex-col items-center gap-4">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="rounded-full"
                size="sm"
              >
                <Filter className="w-4 h-4 mr-2" />
                Bộ lọc {(selectedCategory !== "all" || searchQuery || priceRange[0] > 0 || priceRange[1] < 10000000) && "•"}
              </Button>

              {categories.slice(0, 6).map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  onClick={() => setSelectedCategory(category)}
                  className="capitalize rounded-full"
                  size="sm"
                >
                  {category === "all" ? "Tất cả" : category}
                </Button>
              ))}

              {(selectedCategory !== "all" || searchQuery || priceRange[0] > 0 || priceRange[1] < 10000000) && (
                <Button
                  variant="ghost"
                  onClick={clearFilters}
                  className="rounded-full text-muted-foreground hover:text-foreground"
                  size="sm"
                >
                  <X className="w-4 h-4 mr-1" />
                  Xóa bộ lọc
                </Button>
              )}
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-lg backdrop-blur-sm max-w-md w-full mx-auto">
                <h3 className="font-medium mb-4 text-center">Bộ lọc nâng cao</h3>

                {/* Price Range */}
                <div className="space-y-3">
                  <label className="text-sm font-medium">Khoảng giá (VND)</label>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Input
                        type="number"
                        placeholder="Từ"
                        value={priceRange[0] || ""}
                        onChange={(e) => setPriceRange([Number(e.target.value) || 0, priceRange[1]])}
                        className="text-sm"
                      />
                    </div>
                    <div>
                      <Input
                        type="number"
                        placeholder="Đến"
                        value={priceRange[1] === 10000000 ? "" : priceRange[1]}
                        onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value) || 10000000])}
                        className="text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Results count */}
                <div className="mt-4 pt-4 border-t text-center text-sm text-muted-foreground">
                  {filteredProducts.length} sản phẩm được tìm thấy
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Results Header */}
        {!isLoading && (
          <div className="flex items-center justify-between mb-8">
            <p className="text-muted-foreground">
              Hiển thị {filteredProducts.length} sản phẩm
              {(selectedCategory !== "all" || searchQuery) && (
                <span>
                  {searchQuery && ` cho "${searchQuery}"`}
                  {selectedCategory !== "all" && ` trong danh mục "${selectedCategory}"`}
                </span>
              )}
            </p>
          </div>
        )}

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="space-y-4">
                <div className="aspect-[3/4] bg-secondary/50 rounded-2xl animate-pulse" />
                <div className="h-4 bg-secondary/50 rounded w-3/4 animate-pulse" />
                <div className="h-4 bg-secondary/50 rounded w-1/2 animate-pulse" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="w-24 h-24 bg-secondary/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-display text-2xl font-bold mb-2">Không tìm thấy sản phẩm</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Không có sản phẩm nào phù hợp với tiêu chí tìm kiếm của bạn. Hãy thử điều chỉnh bộ lọc hoặc từ khóa tìm kiếm.
            </p>
            <Button onClick={clearFilters} variant="outline" className="rounded-full">
              <X className="w-4 h-4 mr-2" />
              Xóa bộ lọc
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
