import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./use-auth";
import { useToast } from "./use-toast";
import type { Wishlist } from "@shared/schema";

async function getWishlists(): Promise<Wishlist[]> {
  const res = await fetch("/api/wishlists", {
    credentials: "include",
  });

  if (res.status === 401) {
    return [];
  }

  if (!res.ok) {
    throw new Error("Failed to fetch wishlists");
  }

  return res.json();
}

async function addToWishlist(productId: number): Promise<Wishlist> {
  const res = await fetch("/api/wishlists", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId }),
    credentials: "include",
  });

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error("Vui lòng đăng nhập để thêm vào wishlist");
    }
    throw new Error("Failed to add to wishlist");
  }

  return res.json();
}

async function removeFromWishlist(productId: number): Promise<void> {
  const res = await fetch(`/api/wishlists/${productId}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error("Vui lòng đăng nhập");
    }
    throw new Error("Failed to remove from wishlist");
  }
}

async function checkInWishlist(productId: number): Promise<boolean> {
  const res = await fetch(`/api/wishlists/check/${productId}`, {
    credentials: "include",
  });

  if (res.status === 401) {
    return false;
  }

  if (!res.ok) {
    return false;
  }

  const data = await res.json();
  return data.isInWishlist;
}

export function useWishlists() {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ["wishlists"],
    queryFn: getWishlists,
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useAddToWishlist() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: addToWishlist,
    onSuccess: (wishlist) => {
      queryClient.invalidateQueries({ queryKey: ["wishlists"] });
      toast({
        title: "Đã thêm vào wishlist",
        description: "Sản phẩm đã được thêm vào danh sách yêu thích",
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

export function useRemoveFromWishlist() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: removeFromWishlist,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wishlists"] });
      toast({
        title: "Đã xóa khỏi wishlist",
        description: "Sản phẩm đã được xóa khỏi danh sách yêu thích",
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

export function useCheckWishlist(productId: number) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ["wishlist", "check", productId],
    queryFn: () => checkInWishlist(productId),
    enabled: isAuthenticated && !!productId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}
