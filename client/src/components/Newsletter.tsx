import { useState } from "react";
import { Mail } from "lucide-react";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubmitted(true);
      setEmail("");
      setTimeout(() => setSubmitted(false), 3000);
    }
  };

  return (
    <section className="py-20 md:py-24 bg-background border-t border-border fade-in">
      <div className="container">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-4">Newsletter</p>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Fique por Dentro
          </h2>
          <p className="text-sm md:text-base text-muted-foreground mb-8">
            Receba notificações sobre novas coleções, campanhas exclusivas e eventos especiais.
          </p>

          {/* Newsletter Form */}
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="w-full px-4 py-3 bg-muted border border-border rounded-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent transition-colors text-sm"
                required
              />
              <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-transparent border border-gray-500 text-foreground text-sm font-medium rounded-sm hover:bg-gray-500 hover:text-black transition-all duration-300 active:scale-95"
            >
              {submitted ? "✓ Enviado" : "Inscrever"}
            </button>
          </form>

          <p className="text-xs text-muted-foreground mt-4">
            Respeitamos sua privacidade. Sem spam, apenas conteúdo exclusivo.
          </p>
        </div>
      </div>
    </section>
  );
}
