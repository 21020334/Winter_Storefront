import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, Shield, Truck, Star, Users, Award } from "lucide-react";

export default function About() {
  const features = [
    {
      icon: Heart,
      title: "Chất lượng hàng đầu",
      description: "Chúng tôi chỉ cung cấp sản phẩm chất lượng cao từ các thương hiệu uy tín."
    },
    {
      icon: Shield,
      title: "Bảo hành chính hãng",
      description: "Tất cả sản phẩm đều có bảo hành chính hãng và chính sách đổi trả linh hoạt."
    },
    {
      icon: Truck,
      title: "Giao hàng tận nơi",
      description: "Giao hàng nhanh chóng trên toàn quốc với phí ship hợp lý."
    },
    {
      icon: Star,
      title: "Đánh giá 5 sao",
      description: "Hàng nghìn khách hàng hài lòng với dịch vụ của chúng tôi."
    },
    {
      icon: Users,
      title: "Đội ngũ chuyên nghiệp",
      description: "Đội ngũ tư vấn viên giàu kinh nghiệm, sẵn sàng hỗ trợ 24/7."
    },
    {
      icon: Award,
      title: "Giải thưởng uy tín",
      description: "Được công nhận là cửa hàng thời trang uy tín nhất Việt Nam."
    }
  ];

  const stats = [
    { number: "10,000+", label: "Khách hàng hài lòng" },
    { number: "50,000+", label: "Sản phẩm đã bán" },
    { number: "5 năm", label: "Kinh nghiệm" },
    { number: "98%", label: "Khách hàng quay lại" }
  ];

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <Badge className="mb-4" variant="secondary">
            Về Winter Shop
          </Badge>
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-6">
            Mang phong cách mùa đông đến với bạn
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Winter Shop là điểm đến tin cậy cho những người yêu thích thời trang mùa đông.
            Chúng tôi cung cấp bộ sưu tập quần áo ấm áp, phong cách và chất lượng cao.
          </p>
        </div>

        {/* Story Section */}
        <Card className="p-8 mb-16">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-display text-3xl font-bold mb-6">Câu chuyện của chúng tôi</h2>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  Được thành lập từ năm 2019, Winter Shop bắt đầu với sứ mệnh mang đến cho người Việt Nam
                  những sản phẩm thời trang mùa đông chất lượng cao với giá cả phải chăng.
                </p>
                <p>
                  Chúng tôi hiểu rằng mùa đông ở Việt Nam có những đặc trưng riêng, từ khí hậu ẩm lạnh đến
                  những ngày mưa phùn. Chính vì vậy, chúng tôi luôn chú trọng vào chất liệu vải,
                  độ bền và tính ứng dụng của từng sản phẩm.
                </p>
                <p>
                  Với đội ngũ thiết kế giàu kinh nghiệm và mạng lưới đối tác uy tín trên toàn cầu,
                  Winter Shop cam kết mang đến cho bạn những trải nghiệm mua sắm tuyệt vời nhất.
                </p>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-[4/3] bg-gradient-to-br from-primary/20 to-accent/20 rounded-2xl flex items-center justify-center">
                <div className="text-center">
                  <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Heart className="w-10 h-10 text-primary" />
                  </div>
                  <p className="text-lg font-semibold text-primary">Đam mê thời trang</p>
                  <p className="text-sm text-muted-foreground">Kể từ năm 2019</p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Stats Section */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
          {stats.map((stat, index) => (
            <Card key={index} className="p-6 text-center">
              <div className="text-3xl font-bold text-primary mb-2">{stat.number}</div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </Card>
          ))}
        </div>

        {/* Features Grid */}
        <div className="mb-16">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold mb-4">
              Tại sao chọn Winter Shop?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Chúng tôi cam kết mang đến trải nghiệm mua sắm tốt nhất với dịch vụ chuyên nghiệp
              và sản phẩm chất lượng cao.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm">{feature.description}</p>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Mission Section */}
        <Card className="p-8 bg-primary/5 border-primary/20">
          <div className="text-center">
            <h2 className="font-display text-3xl font-bold mb-6">Sứ mệnh của chúng tôi</h2>
            <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div>
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Heart className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Chất lượng</h3>
                <p className="text-sm text-muted-foreground">
                  Cam kết cung cấp sản phẩm chất lượng cao, bền đẹp theo thời gian.
                </p>
              </div>
              <div>
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Khách hàng</h3>
                <p className="text-sm text-muted-foreground">
                  Luôn đặt lợi ích và sự hài lòng của khách hàng lên hàng đầu.
                </p>
              </div>
              <div>
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Award className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Đổi mới</h3>
                <p className="text-sm text-muted-foreground">
                  Liên tục cải thiện và mang đến những trải nghiệm mua sắm mới mẻ.
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Contact CTA */}
        <div className="text-center mt-16">
          <Card className="p-8 max-w-2xl mx-auto">
            <h2 className="font-display text-2xl font-bold mb-4">Liên hệ với chúng tôi</h2>
            <p className="text-muted-foreground mb-6">
              Có câu hỏi hoặc cần hỗ trợ? Đừng ngần ngại liên hệ với đội ngũ của chúng tôi.
            </p>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="font-medium">📧 Email</p>
                <p className="text-muted-foreground">support@wintershop.vn</p>
              </div>
              <div>
                <p className="font-medium">📞 Hotline</p>
                <p className="text-muted-foreground">1900 XXX XXX</p>
              </div>
              <div>
                <p className="font-medium">🏢 Địa chỉ</p>
                <p className="text-muted-foreground">Hà Nội, Việt Nam</p>
              </div>
              <div>
                <p className="font-medium">🕒 Giờ làm việc</p>
                <p className="text-muted-foreground">8:00 - 22:00</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
