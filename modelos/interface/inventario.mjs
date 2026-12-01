// Inventário de design: quantos valores diferentes a interface usa de verdade (estilos calculados
// pelo navegador, não o que está escrito no CSS). É o número de antes e de depois do tapa de design.
//
// Uso, com o app rodando:
//   node scripts/inventario.mjs http://127.0.0.1:3000 / /agenda /perfil
//   node scripts/inventario.mjs http://127.0.0.1:3000 / /agenda --salvar docs/design/inventario.json
//   node scripts/inventario.mjs http://127.0.0.1:3000 / /agenda --comparar docs/design/inventario.json
// Com --comparar, sai com erro se algum número subir: é a regra que fica no CI.
import { readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const args = process.argv.slice(2);
const opcao = (nome) => { const i = args.indexOf(nome); return i >= 0 ? args.splice(i, 2)[1] : null; };
const salvar = opcao("--salvar");
const comparar = opcao("--comparar");
const [base, ...rotas] = args;
if (!base || rotas.length === 0) {
  console.error("Uso: node inventario.mjs <url-base> <rota> [<rota>...] [--salvar arq.json] [--comparar arq.json]");
  process.exit(2);
}

const navegador = await chromium.launch();
const coletas = [];
for (const rota of rotas) {
  for (const largura of [390, 1440]) {
    const pagina = await navegador.newPage({ viewport: { width: largura, height: 900 } });
    await pagina.goto(base + rota);
    coletas.push(await pagina.evaluate(coletar));
    await pagina.close();
  }
}
await navegador.close();

// Roda dentro da página.
function coletar() {
  const visivel = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.opacity !== "0"; };
  const px = (v) => v.split(" ").filter((x) => x.endsWith("px") && parseFloat(x) !== 0).map((x) => `${Math.round(parseFloat(x) * 10) / 10}px`);
  const alvo = (el) => (el.id ? `#${el.id}` : `${el.tagName.toLowerCase()}.${[...el.classList].join(".")}`);
  const out = { cores: [], fundos: [], bordas: [], tamanhos: [], familias: [], pesos: [], espacos: [], raios: [], sombras: [], camadas: [], duracoes: [], icones: [], rolagens: [], listasLongas: [], cortados: [] };
  for (const el of document.querySelectorAll("body *")) {
    if (!visivel(el)) continue;
    const s = getComputedStyle(el);
    const temTexto = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (temTexto) {
      out.cores.push(s.color);
      out.tamanhos.push(s.fontSize);
      out.familias.push(s.fontFamily.split(",")[0].replace(/["']/g, "").trim());
      out.pesos.push(s.fontWeight);
    }
    if (s.backgroundColor !== "rgba(0, 0, 0, 0)") out.fundos.push(s.backgroundColor);
    for (const lado of ["Top", "Right", "Bottom", "Left"]) if (parseFloat(s[`border${lado}Width`]) > 0) out.bordas.push(s[`border${lado}Color`]);
    for (const prop of ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft"]) out.espacos.push(...px(s[prop]));
    // margin: auto (centralizar, empurrar para o lado) não é uma escolha de espaço: fica de fora.
    const mapa = el.computedStyleMap?.();
    for (const [prop, css] of [["marginTop", "margin-top"], ["marginRight", "margin-right"], ["marginBottom", "margin-bottom"], ["marginLeft", "margin-left"]]) {
      if (mapa?.get(css)?.toString() === "auto") continue;
      out.espacos.push(...px(s[prop]));
    }
    if (s.display.includes("flex") || s.display.includes("grid")) { out.espacos.push(...px(s.rowGap)); out.espacos.push(...px(s.columnGap)); }
    out.raios.push(...px(s.borderTopLeftRadius));
    if (s.boxShadow !== "none") out.sombras.push(s.boxShadow);
    if (s.zIndex !== "auto" && s.position !== "static") out.camadas.push(s.zIndex);
    for (const d of s.transitionDuration.split(",")) if (parseFloat(d) > 0) out.duracoes.push(d.trim());
    if (el.tagName.toLowerCase() === "svg") { const r = el.getBoundingClientRect(); if (r.width <= 48) out.icones.push(`${Math.round(r.width)}x${Math.round(r.height)}`); }
    const rola = /(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1;
    if (rola) {
      const focavel = el.tabIndex >= 0 || el.querySelector("a[href], button, input, select, textarea, [tabindex]:not([tabindex='-1'])");
      out.rolagens.push({ alvo: alvo(el), teclado: Boolean(focavel), contem: s.overscrollBehaviorY === "contain" || s.overscrollBehaviorY === "none" });
    }
    // Texto cortado sem jeito de ler (ui-ux.md, seção 9). O Recolhivel e o data-cortado aprovado ficam de fora.
    const cortaY = /hidden|clip/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1;
    const cortaX = /hidden|clip/.test(s.overflowX) && el.scrollWidth > el.clientWidth + 1;
    if ((cortaY || cortaX) && el.getBoundingClientRect().width > 1 && el.innerText.trim() && !el.closest("[data-recolhivel], [data-cortado]")) out.cortados.push(alvo(el));
    if (/^(UL|OL|TBODY)$/.test(el.tagName) || el.getAttribute("role") === "list") {
      if (el.children.length > 50) out.listasLongas.push(`${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}: ${el.children.length} itens no DOM`);
    }
  }
  return out;
}

// Junta as coletas e conta.
const juntar = (chave) => coletas.flatMap((c) => c[chave]);
const contar = (valores) => { const m = new Map(); for (const v of valores) m.set(v, (m.get(v) ?? 0) + 1); return [...m.entries()].sort((a, b) => b[1] - a[1]); };
const metricas = {
  "Cores de texto": contar(juntar("cores")),
  "Cores de fundo": contar(juntar("fundos")),
  "Cores de borda": contar(juntar("bordas")),
  "Tamanhos de fonte": contar(juntar("tamanhos")),
  "Famílias de fonte": contar(juntar("familias")),
  "Pesos de fonte": contar(juntar("pesos")),
  "Espaços (padding, margin, gap)": contar(juntar("espacos")),
  "Raios": contar(juntar("raios")),
  "Sombras": contar(juntar("sombras")),
  "Camadas (z-index)": contar(juntar("camadas")),
  "Durações de transição": contar(juntar("duracoes")),
  "Tamanhos de ícone": contar(juntar("icones")),
};
const foraDaEscala = metricas["Espaços (padding, margin, gap)"].filter(([v]) => parseFloat(v) % 4 !== 0);
const rolagens = juntar("rolagens");
const rolagemSemTeclado = [...new Set(rolagens.filter((r) => !r.teclado).map((r) => r.alvo))];
const listas = [...new Set(juntar("listasLongas"))];
const cortados = [...new Set(juntar("cortados"))];

const resumo = Object.fromEntries(Object.entries(metricas).map(([k, v]) => [k, v.length]));
resumo["Espaços fora da escala de 4 px"] = foraDaEscala.length;
resumo["Rolagens sem acesso por teclado"] = rolagemSemTeclado.length;
resumo["Listas com mais de 50 itens no DOM"] = listas.length;
resumo["Textos cortados sem jeito de ler"] = cortados.length;

// Relatório em Markdown.
const linhas = [`# Inventário de design`, ``, `${rotas.join(", ")} em 390 e 1440 px.`, ``, `| Medida | Valores diferentes | Os mais usados |`, `|---|---|---|`];
for (const [nome, valores] of Object.entries(metricas)) {
  const top = valores.slice(0, 4).map(([v, n]) => `\`${String(v).slice(0, 42)}\` (${n})`).join(", ");
  linhas.push(`| ${nome} | ${valores.length} | ${top || "—"} |`);
}
linhas.push(``, `- Espaços fora da escala de 4 px: ${foraDaEscala.length ? foraDaEscala.slice(0, 8).map(([v, n]) => `${v} (${n})`).join(", ") : "nenhum"}`);
linhas.push(`- Áreas com rolagem própria: ${[...new Set(rolagens.map((r) => r.alvo))].join(", ") || "nenhuma"}`);
linhas.push(`- Rolagem sem acesso por teclado: ${rolagemSemTeclado.join(", ") || "nenhuma"}`);
linhas.push(`- Listas com mais de 50 itens no DOM (virtualizar ou paginar?): ${listas.join("; ") || "nenhuma"}`);
linhas.push(`- Textos cortados sem jeito de ler (deixar quebrar ou Recolhivel?): ${cortados.join(", ") || "nenhum"}`);
console.log(linhas.join("\n"));

if (salvar) { await writeFile(salvar, JSON.stringify(resumo, null, 2) + "\n"); console.log(`\nSalvo em ${salvar}.`); }
if (comparar) {
  const anterior = JSON.parse(await readFile(comparar, "utf8"));
  const pioras = Object.entries(resumo).filter(([k, v]) => k in anterior && v > anterior[k]).map(([k, v]) => `${k}: ${anterior[k]} → ${v}`);
  if (pioras.length) { console.error(`\nO inventário piorou:\n- ${pioras.join("\n- ")}\nUse um token existente ou proponha um novo no DESIGN.md.`); process.exit(1); }
  console.log(`\nNenhum número subiu em relação a ${comparar}.`);
}
