import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { ArrowLeft, Lock } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { toast } from "sonner";

export default function Checkout() {
  const { user } = useAuth();
  const [step, setStep] = useState<"cart" | "shipping" | "payment" | "confirmation">("cart");
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
  });

  const { data: cartItems } = trpc.cart.list.useQuery(undefined, { enabled: !!user });
  const { data: enabledPaymentMethods } = trpc.payment.config.enabled.useQuery();
  const createOrderMutation = trpc.orders.create.useMutation();

  const total = cartItems?.reduce((sum, item) => sum + (item.quantity * 100), 0) || 0;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmitOrder = async () => {
    if (!user || !cartItems) return;

    const itemsJson = JSON.stringify(
      cartItems.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
      }))
    );

    try {
      await createOrderMutation.mutateAsync({
        total: total / 100,
        items: itemsJson,
      });

      setStep("confirmation");
      toast.success("Pedido criado com sucesso!");
    } catch (error) {
      toast.error("Erro ao criar pedido");
      console.error(error);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navigation />
        <div className="container pt-32 pb-20 text-center">
          <p className="text-muted-foreground mb-4">Faça login para fazer checkout</p>
          <a href="/" className="btn-premium-dark text-sm">
            Voltar para Home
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
          {/* Header */}
          <div className="mb-12">
            <a href="/cart" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
              <ArrowLeft className="w-4 h-4" />
              Voltar para Carrinho
            </a>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground">
              Checkout
            </h1>
          </div>

          {/* Steps */}
          <div className="flex gap-4 mb-12 justify-center overflow-x-auto">
            {["cart", "shipping", "payment", "confirmation"].map((s, i) => (
              <div key={s} className="flex items-center gap-4 flex-shrink-0">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  step === s ? "bg-accent text-black" : "bg-muted text-muted-foreground"
                }`}>
                  {i + 1}
                </div>
                {i < 3 && <div className="w-12 h-1 bg-border hidden md:block" />}
              </div>
            ))}
          </div>

          {/* Content */}
          <div className="max-w-2xl mx-auto">
            {step === "cart" && (
              <div className="space-y-8">
                <h2 className="text-2xl font-bold text-foreground">Resumo do Pedido</h2>
                <div className="space-y-4 border-t border-b border-border py-6">
                  {cartItems?.map(item => (
                    <div key={item.id} className="flex justify-between">
                      <span className="text-muted-foreground">Produto #{item.productId} x {item.quantity}</span>
                      <span className="text-foreground">R$ {((item.quantity * 100) / 100).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>R$ {(total / 100).toFixed(2)}</span>
                </div>
                <button
                  onClick={() => setStep("shipping")}
                  className="w-full py-4 bg-accent text-black font-semibold rounded-sm hover:bg-gray-400 transition-all"
                >
                  Continuar para Endereço
                </button>
              </div>
            )}

            {step === "shipping" && (
              <div className="space-y-8">
                <h2 className="text-2xl font-bold text-foreground">Endereço de Entrega</h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="text"
                      name="fullName"
                      placeholder="Nome Completo"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      className="col-span-2 px-4 py-3 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent"
                    />
                    <input
                      type="email"
                      name="email"
                      placeholder="Email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="col-span-2 px-4 py-3 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent"
                    />
                    <input
                      type="tel"
                      name="phone"
                      placeholder="Telefone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="col-span-2 px-4 py-3 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent"
                    />
                    <input
                      type="text"
                      name="address"
                      placeholder="Endereço"
                      value={formData.address}
                      onChange={handleInputChange}
                      className="col-span-2 px-4 py-3 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent"
                    />
                    <input
                      type="text"
                      name="city"
                      placeholder="Cidade"
                      value={formData.city}
                      onChange={handleInputChange}
                      className="px-4 py-3 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent"
                    />
                    <input
                      type="text"
                      name="state"
                      placeholder="Estado"
                      value={formData.state}
                      onChange={handleInputChange}
                      className="px-4 py-3 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent"
                    />
                    <input
                      type="text"
                      name="zipCode"
                      placeholder="CEP"
                      value={formData.zipCode}
                      onChange={handleInputChange}
                      className="col-span-2 px-4 py-3 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent"
                    />
                  </div>
                </div>
                <div className="flex gap-4">
                  <button
                    onClick={() => setStep("cart")}
                    className="flex-1 py-3 border border-border text-foreground font-medium rounded-sm hover:bg-muted transition-all"
                  >
                    Voltar
                  </button>
                  <button
                    onClick={() => setStep("payment")}
                    className="flex-1 py-3 bg-accent text-black font-medium rounded-sm hover:bg-gray-400 transition-all"
                  >
                    Continuar para Pagamento
                  </button>
                </div>
              </div>
            )}

            {step === "payment" && (
              <div className="space-y-8">
                <h2 className="text-2xl font-bold text-foreground">Pagamento</h2>
                
                {/* Payment Methods */}
                {enabledPaymentMethods && enabledPaymentMethods.length > 0 ? (
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">Selecione um método de pagamento:</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {enabledPaymentMethods.map((method) => (
                        <button
                          key={method.provider}
                          onClick={() => setSelectedPaymentMethod(method.provider)}
                          className={`p-4 border rounded-sm transition-all ${
                            selectedPaymentMethod === method.provider
                              ? "border-accent bg-muted"
                              : "border-border hover:border-accent"
                          }`}
                        >
                          <div className="font-semibold text-foreground text-left">
                            {method.provider === "stripe" && "Stripe"}
                            {method.provider === "mercadopago" && "Mercado Pago"}
                            {method.provider === "pagseguro" && "PagSeguro"}
                            {method.provider === "pix" && "Pix Direto"}
                          </div>
                          <div className="text-xs text-muted-foreground text-left">
                            {method.provider === "stripe" && "Cartão de crédito/débito"}
                            {method.provider === "mercadopago" && "Pix, cartão e boleto"}
                            {method.provider === "pagseguro" && "Pix e cartão"}
                            {method.provider === "pix" && "QR code manual"}
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* Payment Details Based on Selected Method */}
                    {selectedPaymentMethod === "stripe" && (
                      <div className="border border-border rounded-sm p-6 space-y-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                          <Lock className="w-4 h-4" />
                          Transação segura via Stripe
                        </div>
                        <input
                          type="text"
                          placeholder="Número do Cartão"
                          className="w-full px-4 py-3 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent"
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <input
                            type="text"
                            placeholder="MM/AA"
                            className="px-4 py-3 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent"
                          />
                          <input
                            type="text"
                            placeholder="CVV"
                            className="px-4 py-3 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent"
                          />
                        </div>
                      </div>
                    )}

                    {selectedPaymentMethod === "mercadopago" && (
                      <div className="border border-border rounded-sm p-6 space-y-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                          <Lock className="w-4 h-4" />
                          Você será redirecionado para Mercado Pago
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Clique em "Confirmar Pedido" para prosseguir com o pagamento via Mercado Pago.
                        </p>
                      </div>
                    )}

                    {selectedPaymentMethod === "pagseguro" && (
                      <div className="border border-border rounded-sm p-6 space-y-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                          <Lock className="w-4 h-4" />
                          Você será redirecionado para PagSeguro
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Clique em "Confirmar Pedido" para prosseguir com o pagamento via PagSeguro.
                        </p>
                      </div>
                    )}

                    {selectedPaymentMethod === "pix" && (
                      <div className="border border-border rounded-sm p-6 space-y-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                          <Lock className="w-4 h-4" />
                          Pix Direto
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Após confirmar o pedido, você receberá as instruções de pagamento via Pix por email.
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="border border-border rounded-sm p-8 text-center space-y-4">
                    <p className="text-lg font-semibold text-foreground">Pagamento em Breve</p>
                    <p className="text-sm text-muted-foreground">
                      Os métodos de pagamento ainda não foram configurados. Por enquanto, você pode criar o pedido e entrar em contato conosco para finalizar o pagamento.
                    </p>
                  </div>
                )}

                <div className="flex gap-4">
                  <button
                    onClick={() => setStep("shipping")}
                    className="flex-1 py-3 border border-border text-foreground font-medium rounded-sm hover:bg-muted transition-all"
                  >
                    Voltar
                  </button>
                  <button
                    onClick={handleSubmitOrder}
                    disabled={createOrderMutation.isPending || (enabledPaymentMethods && enabledPaymentMethods.length > 0 && !selectedPaymentMethod)}
                    className="flex-1 py-3 bg-accent text-black font-medium rounded-sm hover:bg-gray-400 transition-all disabled:opacity-50"
                  >
                    {createOrderMutation.isPending ? "Processando..." : "Confirmar Pedido"}
                  </button>
                </div>
              </div>
            )}

            {step === "confirmation" && (
              <div className="text-center space-y-8">
                <div className="text-6xl">✓</div>
                <h2 className="text-3xl font-bold text-foreground">Pedido Confirmado!</h2>
                <p className="text-muted-foreground">
                  Obrigado pela sua compra. Você receberá um email de confirmação em breve.
                </p>
                <a href="/" className="btn-premium-dark inline-block">
                  Voltar para Home
                </a>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
