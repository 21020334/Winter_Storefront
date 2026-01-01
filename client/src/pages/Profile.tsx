import { useAuth } from "@/hooks/use-auth";
import { useOrders } from "@/hooks/use-orders";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  User,
  ShoppingBag,
  MapPin,
  Phone,
  Mail,
  Edit,
  Package,
  Truck,
  CheckCircle,
  Clock,
  LogOut
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

export default function Profile() {
  const { user, logout, isLoading: authLoading } = useAuth();
  const { data: orders, isLoading: ordersLoading } = useOrders();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  if (authLoading) return null;

  if (!user) {
    setLocation("/login");
    return null;
  }

  const handleLogout = () => {
    logout();
    toast({
      title: "Đã đăng xuất",
      description: "Hẹn gặp lại bạn tại Winter Shop!",
    });
    setLocation("/");
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'shipped':
        return <Truck className="w-4 h-4 text-blue-600" />;
      case 'processing':
        return <Package className="w-4 h-4 text-yellow-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-600" />;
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

  const recentOrders = orders?.slice(0, 3) || [];

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold mb-2">Hồ sơ cá nhân</h1>
          <p className="text-muted-foreground">Quản lý thông tin và xem lịch sử đơn hàng</p>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-white p-1 rounded-full border shadow-sm">
            <TabsTrigger value="overview" className="rounded-full px-6">Tổng quan</TabsTrigger>
            <TabsTrigger value="orders" className="rounded-full px-6">Đơn hàng</TabsTrigger>
            <TabsTrigger value="settings" className="rounded-full px-6">Cài đặt</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Profile Info */}
              <div className="lg:col-span-1">
                <Card className="p-6 text-center">
                  <Avatar className="w-20 h-20 mx-auto mb-4">
                    <AvatarFallback className="text-lg font-semibold bg-primary/10 text-primary">
                      {user.firstName?.[0] || user.email[0].toUpperCase()}
                      {user.lastName?.[0] || ''}
                    </AvatarFallback>
                  </Avatar>

                  <h2 className="font-display text-xl font-bold mb-1">
                    {user.firstName} {user.lastName}
                  </h2>
                  <p className="text-muted-foreground text-sm mb-4">{user.email}</p>

                  <div className="flex gap-2 justify-center">
                    <Button variant="outline" size="sm">
                      <Edit className="w-4 h-4 mr-2" />
                      Chỉnh sửa
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleLogout}>
                      <LogOut className="w-4 h-4 mr-2" />
                      Đăng xuất
                    </Button>
                  </div>
                </Card>

                {/* Quick Stats */}
                <Card className="p-6 mt-6">
                  <h3 className="font-semibold mb-4">Thống kê</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground flex items-center gap-2">
                        <ShoppingBag className="w-4 h-4" />
                        Tổng đơn hàng
                      </span>
                      <span className="font-semibold">{orders?.length || 0}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground flex items-center gap-2">
                        <CheckCircle className="w-4 h-4" />
                        Đơn hoàn thành
                      </span>
                      <span className="font-semibold">
                        {orders?.filter(o => o.status === 'completed').length || 0}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        Đang xử lý
                      </span>
                      <span className="font-semibold">
                        {orders?.filter(o => o.status === 'pending' || o.status === 'processing').length || 0}
                      </span>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Recent Orders & Activity */}
              <div className="lg:col-span-2 space-y-6">
                {/* Recent Orders */}
                <Card className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-semibold text-lg">Đơn hàng gần đây</h3>
                    <Button variant="ghost" size="sm" asChild>
                      <Link href="#orders">Xem tất cả</Link>
                    </Button>
                  </div>

                  {ordersLoading ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="animate-pulse">
                          <div className="h-16 bg-secondary/50 rounded-lg" />
                        </div>
                      ))}
                    </div>
                  ) : recentOrders.length > 0 ? (
                    <div className="space-y-4">
                      {recentOrders.map((order) => (
                        <div
                          key={order.id}
                          className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-secondary/20 transition-colors"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                              <Package className="w-6 h-6 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium">Đơn hàng #{order.id}</p>
                              <p className="text-sm text-muted-foreground">
                                {order.createdAt ? new Date(order.createdAt).toLocaleDateString('vi-VN') : 'N/A'}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            <Badge className={getStatusColor(order.status)}>
                              {getStatusIcon(order.status)}
                              <span className="ml-1">{getStatusText(order.status)}</span>
                            </Badge>
                            <p className="font-semibold text-primary">
                              {Number(order.total).toLocaleString('vi-VN')}₫
                            </p>
                            <Button variant="ghost" size="sm" asChild>
                              <Link href={`/order/${order.id}`}>Xem</Link>
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">Chưa có đơn hàng nào</p>
                      <Button className="mt-4" asChild>
                        <Link href="/products">Mua sắm ngay</Link>
                      </Button>
                    </div>
                  )}
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders">
            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-6">Lịch sử đơn hàng</h3>

              {ordersLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-20 bg-secondary/50 rounded-lg" />
                    </div>
                  ))}
                </div>
              ) : orders && orders.length > 0 ? (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between p-6 border border-border rounded-lg hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center gap-6">
                        <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center">
                          <Package className="w-8 h-8 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold text-lg">Đơn hàng #{order.id}</p>
                          <p className="text-muted-foreground">
                            {order.createdAt ? new Date(order.createdAt).toLocaleString('vi-VN') : 'N/A'}
                          </p>
                          <p className="text-sm text-muted-foreground mt-1">
                            {Array.isArray(order.items) ? `${order.items.length} sản phẩm` : 'N/A'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-6">
                        <Badge className={`${getStatusColor(order.status)} flex items-center gap-1`}>
                          {getStatusIcon(order.status)}
                          {getStatusText(order.status)}
                        </Badge>
                        <div className="text-right">
                          <p className="font-bold text-lg text-primary">
                            {Number(order.total).toLocaleString('vi-VN')}₫
                          </p>
                        </div>
                        <Button asChild>
                          <Link href={`/order/${order.id}`}>Xem chi tiết</Link>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <ShoppingBag className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-display text-xl font-bold mb-2">Chưa có đơn hàng</h3>
                  <p className="text-muted-foreground mb-6">
                    Bạn chưa có đơn hàng nào. Hãy khám phá bộ sưu tập của chúng tôi!
                  </p>
                  <Button asChild size="lg">
                    <Link href="/products">Bắt đầu mua sắm</Link>
                  </Button>
                </div>
              )}
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-6">Cài đặt tài khoản</h3>

              <div className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Họ</label>
                    <input
                      type="text"
                      value={user.firstName || ''}
                      className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      readOnly
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Tên</label>
                    <input
                      type="text"
                      value={user.lastName || ''}
                      className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      readOnly
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Email</label>
                  <input
                    type="email"
                    value={user.email}
                    className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    readOnly
                  />
                </div>

                <div className="pt-4 border-t">
                  <p className="text-sm text-muted-foreground mb-4">
                    Tính năng chỉnh sửa thông tin sẽ được cập nhật trong phiên bản tiếp theo.
                  </p>
                  <Button variant="outline" disabled>
                    <Edit className="w-4 h-4 mr-2" />
                    Chỉnh sửa thông tin
                  </Button>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
