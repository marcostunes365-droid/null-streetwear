import { trpc } from "@/lib/trpc";
import { Trash2, ArrowLeft } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

export default function Cart() {
  const { user } = useAuth();
  const { data: cartItems, isLoading } = trpc.cart.list.useQuery(
    undefined,
    { enabled: !!user }
  );

  const removeFromCartMutation = trpc.cart.remove.useMutation();

  const handleRemove = async (cartItemId: number) => {
    await removeFromCartMutation.mutateAsync({ cartItemId });
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navigation />
        <div className="container pt-32 pb-20 text-center">
          <p className="text-muted-foreground mb-4">Faça login para ver seu carrinho</p>
          <a href={getLoginUrl()} className="btn-premium-dark text-sm">
            Entrar
          </a>
        </div>
        <Footer />
      </div>
    );
  }

  const total = cartItems?.reduce((sum, item) => sum + (item.quantity * 100), 0) || 0;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />

      <main className="pt-24 md:pt-28 pb-20">
        <div className="container">
          {/* Header */}
          <div className="mb-12">
            <a href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
              <ArrowLeft className="w-4 h-4" />
              Voltar para Home
            </a>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground">
              Seu Carrinho
            </h1>
          </div>

          {isLoading ? (
            <div className="text-center py-20">
              <p className="text-muted-foreground">Carregando...</p>
            </div>
          ) : !cartItems || cartItems.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-muted-foreground mb-6">Seu carrinho está vazio</p>
              <a href="/products" className="btn-premium-dark text-sm">
                Explorar Produtos
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              {/* Cart Items */}
              <div className="lg:col-span-2 space-y-6">
                {cartItems.map((item) => (
                  <div key={item.id} className="border border-border rounded-sm p-6 flex gap-6">
                    {/* Image Placeholder */}
                    <div className="w-24 h-24 bg-muted rounded-sm flex-shrink-0 flex items-center justify-center">
                      <p className="text-xs text-muted-foreground text-center">Imagem</p>
                    </div>

                    {/* Item Details */}
                    <div className="flex-1 space-y-2">
                      <h3 className="font-semibold text-foreground">Produto #{item.productId}</h3>
                      <p className="text-sm text-muted-foreground">Quantidade: {item.quantity}</p>
                      <p className="text-lg font-bold text-foreground">
                        R$ {((item.quantity * 100) / 100).toFixed(2)}
                      </p>
                    </div>

                    {/* Remove Button */}
                    <button
                      onClick={() => handleRemove(item.id)}
                      disabled={removeFromCartMutation.isPending}
                      className="p-2 hover:bg-muted rounded transition-colors disabled:opacity-50"
                    >
                      <Trash2 className="w-5 h-5 text-muted-foreground hover:text-foreground" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <div className="border border-border rounded-sm p-8 space-y-6 sticky top-24">
                  <h2 className="text-xl font-bold text-foreground">Resumo do Pedido</h2>

                  <div className="space-y-3 border-t border-b border-border py-6">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="text-foreground">R$ {(total / 100).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Frete</span>
                      <span className="text-foreground">Grátis</span>
                    </div>
                  </div>

                  <div className="flex justify-between">
                    <span className="font-semibold text-foreground">Total</span>
                    <span className="text-2xl font-bold text-foreground">R$ {(total / 100).toFixed(2)}</span>
                  </div>

                  <a href="/checkout" className="block w-full py-4 bg-accent text-black font-semibold rounded-sm hover:bg-gray-400 transition-all text-center">
                    Ir para Checkout
                  </a>

                  <a href="/products" className="block text-center text-sm text-muted-foreground hover:text-foreground transition-colors">
                    Continuar Comprando
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
