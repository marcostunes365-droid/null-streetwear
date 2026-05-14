import { trpc } from "@/lib/trpc";
import { ShoppingCart } from "lucide-react";

export default function FeaturedProducts() {
  const { data: products, isLoading } = trpc.products.featured.useQuery();

  if (isLoading) {
    return (
      <section className="py-24 md:py-32 bg-background border-t border-border fade-in">
        <div className="container">
          <div className="text-center mb-16">
            <p className="text-xs uppercase tracking-widest text-muted-foreground mb-4">Coleção</p>
            <h2 className="text-4xl md:text-5xl font-bold text-foreground">Carregando...</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="aspect-square bg-muted rounded-sm animate-pulse" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-24 md:py-32 bg-background border-t border-border fade-in">
      <div className="container">
        {/* Header */}
        <div className="text-center mb-16">
          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-4">Seleção Premium</p>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">Peças em Destaque</h2>
          <p className="text-base text-muted-foreground max-w-2xl mx-auto">
            Explore nossa seleção curada de peças que definem a essência de Nüll.
          </p>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {products?.map((product) => (
            <div key={product.id} className="group cursor-pointer">
              {/* Product Image */}
              <div className="relative aspect-square bg-muted rounded-sm overflow-hidden mb-4 transition-all duration-300">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-black flex items-center justify-center">
                    <span className="text-muted-foreground text-sm">Imagem do Produto</span>
                  </div>
                )}
                
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-end justify-center pb-6 opacity-0 group-hover:opacity-100">
                  <button className="btn-premium text-sm">
                    <ShoppingCart className="w-4 h-4 mr-2 inline" />
                    Adicionar ao Carrinho
                  </button>
                </div>
              </div>

              {/* Product Info */}
              <div className="space-y-2">
                <h3 className="text-base font-semibold text-foreground group-hover:text-accent transition-colors">
                  {product.name}
                </h3>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {product.description}
                </p>
                <p className="text-lg font-bold text-foreground pt-2">
                  R$ {parseFloat(product.price.toString()).toFixed(2)}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-16">
          <button className="btn-premium-dark">
            Ver Todas as Coleções
          </button>
        </div>
      </div>
    </section>
  );
}
