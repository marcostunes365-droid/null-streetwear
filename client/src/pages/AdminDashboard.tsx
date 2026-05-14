import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Plus, Edit2, Trash2, ArrowLeft } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"products" | "collections">("products");
  const [showForm, setShowForm] = useState(false);

  const { data: products } = trpc.products.list.useQuery();
  const { data: collections } = trpc.collections.list.useQuery();

  // Redirect if not admin
  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navigation />
        <div className="container pt-32 pb-20 text-center">
          <p className="text-muted-foreground mb-4">Acesso restrito a administradores</p>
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
            <a href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
              <ArrowLeft className="w-4 h-4" />
              Voltar para Home
            </a>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground">
              Painel Administrativo
            </h1>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 mb-8 border-b border-border">
            <button
              onClick={() => setActiveTab("products")}
              className={`px-4 py-3 font-medium transition-colors ${
                activeTab === "products"
                  ? "text-foreground border-b-2 border-accent -mb-px"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Produtos
            </button>
            <button
              onClick={() => setActiveTab("collections")}
              className={`px-4 py-3 font-medium transition-colors ${
                activeTab === "collections"
                  ? "text-foreground border-b-2 border-accent -mb-px"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Coleções
            </button>
          </div>

          {/* Products Tab */}
          {activeTab === "products" && (
            <div className="space-y-8">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-foreground">Gerenciar Produtos</h2>
                <button
                  onClick={() => setShowForm(!showForm)}
                  className="btn-premium-dark text-sm flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Novo Produto
                </button>
              </div>

              {/* Add Product Form */}
              {showForm && (
                <div className="border border-border rounded-sm p-8 bg-card space-y-6">
                  <h3 className="text-xl font-bold text-foreground">Adicionar Novo Produto</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Nome</label>
                      <input type="text" placeholder="Nome do produto" className="w-full px-4 py-2 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Descrição</label>
                      <textarea placeholder="Descrição do produto" className="w-full px-4 py-2 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent" rows={4} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Preço (R$)</label>
                        <input type="number" placeholder="0.00" className="w-full px-4 py-2 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Estoque</label>
                        <input type="number" placeholder="0" className="w-full px-4 py-2 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent" />
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <button className="flex-1 py-2 bg-accent text-black font-medium rounded-sm hover:bg-gray-400 transition-all">
                        Salvar Produto
                      </button>
                      <button onClick={() => setShowForm(false)} className="flex-1 py-2 border border-border text-foreground font-medium rounded-sm hover:bg-muted transition-all">
                        Cancelar
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Products List */}
              <div className="space-y-4">
                {products?.map((product) => (
                  <div key={product.id} className="border border-border rounded-sm p-6 flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold text-foreground">{product.name}</h3>
                      <p className="text-sm text-muted-foreground">R$ {(product.price / 100).toFixed(2)} • Estoque: {product.stock}</p>
                    </div>
                    <div className="flex gap-2">
                      <button className="p-2 hover:bg-muted rounded transition-colors">
                        <Edit2 className="w-4 h-4 text-muted-foreground" />
                      </button>
                      <button className="p-2 hover:bg-muted rounded transition-colors">
                        <Trash2 className="w-4 h-4 text-muted-foreground" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Collections Tab */}
          {activeTab === "collections" && (
            <div className="space-y-8">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-foreground">Gerenciar Coleções</h2>
                <button
                  onClick={() => setShowForm(!showForm)}
                  className="btn-premium-dark text-sm flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Nova Coleção
                </button>
              </div>

              {/* Add Collection Form */}
              {showForm && (
                <div className="border border-border rounded-sm p-8 bg-card space-y-6">
                  <h3 className="text-xl font-bold text-foreground">Adicionar Nova Coleção</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Nome</label>
                      <input type="text" placeholder="Nome da coleção" className="w-full px-4 py-2 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Descrição</label>
                      <textarea placeholder="Descrição da coleção" className="w-full px-4 py-2 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent" rows={4} />
                    </div>
                    <div className="flex gap-4">
                      <button className="flex-1 py-2 bg-accent text-black font-medium rounded-sm hover:bg-gray-400 transition-all">
                        Salvar Coleção
                      </button>
                      <button onClick={() => setShowForm(false)} className="flex-1 py-2 border border-border text-foreground font-medium rounded-sm hover:bg-muted transition-all">
                        Cancelar
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Collections List */}
              <div className="space-y-4">
                {collections?.map((collection) => (
                  <div key={collection.id} className="border border-border rounded-sm p-6 flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold text-foreground">{collection.name}</h3>
                      <p className="text-sm text-muted-foreground">{collection.description}</p>
                    </div>
                    <div className="flex gap-2">
                      <button className="p-2 hover:bg-muted rounded transition-colors">
                        <Edit2 className="w-4 h-4 text-muted-foreground" />
                      </button>
                      <button className="p-2 hover:bg-muted rounded transition-colors">
                        <Trash2 className="w-4 h-4 text-muted-foreground" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
