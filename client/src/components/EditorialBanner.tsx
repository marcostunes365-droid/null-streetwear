export default function EditorialBanner() {
  return (
    <section className="py-24 md:py-32 bg-background border-t border-border fade-in">
      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
          {/* Left: Visual */}
          <div className="relative aspect-square md:aspect-auto md:h-96 bg-gradient-to-br from-gray-800 via-gray-900 to-black rounded-sm overflow-hidden order-2 md:order-1">
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="text-muted-foreground text-sm">Imagem Editorial</p>
            </div>
          </div>

          {/* Right: Content */}
          <div className="space-y-8 order-1 md:order-2">
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-4">Nova Campanha</p>
              <h2 className="text-4xl md:text-5xl font-bold text-foreground leading-tight">
                Onde o Minimalismo Encontra a Atitude.
              </h2>
            </div>

            <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
              Nossa última coleção é um manifesto visual. Cada peça conta uma história de rebeldia sofisticada, de design que sussurra em vez de gritar, de qualidade que fala por si.
            </p>

            <ul className="space-y-4">
              <li className="flex items-start gap-4">
                <span className="text-accent font-bold text-lg mt-1">—</span>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Design Editorial</h3>
                  <p className="text-sm text-muted-foreground">Inspirado em revistas de moda de alta costura</p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <span className="text-accent font-bold text-lg mt-1">—</span>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Materiais Premium</h3>
                  <p className="text-sm text-muted-foreground">Selecionados de fornecedores europeus</p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <span className="text-accent font-bold text-lg mt-1">—</span>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Produção Limitada</h3>
                  <p className="text-sm text-muted-foreground">Exclusividade garantida para cada coleção</p>
                </div>
              </li>
            </ul>

            <button className="btn-premium-dark">
              Explorar Campanha
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
