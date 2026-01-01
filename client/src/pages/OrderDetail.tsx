import { useParams, Link } from "wouter";
import { useOrder } from "@/hooks/use-orders";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Package, Truck, CheckCircle, Clock, MapPin, Phone, Mail } from "lucide-react";
import { useLocation } from "wouter";

export default function OrderDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { user, isLoading: authLoading } = useAuth();
  const { data: order, isLoading } = useOrder(Number(id));

  if (authLoading) return null;

  if (!user) {
    setLocation("/login");
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background py-12">
        <div className="container mx-auto px-4">
          <div className="animate-pulse">
            <div className="h-8 bg-secondary/50 rounded w-1/4 mb-8" />
            <div className="bg-card rounded-2xl p-8 shadow-sm">
              <div className="space-y-6">
                <div className="h-6 bg-secondary/50 rounded w-1/3" />
                <div className="h-4 bg-secondary/50 rounded w-1/2" />
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex gap-4">
                      <div className="w-16 h-16 bg-secondary/50 rounded-lg" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-secondary/50 rounded w-3/4" />
                        <div className="h-4 bg-secondary/50 rounded w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-background py-12">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-display text-3xl font-bold mb-4">Đơn hàng không tồn tại</h1>
          <p className="text-muted-foreground mb-8">Đơn hàng bạn tìm kiếm không được tìm thấy.</p>
          <Button asChild>
            <Link href="/profile">Quay lại hồ sơ</Link>
          </Button>
        </div>
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'shipped':
        return <Truck className="w-5 h-5 text-blue-600" />;
      case 'processing':
        return <Package className="w-5 h-5 text-yellow-600" />;
      default:
        return <Clock className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'shipped':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'processing':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Hoàn thành';
      case 'shipped':
        return 'Đang giao';
      case 'processing':
        return 'Đang xử lý';
      default:
        return 'Chờ xử lý';
    }
  };

  let items: Array<{
    id?: number;
    productId?: number;
    quantity: number;
    price: number;
    name: string;
    imageUrl?: string;
  }> = [];

  try {
    const parsedItems = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
    items = parsedItems.map((item: any) => ({
      ...item,
      productId: item.productId || item.id, // fallback to id if productId not exists
      imageUrl: item.imageUrl || item.imageUrl // keep imageUrl or use default
    }));
  } catch (error) {
    console.error('Error parsing order items:', error);
    items = [];
  }

  // Calculate subtotal from items
  const calculatedSubtotal = items.reduce((total, item) => {
    return total + (Number(item.price) * item.quantity);
  }, 0);

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/profile">
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </Button>
          <div>
            <h1 className="font-display text-3xl font-bold">Đơn hàng #{order.id}</h1>
            <p className="text-muted-foreground">
              Đặt ngày {order.createdAt ? new Date(order.createdAt).toLocaleDateString('vi-VN') : 'N/A'}
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Order Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Status */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-lg">Trạng thái đơn hàng</h2>
                <Badge className={`flex items-center gap-2 ${getStatusColor(order.status)}`}>
                  {getStatusIcon(order.status)}
                  {getStatusText(order.status)}
                </Badge>
              </div>

              {/* Status Timeline */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Package className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Đơn hàng đã được tạo</p>
                    <p className="text-sm text-muted-foreground">
                      {order.createdAt ? new Date(order.createdAt).toLocaleString('vi-VN') : 'N/A'}
                    </p>
                  </div>
                </div>

                {order.status !== 'pending' && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <Truck className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Đơn hàng đang được xử lý</p>
                      <p className="text-sm text-muted-foreground">Đang chuẩn bị hàng</p>
                    </div>
                  </div>
                )}

                {(order.status === 'shipped' || order.status === 'completed') && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <Truck className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Đơn hàng đã được giao</p>
                      <p className="text-sm text-muted-foreground">Đang trên đường giao đến bạn</p>
                    </div>
                  </div>
                )}

                {order.status === 'completed' && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium">Đơn hàng hoàn thành</p>
                      <p className="text-sm text-muted-foreground">Cảm ơn bạn đã mua hàng!</p>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Order Items */}
            <Card className="p-6">
              <h2 className="font-semibold text-lg mb-6">Chi tiết sản phẩm</h2>
              <div className="space-y-6">
                {items.map((item) => (
                  <div key={item.productId || item.id} className="flex gap-4 pb-6 border-b border-border last:border-0 last:pb-0">
                    <div className="w-20 h-20 bg-secondary/30 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium truncate">{item.name}</h3>
                      <p className="text-sm text-muted-foreground">Số lượng: {item.quantity}</p>
                      <p className="text-primary font-semibold">
                        {Number(item.price).toLocaleString('vi-VN')}₫ x {item.quantity} =
                        {(Number(item.price) * item.quantity).toLocaleString('vi-VN')}₫
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Order Summary & Actions */}
          <div className="space-y-6">
            {/* Order Summary */}
            <Card className="p-6">
              <h2 className="font-semibold text-lg mb-6">Tóm tắt đơn hàng</h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tạm tính</span>
                  <span>{calculatedSubtotal.toLocaleString('vi-VN')}₫</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Vận chuyển</span>
                  <span>Miễn phí</span>
                </div>
                <div className="h-px bg-border my-3" />
                <div className="flex justify-between text-lg font-semibold">
                  <span>Tổng cộng</span>
                  <span className="text-primary">{calculatedSubtotal.toLocaleString('vi-VN')}₫</span>
                </div>
              </div>
            </Card>

            {/* Customer Info */}
            <Card className="p-6">
              <h2 className="font-semibold text-lg mb-6">Thông tin khách hàng</h2>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">{user.email}</span>
                </div>
                {user.firstName && (
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium">Tên:</span>
                    <span className="text-sm">{user.firstName} {user.lastName}</span>
                  </div>
                )}
              </div>
            </Card>

            {/* Actions */}
            <Card className="p-6">
              <h2 className="font-semibold text-lg mb-6">Hỗ trợ</h2>
              <div className="space-y-3">
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/contact">Liên hệ hỗ trợ</Link>
                </Button>
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/products">Tiếp tục mua sắm</Link>
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
