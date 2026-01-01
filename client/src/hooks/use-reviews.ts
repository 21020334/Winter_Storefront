import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./use-auth";
import { useToast } from "./use-toast";
import type { Review, InsertReview } from "@shared/schema";

async function getProductReviews(productId: number): Promise<Review[]> {
  const res = await fetch(`/api/reviews/${productId}`);

  if (!res.ok) {
    throw new Error("Failed to fetch reviews");
  }

  return res.json();
}

async function createReview(reviewData: InsertReview): Promise<Review> {
  const res = await fetch("/api/reviews", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(reviewData),
    credentials: "include",
  });

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error("Vui lòng đăng nhập để đánh giá");
    }
    const error = await res.json();
    throw new Error(error.message || "Failed to create review");
  }

  return res.json();
}

async function getAllReviews(): Promise<Review[]> {
  const res = await fetch("/api/reviews");

  if (!res.ok) {
    throw new Error("Failed to fetch all reviews");
  }

  return res.json();
}

export function useProductReviews(productId: number) {
  return useQuery({
    queryKey: ["reviews", "product", productId],
    queryFn: () => getProductReviews(productId),
    enabled: !!productId,
  });
}

export function useCreateReview() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: createReview,
    onSuccess: (review) => {
      // Invalidate both product reviews and products list to update ratings
      queryClient.invalidateQueries({ queryKey: ["reviews", "product", review.productId] });
      queryClient.invalidateQueries({ queryKey: ["products"] });

      toast({
        title: "Đánh giá thành công",
        description: "Cảm ơn bạn đã đánh giá sản phẩm!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Lỗi",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useAllReviews() {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ["reviews", "all"],
    queryFn: getAllReviews,
    enabled: isAuthenticated, // Only fetch if admin is logged in
  });
}
