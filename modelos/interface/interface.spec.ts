// Testes de interface que não dependem de gosto: largura, alvo de toque, acessibilidade, texto
// que não some e, só nas telas-chave, regressão visual.
// npm i -D @playwright/test @axe-core/playwright   (baseURL e webServer no playwright.config)
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Telas-chave: as mesmas do feature map (Fase 6.3). Comece com 3 a 5.
const TELAS = [
  { nome: "inicio", rota: "/" },
  { nome: "agenda", rota: "/agenda" },
];
// Regressão visual só onde a aparência importa e muda pouco. Atualizar a referência
// (--update-snapshots) é mudar teste: o PR fica amarelo e diz o porquê.
const REGRESSAO = ["inicio"];
const LARGURAS = [320, 390, 768, 1024, 1440];
// Os mínimos da WCAG 1.4.12: com eles, nenhum texto pode sumir nem se sobrepor.
const ESPACAMENTO_WCAG = `* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
p { margin-block-end: 2em !important; }`;

for (const { nome, rota } of TELAS) {
  test.describe(nome, () => {
    for (const largura of LARGURAS) {
      test(`${largura}px: nada rola para o lado e todo alvo tem 24 × 24 px`, async ({ page }) => {
        await page.setViewportSize({ width: largura, height: 900 });
        await page.goto(rota);

        const sobra = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(sobra, "a página rola para o lado (WCAG 1.4.10)").toBeLessThanOrEqual(0);

        const pequenos = await page.$$eval(
          'a[href], button, input:not([type="hidden"]), select, textarea, [role="button"], [tabindex]:not([tabindex="-1"])',
          (elementos) =>
            elementos
              .filter((el) => {
                const estilo = getComputedStyle(el);
                // Link no meio do texto é exceção da WCAG 2.5.8. Outra exceção precisa de
                // data-alvo-pequeno="motivo", e quem aprova é o humano.
                if (estilo.display === "inline" || el.hasAttribute("data-alvo-pequeno")) return false;
                // Rádio e checkbox ligados a um <label>: o alvo é o rótulo inteiro (clicar no texto marca).
                const rotulo = el.matches('input[type="checkbox"], input[type="radio"]')
                  ? el.closest("label") ?? (el.id ? document.querySelector(`label[for="${el.id}"]`) : null)
                  : null;
                const r = (rotulo ?? el).getBoundingClientRect();
                const visivel = r.width > 0 && r.height > 0 && estilo.visibility !== "hidden";
                return visivel && (r.width < 24 || r.height < 24);
              })
              .map((el) => el.outerHTML.slice(0, 80)),
        );
        expect(pequenos, "alvos menores que 24 × 24 px (WCAG 2.5.8)").toEqual([]);
      });
    }

    for (const tema of ["light", "dark"] as const) {
      test(`tema ${tema}: sem violação grave de acessibilidade`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: tema });
        await page.goto(rota);
        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        const graves = violations
          .filter((v) => v.impact === "serious" || v.impact === "critical")
          .map((v) => `${v.id}: ${v.help} (${v.nodes.length}x)`);
        expect(graves).toEqual([]);
      });

      test(`tema ${tema}: todo campo tem contorno de 3:1 (WCAG 1.4.11)`, async ({ page }) => {
        // Borda macia, sim; campo invisível, não. O axe não confere este critério.
        await page.emulateMedia({ colorScheme: tema });
        await page.goto(rota);
        const fracos = await page.evaluate(contornosFracos);
        expect(fracos, "campos cujo contorno e cujo fundo têm menos de 3:1 contra o redor").toEqual([]);
      });
    }

    test("botão só com ícone tem nome e mostra a dica no foco; Esc fecha (WCAG 1.4.13)", async ({ page }) => {
      await page.goto(rota);
      const problemas: string[] = [];
      for (const alvo of await page.locator('button, a[href], [role="button"]').all()) {
        if (!(await alvo.isVisible()) || (await alvo.innerText()).trim()) continue;
        const resumo = (await alvo.evaluate((el) => el.outerHTML)).slice(0, 70);
        const rotulo = ((await alvo.getAttribute("aria-label")) ?? "").trim();
        if (!rotulo) { problemas.push(`${resumo}: sem aria-label`); continue; }
        // Exceção à dica (nunca ao nome) leva data-sem-dica="motivo", e quem aprova é o humano.
        if (await alvo.getAttribute("data-sem-dica")) continue;
        await alvo.focus();
        const dica = page.locator('[role="tooltip"]').filter({ hasText: rotulo }).first();
        try {
          await dica.waitFor({ state: "visible", timeout: 1500 });
        } catch {
          problemas.push(`${resumo}: a dica não aparece no foco do teclado`);
          continue;
        }
        await page.keyboard.press("Escape");
        if (await dica.isVisible()) problemas.push(`${resumo}: Esc não fecha a dica`);
      }
      expect(problemas).toEqual([]);
    });

    for (const largura of [390, 1440]) {
      test(`${largura}px: nenhum texto some com o espaçamento da WCAG 1.4.12`, async ({ page }) => {
        await page.setViewportSize({ width: largura, height: 900 });
        await page.goto(rota);
        await page.addStyleTag({ content: ESPACAMENTO_WCAG });
        const cortados = await page.evaluate(textosCortados);
        expect(cortados, "texto cortado sem jeito de ler: deixe quebrar ou use o Recolhivel (ui-ux.md, seção 9)").toEqual([]);
      });
    }

    test("bloco recolhido: botão só quando há o que mostrar, abre inteiro e abre no foco", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" }); // abre na hora, sem esperar a animação
      await page.goto(rota);
      const corta = (el: Element) => el.scrollHeight > el.clientHeight + 1;
      const problemas: string[] = [];
      for (const bloco of await page.locator("[data-recolhivel]").all()) {
        const resumo = (await bloco.evaluate((el) => el.outerHTML)).slice(0, 70);
        const botao = page.locator(`[aria-controls="${await bloco.getAttribute("id")}"]`);
        if ((await botao.count()) === 0) {
          if (await bloco.evaluate(corta)) problemas.push(`${resumo}: cortado e sem botão`);
          continue;
        }
        if ((await botao.getAttribute("aria-expanded")) !== "false") { problemas.push(`${resumo}: começa aberto`); continue; }
        if (!(await bloco.evaluate(corta))) problemas.push(`${resumo}: botão sem nada escondido para mostrar`);
        await botao.click();
        if ((await botao.getAttribute("aria-expanded")) !== "true") problemas.push(`${resumo}: o botão não diz que abriu`);
        if (await bloco.evaluate(corta)) problemas.push(`${resumo}: aberto, ainda corta o texto`);
        await botao.click();
        // O foco num link da parte escondida abre o bloco (WCAG 2.4.11).
        const escondido = bloco.locator("a[href], button, input, select, textarea, [tabindex]:not([tabindex='-1'])").last();
        if (await escondido.count()) {
          await escondido.focus();
          try {
            await expect(botao).toHaveAttribute("aria-expanded", "true", { timeout: 1000 });
          } catch {
            problemas.push(`${resumo}: o foco num trecho escondido não abre o bloco`);
          }
        }
      }
      expect(problemas).toEqual([]);
    });

    if (REGRESSAO.includes(nome)) {
      for (const largura of [390, 1440]) {
        test(`${largura}px: igual à referência`, async ({ page }) => {
          // A primeira execução cria a referência. Gere-a no mesmo sistema do CI.
          await page.setViewportSize({ width: largura, height: 900 });
          await page.emulateMedia({ reducedMotion: "reduce" });
          await page.goto(rota);
          await expect(page).toHaveScreenshot(`${nome}-${largura}.png`, { fullPage: true });
        });
      }
    }
  });
}

// Roda dentro da página. Texto cortado: caixa com overflow escondido e conteúdo maior que ela.
// O bloco do Recolhivel tem o próprio botão; reticências que o humano aprovou (o texto inteiro
// está no detalhe) levam data-cortado="motivo".
function textosCortados() {
  const cortados: string[] = [];
  for (const el of document.querySelectorAll<HTMLElement>("body *")) {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (r.width <= 1 || r.height <= 1 || s.visibility === "hidden") continue; // invisível ou só para leitor de tela
    const sobraY = /hidden|clip/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1;
    const sobraX = /hidden|clip/.test(s.overflowX) && el.scrollWidth > el.clientWidth + 1;
    if (!(sobraY || sobraX) || !el.innerText.trim()) continue;
    if (el.closest("[data-recolhivel], [data-cortado]")) continue;
    cortados.push(el.outerHTML.slice(0, 80));
  }
  return cortados;
}

// Roda dentro da página. Um canvas de 1 px faz a mistura das cores (inclusive oklch e
// transparência) do jeito que o navegador pinta; depois é a conta de contraste da WCAG.
function contornosFracos() {
  const tela = document.createElement("canvas");
  tela.width = tela.height = 1;
  const ctx = tela.getContext("2d", { willReadFrequently: true })!;
  const pintar = (camadas: string[]) => {
    ctx.clearRect(0, 0, 1, 1);
    for (const cor of ["#fff", ...camadas]) { ctx.fillStyle = cor; ctx.fillRect(0, 0, 1, 1); }
    return Array.from(ctx.getImageData(0, 0, 1, 1).data.slice(0, 3));
  };
  const luminancia = (rgb: number[]) => {
    const [r, g, b] = rgb.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const razao = (a: number[], b: number[]) => {
    const [x, y] = [luminancia(a), luminancia(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
  };
  const fundos = (el: Element | null) => {
    const camadas: string[] = [];
    for (let e = el; e; e = e.parentElement) {
      const cor = getComputedStyle(e).backgroundColor;
      if (cor !== "rgba(0, 0, 0, 0)") camadas.unshift(cor);
    }
    return camadas;
  };
  const campos = document.querySelectorAll<HTMLElement>(
    'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]), select, textarea',
  );
  const fracos: string[] = [];
  for (const campo of campos) {
    const r = campo.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const s = getComputedStyle(campo);
    const redor = fundos(campo.parentElement);
    const corRedor = pintar(redor);
    const corCampo = pintar([...redor, s.backgroundColor]);
    let melhor = razao(corCampo, corRedor);
    for (const lado of ["Top", "Right", "Bottom", "Left"]) {
      if (parseFloat(s.getPropertyValue(`border-${lado.toLowerCase()}-width`)) <= 0) continue;
      const borda = pintar([...redor, s.getPropertyValue(`border-${lado.toLowerCase()}-color`)]);
      melhor = Math.max(melhor, razao(borda, corRedor));
    }
    if (melhor < 3) fracos.push(`${campo.outerHTML.slice(0, 70)} → ${melhor.toFixed(2)}:1`);
  }
  return fracos;
}
