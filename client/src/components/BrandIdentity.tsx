export default function BrandIdentity() {
  return (
    <section className="py-24 md:py-32 bg-background border-t border-border fade-in">
      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-20 items-center">
          {/* Left: Text */}
          <div className="space-y-8">
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-4">Sobre Nüll</p>
              <h2 className="text-4xl md:text-5xl font-bold text-foreground leading-tight">
                Luxo moderno encontra a cultura underground.
              </h2>
            </div>

            <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
              Nüll não é apenas streetwear. É uma declaração de independência estilística. Cada peça é criada com precisão editorial, materiais premium e uma atenção obsessiva aos detalhes que separam o bom do extraordinário.
            </p>

            <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
              Somos para aqueles que entendem que verdadeiro luxo é invisível. Não gritamos. Sussurramos com autoridade.
            </p>

            <div className="pt-8 space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-2">Exclusividade</h3>
                <p className="text-sm text-muted-foreground">Coleções limitadas que definem tendências, não as seguem.</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-2">Qualidade</h3>
                <p className="text-sm text-muted-foreground">Materiais premium e confecção impecável em cada detalhe.</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-2">Comunidade</h3>
                <p className="text-sm text-muted-foreground">Uma tribo de indivíduos que compartilham visão e autenticidade.</p>
              </div>
            </div>
          </div>

          {/* Right: Visual */}
          <div className="relative h-96 md:h-full min-h-96 bg-gradient-to-br from-gray-800 via-gray-900 to-black rounded-sm overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-6xl font-bold text-foreground/20 mb-4">Nüll</div>
                <p className="text-sm text-muted-foreground/50">Espaço para imagem editorial</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
