// Texto que passa da altura do componente: recolhido com fade, abre com animação curta
// (ui-ux.md, seção 9). Vai para src/components/ui/ e é o único jeito de recolher texto no projeto.
// A classe recolhivel vem do tema.css; a seta, da biblioteca de ícones do DESIGN.md.
//
//   <Recolhivel linhas={4} className="text-corpo">{atendimento.observacao}</Recolhivel>
import { ChevronDown } from "lucide-react";
import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  /** Linhas visíveis quando recolhido. */
  linhas?: number;
  /** A classe de texto do conteúdo (text-corpo...): a altura conta as linhas dela. */
  className?: string;
  /** O que o botão diz, de preferência o que vai aparecer: "Ver as 12 observações". */
  mais?: string;
};

export function Recolhivel({ children, linhas = 6, className = "", mais = "Mostrar mais" }: Props) {
  const id = useId();
  const bloco = useRef<HTMLDivElement>(null);
  const conteudo = useRef<HTMLDivElement>(null);
  const [passa, setPassa] = useState(false);
  const [aberto, setAberto] = useState(false);
  const recolhido = passa && !aberto;

  // Só recolhe se sobrarem mais de duas linhas escondidas: para mostrar uma linha, o botão custa mais.
  // ponytail: com SSR, o primeiro quadro mostra o texto inteiro e depois recolhe; se o CLS da tela
  // subir, renderize recolhido no servidor e deixe a medida abrir.
  useLayoutEffect(() => {
    const el = conteudo.current!;
    const observador = new ResizeObserver(() => {
      const linha = parseFloat(getComputedStyle(bloco.current!).lineHeight);
      setPassa(el.offsetHeight > (linhas + 2) * linha);
    });
    observador.observe(el);
    return () => observador.disconnect();
  }, [linhas]);

  const alternar = () => {
    // Ao recolher, quem estava lendo o fim do bloco volta para o começo dele, não para o meio de outro.
    if (aberto && bloco.current!.getBoundingClientRect().top < 0) bloco.current!.scrollIntoView({ block: "start" });
    setAberto(!aberto);
  };

  return (
    <div className="relative flex flex-col items-start gap-2">
      <div
        id={id}
        ref={bloco}
        data-recolhivel=""
        data-recolhido={recolhido ? "" : undefined}
        style={{ "--linhas": linhas } as CSSProperties}
        className={`recolhivel self-stretch ${className}`}
        // O Tab chegou a um link escondido: o navegador rolou o bloco por dentro (WCAG 2.4.11).
        onScroll={(e) => {
          if (!recolhido) return;
          e.currentTarget.scrollTop = 0;
          setAberto(true);
        }}
      >
        <div ref={conteudo}>{children}</div>
      </div>
      {passa && (
        <button
          type="button"
          aria-expanded={aberto}
          aria-controls={id}
          onClick={alternar}
          className="group inline-flex items-center gap-1 py-1 text-rotulo font-semibold text-destaque hover:underline"
        >
          {aberto ? "Mostrar menos" : mais}
          <ChevronDown aria-hidden className="size-4 duration-200 motion-safe:transition-transform group-aria-expanded:rotate-180" />
        </button>
      )}
    </div>
  );
}
