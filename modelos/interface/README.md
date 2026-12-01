# Modelos de interface

Os arquivos que o `ui-ux.md` usa. Feitos para Tailwind 4.3, ESLint 9, Playwright 1.63 e
`@google/design.md` 0.4.0. Ao implantar, mostre cada regra falhando num exemplo ruim e passando no
bom. A skill `/confianca:design` (instalação no README da raiz) copia e ajusta estes arquivos por
você.

| Arquivo | Para quê | Vai para |
|---|---|---|
| `DESIGN.md` | A direção visual: tokens em YAML e intenção em texto. Exemplo preenchido; troque tudo | Raiz do projeto |
| `checar-design.mjs` | Faz o CI barrar erro e contraste abaixo do AA no DESIGN.md | `scripts/` |
| `tema.css` | Tema do Tailwind v4 sem a paleta padrão, com os tokens do DESIGN.md e a classe `recolhivel` | `src/` (o caminho do CSS principal) |
| `recolhivel.tsx` | O componente que recolhe texto que passa da altura, com fade e "Mostrar mais" | `src/components/ui/` |
| `eslint.web.mjs` | Lint de interface para React na web | Junte ao `eslint.config` do projeto |
| `stylelint.interface.json` | Lint dos arquivos `.css`: cor solta, animação de layout, fonte em `px` | Junte ao `.stylelintrc` do projeto |
| `interface.spec.ts` | Larguras, alvos de toque, axe, contorno de campo com 3:1, dica no foco dos botões só com ícone, texto que não some com o espaçamento da WCAG 1.4.12, bloco recolhido e regressão visual das telas-chave | `tests/` do Playwright |
| `telas.mjs` | Gera a grade de telas (largura × tema) para o PR | `scripts/` |
| `inventario.mjs` | Mede quantas cores, fontes, espaços, raios, sombras, ícones e textos cortados a interface tem de fato; com `--comparar`, reprova se algum número subir | `scripts/` |
| `tema.ts` | Os tokens em código para React Native, com tipos | `src/` |
| `eslint.mobile.mjs` | Lint de interface para React Native, inclusive área segura e teclado pelas bibliotecas certas | Junte ao `eslint.config` do projeto |

## Comandos

```bash
# Web
npm i -D eslint-plugin-better-tailwindcss eslint-plugin-jsx-a11y typescript-eslint stylelint
npm i -D @playwright/test @axe-core/playwright

# React Native
npm i -D eslint-plugin-react-native typescript-eslint
npx expo install react-native-safe-area-context react-native-keyboard-controller react-native-reanimated

# DESIGN.md (no CI e no hook pós-edição, quando o arquivo mudar)
npx -p @google/design.md@0.4.0 designmd lint --format json DESIGN.md | node scripts/checar-design.mjs

# Grade de telas, com o app rodando
node scripts/telas.mjs http://127.0.0.1:3000

# Inventário: linha de base, e depois a trava no CI
node scripts/inventario.mjs http://127.0.0.1:3000 / /agenda --salvar docs/design/inventario.json
node scripts/inventario.mjs http://127.0.0.1:3000 / /agenda --comparar docs/design/inventario.json
```

## Ao adaptar

- **Caminhos:** os modelos supõem `src/tema.css` e `src/tema.ts`. Ajuste o `entryPoint` no
  `eslint.web.mjs`, o `ignores` no `eslint.mobile.mjs` e o `overrides` do stylelint.
- **Projeto que já usa a paleta padrão:** o reset do `tema.css` quebra todas as classes antigas
  de uma vez. Primeiro mapeie as classes atuais para os tokens; depois migre uma pasta por PR, com
  o `no-unknown-classes` como aviso até a migração acabar.
- **DESIGN.md e tema andam juntos:** o CLI 0.4.0 não exporta tokens agrupados (`light`, `dark`)
  para o Tailwind e ignora o bloco `motion`. O tema é escrito à mão; quem muda um, muda o outro no
  mesmo PR.
- **Dicas:** o teste de dica supõe um `Tooltip` que abre no foco e usa `role="tooltip"` (o do Base
  UI e o do Radix fazem isso). Botão só com ícone que dispensa a dica (dentro de um grupo que já
  tem rótulo visível, por exemplo) leva `data-sem-dica="motivo"`: o teste continua exigindo o
  `aria-label`, mas não a dica. Quem aprova a exceção é o humano.
- **Texto cortado:** o teste de espaçamento reprova toda caixa com `overflow` escondido cujo
  texto não cabe, fora do `Recolhivel`. Reticências numa linha que leva a um detalhe (o texto
  inteiro está lá) levam `data-cortado="motivo"`, e quem aprova a exceção é o humano. Num projeto
  existente, comece pelo número do inventário e trave para não subir.
- **Recolhivel:** usa a seta do `lucide-react`; troque pelo ícone da biblioteca do DESIGN.md. A
  animação da altura usa `interpolate-size`, que só o Chrome e o Edge têm no fim de 2026: nos
  outros, o bloco abre na hora.
- **Regressão visual:** a primeira execução do `toHaveScreenshot` cria a referência e falha. Gere
  as referências no mesmo sistema operacional do CI, porque as fontes são renderizadas de modo
  diferente em cada um.
- **Bibliotecas:** as que os modelos citam são sugestões. Se o projeto já tem uma para o mesmo
  papel, fica a do projeto (`ui-ux.md`, "Bibliotecas: primeiro a do projeto"). No
  `eslint.web.mjs`, troque a constante `ICONES` e tire a escolhida da lista `OUTROS_ICONES`; no
  `eslint.mobile.mjs`, troque `ANIMACAO`, `AREA_SEGURA` e `TECLADO`. O `npx expo install` acima
  é só para o que o projeto ainda não tem.
- **Inventário:** ele lê os estilos que o navegador calculou, nas larguras 390 e 1440. `margin:
  auto` fica de fora (é centralização, não espaço). Os números servem para comparar o projeto com
  ele mesmo ao longo do tempo, não com outros projetos.
- **Fontes:** o exemplo usa a Atkinson Hyperlegible Next. Carregue a fonte do seu DESIGN.md (no
  React Native, pelo `expo-font`) e use no `tema.ts` o nome com que ela foi carregada.
