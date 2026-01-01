import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";
import { ShoppingBag, User, LogOut, Menu, X, Package, UserCircle, Heart } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Navigation() {
  const [location, setLocation] = useLocation();
  const { user, logout, isAuthenticated } = useAuth();
  const isAdmin = user?.role === 'admin';
  const { count } = useCart();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Auto redirect admin to admin page when they visit home page
  useEffect(() => {
    if (isAuthenticated && isAdmin && location === '/') {
      setLocation('/admin');
    }
  }, [isAuthenticated, isAdmin, location, setLocation]);

  const links = [
    { href: "/", label: "Trang chủ" },
    { href: "/about", label: "Giới thiệu" },
    { href: "/products", label: "Cửa hàng" },
  ];

  const NavLink = ({ href, label, mobile = false }: { href: string; label: string; mobile?: boolean }) => {
    const isActive = location === href;
    return (
      <Link href={href} className={`
        ${mobile ? 'text-lg py-2' : 'text-sm font-medium'}
        ${isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}
        transition-colors
      `}>
        {label}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="font-display text-2xl font-bold text-primary flex items-center gap-2">
          <span className="text-3xl">❄️</span>
          Winter Shop
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {links.map((link) => (
            <NavLink key={link.href} {...link} />
          ))}
          {isAuthenticated && isAdmin && (
            <Link href="/admin" className="text-sm font-medium text-muted-foreground hover:text-foreground">
              Quản lý
            </Link>
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-4">
          {/* Cart */}
          <Link href="/cart" className="relative p-2 hover:bg-accent/20 rounded-full transition-colors group">
            <ShoppingBag className="w-5 h-5 text-foreground group-hover:text-primary transition-colors" />
            {count > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center bg-primary text-primary-foreground text-xs font-bold rounded-full animate-in zoom-in">
                {count}
              </span>
            )}
          </Link>

          {/* User Menu */}
          {isAuthenticated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <User className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 z-[100] shadow-xl border-2 bg-white">
                <DropdownMenuItem className="font-medium">
                  Chào, {user.firstName || user.email}
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/profile" className="cursor-pointer w-full flex items-center">
                    <UserCircle className="w-4 h-4 mr-2" />
                    Hồ sơ cá nhân
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/wishlist" className="cursor-pointer w-full flex items-center">
                    <Heart className="w-4 h-4 mr-2" />
                    Danh sách yêu thích
                  </Link>
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem asChild>
                    <Link href="/admin" className="cursor-pointer w-full flex items-center">
                      <Package className="w-4 h-4 mr-2" />
                      Quản lý đơn hàng
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem 
                  onClick={() => {
                    logout();
                    window.location.href = "/";
                  }}
                  className="text-destructive focus:text-destructive"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Đăng xuất
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild variant="default" size="sm" className="hidden md:inline-flex bg-primary hover:bg-primary/90 text-white rounded-full px-6 shadow-lg shadow-primary/20">
              <Link href="/login">Đăng nhập</Link>
            </Button>
          )}

          {/* Mobile Menu Toggle */}
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <div className="flex flex-col gap-6 mt-10">
                {links.map((link) => (
                  <NavLink key={link.href} {...link} mobile />
                ))}
                {isAuthenticated && user && (
                  <>
                    <Link href="/profile" className="text-lg py-2 font-medium text-muted-foreground">
                      Hồ sơ cá nhân
                    </Link>
                    <Link href="/wishlist" className="text-lg py-2 font-medium text-muted-foreground">
                      Danh sách yêu thích
                    </Link>
                    {isAdmin && (
                      <Link href="/admin" className="text-lg py-2 font-medium text-muted-foreground">
                        Quản lý
                      </Link>
                    )}
                    <Button 
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        logout();
                        window.location.href = "/";
                      }}
                    >
                      Đăng xuất
                    </Button>
                  </>
                )}
                {!isAuthenticated && (
                  <>
                    <Button asChild className="w-full">
                      <Link href="/login">Đăng nhập</Link>
                    </Button>
                    <Button asChild variant="outline" className="w-full">
                      <Link href="/signup">Đăng ký</Link>
                    </Button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
