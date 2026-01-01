import { useAuth, useUsers } from "@/hooks/use-auth";
import { useProducts, useDeleteProduct, useCreateProduct } from "@/hooks/use-products";
import { useOrders, useUpdateOrder } from "@/hooks/use-orders";
import { useAllReviews } from "@/hooks/use-reviews";
import { useImageUpload } from "@/hooks/use-upload";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2, Package, ShoppingBag, Star, BarChart3, Users, DollarSign, TrendingUp, Download, AlertCircle, User } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "@shared/routes";
import { Link } from "wouter";

// Schema for form
const productFormSchema = api.products.create.input;
type ProductFormData = z.infer<typeof productFormSchema>;

function Dashboard() {
  const { data: products } = useProducts();
  const { data: orders } = useOrders();
  const { data: reviews } = useAllReviews();

  // Calculate statistics
  const totalProducts = products?.length || 0;
  const totalOrders = orders?.length || 0;
  const totalRevenue = orders?.reduce((sum, order) => sum + Number(order.total), 0) || 0;
  const completedOrders = orders?.filter(order => order.status === 'completed').length || 0;
  const totalReviews = reviews?.length || 0;
  const averageRating = reviews && reviews.length > 0
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;

  const stats = [
    {
      title: "Tổng sản phẩm",
      value: totalProducts,
      icon: Package,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Tổng đơn hàng",
      value: totalOrders,
      icon: ShoppingBag,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Doanh thu",
      value: `${totalRevenue.toLocaleString('vi-VN')}₫`,
      icon: DollarSign,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      title: "Đơn hoàn thành",
      value: `${completedOrders}/${totalOrders}`,
      icon: TrendingUp,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
    {
      title: "Đánh giá",
      value: totalReviews,
      icon: Star,
      color: "text-yellow-600",
      bgColor: "bg-yellow-100",
    },
    {
      title: "Rating TB",
      value: averageRating.toFixed(1),
      icon: BarChart3,
      color: "text-indigo-600",
      bgColor: "bg-indigo-100",
    },
  ];

  // Recent orders
  const recentOrders = orders?.slice(0, 5) || [];
  const recentReviews = reviews?.slice(0, 5) || [];

  const exportData = () => {
    const data = {
      products: products,
      orders: orders,
      reviews: reviews,
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `winter-storefront-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold">Tổng quan</h2>
          <p className="text-muted-foreground">Thống kê và quản lý cửa hàng</p>
        </div>
        <Button onClick={exportData} variant="outline" className="rounded-full">
          <Download className="w-4 h-4 mr-2" />
          Export Data
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-full ${stat.bgColor} flex items-center justify-center`}>
                  <Icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Đơn hàng gần đây</h3>
            <Button variant="ghost" size="sm" asChild>
              <Link href="#orders">Xem tất cả</Link>
            </Button>
          </div>
          <div className="space-y-4">
            {recentOrders.length > 0 ? (
              recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="font-medium">#{order.id}</p>
                    <p className="text-sm text-muted-foreground">
                      {order.createdAt ? new Date(order.createdAt).toLocaleDateString('vi-VN') : 'N/A'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-primary">
                      {Number(order.total).toLocaleString('vi-VN')}₫
                    </p>
                    <Badge
                      variant={order.status === 'completed' ? 'default' : 'secondary'}
                      className="text-xs"
                    >
                      {order.status === 'completed' ? 'Hoàn thành' :
                       order.status === 'shipped' ? 'Đang giao' :
                       order.status === 'processing' ? 'Đang xử lý' : 'Chờ xử lý'}
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-center py-4">Chưa có đơn hàng nào</p>
            )}
          </div>
        </Card>

        {/* Recent Reviews */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Đánh giá gần đây</h3>
            <Button variant="ghost" size="sm" asChild>
              <Link href="#reviews">Xem tất cả</Link>
            </Button>
          </div>
          <div className="space-y-4">
            {recentReviews.length > 0 ? (
              recentReviews.map((review) => (
                <div key={review.id} className="flex items-start gap-3 py-2 border-b border-border last:border-0">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-semibold text-primary">
                      {((review as any).user?.firstName || "U")[0]}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium text-sm truncate">
                        {(review as any).user?.firstName} {(review as any).user?.lastName}
                      </p>
                      <div className="flex items-center">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-3 h-3 ${
                              star <= review.rating
                                ? "text-yellow-400 fill-current"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                      <p className="text-xs text-muted-foreground truncate">
                        {(review as any).product?.name || `Product #${review.productId}`}
                      </p>
                    {review.comment && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {review.comment}
                      </p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-center py-4">Chưa có đánh giá nào</p>
            )}
          </div>
        </Card>
      </div>

    </div>
  );
}


export default function Admin() {
  const { user, isLoading: authLoading } = useAuth();




  // Show loading while checking authentication
  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md p-8 text-center">
          <div className="animate-pulse">
            <div className="w-16 h-16 bg-secondary rounded-full mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-2">
              {authLoading ? "Đang kiểm tra quyền truy cập..." : "Đang tải dữ liệu..."}
            </h1>
          </div>
        </Card>
      </div>
    );
  }

  // If authenticated but not admin, show access denied
  if (user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Truy cập bị từ chối</h1>
          <p className="text-muted-foreground mb-6">
            Bạn không có quyền truy cập trang quản trị.
          </p>
          <Button asChild>
            <Link href="/">Về trang chủ</Link>
          </Button>
        </Card>
      </div>
    );
  }

  // User is authenticated and is admin, show admin panel

  return (
    <div className="min-h-screen bg-secondary/20 py-12">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold">Trang quản trị</h1>
            <p className="text-muted-foreground">Quản lý sản phẩm và đơn hàng</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium bg-white px-3 py-1 rounded-full shadow-sm">
              Admin: {user.email}
            </span>
          </div>
        </div>

        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="bg-white p-1 rounded-full border shadow-sm">
            <TabsTrigger value="dashboard" className="rounded-full px-6">Tổng quan</TabsTrigger>
            <TabsTrigger value="products" className="rounded-full px-6">Sản phẩm</TabsTrigger>
            <TabsTrigger value="orders" className="rounded-full px-6">Đơn hàng</TabsTrigger>
            <TabsTrigger value="reviews" className="rounded-full px-6">Đánh giá</TabsTrigger>
            <TabsTrigger value="users" className="rounded-full px-6">Người dùng</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <Dashboard />
          </TabsContent>

          <TabsContent value="products">
            <ProductsManager />
          </TabsContent>

          <TabsContent value="orders">
            <OrdersManager />
          </TabsContent>

          <TabsContent value="reviews">
            <ReviewsManager />
          </TabsContent>

          <TabsContent value="users">
            <UsersManager />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}


function ProductsManager() {
  const { data: products, isLoading } = useProducts();
  const { mutate: deleteProduct } = useDeleteProduct();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  if (isLoading) return <div>Đang tải...</div>;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
      <div className="p-6 border-b border-border flex justify-between items-center bg-gray-50/50">
        <h2 className="font-semibold text-lg flex items-center gap-2">
          <Package className="w-5 h-5 text-primary" />
          Danh sách sản phẩm
        </h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-full shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4 mr-2" /> Thêm sản phẩm
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Thêm sản phẩm mới</DialogTitle>
            </DialogHeader>
            <ProductForm onSuccess={() => setIsDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-gray-50">
            <tr>
              <th className="px-6 py-3">Sản phẩm</th>
              <th className="px-6 py-3">Danh mục</th>
              <th className="px-6 py-3">Giá</th>
              <th className="px-6 py-3">Kho</th>
              <th className="px-6 py-3 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {products?.map((product) => (
              <tr key={product.id} className="border-b hover:bg-gray-50/50 transition-colors">
                <td className="px-6 py-4 font-medium text-foreground flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-secondary/50 overflow-hidden">
                    <img src={product.imageUrl} alt="" className="w-full h-full object-cover" />
                  </div>
                  {product.name}
                </td>
                <td className="px-6 py-4 capitalize">{product.category}</td>
                <td className="px-6 py-4 text-primary font-medium">
                  {Number(product.price).toLocaleString('vi-VN')}₫
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    product.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {product.stock}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive rounded-full"
                    onClick={() => {
                      if(confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) {
                        deleteProduct(product.id);
                      }
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}


function ProductForm({ onSuccess }: { onSuccess: () => void }) {
  const { mutate: createProduct, isPending } = useCreateProduct();
  const { uploadImage, uploading } = useImageUpload();
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [mainImageUrl, setMainImageUrl] = useState("");

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<ProductFormData>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      category: "áo khoác",
      stock: 10,
    }
  });

  const currentImageUrl = watch("imageUrl");

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const url = await uploadImage(file);
    if (url) {
      setMainImageUrl(url);
      setValue("imageUrl", url);
      setUploadedImages(prev => [url, ...prev.filter(img => img !== url)]);
    }
  };

  const onSubmit = (data: ProductFormData) => {
    // Convert uploaded images to JSON string for database
    const imagesArray = uploadedImages.length > 0 ? uploadedImages : [data.imageUrl];

    const productData = {
      ...data,
      images: JSON.stringify(imagesArray),
    };

    createProduct(productData, {
      onSuccess: () => {
        // Reset form
        setUploadedImages([]);
        setMainImageUrl("");
        onSuccess();
      }
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
      <div className="grid gap-2">
        <Label htmlFor="name">Tên sản phẩm</Label>
        <Input id="name" {...register("name")} placeholder="Ví dụ: Áo len mùa đông" />
        {errors.name && <span className="text-destructive text-xs">{errors.name.message}</span>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="price">Giá (VND)</Label>
          <Input id="price" type="number" {...register("price", { valueAsNumber: true })} />
          {errors.price && <span className="text-destructive text-xs">{errors.price.message}</span>}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="stock">Số lượng kho</Label>
          <Input id="stock" type="number" {...register("stock", { valueAsNumber: true })} />
          {errors.stock && <span className="text-destructive text-xs">{errors.stock.message}</span>}
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="category">Danh mục</Label>
        <Input id="category" {...register("category")} placeholder="Ví dụ: áo khoác, len..." />
        {errors.category && <span className="text-destructive text-xs">{errors.category.message}</span>}
      </div>

      <div className="grid gap-2">
        <Label>Hình ảnh sản phẩm</Label>

        {/* File Upload */}
        <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
            id="image-upload"
            disabled={uploading}
          />
          <label
            htmlFor="image-upload"
            className="cursor-pointer flex flex-col items-center gap-2"
          >
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
              <Package className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="font-medium text-sm">
                {uploading ? "Đang upload..." : "Click để upload ảnh"}
              </p>
              <p className="text-xs text-muted-foreground">
                PNG, JPG, GIF, WebP (max 5MB)
              </p>
            </div>
          </label>
        </div>

        {/* Current Image Preview */}
        {currentImageUrl && (
          <div className="mt-4">
            <Label className="text-sm font-medium">Ảnh hiện tại:</Label>
            <div className="mt-2 relative w-32 h-32 border border-border rounded-lg overflow-hidden">
              <img
                src={currentImageUrl}
                alt="Product preview"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}

        {/* URL Input (fallback) */}
        <div className="mt-4">
          <Label htmlFor="imageUrl">Hoặc nhập URL hình ảnh</Label>
          <Input
            id="imageUrl"
            {...register("imageUrl")}
            placeholder="https://..."
            className="mt-1"
          />
          {errors.imageUrl && <span className="text-destructive text-xs mt-1 block">{errors.imageUrl.message}</span>}
          <p className="text-xs text-muted-foreground mt-1">Sử dụng URL nếu không upload file</p>
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="description">Mô tả</Label>
        <Textarea id="description" {...register("description")} placeholder="Mô tả chi tiết sản phẩm..." />
        {errors.description && <span className="text-destructive text-xs">{errors.description.message}</span>}
      </div>

      <div className="flex justify-end pt-4">
        <Button type="submit" disabled={isPending} className="rounded-full w-full">
          {isPending ? "Đang tạo..." : "Tạo sản phẩm"}
        </Button>
      </div>
    </form>
  );
}


function OrdersManager() {
  const { data: orders, isLoading, error: ordersError } = useOrders();
  const { mutate: updateOrder } = useUpdateOrder();


  const handleStatusChange = (orderId: number, newStatus: string) => {
    updateOrder({ id: orderId, status: newStatus });
  };

  if (isLoading) return <div>Đang tải...</div>;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
      <div className="p-6 border-b border-border bg-gray-50/50">
        <h2 className="font-semibold text-lg flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-primary" />
          Quản lý đơn hàng
        </h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-gray-50">
            <tr>
              <th className="px-6 py-3">Mã đơn</th>
              <th className="px-6 py-3">Khách hàng</th>
              <th className="px-6 py-3">Tổng tiền</th>
              <th className="px-6 py-3">Trạng thái</th>
              <th className="px-6 py-3">Ngày tạo</th>
            </tr>
          </thead>
          <tbody>
            {orders?.map((order) => (
              <tr key={order.id} className="border-b hover:bg-gray-50/50 transition-colors">
                <td className="px-6 py-4 font-mono text-muted-foreground">#{order.id}</td>
                <td className="px-6 py-4 font-medium">{(order as any).customerName || `Khách hàng #${order.userId}`}</td>
                <td className="px-6 py-4 text-primary font-bold">
                  {Number(order.total).toLocaleString('vi-VN')}₫
                </td>
                <td className="px-6 py-4">
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    className={`px-2 py-1 rounded-full text-xs font-medium uppercase border-0 cursor-pointer ${
                      order.status === 'completed' ? 'bg-green-100 text-green-700' :
                      order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
                      order.status === 'processing' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-700'
                    }`}
                  >
                    <option value="pending">Chờ xử lý</option>
                    <option value="processing">Đang xử lý</option>
                    <option value="shipped">Đang giao</option>
                    <option value="completed">Hoàn thành</option>
                  </select>
                </td>
                <td className="px-6 py-4 text-muted-foreground">
                  {order.createdAt ? new Date(order.createdAt).toLocaleDateString('vi-VN') : '-'}
                </td>
              </tr>
            ))}
            {orders?.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">
                  Chưa có đơn hàng nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}


function ReviewsManager() {
  const { data: reviews, isLoading, error: reviewsError } = useAllReviews();


  if (isLoading) return <div>Đang tải...</div>;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
      <div className="p-6 border-b border-border bg-gray-50/50">
        <h2 className="font-semibold text-lg flex items-center gap-2">
          <Star className="w-5 h-5 text-primary" />
          Quản lý đánh giá
        </h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-gray-50">
            <tr>
              <th className="px-6 py-3">Sản phẩm</th>
              <th className="px-6 py-3">Khách hàng</th>
              <th className="px-6 py-3">Đánh giá</th>
              <th className="px-6 py-3">Nội dung</th>
              <th className="px-6 py-3">Ngày tạo</th>
            </tr>
          </thead>
          <tbody>
            {reviews?.map((review) => (
              <tr key={review.id} className="border-b hover:bg-gray-50/50 transition-colors">
                <td className="px-6 py-4 font-medium">
                  {(review as any).product?.name || `Product #${review.productId}`}
                </td>
                <td className="px-6 py-4">
                  {(review as any).user?.firstName} {(review as any).user?.lastName}
                  <br />
                  <span className="text-xs text-muted-foreground">{(review as any).user?.email}</span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1">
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
                    <span className="ml-2 font-medium">{review.rating}/5</span>
                  </div>
                </td>
                <td className="px-6 py-4 max-w-xs truncate">
                  {review.comment || <span className="text-muted-foreground italic">Không có nhận xét</span>}
                </td>
                <td className="px-6 py-4 text-muted-foreground">
                  {review.createdAt ? new Date(review.createdAt).toLocaleDateString('vi-VN') : 'N/A'}
                </td>
              </tr>
            ))}
            {reviews?.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">
                  Chưa có đánh giá nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function UsersManager() {
  const { data: users, isLoading: usersLoading, error: usersError } = useUsers();
  const { createUser, isCreatingUser, createUserError } = useAuth();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const userFormSchema = z.object({
    email: z.string().email("Email không hợp lệ"),
    password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    role: z.enum(["user", "admin"]),
  });

  type UserFormData = z.infer<typeof userFormSchema>;

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<UserFormData>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      role: "user",
    },
  });

  const onSubmit = (data: UserFormData) => {
    createUser(
      {
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role,
      },
      {
        onSuccess: () => {
          setIsCreateDialogOpen(false);
          reset();
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Quản lý người dùng</h2>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Tạo người dùng mới
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Tạo người dùng mới</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">Họ</Label>
                  <Input
                    id="firstName"
                    {...register("firstName")}
                    placeholder="Nhập họ"
                  />
                  {errors.firstName && (
                    <p className="text-sm text-red-600 mt-1">
                      {errors.firstName.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="lastName">Tên</Label>
                  <Input
                    id="lastName"
                    {...register("lastName")}
                    placeholder="Nhập tên"
                  />
                  {errors.lastName && (
                    <p className="text-sm text-red-600 mt-1">
                      {errors.lastName.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  {...register("email")}
                  placeholder="Nhập email"
                />
                {errors.email && (
                  <p className="text-sm text-red-600 mt-1">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="password">Mật khẩu</Label>
                <Input
                  id="password"
                  type="password"
                  {...register("password")}
                  placeholder="Nhập mật khẩu"
                />
                {errors.password && (
                  <p className="text-sm text-red-600 mt-1">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="role">Vai trò</Label>
                <Select
                  value={watch("role")}
                  onValueChange={(value) => setValue("role", value as "user" | "admin")}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">Người dùng</SelectItem>
                    <SelectItem value="admin">Quản trị viên</SelectItem>
                  </SelectContent>
                </Select>
                {errors.role && (
                  <p className="text-sm text-red-600 mt-1">
                    {errors.role.message}
                  </p>
                )}
              </div>

              {createUserError && (
                <p className="text-sm text-red-600">{createUserError}</p>
              )}

              <div className="flex gap-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateDialogOpen(false)}
                  className="flex-1"
                >
                  Hủy
                </Button>
                <Button type="submit" disabled={isCreatingUser} className="flex-1">
                  {isCreatingUser ? "Đang tạo..." : "Tạo người dùng"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Users List */}
      <Card className="p-6">
        <h3 className="font-semibold text-lg mb-6">Danh sách người dùng</h3>
        {usersLoading ? (
          <div className="text-center py-8">Đang tải...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-gray-50">
                <tr>
                  <th className="px-6 py-3">Người dùng</th>
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">Vai trò</th>
                  <th className="px-6 py-3">Ngày tạo</th>
                </tr>
              </thead>
              <tbody>
                {users?.map((user) => (
                  <tr key={user.id} className="border-b hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium">
                      {user.firstName && user.lastName
                        ? `${user.firstName} ${user.lastName}`
                        : "N/A"}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">{user.email}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user.role === 'admin'
                          ? 'bg-purple-100 text-purple-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {user.role === 'admin' ? 'Quản trị viên' : 'Người dùng'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString('vi-VN') : '-'}
                    </td>
                  </tr>
                ))}
                {users?.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">
                      Chưa có người dùng nào.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
