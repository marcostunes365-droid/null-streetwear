import { useState } from "react";
import { useRoute } from "wouter";
import { trpc } from "@/lib/trpc";
import { ShoppingCart, ArrowLeft } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

export default function ProductDetail() {
  const [, params] = useRoute("/product/:slug");
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [selectedColor, setSelectedColor] = useState<number | null>(null);
  const { user } = useAuth();

  const { data: product, isLoading } = trpc.products.bySlug.useQuery(
    { slug: params?.slug || "" },
    { enabled: !!params?.slug }
  );

  // Sizes and colors will be added in next phase
  const sizes: any[] = [];
  const colors: any[] = [];

  const addToCartMutation = trpc.cart.add.useMutation();

  const handleAddToCart = async () => {
    if (!user) {
      window.location.href = getLoginUrl();
      return;
    }

    if (product) {
      try {
        await addToCartMutation.mutateAsync({
          productId: product.id,
          quantity,
        });
        toast.success("Produto adicionado ao carrinho!");
        setQuantity(1);
      } catch (error) {
        toast.error("Erro ao adicionar ao carrinho");
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navigation />
        <div className="container pt-24 md:pt-28 pb-20">
          <div className="animate-pulse space-y-8">
            <div className="aspect-square bg-muted rounded-sm" />
            <div className="h-12 bg-muted rounded w-1/2" />
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navigation />
        <div className="container pt-24 md:pt-28 pb-20 text-center">
          <p className="text-muted-foreground mb-4 text-sm md:text-base">Produto não encontrado</p>
          <a href="/products" className="btn-premium-dark text-xs md:text-sm">
            Voltar para Produtos
          </a>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />

      <main className="pt-24 md:pt-28 pb-20">
        <div className="container">
          {/* Back Button */}
          <a href="/products" className="inline-flex items-center gap-2 text-xs md:text-sm text-muted-foreground hover:text-foreground transition-colors mb-6 md:mb-8">
            <ArrowLeft className="w-3 h-3 md:w-4 md:h-4" />
            Voltar para Produtos
          </a>

          {/* Product Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 lg:gap-16">
            {/* Image */}
            <div className="aspect-square bg-muted rounded-sm overflow-hidden flex items-center justify-center">
              {product.imageUrl ? (
                <img 
                  src={product.imageUrl} 
                  alt={product.name} 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-gray-800 to-black flex items-center justify-center">
                  <p className="text-muted-foreground text-sm">Sem imagem</p>
                </div>
              )}
            </div>

            {/* Details */}
            <div className="space-y-6 md:space-y-8">
              <div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2 md:mb-4">Produto Premium</p>
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-3 md:mb-4">
                  {product.name}
                </h1>
                <p className="text-2xl md:text-3xl font-bold text-foreground">
                  R$ {parseFloat(product.price.toString()).toFixed(2)}
                </p>
              </div>

              <div className="space-y-3 md:space-y-4 border-t border-b border-border py-6 md:py-8">
                <h3 className="text-xs md:text-sm font-semibold text-foreground uppercase tracking-wider">Descrição</h3>
                <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                  {product.description}
                </p>
              </div>

              {/* Tamanhos e cores serão adicionados na próxima fase */}

              <div className="space-y-3 md:space-y-4">
                <h3 className="text-xs md:text-sm font-semibold text-foreground uppercase tracking-wider">Quantidade</h3>
                <div className="flex items-center gap-3 md:gap-4">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 md:px-4 py-2 border border-border rounded hover:bg-muted transition-colors text-sm md:text-base"
                  >
                    −
                  </button>
                  <span className="text-base md:text-lg font-semibold w-8 text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-3 md:px-4 py-2 border border-border rounded hover:bg-muted transition-colors text-sm md:text-base"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Stock Status */}
              <div className="space-y-2">
                <p className="text-xs md:text-sm text-muted-foreground">
                  {product.stock > 0 ? (
                    <span className="text-green-500">Em estoque ({product.stock} unidades)</span>
                  ) : (
                    <span className="text-red-500">Fora de estoque</span>
                  )}
                </p>
              </div>

              {/* CTA */}
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0 || addToCartMutation.isPending}
                className="w-full py-3 md:py-4 bg-accent text-black font-semibold rounded-sm hover:bg-gray-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm md:text-base"
              >
                <ShoppingCart className="w-4 h-4 md:w-5 md:h-5" />
                {addToCartMutation.isPending ? "Adicionando..." : "Adicionar ao Carrinho"}
              </button>

              {/* Additional Info */}
              <div className="space-y-3 md:space-y-4 pt-6 md:pt-8 border-t border-border">
                <div>
                  <h4 className="text-xs md:text-sm font-semibold text-foreground uppercase tracking-wider mb-1 md:mb-2">Envio</h4>
                  <p className="text-xs md:text-sm text-muted-foreground">Frete grátis para pedidos acima de R$ 500</p>
                </div>
                <div>
                  <h4 className="text-xs md:text-sm font-semibold text-foreground uppercase tracking-wider mb-1 md:mb-2">Garantia</h4>
                  <p className="text-xs md:text-sm text-muted-foreground">Satisfação garantida ou seu dinheiro de volta</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
