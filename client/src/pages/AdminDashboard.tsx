import { useState, useRef } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Plus, Edit2, Trash2, ArrowLeft, Upload, X } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import FeaturedProductsAdmin from "@/components/FeaturedProductsAdmin";
import { toast } from "sonner";

const PAYMENT_PROVIDERS = [
  {
    id: "stripe",
    name: "Stripe",
    description: "Cartão de crédito e débito",
    instructionUrl: "https://dashboard.stripe.com/apikeys",
    fields: ["apiKey"],
  },
  {
    id: "mercadopago",
    name: "Mercado Pago",
    description: "Pix, cartão e boleto",
    instructionUrl: "https://www.mercadopago.com.br/developers/pt-BR/reference",
    fields: ["apiKey"],
  },
  {
    id: "pagseguro",
    name: "PagSeguro / PagBank",
    description: "Pix e cartão",
    instructionUrl: "https://pagseguro.uol.com.br/",
    fields: ["apiKey"],
  },
  {
    id: "pix",
    name: "Pix Direto",
    description: "QR code manual",
    instructionUrl: "#",
    fields: ["apiKey"],
  },
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"products" | "collections" | "payment" | "content" | "featured">("products");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Product form state
  const [productForm, setProductForm] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    collectionId: "",
    imageUrl: "",
  });

  // Collection form state
  const [collectionForm, setCollectionForm] = useState({
    name: "",
    description: "",
    imageUrl: "",
  });

  // Payment form state
  const [paymentForm, setPaymentForm] = useState<Record<string, any>>({});

  // Queries
  const { data: products, refetch: refetchProducts } = trpc.products.list.useQuery();
  const { data: collections, refetch: refetchCollections } = trpc.collections.list.useQuery();
  const { data: paymentConfigs, refetch: refetchPaymentConfigs } = trpc.payment.config.list.useQuery();

  // Mutations
  const createProductMutation = trpc.admin.products.create.useMutation();
  const updateProductMutation = trpc.admin.products.update.useMutation();
  const deleteProductMutation = trpc.admin.products.delete.useMutation();
  
  const createCollectionMutation = trpc.admin.collections.create.useMutation();
  const updateCollectionMutation = trpc.admin.collections.update.useMutation();
  const deleteCollectionMutation = trpc.admin.collections.delete.useMutation();

  const updatePaymentConfigMutation = trpc.payment.config.update.useMutation();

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

  // Handle image upload
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, isCollection: boolean) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const url = `/manus-storage/${Date.now()}-${file.name}`;

        if (isCollection) {
          setCollectionForm({ ...collectionForm, imageUrl: url });
        } else {
          setProductForm({ ...productForm, imageUrl: url });
        }
        toast.success("Imagem enviada com sucesso!");
      };
      reader.readAsDataURL(file);
    } catch (error) {
      toast.error("Erro ao fazer upload de imagem");
      console.error(error);
    } finally {
      setUploadingImage(false);
    }
  };

  // Handle payment config update
  const handleUpdatePaymentConfig = async (provider: string, enabled: boolean) => {
    try {
      await updatePaymentConfigMutation.mutateAsync({
        provider,
        enabled: enabled ? 1 : 0,
        apiKey: paymentForm[`${provider}_apiKey`] || undefined,
        apiSecret: paymentForm[`${provider}_apiSecret`] || undefined,
      });
      toast.success("Configuração atualizada!");
      refetchPaymentConfigs();
    } catch (error) {
      toast.error("Erro ao atualizar configuração");
      console.error(error);
    }
  };

  // Handle product form submission
  const handleSaveProduct = async () => {
    if (!productForm.name || !productForm.description || !productForm.price || !productForm.stock) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    try {
      if (editingId) {
        await updateProductMutation.mutateAsync({
          id: editingId,
          name: productForm.name,
          description: productForm.description,
          price: parseFloat(productForm.price),
          stock: parseInt(productForm.stock),
          collectionId: productForm.collectionId ? parseInt(productForm.collectionId) : undefined,
          imageUrl: productForm.imageUrl || undefined,
        });
        toast.success("Produto atualizado com sucesso!");
      } else {
        await createProductMutation.mutateAsync({
          name: productForm.name,
          description: productForm.description,
          price: parseFloat(productForm.price),
          stock: parseInt(productForm.stock),
          collectionId: productForm.collectionId ? parseInt(productForm.collectionId) : undefined,
          imageUrl: productForm.imageUrl || undefined,
        });
        toast.success("Produto criado com sucesso!");
      }
      setProductForm({ name: "", description: "", price: "", stock: "", collectionId: "", imageUrl: "" });
      setEditingId(null);
      setShowForm(false);
      refetchProducts();
    } catch (error) {
      toast.error(editingId ? "Erro ao atualizar produto" : "Erro ao criar produto");
      console.error(error);
    }
  };

  // Handle collection form submission
  const handleSaveCollection = async () => {
    if (!collectionForm.name || !collectionForm.description) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    try {
      if (editingId) {
        await updateCollectionMutation.mutateAsync({
          id: editingId,
          name: collectionForm.name,
          description: collectionForm.description,
          imageUrl: collectionForm.imageUrl || undefined,
        });
        toast.success("Coleção atualizada com sucesso!");
      } else {
        await createCollectionMutation.mutateAsync({
          name: collectionForm.name,
          description: collectionForm.description,
          imageUrl: collectionForm.imageUrl || undefined,
        });
        toast.success("Coleção criada com sucesso!");
      }
      setCollectionForm({ name: "", description: "", imageUrl: "" });
      setEditingId(null);
      setShowForm(false);
      refetchCollections();
    } catch (error) {
      toast.error(editingId ? "Erro ao atualizar coleção" : "Erro ao criar coleção");
      console.error(error);
    }
  };

  // Handle product edit
  const handleEditProduct = (product: any) => {
    setEditingId(product.id);
    setProductForm({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      stock: product.stock.toString(),
      collectionId: product.collectionId?.toString() || "",
      imageUrl: product.imageUrl || "",
    });
    setShowForm(true);
  };

  // Handle collection edit
  const handleEditCollection = (collection: any) => {
    setEditingId(collection.id);
    setCollectionForm({
      name: collection.name,
      description: collection.description,
      imageUrl: collection.imageUrl || "",
    });
    setShowForm(true);
  };

  // Handle product deletion
  const handleDeleteProduct = async (id: number) => {
    if (!confirm("Tem certeza que deseja deletar este produto?")) return;

    try {
      await deleteProductMutation.mutateAsync({ id });
      toast.success("Produto deletado com sucesso!");
      refetchProducts();
    } catch (error) {
      toast.error("Erro ao deletar produto");
      console.error(error);
    }
  };

  // Handle collection deletion
  const handleDeleteCollection = async (id: number) => {
    if (!confirm("Tem certeza que deseja deletar esta coleção?")) return;

    try {
      await deleteCollectionMutation.mutateAsync({ id });
      toast.success("Coleção deletada com sucesso!");
      refetchCollections();
    } catch (error) {
      toast.error("Erro ao deletar coleção");
      console.error(error);
    }
  };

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
          <div className="flex gap-4 mb-8 border-b border-border overflow-x-auto">
            <button
              onClick={() => {
                setActiveTab("products");
                setShowForm(false);
                setEditingId(null);
              }}
              className={`px-4 py-3 font-medium transition-colors whitespace-nowrap ${
                activeTab === "products"
                  ? "text-foreground border-b-2 border-accent -mb-px"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Produtos
            </button>
            <button
              onClick={() => {
                setActiveTab("collections");
                setShowForm(false);
                setEditingId(null);
              }}
              className={`px-4 py-3 font-medium transition-colors whitespace-nowrap ${
                activeTab === "collections"
                  ? "text-foreground border-b-2 border-accent -mb-px"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Coleções
            </button>
            <button
              onClick={() => {
                setActiveTab("featured");
                setShowForm(false);
                setEditingId(null);
              }}
              className={`px-4 py-3 font-medium transition-colors whitespace-nowrap ${
                activeTab === "featured"
                  ? "text-foreground border-b-2 border-accent -mb-px"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Destaques
            </button>
            <button
              onClick={() => {
                setActiveTab("payment");
                setShowForm(false);
                setEditingId(null);
              }}
              className={`px-4 py-3 font-medium transition-colors whitespace-nowrap ${
                activeTab === "payment"
                  ? "text-foreground border-b-2 border-accent -mb-px"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Pagamento
            </button>
          </div>

          {/* Payment Tab */}
          {activeTab === "payment" && (
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-2">Configurar Métodos de Pagamento</h2>
                <p className="text-sm text-muted-foreground">Ative e configure os métodos de pagamento que você deseja aceitar</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {PAYMENT_PROVIDERS.map((provider) => {
                  const config = paymentConfigs?.find(c => c.provider === provider.id);
                  const isEnabled = config?.enabled === 1;

                  return (
                    <div key={provider.id} className="border border-border rounded-sm p-6 space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-foreground text-lg">{provider.name}</h3>
                          <p className="text-sm text-muted-foreground">{provider.description}</p>
                        </div>
                        <button
                          onClick={() => handleUpdatePaymentConfig(provider.id, !isEnabled)}
                          disabled={updatePaymentConfigMutation.isPending}
                          className={`px-3 py-1 rounded text-sm font-medium transition-all ${
                            isEnabled
                              ? "bg-accent text-black hover:bg-gray-400"
                              : "border border-border text-foreground hover:bg-muted"
                          }`}
                        >
                          {isEnabled ? "Ativo" : "Inativo"}
                        </button>
                      </div>

                      {isEnabled && (
                        <div className="space-y-3 pt-4 border-t border-border">
                          {provider.fields.map((field) => (
                            <div key={field}>
                              <label className="block text-xs font-medium text-foreground mb-1 uppercase tracking-wider">
                                {field === "apiKey" ? "Chave API" : field === "apiSecret" ? "Segredo API" : field}
                              </label>
                              <input
                                type="password"
                                placeholder={`Insira sua ${field === "apiKey" ? "chave API" : "chave secreta"}`}
                                value={paymentForm[`${provider.id}_${field}`] || ""}
                                onChange={(e) => setPaymentForm({ ...paymentForm, [`${provider.id}_${field}`]: e.target.value })}
                                className="w-full px-3 py-2 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent text-sm"
                              />
                            </div>
                          ))}

                          <a
                            href={provider.instructionUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-accent hover:underline"
                          >
                            Como obter as credenciais →
                          </a>

                          <button
                            onClick={() => handleUpdatePaymentConfig(provider.id, true)}
                            disabled={updatePaymentConfigMutation.isPending}
                            className="w-full py-2 bg-accent text-black font-medium rounded-sm hover:bg-gray-400 transition-all disabled:opacity-50 text-sm"
                          >
                            {updatePaymentConfigMutation.isPending ? "Salvando..." : "Salvar Credenciais"}
                          </button>
                        </div>
                      )}

                      {!isEnabled && (
                        <p className="text-xs text-muted-foreground italic">
                          Clique em "Ativo" para configurar este método de pagamento
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Products Tab */}
          {activeTab === "products" && (
            <div className="space-y-8">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-foreground">Gerenciar Produtos</h2>
                <button
                  onClick={() => {
                    setShowForm(!showForm);
                    if (showForm) {
                      setEditingId(null);
                      setProductForm({ name: "", description: "", price: "", stock: "", collectionId: "", imageUrl: "" });
                    }
                  }}
                  className="btn-premium-dark text-sm flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  {editingId ? "Cancelar Edição" : "Novo Produto"}
                </button>
              </div>

              {/* Add/Edit Product Form */}
              {showForm && (
                <div className="border border-border rounded-sm p-8 bg-card space-y-6">
                  <h3 className="text-xl font-bold text-foreground">{editingId ? "Editar Produto" : "Adicionar Novo Produto"}</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Nome</label>
                      <input
                        type="text"
                        placeholder="Nome do produto"
                        value={productForm.name}
                        onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                        className="w-full px-4 py-2 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Descrição</label>
                      <textarea
                        placeholder="Descrição do produto"
                        value={productForm.description}
                        onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                        className="w-full px-4 py-2 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent"
                        rows={4}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Preço (R$)</label>
                        <input
                          type="number"
                          placeholder="0.00"
                          value={productForm.price}
                          onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                          className="w-full px-4 py-2 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Estoque</label>
                        <input
                          type="number"
                          placeholder="0"
                          value={productForm.stock}
                          onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                          className="w-full px-4 py-2 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Coleção (opcional)</label>
                      <select
                        value={productForm.collectionId}
                        onChange={(e) => setProductForm({ ...productForm, collectionId: e.target.value })}
                        className="w-full px-4 py-2 bg-muted border border-border rounded-sm text-foreground focus:outline-none focus:border-accent"
                      >
                        <option value="">Selecione uma coleção</option>
                        {collections?.map((col) => (
                          <option key={col.id} value={col.id}>
                            {col.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Imagem do Produto</label>
                      <div className="flex gap-4 items-center">
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploadingImage}
                          className="px-4 py-2 border border-border text-foreground font-medium rounded-sm hover:bg-muted transition-all disabled:opacity-50 flex items-center gap-2"
                        >
                          <Upload className="w-4 h-4" />
                          {uploadingImage ? "Enviando..." : "Selecionar Imagem"}
                        </button>
                        {productForm.imageUrl && (
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-16 bg-muted rounded-sm overflow-hidden">
                              <img src={productForm.imageUrl} alt="preview" className="w-full h-full object-cover" />
                            </div>
                            <button
                              onClick={() => setProductForm({ ...productForm, imageUrl: "" })}
                              className="p-1 hover:bg-muted rounded transition-colors"
                            >
                              <X className="w-4 h-4 text-muted-foreground" />
                            </button>
                          </div>
                        )}
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, false)}
                        className="hidden"
                      />
                    </div>
                    <div className="flex gap-4">
                      <button
                        onClick={handleSaveProduct}
                        disabled={createProductMutation.isPending || updateProductMutation.isPending}
                        className="flex-1 py-2 bg-accent text-black font-medium rounded-sm hover:bg-gray-400 transition-all disabled:opacity-50"
                      >
                        {createProductMutation.isPending || updateProductMutation.isPending ? "Salvando..." : (editingId ? "Atualizar Produto" : "Salvar Produto")}
                      </button>
                      <button
                        onClick={() => {
                          setShowForm(false);
                          setEditingId(null);
                          setProductForm({ name: "", description: "", price: "", stock: "", collectionId: "", imageUrl: "" });
                        }}
                        className="flex-1 py-2 border border-border text-foreground font-medium rounded-sm hover:bg-muted transition-all"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Products List */}
              <div className="space-y-4">
                {products && products.length > 0 ? (
                  products.map((product) => (
                    <div key={product.id} className="border border-border rounded-sm p-6 flex justify-between items-center">
                      <div className="flex gap-4 flex-1">
                        {product.imageUrl && (
                          <div className="w-20 h-20 bg-muted rounded-sm overflow-hidden flex-shrink-0">
                            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                          </div>
                        )}
                        <div>
                          <h3 className="font-semibold text-foreground">{product.name}</h3>
                          <p className="text-sm text-muted-foreground">R$ {(product.price / 100).toFixed(2)} • Estoque: {product.stock}</p>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{product.description}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditProduct(product)}
                          className="p-2 hover:bg-muted rounded transition-colors"
                        >
                          <Edit2 className="w-4 h-4 text-muted-foreground" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product.id)}
                          disabled={deleteProductMutation.isPending}
                          className="p-2 hover:bg-muted rounded transition-colors disabled:opacity-50"
                        >
                          <Trash2 className="w-4 h-4 text-muted-foreground" />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground py-8">Nenhum produto cadastrado</p>
                )}
              </div>
            </div>
          )}

          {/* Collections Tab */}
          {activeTab === "collections" && (
            <div className="space-y-8">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-foreground">Gerenciar Coleções</h2>
                <button
                  onClick={() => {
                    setShowForm(!showForm);
                    if (showForm) {
                      setEditingId(null);
                      setCollectionForm({ name: "", description: "", imageUrl: "" });
                    }
                  }}
                  className="btn-premium-dark text-sm flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  {editingId ? "Cancelar Edição" : "Nova Coleção"}
                </button>
              </div>

              {/* Add/Edit Collection Form */}
              {showForm && (
                <div className="border border-border rounded-sm p-8 bg-card space-y-6">
                  <h3 className="text-xl font-bold text-foreground">{editingId ? "Editar Coleção" : "Adicionar Nova Coleção"}</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Nome</label>
                      <input
                        type="text"
                        placeholder="Nome da coleção"
                        value={collectionForm.name}
                        onChange={(e) => setCollectionForm({ ...collectionForm, name: e.target.value })}
                        className="w-full px-4 py-2 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Descrição</label>
                      <textarea
                        placeholder="Descrição da coleção"
                        value={collectionForm.description}
                        onChange={(e) => setCollectionForm({ ...collectionForm, description: e.target.value })}
                        className="w-full px-4 py-2 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent"
                        rows={4}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Imagem da Coleção</label>
                      <div className="flex gap-4 items-center">
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploadingImage}
                          className="px-4 py-2 border border-border text-foreground font-medium rounded-sm hover:bg-muted transition-all disabled:opacity-50 flex items-center gap-2"
                        >
                          <Upload className="w-4 h-4" />
                          {uploadingImage ? "Enviando..." : "Selecionar Imagem"}
                        </button>
                        {collectionForm.imageUrl && (
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-16 bg-muted rounded-sm overflow-hidden">
                              <img src={collectionForm.imageUrl} alt="preview" className="w-full h-full object-cover" />
                            </div>
                            <button
                              onClick={() => setCollectionForm({ ...collectionForm, imageUrl: "" })}
                              className="p-1 hover:bg-muted rounded transition-colors"
                            >
                              <X className="w-4 h-4 text-muted-foreground" />
                            </button>
                          </div>
                        )}
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, true)}
                        className="hidden"
                      />
                    </div>
                    <div className="flex gap-4">
                      <button
                        onClick={handleSaveCollection}
                        disabled={createCollectionMutation.isPending || updateCollectionMutation.isPending}
                        className="flex-1 py-2 bg-accent text-black font-medium rounded-sm hover:bg-gray-400 transition-all disabled:opacity-50"
                      >
                        {createCollectionMutation.isPending || updateCollectionMutation.isPending ? "Salvando..." : (editingId ? "Atualizar Coleção" : "Salvar Coleção")}
                      </button>
                      <button
                        onClick={() => {
                          setShowForm(false);
                          setEditingId(null);
                          setCollectionForm({ name: "", description: "", imageUrl: "" });
                        }}
                        className="flex-1 py-2 border border-border text-foreground font-medium rounded-sm hover:bg-muted transition-all"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Collections List */}
              <div className="space-y-4">
                {collections && collections.length > 0 ? (
                  collections.map((collection) => (
                    <div key={collection.id} className="border border-border rounded-sm p-6 flex justify-between items-center">
                      <div className="flex gap-4 flex-1">
                        {collection.imageUrl && (
                          <div className="w-20 h-20 bg-muted rounded-sm overflow-hidden flex-shrink-0">
                            <img src={collection.imageUrl} alt={collection.name} className="w-full h-full object-cover" />
                          </div>
                        )}
                        <div>
                          <h3 className="font-semibold text-foreground">{collection.name}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2">{collection.description}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditCollection(collection)}
                          className="p-2 hover:bg-muted rounded transition-colors"
                        >
                          <Edit2 className="w-4 h-4 text-muted-foreground" />
                        </button>
                        <button
                          onClick={() => handleDeleteCollection(collection.id)}
                          disabled={deleteCollectionMutation.isPending}
                          className="p-2 hover:bg-muted rounded transition-colors disabled:opacity-50"
                        >
                          <Trash2 className="w-4 h-4 text-muted-foreground" />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground py-8">Nenhuma coleção cadastrada</p>
                )}
              </div>
            </div>
          )}

          {/* Featured Tab */}
          {activeTab === "featured" && (
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-2">Produtos em Destaque</h2>
                <p className="text-sm text-muted-foreground">Escolha quais produtos aparecem em destaque na homepage</p>
              </div>
              <FeaturedProductsAdmin />
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
