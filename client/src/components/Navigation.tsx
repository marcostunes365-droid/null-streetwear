import { useState } from "react";
import { ShoppingCart, Menu, X } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
      <div className="container flex items-center justify-between h-16 md:h-20">
        {/* Logo */}
        <div className="flex-1 flex justify-center">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tighter text-foreground">
            Nüll
          </h1>
        </div>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8 absolute left-1/2 -translate-x-1/2">
          <a href="/" className="text-sm font-medium text-foreground hover:text-accent transition-colors">
            Home
          </a>
          <a href="#collections" className="text-sm font-medium text-foreground hover:text-accent transition-colors">
            Coleções
          </a>
          <a href="#about" className="text-sm font-medium text-foreground hover:text-accent transition-colors">
            Sobre
          </a>
        </div>

        {/* Right Actions */}
        <div className="flex-1 flex justify-end items-center gap-4">
          {user ? (
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground hidden sm:inline">{user.name}</span>
              <button
                onClick={() => logout()}
                className="text-sm font-medium text-foreground hover:text-accent transition-colors"
              >
                Sair
              </button>
            </div>
          ) : (
            <a
              href={getLoginUrl()}
              className="text-sm font-medium text-foreground hover:text-accent transition-colors"
            >
              Entrar
            </a>
          )}

          <a href="#cart" className="p-2 hover:bg-muted rounded transition-colors">
            <ShoppingCart className="w-5 h-5 text-foreground" />
          </a>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 hover:bg-muted rounded transition-colors"
          >
            {isOpen ? (
              <X className="w-5 h-5 text-foreground" />
            ) : (
              <Menu className="w-5 h-5 text-foreground" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden border-t border-border bg-card">
          <div className="container py-4 flex flex-col gap-4">
            <a href="/" className="text-sm font-medium text-foreground hover:text-accent transition-colors">
              Home
            </a>
            <a href="#collections" className="text-sm font-medium text-foreground hover:text-accent transition-colors">
              Coleções
            </a>
            <a href="#about" className="text-sm font-medium text-foreground hover:text-accent transition-colors">
              Sobre
            </a>
          </div>
        </div>
      )}
    </nav>
  );
}
