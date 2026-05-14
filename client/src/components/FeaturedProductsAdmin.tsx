import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { X } from "lucide-react";

export default function FeaturedProductsAdmin() {
  const { data: allProducts } = trpc.products.list.useQuery();
  const { data: featuredProducts, refetch } = trpc.cms.featured.list.useQuery();
  const addFeaturedMutation = trpc.cms.featured.add.useMutation();
  const removeFeaturedMutation = trpc.cms.featured.remove.useMutation();

  const [selectedProduct, setSelectedProduct] = useState<number | null>(null);

  const handleAddFeatured = async () => {
    if (!selectedProduct) return;
    try {
      await addFeaturedMutation.mutateAsync({ productId: selectedProduct });
      await refetch();
      setSelectedProduct(null);
      toast.success("Produto adicionado aos destaques!");
    } catch (error) {
      toast.error("Erro ao adicionar produto");
    }
  };

  const handleRemoveFeatured = async (productId: number) => {
    try {
      await removeFeaturedMutation.mutateAsync({ productId });
      await refetch();
      toast.success("Produto removido dos destaques!");
    } catch (error) {
      toast.error("Erro ao remover produto");
    }
  };

  const availableProducts = allProducts?.filter(
    (p) => !featuredProducts?.some((f) => f.productId === p.id)
  ) || [];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">Adicionar Produto em Destaque</h3>
        <div className="flex gap-2">
          <select
            value={selectedProduct || ""}
            onChange={(e) => setSelectedProduct(Number(e.target.value) || null)}
            className="flex-1 px-4 py-2 bg-muted border border-border rounded-sm text-foreground focus:outline-none focus:border-accent"
          >
            <option value="">Selecione um produto...</option>
            {availableProducts.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>
          <button
            onClick={handleAddFeatured}
            disabled={!selectedProduct || addFeaturedMutation.isPending}
            className="px-6 py-2 bg-accent text-black font-semibold rounded-sm hover:bg-gray-400 transition-all disabled:opacity-50"
          >
            Adicionar
          </button>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">Produtos em Destaque ({featuredProducts?.length || 0})</h3>
        <div className="space-y-2">
          {featuredProducts && featuredProducts.length > 0 ? (
            featuredProducts.map((featured) => {
              const product = allProducts?.find((p) => p.id === featured.productId);
              return (
                <div
                  key={featured.productId}
                  className="flex items-center justify-between p-3 bg-muted border border-border rounded-sm"
                >
                  <div>
                    <p className="font-medium">{product?.name}</p>
                    <p className="text-sm text-muted-foreground">R$ {product?.price.toFixed(2)}</p>
                  </div>
                  <button
                    onClick={() => handleRemoveFeatured(featured.productId)}
                    disabled={removeFeaturedMutation.isPending}
                    className="p-2 hover:bg-background rounded transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          ) : (
            <p className="text-sm text-muted-foreground">Nenhum produto em destaque</p>
          )}
        </div>
      </div>
    </div>
  );
}
