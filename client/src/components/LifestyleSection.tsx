export default function LifestyleSection() {
  return (
    <section className="py-24 md:py-32 bg-background border-t border-border fade-in">
      <div className="container">
        {/* Header */}
        <div className="mb-16">
          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-4">Lifestyle</p>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground">
            Mais que Roupas. Uma Filosofia.
          </h2>
        </div>

        {/* Asymmetric Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {/* Large featured item */}
          <div className="md:col-span-2 md:row-span-2">
            <div className="aspect-square md:aspect-auto md:h-96 bg-gradient-to-br from-gray-800 via-gray-900 to-black rounded-sm overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <div className="w-full h-full flex items-center justify-center">
                <p className="text-muted-foreground text-sm">Imagem Editorial Principal</p>
              </div>
            </div>
          </div>

          {/* Top right small items */}
          <div className="space-y-6 md:space-y-8">
            <div className="aspect-square bg-gradient-to-br from-gray-800 to-black rounded-sm flex items-center justify-center">
              <p className="text-muted-foreground text-sm">Imagem 1</p>
            </div>
            <div className="aspect-square bg-gradient-to-br from-gray-900 to-black rounded-sm flex items-center justify-center">
              <p className="text-muted-foreground text-sm">Imagem 2</p>
            </div>
          </div>

          {/* Bottom right text */}
          <div className="space-y-4 md:col-span-1 md:row-span-1">
            <h3 className="text-xl md:text-2xl font-bold text-foreground">
              Comunidade de Criadores
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Nüll é mais que uma marca—é um movimento. Somos uma comunidade de indivíduos que entendem que estilo é expressão pessoal.
            </p>
            <button className="text-sm font-medium text-accent hover:text-foreground transition-colors">
              Conheça a Comunidade →
            </button>
          </div>
        </div>

        {/* Bottom CTA Section */}
        <div className="mt-20 md:mt-24 pt-16 md:pt-20 border-t border-border">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-4">Sustentabilidade</p>
              <h3 className="text-lg font-semibold text-foreground mb-2">Responsabilidade</h3>
              <p className="text-sm text-muted-foreground">
                Cada peça é produzida com consciência ambiental e práticas éticas.
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-4">Inovação</p>
              <h3 className="text-lg font-semibold text-foreground mb-2">Design Futuro</h3>
              <p className="text-sm text-muted-foreground">
                Exploramos constantemente novas técnicas e materiais inovadores.
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-4">Comunidade</p>
              <h3 className="text-lg font-semibold text-foreground mb-2">Conexão</h3>
              <p className="text-sm text-muted-foreground">
                Conectamos pessoas que compartilham visão e autenticidade.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
