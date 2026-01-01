import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function Login() {
  const { login, isLoggingIn, loginError, user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login({ email, password });
  };

  // Handle login success and redirect
  useEffect(() => {
    if (user && !isLoggingIn && !loginError) {
      toast({
        title: "Đăng nhập thành công!",
        description: "Chào mừng quay lại Winter Shop",
      });

      // Redirect based on role
      if (user.role === 'admin') {
        setLocation("/admin");
      } else {
        setLocation("/");
      }
    }
  }, [user, isLoggingIn, loginError, toast, setLocation]);

  // Handle login error
  useEffect(() => {
    if (loginError) {
      toast({
        title: "Lỗi",
        description: loginError,
        variant: "destructive",
      });
    }
  }, [loginError, toast]);


  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 shadow-lg">
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl font-bold mb-2">Đăng nhập</h1>
          <p className="text-muted-foreground">Chào mừng trở lại Winter Shop</p>
        </div>


        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-2"
            />
          </div>

          <div>
            <Label htmlFor="password">Mật khẩu</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-2"
            />
          </div>

          <Button 
            type="submit" 
            className="w-full rounded-full h-11 mt-6"
            disabled={isLoggingIn}
          >
            {isLoggingIn ? "Đang đăng nhập..." : "Đăng nhập"}
            {!isLoggingIn && <ArrowRight className="w-4 h-4 ml-2" />}
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t text-center">
          <p className="text-muted-foreground">Chưa có tài khoản?</p>
          <Link href="/signup" className="text-primary font-medium hover:underline inline-block mt-2">
            Đăng ký ngay
          </Link>
        </div>
      </Card>
    </div>
  );
}
