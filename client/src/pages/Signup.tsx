import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";

export default function Signup() {
  const { signup, isSigningUp, signupError } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    firstName: "",
    lastName: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    signup(
      {
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName,
      },
      {
        onSuccess: () => {
          toast({
            title: "Đăng ký thành công!",
            description: "Chào mừng bạn đến với Winter Shop",
          });
          setLocation("/");
        },
        onError: (error) => {
          toast({
            title: "Lỗi",
            description: error.message,
            variant: "destructive",
          });
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 shadow-lg">
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl font-bold mb-2">Đăng ký</h1>
          <p className="text-muted-foreground">Tạo tài khoản để bắt đầu mua sắm</p>
        </div>

        {signupError && (
          <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
            {signupError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="firstName">Tên</Label>
            <Input
              id="firstName"
              name="firstName"
              placeholder="Tên của bạn"
              value={formData.firstName}
              onChange={handleChange}
              className="mt-2"
            />
          </div>

          <div>
            <Label htmlFor="lastName">Họ</Label>
            <Input
              id="lastName"
              name="lastName"
              placeholder="Họ của bạn"
              value={formData.lastName}
              onChange={handleChange}
              className="mt-2"
            />
          </div>

          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="your@email.com"
              value={formData.email}
              onChange={handleChange}
              required
              className="mt-2"
            />
          </div>

          <div>
            <Label htmlFor="password">Mật khẩu</Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              required
              className="mt-2"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Mật khẩu phải có ít nhất 6 ký tự
            </p>
          </div>

          <Button 
            type="submit" 
            className="w-full rounded-full h-11 mt-6"
            disabled={isSigningUp}
          >
            {isSigningUp ? "Đang đăng ký..." : "Đăng ký"}
            {!isSigningUp && <ArrowRight className="w-4 h-4 ml-2" />}
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t text-center">
          <p className="text-muted-foreground">Đã có tài khoản?</p>
          <Link href="/login" className="text-primary font-medium hover:underline inline-block mt-2">
            Đăng nhập
          </Link>
        </div>
      </Card>
    </div>
  );
}
