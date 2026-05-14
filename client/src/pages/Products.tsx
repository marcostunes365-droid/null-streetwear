import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { ShoppingCart, Filter } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

export default function Products() {
  const [selectedCollection, setSelectedCollection] = useState<number | null>(null);
  const { data: products, isLoading } = trpc.products.list.useQuery();
  const { data: collections } = trpc.collections.list.useQuery();

  const filteredProducts = selectedCollection
    ? products?.filter(p => p.collectionId === selectedCollection)
    : products;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />

      <main className="pt-24 md:pt-28 pb-20">
        <div className="container">
          {/* Header */}
          <div className="mb-16">
            <p className="text-xs uppercase tracking-widest text-muted-foreground mb-4">Catálogo</p>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
              Todas as Peças
            </h1>
            <p className="text-sm md:text-base text-muted-foreground max-w-2xl">
              Explore nossa coleção completa de streetwear premium. Cada peça é cuidadosamente selecionada para oferecer qualidade, estilo e exclusividade.
            </p>
          </div>

          {/* Filters */}
          <div className="mb-12 flex items-center gap-2 md:gap-4 flex-wrap">
            <button
              onClick={() => setSelectedCollection(null)}
              className={`px-3 md:px-4 py-2 text-xs md:text-sm font-medium rounded transition-all ${
                selectedCollection === null
                  ? "bg-accent text-black"
                  : "border border-border text-foreground hover:border-accent"
              }`}
            >
              <Filter className="w-3 h-3 md:w-4 md:h-4 inline mr-2" />
              Todas
            </button>

            {collections?.map(collection => (
              <button
                key={collection.id}
                onClick={() => setSelectedCollection(collection.id)}
                className={`px-3 md:px-4 py-2 text-xs md:text-sm font-medium rounded transition-all whitespace-nowrap ${
                  selectedCollection === collection.id
                    ? "bg-accent text-black"
                    : "border border-border text-foreground hover:border-accent"
                }`}
              >
                {collection.name}
              </button>
            ))}
          </div>

          {/* Products Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="aspect-square bg-muted rounded-sm animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
              {filteredProducts?.map((product) => (
                <a href={`/product/${product.slug}`} key={product.id} className="group cursor-pointer block">
                  {/* Product Image */}
                  <div className="relative aspect-square bg-muted rounded-sm overflow-hidden mb-3 md:mb-4 transition-all duration-300">
                    {product.imageUrl ? (
                      <>
                        <img 
                          src={product.imageUrl} 
                          alt={product.name} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </>
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-black flex items-center justify-center">
                        <span className="text-muted-foreground text-xs md:text-sm">Sem imagem</span>
                      </div>
                    )}

                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-end justify-center pb-4 md:pb-6 opacity-0 group-hover:opacity-100">
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                        }}
                        className="btn-premium text-xs md:text-sm px-3 md:px-4 py-2"
                      >
                        <ShoppingCart className="w-3 h-3 md:w-4 md:h-4 mr-2 inline" />
                        Adicionar
                      </button>
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className="space-y-1 md:space-y-2">
                    <h3 className="text-sm md:text-base font-semibold text-foreground group-hover:text-accent transition-colors line-clamp-2">
                      {product.name}
                    </h3>
                    <p className="text-xs md:text-sm text-muted-foreground line-clamp-2">
                      {product.description}
                    </p>
                    <p className="text-base md:text-lg font-bold text-foreground pt-1 md:pt-2">
                      R$ {parseFloat(product.price.toString()).toFixed(2)}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          )}

          {/* Empty State */}
          {!isLoading && filteredProducts?.length === 0 && (
            <div className="text-center py-16 md:py-20">
              <p className="text-muted-foreground mb-4 text-sm md:text-base">Nenhum produto encontrado nesta coleção.</p>
              <button
                onClick={() => setSelectedCollection(null)}
                className="btn-premium-dark text-xs md:text-sm"
              >
                Ver Todas as Peças
              </button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
