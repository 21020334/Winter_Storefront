import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartProvider } from "@/hooks/use-cart";
import { Navigation } from "@/components/Navigation";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Products from "@/pages/Products";
import ProductDetail from "@/pages/ProductDetail";
import Cart from "@/pages/Cart";
import Admin from "@/pages/Admin";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import OrderDetail from "@/pages/OrderDetail";
import Profile from "@/pages/Profile";
import Wishlist from "@/pages/Wishlist";
import Checkout from "@/pages/Checkout";
import CheckoutSuccess from "@/pages/CheckoutSuccess";
import About from "@/pages/About";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/about" component={About} />
      <Route path="/products" component={Products} />
      <Route path="/product/:id" component={ProductDetail} />
      <Route path="/cart" component={Cart} />
      <Route path="/checkout" component={Checkout} />
      <Route path="/checkout/success" component={CheckoutSuccess} />
      <Route path="/order/:id" component={OrderDetail} />
      <Route path="/profile" component={Profile} />
      <Route path="/wishlist" component={Wishlist} />
      <Route path="/admin" component={Admin} />
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <TooltipProvider>
          <div className="min-h-screen bg-background font-sans antialiased selection:bg-primary/20">
            <Navigation />
            <main>
              <Router />
            </main>
            <Toaster />
            
            {/* Footer */}
            <footer className="bg-foreground text-background py-12 mt-auto">
              <div className="container mx-auto px-4 text-center md:text-left">
                <div className="grid md:grid-cols-4 gap-8">
                  <div className="col-span-1 md:col-span-2">
                    <h3 className="font-display text-2xl font-bold mb-4">Winter Shop</h3>
                    <p className="text-background/60 max-w-xs mx-auto md:mx-0">
                      Mang đến sự ấm áp và phong cách cho mùa đông của bạn. Chất lượng cao cấp, thiết kế hiện đại.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-bold mb-4">Liên kết</h4>
                    <ul className="space-y-2 text-background/60">
                      <li><a href="/" className="hover:text-white transition-colors">Trang chủ</a></li>
                      <li><a href="/products" className="hover:text-white transition-colors">Cửa hàng</a></li>
                      <li><a href="/cart" className="hover:text-white transition-colors">Giỏ hàng</a></li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-bold mb-4">Liên hệ</h4>
                    <ul className="space-y-2 text-background/60">
                      <li>contact@wintershop.vn</li>
                      <li>+84 123 456 789</li>
                      <li>Hà Nội, Việt Nam</li>
                    </ul>
                  </div>
                </div>
                <div className="border-t border-white/10 mt-12 pt-8 text-center text-background/40 text-sm">
                  © 2024 Winter Shop. All rights reserved.
                </div>
              </div>
            </footer>
          </div>
        </TooltipProvider>
      </CartProvider>
    </QueryClientProvider>
  );
}

export default App;
