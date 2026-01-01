import { useProduct } from "@/hooks/use-products";
import { useCart } from "@/hooks/use-cart";
import { useAddToWishlist, useCheckWishlist } from "@/hooks/use-wishlist";
import { useProductReviews, useCreateReview } from "@/hooks/use-reviews";
import { useAuth } from "@/hooks/use-auth";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Minus, Plus, ShoppingBag, ArrowLeft, Heart, Star, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

export default function ProductDetail() {
  const { id } = useParams();
  const productId = Number(id);
  const { data: product, isLoading } = useProduct(productId);
  const { data: reviews } = useProductReviews(productId);
  const { addItem } = useCart();
  const { isAuthenticated, user } = useAuth();
  const { data: isInWishlist } = useCheckWishlist(productId);
  const { mutate: addToWishlist } = useAddToWishlist();
  const { mutate: createReview, isPending: isCreatingReview } = useCreateReview();
  const [quantity, setQuantity] = useState(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [, setLocation] = useLocation();

  const images = (() => {
    try {
      return product?.images ? JSON.parse(product.images as string) : [product?.imageUrl].filter(Boolean);
    } catch {
      return [product?.imageUrl].filter(Boolean);
    }
  })();

  // Check if user has already reviewed this product
  const userReview = reviews?.find(review => review.userId === user?.id);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <h1 className="text-2xl font-bold">Sản phẩm không tồn tại</h1>
        <Link href="/products" className="text-primary hover:underline">Quay lại cửa hàng</Link>
      </div>
    );
  }

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      quantity,
      price: Number(product.price),
      name: product.name,
      imageUrl: product.imageUrl,
    });
  };

  const handleToggleWishlist = () => {
    if (!isAuthenticated) {
      setLocation("/login");
      return;
    }
    addToWishlist(product.id);
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleSubmitReview = () => {
    if (!isAuthenticated) {
      setLocation("/login");
      return;
    }

    if (reviewRating < 1 || reviewRating > 5) {
      return;
    }

    createReview({
      userId: user!.id,
      productId,
      rating: reviewRating,
      comment: reviewComment.trim() || undefined,
    }, {
      onSuccess: () => {
        setShowReviewForm(false);
        setReviewComment("");
        setReviewRating(5);
      },
    });
  };

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4">
        <Link href="/products" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Quay lại cửa hàng
        </Link>

        <div className="grid md:grid-cols-2 gap-12 lg:gap-20">
          {/* Image Gallery */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="relative aspect-[3/4] bg-white rounded-3xl overflow-hidden shadow-2xl shadow-primary/5">
              <img
                src={images[currentImageIndex]}
                alt={product.name}
                className="w-full h-full object-cover"
              />

              {/* Navigation Arrows */}
              {images.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              {/* Image Counter */}
              {images.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 backdrop-blur-sm text-white px-3 py-1 rounded-full text-sm">
                  {currentImageIndex + 1} / {images.length}
                </div>
              )}
            </div>

            {/* Thumbnail Images */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {images.map((image: string, index: number) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                      index === currentImageIndex
                        ? "border-primary"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col justify-center">
            <div className="mb-6 flex items-center justify-between">
              <span className="text-sm font-medium text-primary uppercase tracking-wider bg-primary/10 px-3 py-1 rounded-full">
                {product.category}
              </span>

              <Button
                variant="ghost"
                size="icon"
                onClick={handleToggleWishlist}
                className={`rounded-full ${
                  isInWishlist ? "text-red-500 hover:text-red-600" : "text-muted-foreground hover:text-red-500"
                }`}
              >
                <Heart className={`w-5 h-5 ${isInWishlist ? "fill-current" : ""}`} />
              </Button>
            </div>

            <h1 className="font-display text-4xl md:text-5xl font-bold mb-4 text-foreground">
              {product.name}
            </h1>

            {/* Rating */}
            {product.rating && Number(product.rating) > 0 && (
              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= Number(product.rating)
                          ? "text-yellow-400 fill-current"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">
                  {Number(product.rating).toFixed(1)} ({product.reviewCount || 0} đánh giá)
                </span>
              </div>
            )}

            <p className="text-2xl md:text-3xl font-semibold text-primary mb-8">
              {Number(product.price).toLocaleString('vi-VN')}₫
            </p>

            <div className="prose prose-lg text-muted-foreground mb-10 max-w-none">
              <p>{product.description}</p>
            </div>

            <div className="space-y-8">
              {/* Quantity */}
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-foreground">Số lượng:</span>
                <div className="flex items-center border border-border rounded-full bg-white">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-3 hover:text-primary transition-colors"
                    disabled={quantity <= 1}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center font-medium">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-3 hover:text-primary transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  size="lg" 
                  className="flex-1 rounded-full h-14 text-lg shadow-lg shadow-primary/20"
                  onClick={handleAddToCart}
                  disabled={product.stock === 0}
                >
                  <ShoppingBag className="w-5 h-5 mr-2" />
                  {product.stock > 0 ? "Thêm vào giỏ hàng" : "Hết hàng"}
                </Button>
              </div>
              
              {product.stock < 5 && product.stock > 0 && (
                <p className="text-red-500 text-sm font-medium">
                  Chỉ còn lại {product.stock} sản phẩm!
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-20 pt-12 border-t border-border">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold mb-4">Đánh giá sản phẩm</h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              Xem đánh giá từ khách hàng đã mua sản phẩm này
            </p>
          </div>

          {/* Review Stats */}
          {reviews && reviews.length > 0 && (
            <div className="max-w-4xl mx-auto mb-8">
              <div className="bg-card border border-border rounded-2xl p-6">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <div className="flex items-center">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-5 h-5 ${
                            star <= Number(product?.rating || 0)
                              ? "text-yellow-400 fill-current"
                              : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-lg font-semibold">
                      {Number(product?.rating || 0).toFixed(1)}
                    </span>
                  </div>
                  <p className="text-muted-foreground">
                    Dựa trên {reviews.length} đánh giá
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Add Review Button */}
          {isAuthenticated && !userReview && (
            <div className="text-center mb-8">
              <Button
                className="rounded-full"
                onClick={() => setShowReviewForm(true)}
              >
                Viết đánh giá của bạn
              </Button>
            </div>
          )}

          {/* Review Form */}
          {showReviewForm && (
            <div className="max-w-4xl mx-auto mb-8">
              <Card className="p-6">
                <h3 className="font-semibold mb-4">Viết đánh giá</h3>

                <div className="space-y-4">
                  {/* Rating */}
                  <div>
                    <Label className="text-sm font-medium mb-2 block">Đánh giá của bạn</Label>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setReviewRating(star)}
                          className="focus:outline-none"
                        >
                          <Star
                            className={`w-6 h-6 ${
                              star <= reviewRating
                                ? "text-yellow-400 fill-current"
                                : "text-gray-300 hover:text-yellow-400"
                            }`}
                          />
                        </button>
                      ))}
                      <span className="ml-2 text-sm text-muted-foreground">
                        {reviewRating} sao
                      </span>
                    </div>
                  </div>

                  {/* Comment */}
                  <div>
                    <Label htmlFor="review-comment" className="text-sm font-medium mb-2 block">
                      Nhận xét của bạn (tùy chọn)
                    </Label>
                    <Textarea
                      id="review-comment"
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Chia sẻ trải nghiệm của bạn với sản phẩm này..."
                      rows={4}
                    />
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 justify-end">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setShowReviewForm(false);
                        setReviewComment("");
                        setReviewRating(5);
                      }}
                    >
                      Hủy
                    </Button>
                    <Button
                      onClick={handleSubmitReview}
                      disabled={isCreatingReview}
                    >
                      {isCreatingReview ? "Đang gửi..." : "Gửi đánh giá"}
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* Reviews List */}
          <div className="max-w-4xl mx-auto">
            {reviews && reviews.length > 0 ? (
              <div className="space-y-6">
                {reviews.map((review) => (
                  <div key={review.id} className="bg-card border border-border rounded-2xl p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <span className="text-sm font-semibold text-primary">
                          {((review as any).user?.firstName || "U")[0]}
                          {((review as any).user?.lastName || "")[0]}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-semibold">
                            {(review as any).user?.firstName} {(review as any).user?.lastName}
                          </span>
                          <div className="flex items-center">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-4 h-4 ${
                                  star <= review.rating
                                    ? "text-yellow-400 fill-current"
                                    : "text-gray-300"
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">
                          {review.createdAt ? new Date(review.createdAt).toLocaleDateString('vi-VN') : 'N/A'}
                        </p>
                        {review.comment && (
                          <p className="text-muted-foreground">{review.comment}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Star className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-display text-xl font-bold mb-2">
                  Chưa có đánh giá nào
                </h3>
                <p className="text-muted-foreground mb-6">
                  Hãy là người đầu tiên đánh giá sản phẩm này!
                </p>
                {isAuthenticated && !userReview && (
                  <Button
                    className="rounded-full"
                    onClick={() => setShowReviewForm(true)}
                  >
                    Viết đánh giá đầu tiên
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
