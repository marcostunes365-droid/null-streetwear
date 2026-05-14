import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { ArrowLeft } from "lucide-react";

export default function About() {
  const { user } = useAuth();
  const { data: aboutData, isLoading } = trpc.cms.about.get.useQuery();
  const updateAboutMutation = trpc.cms.about.update.useMutation();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    title: aboutData?.title || "Sobre Nüll",
    subtitle: aboutData?.subtitle || "",
    content: aboutData?.content || "",
    imageUrl: aboutData?.imageUrl || "",
  });

  const handleSave = async () => {
    try {
      await updateAboutMutation.mutateAsync(formData);
      setIsEditing(false);
    } catch (error) {
      console.error("Erro ao salvar:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navigation />
        <div className="container pt-32 pb-20 text-center">
          <p className="text-muted-foreground">Carregando...</p>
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
          <div className="mb-16">
            <a href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
              <ArrowLeft className="w-4 h-4" />
              Voltar para Home
            </a>
            
            {isEditing && user?.role === "admin" ? (
              <div className="space-y-6">
                <div>
                  <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">Título</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-3 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">Subtítulo</label>
                  <textarea
                    value={formData.subtitle}
                    onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">Conteúdo</label>
                  <textarea
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    rows={8}
                    className="w-full px-4 py-3 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">URL da Imagem</label>
                  <input
                    type="text"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    className="w-full px-4 py-3 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent"
                  />
                </div>
                <div className="flex gap-4">
                  <button
                    onClick={handleSave}
                    disabled={updateAboutMutation.isPending}
                    className="px-6 py-3 bg-accent text-black font-semibold rounded-sm hover:bg-gray-400 transition-all disabled:opacity-50"
                  >
                    {updateAboutMutation.isPending ? "Salvando..." : "Salvar"}
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-6 py-3 border border-border text-foreground rounded-sm hover:border-accent transition-all"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
                  {formData.title}
                </h1>
                {formData.subtitle && (
                  <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-8">
                    {formData.subtitle}
                  </p>
                )}
                {user?.role === "admin" && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="px-4 py-2 text-sm border border-border text-foreground rounded hover:border-accent transition-all"
                  >
                    Editar
                  </button>
                )}
              </>
            )}
          </div>

          {/* Content */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Text */}
            <div className="space-y-6">
              {formData.content && (
                <div className="prose prose-invert max-w-none">
                  {formData.content.split("\n").map((paragraph, i) => (
                    <p key={i} className="text-base text-muted-foreground leading-relaxed mb-4">
                      {paragraph}
                    </p>
                  ))}
                </div>
              )}
            </div>

            {/* Image */}
            {formData.imageUrl && (
              <div className="aspect-square bg-muted rounded-sm overflow-hidden flex items-center justify-center">
                <img
                  src={formData.imageUrl}
                  alt="Sobre Nüll"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
