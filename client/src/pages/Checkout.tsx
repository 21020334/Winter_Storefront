import { useState } from "react";
import { useLocation } from "wouter";
import { useCart } from "@/hooks/use-cart";
import { useAuth } from "@/hooks/use-auth";
import { useCreateOrder } from "@/hooks/use-orders";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Truck,
  CreditCard,
  MapPin,
  Phone,
  User,
  FileText,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { Link } from "wouter";
import type { ShippingInfo, PaymentMethod } from "@shared/schema";

export default function Checkout() {
  const [, setLocation] = useLocation();
  const { user, isLoading: authLoading } = useAuth();
  const { items, total, clearCart } = useCart();
  const { mutate: createOrder, isPending } = useCreateOrder();

  const [shippingInfo, setShippingInfo] = useState<ShippingInfo>({
    name: user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : "",
    phone: "",
    address: "",
    city: "",
    district: "",
    ward: ""
  });

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Partial<ShippingInfo & { general: string }>>({});

  if (authLoading) return null;

  if (!user) {
    setLocation("/login");
    return null;
  }

  if (items.length === 0) {
    setLocation("/cart");
    return null;
  }

  const validateForm = (): boolean => {
    const newErrors: Partial<ShippingInfo & { general: string }> = {};

    if (!shippingInfo.name.trim()) newErrors.name = "Vui lòng nhập tên người nhận";
    if (!shippingInfo.phone.trim()) newErrors.phone = "Vui lòng nhập số điện thoại";
    if (!shippingInfo.address.trim()) newErrors.address = "Vui lòng nhập địa chỉ";
    if (!shippingInfo.city.trim()) newErrors.city = "Vui lòng nhập tỉnh/thành phố";
    if (!shippingInfo.district.trim()) newErrors.district = "Vui lòng nhập quận/huyện";

    // Validate phone number (Vietnamese format)
    const phoneRegex = /^(\+84|84|0)[3|5|7|8|9][0-9]{8}$/;
    if (shippingInfo.phone && !phoneRegex.test(shippingInfo.phone.replace(/\s/g, ""))) {
      newErrors.phone = "Số điện thoại không hợp lệ";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    createOrder({
      total,
      items,
      status: "pending",
      shippingName: shippingInfo.name,
      shippingPhone: shippingInfo.phone,
      shippingAddress: shippingInfo.address,
      shippingCity: shippingInfo.city,
      shippingDistrict: shippingInfo.district,
      shippingWard: shippingInfo.ward,
      paymentMethod,
      notes: notes || undefined
    }, {
      onSuccess: () => {
        clearCart();
        setLocation("/checkout/success");
      },
      onError: (error) => {
        console.error("Create order error:", error);
        setErrors({ general: error.message || "Có lỗi xảy ra. Vui lòng thử lại." });
      }
    });
  };

  const shippingFee = total >= 500000 ? 0 : 30000; // Free shipping for orders >= 500k
  const finalTotal = total + shippingFee;

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <Link href="/cart" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-4 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Quay lại giỏ hàng
          </Link>
          <h1 className="font-display text-3xl font-bold">Thanh toán</h1>
          <p className="text-muted-foreground mt-2">Hoàn tất đơn hàng của bạn</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Shipping Information */}
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <Truck className="w-5 h-5 text-primary" />
                <h2 className="font-semibold text-lg">Thông tin giao hàng</h2>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Tên người nhận *</Label>
                  <Input
                    id="name"
                    value={shippingInfo.name}
                    onChange={(e) => setShippingInfo(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Nguyễn Văn A"
                    className={errors.name ? "border-destructive" : ""}
                  />
                  {errors.name && <p className="text-destructive text-sm mt-1">{errors.name}</p>}
                </div>

                <div>
                  <Label htmlFor="phone">Số điện thoại *</Label>
                  <Input
                    id="phone"
                    value={shippingInfo.phone}
                    onChange={(e) => setShippingInfo(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="0987654321"
                    className={errors.phone ? "border-destructive" : ""}
                  />
                  {errors.phone && <p className="text-destructive text-sm mt-1">{errors.phone}</p>}
                </div>
              </div>

              <div className="mt-4">
                <Label htmlFor="address">Địa chỉ chi tiết *</Label>
                <Textarea
                  id="address"
                  value={shippingInfo.address}
                  onChange={(e) => setShippingInfo(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="Số nhà, tên đường, khu vực..."
                  rows={3}
                  className={errors.address ? "border-destructive" : ""}
                />
                {errors.address && <p className="text-destructive text-sm mt-1">{errors.address}</p>}
              </div>

              <div className="grid md:grid-cols-3 gap-4 mt-4">
                <div>
                  <Label htmlFor="city">Tỉnh/Thành phố *</Label>
                  <Input
                    id="city"
                    value={shippingInfo.city}
                    onChange={(e) => setShippingInfo(prev => ({ ...prev, city: e.target.value }))}
                    placeholder="Hà Nội"
                    className={errors.city ? "border-destructive" : ""}
                  />
                  {errors.city && <p className="text-destructive text-sm mt-1">{errors.city}</p>}
                </div>

                <div>
                  <Label htmlFor="district">Quận/Huyện *</Label>
                  <Input
                    id="district"
                    value={shippingInfo.district}
                    onChange={(e) => setShippingInfo(prev => ({ ...prev, district: e.target.value }))}
                    placeholder="Hoàn Kiếm"
                    className={errors.district ? "border-destructive" : ""}
                  />
                  {errors.district && <p className="text-destructive text-sm mt-1">{errors.district}</p>}
                </div>

                <div>
                  <Label htmlFor="ward">Phường/Xã</Label>
                  <Input
                    id="ward"
                    value={shippingInfo.ward}
                    onChange={(e) => setShippingInfo(prev => ({ ...prev, ward: e.target.value }))}
                    placeholder="Hàng Bài"
                  />
                </div>
              </div>
            </Card>

            {/* Payment Method */}
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <CreditCard className="w-5 h-5 text-primary" />
                <h2 className="font-semibold text-lg">Phương thức thanh toán</h2>
              </div>

              <RadioGroup value={paymentMethod} onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}>
                <div className="flex items-center space-x-3 p-4 border border-border rounded-lg">
                  <RadioGroupItem value="cod" id="cod" />
                  <div className="flex-1">
                    <Label htmlFor="cod" className="font-medium cursor-pointer">
                      Thanh toán khi nhận hàng (COD)
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      Thanh toán bằng tiền mặt khi nhận hàng tại nhà
                    </p>
                  </div>
                  <Badge variant="secondary">Phổ biến</Badge>
                </div>

                <div className="flex items-center space-x-3 p-4 border border-border rounded-lg opacity-50">
                  <RadioGroupItem value="bank_transfer" id="bank_transfer" disabled />
                  <div className="flex-1">
                    <Label htmlFor="bank_transfer" className="font-medium cursor-not-allowed">
                      Chuyển khoản ngân hàng
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      Chuyển khoản trước khi giao hàng
                    </p>
                  </div>
                  <Badge variant="outline">Sắp có</Badge>
                </div>

                <div className="flex items-center space-x-3 p-4 border border-border rounded-lg opacity-50">
                  <RadioGroupItem value="credit_card" id="credit_card" disabled />
                  <div className="flex-1">
                    <Label htmlFor="credit_card" className="font-medium cursor-not-allowed">
                      Thẻ tín dụng/ghi nợ
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      Thanh toán an toàn qua thẻ
                    </p>
                  </div>
                  <Badge variant="outline">Sắp có</Badge>
                </div>
              </RadioGroup>
            </Card>

            {/* Order Notes */}
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <FileText className="w-5 h-5 text-primary" />
                <h2 className="font-semibold text-lg">Ghi chú đơn hàng</h2>
              </div>

              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ghi chú đặc biệt về đơn hàng (tùy chọn)..."
                rows={3}
              />
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-6">
              <h2 className="font-semibold text-lg mb-6">Tóm tắt đơn hàng</h2>

              {/* Order Items */}
              <div className="space-y-4 mb-6">
                {items.map((item) => (
                  <div key={item.productId} className="flex gap-3">
                    <div className="w-12 h-12 bg-secondary/30 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{item.name}</p>
                      <p className="text-muted-foreground text-xs">
                        {item.quantity} x {item.price.toLocaleString('vi-VN')}₫
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-sm">
                        {(item.price * item.quantity).toLocaleString('vi-VN')}₫
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <Separator className="my-4" />

              {/* Order Totals */}
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span>Tạm tính</span>
                  <span>{total.toLocaleString('vi-VN')}₫</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Phí vận chuyển</span>
                  <span className={shippingFee === 0 ? "text-green-600" : ""}>
                    {shippingFee === 0 ? "Miễn phí" : `${shippingFee.toLocaleString('vi-VN')}₫`}
                  </span>
                </div>
                {shippingFee > 0 && (
                  <p className="text-xs text-muted-foreground">
                    Miễn phí vận chuyển cho đơn ≥ 500.000₫
                  </p>
                )}
                <Separator />
                <div className="flex justify-between text-lg font-semibold">
                  <span>Tổng cộng</span>
                  <span className="text-primary">{finalTotal.toLocaleString('vi-VN')}₫</span>
                </div>
              </div>

              {/* Error Message */}
              {errors.general && (
                <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-destructive" />
                    <p className="text-destructive text-sm">{errors.general}</p>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <Button
                onClick={handleSubmit}
                disabled={isPending}
                className="w-full mt-6 h-12 text-lg rounded-full"
                size="lg"
              >
                {isPending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    Đang xử lý...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5 mr-2" />
                    Đặt hàng
                  </>
                )}
              </Button>

              <p className="text-xs text-muted-foreground text-center mt-3">
                Bằng việc đặt hàng, bạn đồng ý với điều khoản sử dụng
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
