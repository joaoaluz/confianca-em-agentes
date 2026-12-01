# UI e UX: da tarefa à tela pronta

O playbook garante que o código funciona. Este arquivo leva uma tela da tarefa ao acabamento. Toda
tela começa por duas respostas: **o que quem usa precisa perceber primeiro, entender em seguida e
fazer por último**, e **que efeito a tela deve causar** (calma num balcão cheio, confiança num
pagamento, vontade de voltar num app de criação). O resto deste arquivo serve a essas duas
respostas.

O risco de deixar o agente decidir sozinho é a interface que funciona, mas que qualquer pessoa
reconhece como feita por IA: gradiente roxo, fonte Inter, três cards com ícone, tudo surgindo com
fade ao rolar. Nada disso está errado. O problema é que ninguém escolheu. A lista desses sinais
([seção 1](#1-os-sinais-de-feito-por-ia)) serve para criticar uma proposta concreta, não para
começar por ela.

Sem direção, o agente pega o padrão mais provável: a fonte de interface mais comum, a cor dos
exemplos que mais viu. Pedir "faça bonito" não resolve:

- **Proibir o clichê não cria estilo.** Tire o gradiente roxo e o agente pula para o próximo padrão
  provável: fundo creme com serifa e destaque terracota, fundo quase preto com verde-ácido, layout
  de jornal com filetes.
- **Adjetivo não é especificação.** "Elegante" e "limpo" viram uma coisa diferente a cada vez. O
  que vale é o mesmo do resto deste repo: a orientação dentro do repositório, junto do código, e
  lint onde a regra pode ser checada.

Daí a divisão deste arquivo. A máquina segura o que é regra: tokens, componentes, lint e testes de
tela. O gosto fica com você: escolher a direção, **conduzir** o agente ("mais ousado", "mais
quieto", "mais denso") e fazer o último passe.

Os modelos prontos (DESIGN.md, tema, lint, testes, inventário) estão em [`modelos/interface/`](modelos/interface/).
Um exemplo completo, da direção à verificação, está em
[`exemplos/credenciamento/`](exemplos/credenciamento/): uma ferramenta de balcão em que o agente
preenche o credenciamento seguindo uma norma real, e o atendente confere só as exceções.

## As camadas

A mesma ordem de preferência do playbook: eliminar no design, depois tipo, lint, teste e, por
último, texto.

| Camada | O que segura | Como |
|---|---|---|
| 1. Direção | O que esta interface é e o que não é | Você escolhe: referências, três palavras, o lugar ousado |
| 2. Tokens | Nenhum valor solto de cor, tipo, espaço, raio, sombra e movimento | `DESIGN.md` e um tema **sem a paleta padrão** |
| 3. Componentes | O mesmo botão em todo lugar, acessível de fábrica | A biblioteca do projeto; se não houver, shadcn/ui sobre Base UI ou Radix. No celular, os componentes nativos |
| 4. Lint | O agente não consegue usar o que está fora do sistema | `bg-indigo-500`, `text-[#333]`, `transition-all` e `h-screen` quebram o build |
| 5. Testes de tela | Larguras, alvos de toque, acessibilidade, estados, regressão, a tarefa principal | Playwright com axe, Storybook, Maestro |
| 6. Inventário | Quantas cores, fontes e espaços a interface usa de fato, e que o número não suba | `inventario.mjs` no CI |
| 7. Olho | Hierarquia, ritmo e gosto, que máquina nenhuma julga | Grade de screenshots revisada pelo avaliador e por você |

## Como usar

**O jeito mais fácil:** a skill `/confianca:design` (instalação no [README](README.md)). Ela faz os
passos abaixo com você, uma etapa por vez: olha o projeto, preenche o `DESIGN.md`, monta o tema,
o lint, os testes de tela e o inventário, e depois dá o tapa de design. Sem a skill, o caminho é
este:

1. **Projeto novo ou redesign:** comece pela [direção](#2-a-direção-o-que-só-você-decide) e
   escreva o `DESIGN.md` antes da primeira tela.
2. **Projeto existente:** faça o [tapa de design](#19-projeto-existente-o-tapa-de-design). Primeiro
   o inventário e a auditoria, que só leem; depois uma passada por PR, com os números de antes e
   de depois.
3. **Monte o sistema** com o [prompt de implantação](#implantar-o-sistema-de-interface): tokens,
   lint, testes de tela e a grade de evidências, uma etapa por vez.
4. **Em toda tela nova:** a spec diz os estados, as larguras e a tarefa principal; o agente entrega
   a grade de telas; você revisa a grade, não o JSX.

## Bibliotecas: primeiro a do projeto

As bibliotecas citadas neste arquivo (componentes, ícones, animação, listas, teclado, área segura)
são **sugestões** para quando o projeto ainda não tem uma. Antes de instalar qualquer uma, o agente
procura no `package.json` e no lockfile uma que já faça o mesmo papel, e diz o que achou:

- **Já existe uma:** use essa e ajuste os modelos a ela (a constante `ICONES` do `eslint.web.mjs`,
  as do `eslint.mobile.mjs`, o componente de dica do teste). Não entra uma segunda para o mesmo
  papel.
- **Existem duas para o mesmo papel:** fica a mais usada. Migrar a outra é uma passada do
  [tapa de design](#19-projeto-existente-o-tapa-de-design), num PR separado.
- **A que existe não cumpre a regra** (o teclado ainda cobre o campo, a dica não abre no foco):
  mostre o que falta e proponha a troca na spec. Não instale a outra por conta própria.
- **Não existe nenhuma:** use a sugestão, conferida como no
  [fundamento 11](fundamentos.md#11-dependências-inventadas): o pacote existe, é o que a
  documentação oficial recomenda e a versão combina com a do projeto. Dependência nova deixa o PR
  amarelo.

O que a plataforma depreciou ou o lint barra (o `SafeAreaView` do React Native, o atributo `title`
como dica) não conta como "a que já existe".

## Onde olhar: as referências

Não existe um "State of UI" único. O estado da arte se acompanha por papel, e cada fonte responde a
uma pergunta diferente. Quando duas discordam, vale a ordem da tabela: a de cima ganha. É a mesma
lógica do resto do repo: norma e evidência vêm antes do gosto.

| Ordem | Papel | Referência | Responde |
|---|---|---|---|
| 1 | Norma | [W3C WAI](https://www.w3.org/WAI/): a WCAG 2.2 e os padrões de componente ([ARIA APG](https://www.w3.org/WAI/ARIA/apg/)). No Brasil, a Lei Brasileira de Inclusão e o [Padrão Digital de Governo](https://www.gov.br/ds/) | O que é obrigatório |
| 2 | Evidência de usabilidade | [Nielsen Norman Group](https://www.nngroup.com/): heurísticas, artigos com pesquisa e o [State of UX](https://www.nngroup.com/articles/state-of-ux-2026/) anual. [Baymard Institute](https://baymard.com/): diretrizes de formulário, busca, lista e checkout, tiradas de teste com usuários. [GOV.UK Design System](https://design-system.service.gov.uk/): padrões testados com pessoas de verdade, abertos | O que funciona com gente de verdade |
| 3 | Convenção da plataforma | [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) e [Material 3](https://m3.material.io/) | O que a pessoa já espera no iPhone e no Android |
| 4 | O que a web suporta | [web.dev Baseline](https://web.dev/baseline) e o [MDN](https://developer.mozilla.org/); o [State of CSS](https://2026.stateofcss.com/) anual | O que dá para usar hoje sem quebrar |
| 5 | Ofício: bonito e fluido | [Web Interface Guidelines](https://vercel.com/design/guidelines) da Vercel; [Emil Kowalski](https://emilkowal.ski/ui/great-animations), em animação; [Refactoring UI](https://www.refactoringui.com/), em design visual para quem programa | Como fazer o detalhe bem feito |
| 6 | Repertório | Uma biblioteca de telas de apps reais ligada por MCP: [Mobbin](https://mobbin.com/) ou [Lazyweb](https://www.lazyweb.com/) (abaixo) | Como os bons produtos resolvem a mesma tela |
| 7 | Inspiração | Awwwards, Apple Design Awards | O que é possível, não o que é usável |

Se for para escolher uma por pergunta:
- **É usável?** Nielsen Norman Group.
- **É acessível?** WCAG.
- **Está bem acabado?** As Web Interface Guidelines da Vercel, que já vêm num `AGENTS.md` que o
  agente lê.

**A rotina:** a cada trimestre, leia o que saiu nos papéis 1 a 4 (o State of UX da NN/g sai em
janeiro; o State of CSS, no meio do ano) e pergunte: algo aqui muda o `DESIGN.md`, o lint ou o
`interface.spec.ts`? Se mudar, vira PR. Tendência que não vira regra não entra.

### Repertório de telas reais

Uma biblioteca de telas de apps reais ligada por MCP deixa o agente ver como outros produtos
resolvem a mesma tela ou o mesmo fluxo.

```bash
# Mobbin (plano pago): depois, /mcp e entre com a sua conta
claude mcp add --transport http --scope user mobbin https://api.mobbin.com/mcp

# Lazyweb (gratuito), sem conta
claude mcp add --transport http --scope user lazyweb https://www.lazyweb.com/mcp/public
```

Como usar:
- **Quando buscar:** tela ou fluxo novo, a direção de um produto e as passadas de controles,
  estados e listas do tapa de design. Ajuste pequeno não precisa.
- **De 3 a 5 apps, nunca 1.** O agente diz o **padrão em comum** e onde os apps divergem, e depois
  adapta ao `DESIGN.md` do projeto. Não copia a cara de um app específico.
- **Repertório não é evidência.** Mostra como os outros fazem, não prova que funciona. Se bater de
  frente com a WCAG, a NN/g ou o GOV.UK, ganham as fontes de cima.
- **Nenhum dado do projeto sai na busca.** "Formulário de cadastro com dependentes" pode; dado de
  cliente, nome do projeto e trecho de spec interna, não. Campo de contexto que a ferramenta pedir
  (objetivo, empresa) vai como `null`. Screenshot para buscar telas parecidas, só com dados
  fictícios.
- **Poucas telas por decisão:** cada imagem custa tokens.
- **Instalador de fora se lê antes de rodar** (fundamento 11).

**Sem MCP, para você navegar.** Os sites abaixo não têm MCP nem API. Você olha, escolhe e guarda
os prints em `docs/design/referencias/` (seção 2), e o agente trabalha a partir deles. O agente
não raspa site de referência: vários proíbem robôs.

| Preciso de | Onde |
|---|---|
| Fluxos de app mobile | Banani, organizado por fluxo, sem conta |
| Componentes de produto (tooltip, menu, barra lateral) em apps B2B, SaaS e desktop | Interface Index (parte grátis) |
| Micro-interações e animações | Design Spells |
| Paywall de app | A biblioteca de paywalls da Adapty |
| Onboarding de SaaS na web | Marbleflows |
| Landing page | Godly e Minimal Gallery; Landing.love para as animadas, com vídeo da página inteira |
| Apps da Ásia | Chamjo |

Na rotina trimestral, o que saiu do ar sai da tabela.

---

## 1. Os sinais de "feito por IA"

Nenhum destes é proibido. São padrões, não escolhas, e aparecem em todo projeto, qualquer que seja o
assunto. Se a direção pedir um deles, use. Use a lista na crítica, quando já existe uma tela para
discutir: ela aponta o que ninguém escolheu, mas não diz o que a tela deve ser.

**Cor e superfície**

| Sinal | Troque por |
|---|---|
| Gradiente roxo ou azul, brilho (*glow*) como destaque | Uma cor de destaque por tela, escolhida pelo assunto do produto |
| Vidro fosco (`backdrop-blur`) em tudo | Profundidade por tons de superfície; vidro só onde a plataforma usa (Liquid Glass, pelo componente nativo) |
| A mesma sombra cinza e o mesmo raio em tudo | Dois ou três níveis de elevação; raio aninhado (o de dentro menor ou igual ao de fora) ([seção 11](#11-acabamento-quando-falta-css)) |
| O contrário: tudo chapado, nada parece clicável ("falta CSS") | Acabamento: botão sobe, campo afunda, estados em tudo que se toca ([seção 11](#11-acabamento-quando-falta-css)) |
| Creme com serifa e terracota; quase preto com verde-ácido; layout de jornal com filetes | O mesmo critério: só se o assunto pedir |
| Modo escuro com as cores invertidas | Superfícies próprias para o escuro (mais claras quanto mais elevadas) e contraste conferido de novo |

**Tipografia**

| Sinal | Troque por |
|---|---|
| Inter, Roboto ou a fonte do sistema, num peso só | Uma ou duas famílias escolhidas pelo produto; escala de tipos; dois ou três pesos com função |
| A mesma entrelinha em tudo; tamanho em `px` | Entrelinha que cai quando o tamanho sobe; tamanhos em `rem` ([seção 8](#tipografia-escala-entrelinha-e-fonte)) |
| Uma palavra do título em outra cor, itálico ou gradiente | Hierarquia por tamanho e peso |
| Rótulo em CAIXA ALTA espaçada acima de todo título | Rótulo só quando informa algo (categoria, etapa) |
| Numeração 01, 02, 03 sem sequência real | Numerar só passo, ranking ou linha do tempo |
| "→" no fim de todo botão; metadados como "A · B · C" | O botão diz a ação; metadado é frase ou tabela |

**Layout**

| Sinal | Troque por |
|---|---|
| Hero centralizado, três cards de features, depoimentos, CTA | Abrir com o que é mais característico do produto: a tela real, um número, uma demonstração |
| Tudo dentro de card, e todos os cards iguais | Card só para item independente ou clicável; o resto é texto, lista ou tabela |
| O mesmo espaçamento em tudo (`gap-4` em toda parte) | Escala de espaço com ritmo: perto o que é relacionado, longe o que não é |
| Emoji como ícone; ícones de bibliotecas misturadas | Uma biblioteca, um traço, um tamanho por contexto ([seção 10](#10-ícones-vida-com-função)) |
| Um ícone num quadrado colorido em cima de todo card ou título | Ícone onde ajuda a reconhecer (navegação, ação, status), sempre com texto junto |
| Lista sem fim na página, ou caixa com barra de rolagem vazia | Rolagem com motivo, busca acima da lista longa, paginação ou "Carregar mais" ([seção 9](#9-listas-e-rolagem)) |
| Texto comprido cortado sem aviso, ou rolagem dentro do cartão | Deixar quebrar; se passar da altura do componente, recolher com fade e "Mostrar mais" ([seção 9](#conteúdo-que-passa-da-altura-recolher-e-expandir)) |

**Movimento**

| Sinal | Troque por |
|---|---|
| Cada seção entra com fade e deslize ao rolar; todo card cresce no hover | Um momento orquestrado só, e movimento que responde à ação da pessoa |
| Animação em atalho de teclado e no que se usa o dia todo | Nada de animação no que se repete muito |
| `transition: all`, `ease-in`, menu com 500 ms | A tabela da [seção 12](#12-movimento) |

**Texto**

| Sinal | Troque por |
|---|---|
| "Desbloqueie o poder de…", "Potencialize", "Experiência perfeita" | O que o produto faz, com as palavras de quem usa |
| Botão "Enviar" | O verbo da ação: "Salvar alterações", "Marcar horário" |
| "Ops! Algo deu errado 😢" | O que aconteceu e como resolver, sem pedir desculpa |

**Estados, o sinal mais forte de todos.** A tela só existe no caminho feliz, com o nome curto, a
lista com três itens e a internet rápida. Falta o carregando, o vazio, o erro, o texto longo e o
sem conexão. A [seção 15](#15-estados) trata disso.

**Controle errado para a escolha.** Um select para escolher entre "Sim" e "Não", um calendário
para a data de nascimento, uma chave liga-desliga num formulário com botão "Salvar". A
[seção 7](#7-escolher-o-controle-certo) mostra qual usar em cada caso.

---

## 2. A direção: o que só você decide

A direção é a parte em que o seu gosto entra. Ela cabe numa página e responde a cinco perguntas:

1. **Assunto, público e tarefa:** o que é o produto, para quem, e qual o trabalho principal de
   cada tela.
2. **Referências reais:** três produtos ou objetos que você admira, de preferência de fora do seu
   segmento, e o que pegar de cada um ("a hierarquia de um bilhete de trem", "a densidade do
   painel X"). Guarde os prints em `docs/design/referencias/`.
3. **Três palavras e três anti-palavras:** "calma, precisa, acolhedora"; "não é corporativa,
   infantil nem tecnológica".
4. **O lugar ousado:** um único elemento memorável. O resto fica quieto. Antes de entregar, olhe
   de novo e tire um acessório.
5. **O piso de qualidade, que não se negocia:** funciona no celular, tem foco visível no teclado,
   respeita a redução de movimento e tem contraste suficiente.

O agente ajuda a explorar, mas a escolha é sua. Ferramentas de protótipo (Claude Design, Figma)
servem para ver opções; o que vale é o que vira `DESIGN.md` no repositório.

**Para aprovar a direção, veja a situação mais exigente, não a amostra de componentes.** A tela
principal com dados plausíveis e difíceis: nome comprido, documento vencido, pendências de
gravidades diferentes, lista longa. A amostra de componentes (paleta, tipos, botões) serve para a
inspeção técnica, não para decidir se a direção funciona.

### Prompt de direção

```text
Vamos definir a direção visual deste produto antes de qualquer tela. Não escreva código.

Contexto: <o que é o produto, para quem, a tarefa principal>. Referências que eu gosto:
<3 links ou prints, e o que gosto em cada um>.

0. Se houver uma biblioteca de telas reais ligada por MCP, busque de 3 a 5 apps que resolvem a
   tarefa principal. Diga o padrão em comum e onde eles divergem. Use como repertório, não como
   modelo: nenhuma direção copia um app específico. A busca não leva dados do projeto.

1. Proponha 3 direções diferentes. Para cada uma:
   - personalidade em 3 palavras e 3 anti-palavras;
   - paleta de 4 a 6 cores com nome, hex e papel (fundo, texto, destaque, erro...);
   - tipografia: família(s), escala e pesos, com o motivo da escolha;
   - o lugar ousado: o único elemento memorável;
   - um wireframe em ASCII da tela principal, no celular e no computador.
2. Depois, diga qual das 3 é a mais genérica: a que você faria para qualquer produto parecido.
   Compare cada uma com os sinais de "feito por IA" da seção 1 do ui-ux.md e aponte onde caiu
   neles.
3. Espere eu escolher (ou misturar). Com a escolha, escreva o DESIGN.md no formato de
   modelos/interface/DESIGN.md e rode o lint dele. Não crie tela nenhuma nesta tarefa.
```

---

## 3. Fácil de usar: quem opera quer operar

Bonito sem usável é enfeite. A pergunta de cada tela é: quem está operando faz a tarefa principal
sem parar para pensar? Cada princípio vem com o que fazer e como conferir.

| Princípio | Na prática | Como conferir |
|---|---|---|
| **A tarefa principal à mão** | Uma ação principal por tela, num botão só, onde o olhar termina | Teste dos 5 segundos; teste de tarefa com orçamento (abaixo) |
| **Mostrar o que está acontecendo** | Toda ação responde em até 100 ms; esqueleto ao carregar; confirmação com o mesmo verbo ("Publicado") | INP; teste que clica e espera a resposta |
| **Reconhecer em vez de lembrar** | Opções à vista, rótulo sempre visível (placeholder não é rótulo), ícone com texto | axe (`label`); auditoria |
| **Convenção antes de invenção** (Lei de Jakob) | Faça como os sites e apps que a pessoa já usa: busca no topo, logo leva ao início, o voltar do sistema funciona, componente nativo no celular | Revisão: algum controle inventado? |
| **Prevenir o erro e deixar desfazer** | O controle certo (seção 7) evita erro; aceite formatos variados, como CPF com ou sem pontos (Lei de Postel); ação destrutiva com confirmação ou "Desfazer" | Testes de formulário com entradas variadas |
| **Menos escolhas de uma vez** (Lei de Hick) | Agrupe; mostre o avançado só quando pedirem; lista longa com busca | Contar ações visíveis por tela |
| **Alvo grande e perto** (Lei de Fitts) | A ação frequente é grande e fica perto da mão; no celular, na metade de baixo da tela | `interface.spec.ts`; teste no aparelho |
| **Rápido para quem usa todo dia** | Atalho nas ações frequentes, foco que segue o fluxo, Enter envia, "/" busca; nada de animação no que se repete | Teste de tarefa só com teclado |
| **Ajudar a sair do erro** | A mensagem diz o que houve e o que fazer, perto do campo, e o foco vai para o primeiro erro | Teste: enviar vazio e conferir o foco |
| **Caprichar no fim** (regra do pico e do fim) | As pessoas lembram do momento mais intenso e do final. A confirmação de uma tarefa importante merece cuidado | Rubrica (seção 18) |

Se a dúvida for qual percurso faz mais sentido, use o [roteiro de jornadas](jornadas-de-interface.md) para comparar duas alternativas antes de fixar o orçamento de passos.

**A regra que fica: o teste de tarefa.** Para cada tela-chave, a spec diz a tarefa principal e um
orçamento de passos. Um teste do Playwright faz a tarefa só com o teclado e reprova se ela não sair
ou se passar do orçamento. Assim a usabilidade não piora sem ninguém ver. No balcão de
credenciamento:

```js
const teclas = [];
const tecla = async (k) => { teclas.push(k); await page.keyboard.press(k); };
await tecla("/");                       // vai para a busca
await page.keyboard.type("111.444.777-35");
await tecla("Enter");                   // abre o atendimento; o foco vai para as pendências
await tecla("Tab"); await tecla("Enter"); // resolve a primeira; o foco segue para a próxima
await tecla("Tab"); await tecla("Enter"); // "Preencher": o foco vai para o campo
await page.keyboard.type("Não");
await tecla("Control+Enter");           // confirma e emite
expect(teclas.length).toBeLessThanOrEqual(8);
```

O teste cobra o que deixa o fluxo rápido: ao abrir um registro, o foco vai para o que falta; ao
resolver um item, vai para o próximo; a ação final tem atalho (`Ctrl+Enter`).

### Quando a dúvida é de uso: a jornada

Quando ninguém sabe qual caminho funciona melhor (por onde abrir o caso, como revisar antes de
enviar, onde mostrar a exceção), opinião não decide. A jornada leva a dúvida até uma regra que
fica:

| Etapa | O agente faz | Sai daqui |
|---|---|---|
| 1. Formular a dúvida | Diz quem usa, em que situação e qual decisão é difícil | Uma pergunta que se responde vendo alguém agir: "o atendente consegue explicar por que a categoria mudou, antes de emitir?" |
| 2. Pesquisar por tarefa | Busca percursos completos em produtos comparáveis e num domínio vizinho (para revisão por exceção, a conciliação financeira) | Para cada referência: a fonte, a sequência, o detalhe que guia a atenção e em que condição o padrão faria sentido aqui |
| 3. Comparar dois percursos | Prototipa só o trecho duvidoso, em duas versões com a mesma identidade, o mesmo texto e os mesmos dados | Duas alternativas clicáveis com uma diferença só, que possa explicar o resultado |
| 4. Observar | Prepara com a equipe uma sessão com pessoas do público: a tarefa, sem ensinar o caminho, e o que registrar (hesitação, erro, recuperação e como a pessoa explica a decisão) | Uma observação que confirma ou enfraquece a hipótese. Sessão ainda não feita fica registrada como pendente |
| 5. Proteger o aprendizado | Traduz a descoberta em critério de aceitação e automatiza o que pode regredir | Um teste. Exemplo: "ao voltar da revisão para corrigir um dado, os outros valores continuam preenchidos" |

**Onde procurar, por pergunta:**
- **Uma sequência inteira, da entrada à confirmação:** a biblioteca de telas reais (Mobbin ou
  Lazyweb).
- **Revisar respostas e voltar para corrigir uma delas:** o padrão
  [Check answers](https://design-system.service.gov.uk/patterns/check-answers/) do GOV.UK.
- **Dificuldade em campos e erros de formulário:** o
  [Baymard](https://baymard.com/learn/form-design), pesando o quanto o contexto de comércio
  eletrônico se parece com o do produto.

A pesquisa termina dizendo **qual decisão ela mudou**, na spec da tela. Pesquisa que não mudou
nenhuma decisão não entra na spec.

**Medir pelo ritmo da tarefa.** A medida de sucesso depende de quantas vezes a pessoa faz a tarefa:
- **Todo dia, várias vezes** (balcão, atendimento): resolução correta e retrabalho;
- **De vez em quando** (formulário de governo, cadastro): conclusão e acesso ao comprovante;
- **Criação** (editor, ferramenta de conteúdo): se a pessoa chega à primeira peça que acha útil e
  se volta para criar outra.

Melhorar o caminho de quem chega não pode piorar o de quem já sabe: o teste de tarefa com
orçamento de teclas continua valendo nas duas versões.

---

## 4. DESIGN.md: a direção num arquivo que o agente lê

O `DESIGN.md` é o contrato visual, na raiz do projeto. Ele usa o formato aberto que o Google criou
para o Stitch: **tokens em YAML** no topo (os valores exatos) e **texto** embaixo (a intenção, o que
fazer e o que não fazer). O formato ainda é alpha, então fixe a versão do pacote.

- **Lint com contraste:** `npx -p @google/design.md@0.4.0 designmd lint DESIGN.md` acusa referência
  quebrada e calcula o contraste de cada par de cores declarado nos componentes. Como o linter trata
  contraste baixo só como aviso, o [`checar-design.mjs`](modelos/interface/checar-design.mjs)
  transforma esse aviso em erro no CI.
- **Declare os pares que existem na tela:** cada combinação de fundo e texto vira um "componente"
  no YAML (`page`, `page-muted`, `card`, `button-primary`, as versões `-dark`…). Assim o contraste
  de todas elas é conferido, nos dois temas.
- **Títulos das seções em inglês** (`## Colors`, `## Typography`…): são os nomes que o formato e o
  linter reconhecem. O conteúdo fica em português.
- **Movimento numa tabela no texto; tema escrito à mão.** O CLI 0.4.0 ignora o bloco `motion` e
  não exporta tokens agrupados (`light`, `dark`) para o Tailwind. Quem muda o DESIGN.md muda o tema
  no mesmo PR.
- **Ele é lido sempre, não sob demanda.** Ponha no `AGENTS.md` (ou `CLAUDE.md`) uma linha: "Toda
  mudança de interface segue o DESIGN.md e usa só os tokens do tema."

O modelo preenchido, para um app de agendamento de fisioterapia, está em
[`modelos/interface/DESIGN.md`](modelos/interface/DESIGN.md). Troque tudo.

---

## 5. Tokens: nenhum valor solto

Token é o nome de uma decisão: `destaque` em vez de `#2F6F5E`, `md` em vez de `16`. O agente erra
menos quando só existe o nome, porque não tem número para inventar.

### Na web (Tailwind v4)

O passo que mais tira a cara de IA custa uma linha por escala: **apagar o tema padrão**.

```css
@import "tailwindcss";

@theme {
  --color-*: initial;   /* bg-indigo-500 deixa de existir */
  --font-*: initial;
  --radius-*: initial;
  --shadow-*: initial;
  --ease-*: initial;

  --font-texto: "Atkinson Hyperlegible Next", system-ui, sans-serif;
  --radius-m: 10px;
  --ease-saida: cubic-bezier(0.23, 1, 0.32, 1);
  /* ... o resto vem do DESIGN.md */
}

/* Cor por papel. O modo escuro troca o valor, não a classe. */
@theme inline {
  --color-superficie: var(--superficie);
  --color-texto: var(--texto);
  --color-destaque: var(--destaque);
}
```

Com isso, o lint `no-unknown-classes` (do `eslint-plugin-better-tailwindcss`) acusa qualquer classe
da paleta padrão, porque ela não existe mais. O `no-restricted-classes` cuida do resto, cada regra
com uma mensagem que ensina a correção:

| Barrado | Mensagem para o agente |
|---|---|
| `p-[13px]`, `text-[#333]`, `z-[999]` | Valor solto. Use um token ou proponha um token novo na spec |
| `transition-all` | Liste o que anima |
| `h-screen` | Use `h-dvh` (o autofix troca sozinho) |
| `ease-in` | Use `ease-saida` |
| `duration-700` | Fora da tabela: 100 a 300 ms; 400 só para gaveta e sheet |
| `transition-transform` sem `motion-safe:` | Movimento só para quem não pediu menos movimento (o autofix acrescenta) |
| `bg-linear-*`, `bg-radial-*` | Gradiente só se o DESIGN.md pedir |
| Cor em hex no TS/TSX | Use um token do tema |

A escala de espaço do Tailwind (múltiplos de 4 px) já é um sistema; o que sai dela é o valor
arbitrário, e esse o lint barra. Nos arquivos `.css`, o stylelint faz o mesmo papel: cor em hex fora
do tema, `transition: all` e animação de propriedade de layout. Tudo em
[`modelos/interface/`](modelos/interface/): `tema.css`, `eslint.web.mjs` e
`stylelint.interface.json`.

### No React Native

O mesmo princípio, com o TypeScript fazendo parte do trabalho. Os componentes recebem a **chave** do
token, não o número:

```ts
export const espaco = { xs: 4, sm: 8, md: 16, lg: 24, xl: 40 } as const;
export type Espaco = keyof typeof espaco;

function Pilha({ gap }: { gap: Espaco }) { /* ... */ }

<Pilha gap="md" />   // ok
<Pilha gap={13} />   // não compila
```

As cores ficam em dois objetos com o mesmo tipo (`const escuro: Cores`), então o tema escuro não
compila se faltar uma cor. O lint (`eslint.mobile.mjs`) barra cor em hex, `margin` e `padding`
numéricos, estilo inline, o `Animated` antigo e o `TouchableOpacity`. Modelo em
[`modelos/interface/tema.ts`](modelos/interface/tema.ts).

---

## 6. Componentes: o sistema pronto

- **Na web, a biblioteca de componentes do projeto.** Se não houver, a sugestão é o shadcn/ui: os
  componentes são copiados para dentro do repositório (`components/ui/`), então o código é seu e o
  agente pode ler. Por baixo, **Base UI** em projeto novo; o Radix continua suportado. O
  comportamento de teclado, foco e leitor de tela vem pronto: o agente nunca reconstrói isso à mão.
- **Um sistema de primitivos por tela.** Não misture Radix, Base UI e React Aria na mesma
  interação.
- **Componente do projeto primeiro.** Antes de criar, o agente procura em `components/ui/`.
  Componente novo entra lá, com uma história por estado.
- **No celular, use a plataforma.** O maior sinal de IA no app é parecer um site dentro do celular:
  barra de abas desenhada em JS imitando o iOS, sombra de web, modal centralizado onde a plataforma
  usa sheet, nenhum retorno tátil. As abas e a pilha nativas do Expo Router (`NativeTabs` e
  `Stack`) já ganham o Liquid Glass do iOS e o comportamento do Android sem uma linha a mais. Para
  controles nativos, há o `@expo/ui`, com componentes de SwiftUI e Jetpack Compose (confira no
  changelog do SDK o que já é estável).
- **Storybook como catálogo e como teste.** Cada componente tem uma história por estado. O addon
  de Vitest roda as histórias como testes, e o addon de acessibilidade passa o axe em cada uma.

---

## 7. Escolher o controle certo

Para combinar controles e dados em uma tela, consulte o [guia de dados e componentes](dados-e-componentes.md).

O agente tende a usar o controle que viu mais vezes, não o que a escolha pede. A tabela diz qual
usar.

| Situação | Use | Evite |
|---|---|---|
| Uma opção entre 2 e 5, todas importantes | **Rádio**, com as opções à vista (ou cartões de rádio, se cada opção precisa de uma frase) | Select, que esconde as opções |
| Uma opção entre 6 e 15 | Rádio, se couber; senão **select nativo** (no celular, a lista nativa ou um sheet) | Select customizado que quebra teclado e leitor de tela |
| Uma entre muitas (país, cidade, CNAE) | **Campo com busca** (combobox, autocompletar) | Select com 200 itens |
| Várias entre poucas | **Checkboxes** | Select múltiplo (ninguém sabe usar) |
| Filtros rápidos numa lista | **Chips** que ligam e desligam | Um formulário de filtros com botão "Aplicar" para um filtro só |
| Ver o mesmo conteúdo de outro jeito (lista ou mapa, dia ou semana) | **Controle segmentado** de 2 a 5 opções, com efeito na hora | Abas para coisas que não são páginas |
| Ligar e desligar com efeito na hora (configuração) | **Chave** (switch) | Chave num formulário com "Salvar": aí é checkbox |
| Aceitar ou marcar algo que vale quando enviar | **Checkbox** | Chave |
| Sim ou não com consequência | **Dois rádios** ("Sim", "Não") | Um checkbox, que não diz se a pessoa respondeu "não" ou só pulou |
| Valor aproximado num intervalo (volume, faixa de preço) | **Slider**, com o valor sempre à vista e, se a precisão importar, um campo de número junto | Slider para valor exato, como idade ou quantidade |
| Quantidade pequena (1 a 10) | **Stepper** (− 2 +) | Slider ou select |
| Data que a pessoa sabe (nascimento) | **Três campos** (dia, mês, ano) ou um campo com máscara | Calendário: navegar até 1985 é tortura |
| Data para agendar, perto de hoje | **Calendário** com os dias livres marcados | Três campos |
| CPF, CEP, cartão, códigos | **Campo de texto** com `inputmode="numeric"` | `type="number"`, que apaga o que não é número e muda com a roda do mouse |
| Ação que faz algo | **Botão** (`<button>`) | Link com cara de botão |
| Ir para outra página | **Link** (`<a>`) | Botão que navega, `div` com clique |

E três regras que valem para todo campo:
- **Rótulo sempre visível**, em cima do campo. Placeholder é só exemplo ("dd/mm/aaaa").
- **A largura do campo acompanha a resposta:** CEP curto, endereço comprido. O tamanho também
  orienta.
- **Pergunte de um jeito que precise de menos opções**, antes de pensar em select.

**A regra que fica:** o lint barra `type="number"` e `div` com clique; o axe acusa campo sem
rótulo; a auditoria procura select de poucas opções, chave em formulário com "Salvar" e calendário
em data de nascimento.

### Dicas: tooltip, texto de ajuda e toggletip

Onde a pessoa pode ficar em dúvida, a interface responde antes da pergunta. A dica certa depende
de quanto a informação pesa.

**Quando sempre pôr dica:**

| Situação | Use |
|---|---|
| Botão só com ícone | **Tooltip** com o nome da ação e o atalho, se houver: "Imprimir (Ctrl+P)". O nome é o mesmo do `aria-label` |
| Texto cortado com reticências | **Tooltip** com o texto inteiro. Melhor ainda: deixar o texto quebrar a linha |
| Campo com formato ou regra que não é óbvia | **Texto de ajuda visível**, entre o rótulo e o campo: "Com DDD, como está no documento" |
| Conceito que pede explicação ("dependente regular", "renda bruta") | **Toggletip**: um botão de informação (ícone com `aria-label`) que abre um popover no clique, com a explicação curta e, se precisar, o link para mais |
| Sigla (CNAE, NIS) | Por extenso na primeira vez que aparece na tela |
| Ação indisponível | Texto perto do botão dizendo o que falta. Botão `disabled` não recebe foco, então a dica nele não abre pelo teclado |

**O que nunca vai só no tooltip:** o que a pessoa precisa para acertar a tarefa. No toque não
existe hover, e muita gente nunca passa o mouse. Formato, regra, erro e consequência ficam
visíveis. Tooltip é rótulo curto, não manual.

**Como o tooltip se comporta** (WCAG 1.4.13):
- abre no hover **e** no foco do teclado;
- `Esc` fecha sem tirar o foco do lugar;
- o ponteiro pode ir até a dica sem que ela suma, e ela fica aberta enquanto o ponteiro ou o foco
  estiver ali, sem fechar sozinha num tempo;
- a primeira abre com um atraso curto (uns 500 ms), para não piscar quando o mouse só passa; as
  seguintes, no mesmo grupo (uma barra de ferramentas), abrem na hora;
- não cobre o alvo nem o que a pessoa está lendo ou digitando, e troca de lado quando falta
  espaço;
- uma linha, poucas palavras, sem link nem botão dentro. Precisou de conteúdo interativo? É
  toggletip;
- não repete o texto visível: botão com texto não precisa de tooltip, a não ser para mostrar o
  atalho;
- usa os tokens: superfície elevada, texto pequeno, sombra média, raio de campo, e no máximo um
  fade curto.

**Como fazer:**
- **Web:** o `Tooltip` e o `Popover` da biblioteca de componentes do projeto (sugestão: Base UI ou
  Radix, pelo shadcn/ui). Os bons já cuidam do foco, do `Esc`, do atraso, da posição e do
  `role="tooltip"`; se o do projeto não cuidar, o teste acusa. O botão leva `aria-label`.
- **Nunca o atributo `title` como dica:** não abre no teclado nem no toque, e cada leitor de tela
  lê de um jeito. O lint barra.
- **No celular (e no React Native) não existe tooltip.** Só com ícone, apenas as ações universais
  (fechar, voltar, buscar, menu), com `accessibilityLabel`. O resto leva texto. A explicação vai em
  texto de ajuda visível ou num botão de informação que abre um sheet. `accessibilityHint` diz o
  que acontece quando a ação não é óbvia ("Abre a lista de dependentes").

**A regra que fica:**
- o axe acusa botão sem nome (`button-name`);
- o lint barra `title` em elemento HTML (o `iframe` é a exceção: lá ele é o nome);
- o `interface.spec.ts` foca cada botão só com ícone e reprova se ele não tiver `aria-label`, se a
  dica não abrir no foco do teclado ou se o `Esc` não fechar;
- a rubrica (seção 18) pergunta onde a pessoa pode ficar em dúvida e se a dica está lá.

---

## 8. Espaço, tipografia e alinhamento

Para escolher a estrutura da tela pela tarefa, consulte o [guia de composição de telas](composicao-de-telas.md).

Espaço é o que agrupa, separa e dá ritmo. Sem regra, cada tela ganha um `p-[13px]` diferente.

- **Uma escala só,** em múltiplos de 4: 4, 8, 12, 16, 24, 32, 48 e 64 px.
- **Perto o que é junto, longe o que é separado.** O espaço entre grupos é pelo menos o dobro do
  espaço dentro do grupo. Por exemplo: rótulo e campo, 4 a 8 px; um campo e outro, 16 px; uma seção
  e outra, 32 px ou mais.
- **O título pertence ao que vem depois:** mais espaço em cima dele que embaixo (o dobro é um bom
  começo). Título equidistante do bloco de cima e do de baixo parece solto.
- **O mesmo padding em cada nível:**

| Nível | Padding |
|---|---|
| Página | 16 px no celular; 24 a 32 px no computador |
| Painel, cartão, modal | 16 a 24 px |
| Item de lista | 12 px na vertical, 16 px na horizontal |
| Botão e campo | 8 a 12 px na vertical, 12 a 16 px na horizontal |

- **Quem decide a distância é o pai.** Componente não tem margem externa: o pai usa `gap` no flex ou
  no grid. Margem no componente quebra quando ele muda de lugar. O lint barra margem em
  `components/ui/`.
- **Largura de leitura:** texto corrido com no máximo uns 70 caracteres por linha (`max-width:
  65ch`). Formulário numa coluna só.
- **Alinhamento:** uma borda esquerda por coluna; números alinhados à direita nas tabelas, com
  algarismos tabulares; rótulo em cima do campo.
- **Densidade:** escolha uma (confortável ou compacta) e mantenha. Ferramenta interna pode ser
  densa, mas o alvo de toque continua com 24 px no mínimo.
- **Duas armadilhas:**
  - filho de grid ou flex com conteúdo largo precisa de `min-width: 0` (ou coluna em
    `minmax(0, 1fr)`); senão a coluna cresce e a página rola para o lado;
  - o navegador põe margem própria em checkbox, rádio, `legend` e listas; zere essas margens, ou
    elas viram espaços fora da escala.

**A regra que fica:** o lint barra valor arbitrário e margem em componente; o `inventario.mjs` conta
quantos valores de espaço a interface usa de fato e quantos estão fora da escala, e no CI não deixa
o número subir.

### Tipografia: escala, entrelinha e fonte

A família e a escala vêm do `DESIGN.md` (seção 2). As regras abaixo valem para qualquer escolha.

- **Poucos tamanhos, numa escala.** De 4 a 6 tamanhos na interface toda, com uma razão constante
  entre eles: 1,2 a 1,25 em ferramenta densa, 1,333 em página de leitura. Cada tamanho tem nome de
  papel (`rotulo`, `corpo`, `titulo`, `destaque`), não de número.
- **Corpo com 16 px ou mais na web;** 17 a 18 px para público mais velho ou leitura longa. Nada
  abaixo de 12 px, nem a legenda. Interface densa encolhe o espaço, não a letra.
- **Tamanho em `rem`, nunca em `px`.** O `rem` acompanha o tamanho de letra que a pessoa escolheu
  no navegador; o `px` ignora essa escolha, e o texto não chega a 200% sem quebrar (WCAG 1.4.4).
- **A entrelinha cai quando o tamanho sobe:** 1,5 a 1,6 no corpo; 1,3 a 1,4 em rótulo e texto
  curto; 1,1 a 1,25 em título. Sempre sem unidade (`1.5`, não `24px`), para o filho herdar a
  proporção e não o número.
- **Dois ou três pesos, cada um com função:** texto, ênfase e título. Peso fino (300 ou menos) só
  em tamanho de destaque: em texto pequeno ele some, principalmente no tema escuro.
- **Medida:** de 45 a 75 caracteres por linha no texto corrido (`max-width: 65ch`, acima). Quanto
  maior a entrelinha, mais longa a linha pode ser.
- **Parágrafo se separa por espaço** (0,75 a 1 em), não por recuo nem por linha em branco.
- **Quebra de linha:** `text-wrap: balance` nos títulos (seção 11) e `text-wrap: pretty` nos
  parágrafos, que evita a palavra sozinha na última linha. O Firefox ainda ignora o `pretty`, e
  nada quebra por isso.
- **Palavra comprida em coluna estreita.** O português tem "credenciamento" e
  "responsabilidades"; e-mail, URL e número de protocolo não têm onde quebrar. Com
  `<html lang="pt-BR">`, use `hyphens: auto` no texto corrido de cartões e colunas estreitas, e
  `overflow-wrap: anywhere` no dado que alguém digitou (e-mail, URL, código). Sem isso, o texto
  estoura o cartão ou faz a página rolar para o lado.
- **Alinhamento ótico:** `text-box: trim-both cap alphabetic` corta o espaço que a fonte reserva
  acima e abaixo das letras. Com ele, o padding de botão, selo e etiqueta fica igual em cima e
  embaixo de verdade, e o texto alinha com o ícone. É Baseline desde agosto de 2026 (Firefox 154);
  em navegador antigo, nada muda.
- **Link no meio do texto é sublinhado:** só a cor não basta (WCAG 1.4.1). O
  `text-underline-offset` afasta o traço das letras.
- **Números:** algarismos tabulares onde se compara (seção 11); valores e datas no formato do
  Brasil (seção 17).

**Carregar a fonte** sem a tela pular e sem mandar dado de quem visita para fora:
- **Hospede a fonte no projeto** (`next/font`, Fontsource ou o arquivo em `public/`). Puxar da CDN
  do Google Fonts entrega o IP de cada visitante ao Google: em 2022, um tribunal de Munique
  condenou um site por isso, com base no GDPR. Com a fonte no projeto, a pergunta nem se coloca
  para a LGPD.
- **WOFF2, de preferência variável, só com os caracteres usados.** Uma fonte variável troca um
  arquivo por peso por um arquivo só; o subconjunto `latin` já tem os acentos do português.
- **`font-display: swap` e `preload` só da fonte do corpo** (seção 13).
- **Fallback com as medidas da fonte** (`size-adjust`, `ascent-override`): a fonte do sistema
  ocupa o mesmo espaço da escolhida, e a troca não empurra a tela (CLS). O `next/font` já faz isso;
  fora dele, o Fontaine ou o Capsize calculam os valores.

No React Native, a escala fica no `tema.ts`, com tamanho e entrelinha juntos em cada papel; a
fonte do sistema no tamanho máximo é assunto da seção 14.

**A regra que fica:**
- o reset `--text-*` do tema tira a escala padrão do Tailwind, e o lint barra `text-[15px]`;
- o stylelint barra `font-size` em `px` e entrelinha com unidade;
- o `inventario.mjs` já conta tamanhos, famílias e pesos: o número certo é o da escala (4 a 6
  tamanhos, 1 ou 2 famílias, 2 ou 3 pesos);
- o `interface.spec.ts` aplica o espaçamento de texto da WCAG 1.4.12 e reprova texto cortado
  ([seção 9](#conteúdo-que-passa-da-altura-recolher-e-expandir)).

---

## 9. Listas e rolagem

**A página é que rola.** Rolagem dentro de uma área só quando o contexto precisa ficar à vista:
painel lateral, conversa, tabela com cabeçalho fixo, corpo de modal. No celular, nunca uma
rolagem dentro de outra.

**Uma área com rolagem própria precisa de:**
- **altura definida:** `max-height`, ou `flex: 1` com `min-height: 0`; sem o `min-height: 0`, a
  lista cresce em vez de rolar;
- **`overflow-y: auto`**, nunca `scroll` (que mostra a barra vazia; o lint barra);
- **`overscroll-behavior: contain`**, para a rolagem não vazar para a página;
- **`scrollbar-gutter: stable`**, para o conteúdo não pular quando a barra aparece;
- **acesso pelo teclado:** se não houver nada focável dentro, `tabindex="0"` com um `aria-label`
  (o axe acusa);
- **um sinal de que tem mais:** o último item cortado no meio ou uma sombra na borda;
- **espaço no fim** (`padding-bottom`), para o último item não ficar embaixo de uma barra fixa;
- **`position: relative`**, para elementos absolutos de dentro não escaparem da rolagem e
  esticarem a página.

**Lista longa:**

| Situação | Use |
|---|---|
| Até uns 50 itens | Lista simples |
| Mais que isso | Virtualizar, com a biblioteca que o projeto já tiver. Sugestões: TanStack Virtual na web; FlashList v2 ou Legend List no React Native |
| A pessoa procura um item específico ou precisa voltar a ele | Paginação, com busca e filtro acima da lista |
| A pessoa só navega (feed, catálogo) | "Carregar mais" ou rolagem infinita; nunca rolagem infinita com rodapé |
| Mais de uns 15 itens | Busca ou filtro acima da lista |

Ao voltar para a lista, a pessoa volta para o mesmo lugar.

**Item de lista:**
- altura e padding iguais em todos os itens;
- a linha inteira clicável, que é o alvo grande;
- estados de passar o mouse, de selecionado e de foco;
- divisor ou espaço, não os dois;
- ação secundária no fim da linha ou num menu "…".

Cabeçalho fixo (`position: sticky`) em tabela e lista longa. Estados da lista: carregando (3 a 5
linhas de esqueleto), vazia, erro e "você viu tudo".

**Rolagem para o lado** (chips, carrossel, tabela no celular): mostre um pedaço do próximo item e
use `scroll-snap`. Não esconda a barra sem deixar outra pista. Tabela larga no celular: rolagem com
a primeira coluna fixa, ou cada linha vira um cartão.

**No React Native:**
- `FlatList` ou FlashList; nunca `ScrollView` com `.map` numa lista longa;
- o padding vai em `contentContainerStyle` (no `style`, ele corta o conteúdo);
- `keyboardShouldPersistTaps="handled"`;
- puxar para atualizar onde os dados mudam;
- a área segura de baixo no `contentContainerStyle`, para o último item passar acima da barra do
  sistema ([seção 14](#no-celular-o-teclado-e-as-barras-do-sistema-nunca-cobrem-a-interface)).

**A regra que fica:** o axe acusa área com rolagem sem acesso pelo teclado; o `inventario.mjs` lista
as áreas com rolagem própria e as listas com mais de 50 itens no DOM; o lint barra
`overflow-y-scroll`.

### Conteúdo que passa da altura: recolher e expandir

A observação de um atendimento, a descrição de um produto, um comentário numa lista: o componente
tem uma altura que serve para o caso comum, e o texto de verdade às vezes passa dela. Há três
jeitos errados de resolver: `overflow: hidden` corta o resto sem avisar; a rolagem dentro do
cartão vira rolagem dentro de rolagem; e `texto.slice(0, 200) + "…"` tira o resto também do leitor
de tela e da busca da página.

**Primeiro, escolha pelo conteúdo:**

| Situação | Use |
|---|---|
| O texto cabe quase sempre | Deixar a linha quebrar e o componente crescer. É o padrão |
| Linha de lista que leva a um detalhe (nome, assunto) | Reticências numa linha (`truncate`), com o texto inteiro no detalhe e numa dica ([seção 7](#dicas-tooltip-texto-de-ajuda-e-toggletip)) |
| Texto complementar mais comprido que o resto do componente | **Recolher com fade**, com o botão "Mostrar mais" (abaixo) |
| Blocos com título, que a pessoa abre por assunto ou procura com Ctrl+F (perguntas, cláusulas, itens da norma) | Acordeão: `<details>` ou o Collapsible da biblioteca, com várias seções abertas ao mesmo tempo |
| A pessoa precisa ler tudo para decidir | Nada recolhido |

**Nunca recolha** o que a pessoa precisa para acertar a tarefa: valor, prazo, erro, a pendência, o
que diferencia dois itens parecidos. Conteúdo escondido é lido menos, e é justamente por isso que
recolher serve só para o complementar.

**Como o bloco recolhido se comporta:**
- **Só recolhe o que passa de verdade.** O componente mede o conteúdo (`ResizeObserver`) e só
  recolhe se sobrarem mais de duas linhas escondidas. Para revelar uma linha, um botão custa mais
  que a própria linha.
- **A altura conta linhas, não pixels:** `calc(var(--linhas) * 1lh)`. O corte cai entre duas
  linhas e acompanha o tamanho da fonte e o zoom.
- **O fade diz "tem mais":** as duas últimas linhas visíveis esmaecem até sumir, com
  `mask-image`. A máscara apaga o próprio conteúdo, então funciona em qualquer fundo e nos dois
  temas. Uma camada com a cor do fundo por cima quebra no tema escuro, na superfície tingida e no
  hover da linha.
- **O controle é um `<button>`** logo abaixo do texto, com `aria-expanded` e `aria-controls`, e
  diz o que faz: "Mostrar mais" e "Mostrar menos", ou o que vai aparecer ("Ver as 12
  observações"). Clicar em qualquer ponto do bloco recolhido também abre, porque o `::after` do
  botão cobre o bloco: o alvo fica grande e continua sendo um botão só, na ordem do Tab. A seta do
  botão gira ao abrir ([seção 10](#10-ícones-vida-com-função)).
- **Abre com movimento curto:** a altura vai do recolhido até a do conteúdo em 200 a 300 ms, com
  `ease-saida`, e o fade sai no começo. É a exceção à regra de animar só `transform` e `opacity`
  ([seção 12](#12-movimento)), por isso vive numa classe do tema, `recolhivel`, e em nenhum outro
  lugar. Com a redução de movimento, abre na hora.
- **O foco nunca para num trecho escondido** (WCAG 2.4.11). O bloco usa `overflow: hidden`, não
  `clip`: quando o Tab chega a um link da parte recolhida, o navegador rola o bloco por dentro, e o
  componente abre ao perceber essa rolagem.
- **A busca da página acha, mas pode não mostrar.** O texto inteiro fica no DOM, então o Ctrl+F
  encontra a palavra, mas nada garante que o navegador abra o bloco para mostrá-la. Texto que a
  pessoa costuma procurar com Ctrl+F (norma, contrato, regulamento) não recolhe com prévia: vai num
  acordeão com `hidden="until-found"` (no Collapsible do Base UI, a opção `hiddenUntilFound`), que
  o navegador abre sozinho ao achar o texto. O Safari ainda trata esse valor como `hidden` comum: a
  seção continua abrindo no clique, só não abre pela busca.
- **"Mostrar menos" não deixa a pessoa perdida:** se o começo do bloco já saiu da tela, a página
  volta até ele ao recolher.
- **Quem abriu decide fechar.** Atualizar os dados não recolhe de novo o que a pessoa abriu, e
  abrir um bloco não fecha os outros.
- **Impressão mostra tudo:** no `@media print`, sem altura fixa e sem máscara.

**Na web,** a classe `recolhivel` está no [`tema.css`](modelos/interface/tema.css) e o componente,
pronto, em [`recolhivel.tsx`](modelos/interface/recolhivel.tsx). Ele vai para `components/ui/` e é
o único jeito de recolher texto no projeto:

```tsx
<Recolhivel linhas={4} className="text-corpo">
  <p>{atendimento.observacao}</p>
</Recolhivel>
```

A `className` leva a classe de texto do conteúdo, porque a altura conta as linhas dela.

**No React Native** não há `mask-image` nem `lh`. Meça as linhas uma vez sem limite
(`onTextLayout`, `nativeEvent.lines.length`) e só então aplique o `numberOfLines`; o botão
"Mostrar mais" tira o limite. O fade é um gradiente na cor da superfície do tema sobre as duas
últimas linhas, e a altura anima pelo Reanimated (`layout={LinearTransition}`), respeitando a
redução de movimento.

**A regra que fica:**
- o `interface.spec.ts` aplica o espaçamento de texto da WCAG 1.4.12 (entrelinha 1,5; letras
  0,12 em; palavras 0,16 em; 2 em depois de cada parágrafo) e reprova texto cortado sem jeito de ler: caixa com
  `overflow` escondido e conteúdo maior que ela, fora dos blocos `data-recolhivel`. Reticências que
  a pessoa aprovou (o texto inteiro está no detalhe) levam `data-cortado="motivo"`;
- o mesmo arquivo abre cada bloco recolhido: o botão só existe quando há o que mostrar, começa com
  `aria-expanded="false"`, abre o bloco inteiro, e o foco num link escondido também abre;
- o stylelint barra animação de altura (`height`, `block-size`, `grid-template-rows`) fora do tema;
- o `inventario.mjs` conta os textos cortados, e o número não pode subir.

---

## 10. Ícones: vida com função

Ícone dá vida e faz a pessoa reconhecer mais rápido, desde que tenha função. Quase nenhum ícone é
universal, então o texto fica visível junto, não só no hover.

**Onde ajudam:**
- na navegação, com o texto ao lado;
- nas ações frequentes, com texto; só ícone, apenas nos universais (fechar, buscar, menu, voltar),
  e mesmo assim com nome acessível e dica ([seção 7](#dicas-tooltip-texto-de-ajuda-e-toggletip));
- no status, junto da palavra e da cor (três sinais: um sozinho falha para alguém);
- no tipo de arquivo ou categoria;
- no estado vazio, como ilustração simples.

**Onde atrapalham:** um ícone num quadrado colorido em cima de todo card ou título, um ícone que
repete o texto ao lado sem acrescentar nada e um ícone que ninguém entende sem o rótulo.

**Um conjunto só:** mesma biblioteca, mesmo traço, mesmo estilo (contorno ou preenchido). Se o
projeto já usa uma, é essa; a tabela é para quando não há nenhuma. O lint barra a segunda
biblioteca e o emoji no lugar de ícone.

| Onde | Opções |
|---|---|
| Web | Lucide (a do shadcn/ui); Phosphor, com seis pesos, inclusive duotone, para mais personalidade; Tabler; Material Symbols, fonte variável com preenchimento e peso ajustáveis |
| iOS | SF Symbols, pelo `expo-symbols` |
| Android | Material Symbols |

**Tamanho, traço e cor:**
- 16 px junto de texto de 14 a 16 px;
- 20 px na navegação;
- 24 px na barra de abas do celular;
- traço proporcional ao peso da fonte;
- cor herdada do texto (`currentColor`); cor própria só quando o ícone carrega status;
- alinhamento ótico: o centro do ícone na altura do meio das letras minúsculas.

**Estado:** contorno quando inativo, preenchido quando selecionado (a aba ativa). É a convenção do
iOS e do Material, e dá vida com função.

**Ícone animado, com motivo:**
- o menu vira X;
- a seta gira ao abrir;
- o check se desenha ao concluir;
- o sino balança uma vez quando chega notificação.

Curto (200 a 400 ms), uma vez só, nunca em repetição infinita, e respeitando a redução de
movimento. Na web: CSS (`stroke-dashoffset` para desenhar o traço) ou Motion; Lottie ou Rive para
ilustrações maiores. No iOS, o `expo-symbols` tem os efeitos dos SF Symbols (`bounce`, `pulse`,
`scale`).

**Acessibilidade:** ícone decorativo leva `aria-hidden`; botão só com ícone leva `aria-label`; ícone
de status vem com texto.

**A regra que fica:**
- o lint de uma biblioteca só;
- o lint de emoji;
- o axe (botão sem nome);
- o `inventario.mjs`, que conta os tamanhos de ícone em uso (o ideal é 2 ou 3).

---

## 11. Acabamento: quando "falta CSS"

"Falta CSS" é o que muita gente diz de uma tela correta, mas crua: tudo chapado, nada parece
clicável, nada responde ao toque. Não falta enfeite, falta **acabamento**. A diferença está no
critério: o enfeite (seção 1) põe o mesmo efeito em tudo; o acabamento dá a cada elemento a
profundidade e a resposta que combinam com o papel dele.

### Antes do acabamento: o elemento sob medida e a composição

**Quando alguém disser "cadê o CSS?", pergunte qual elemento deste produto merece ser desenhado
sob medida.** Quase sempre há um objeto do domínio que a pessoa reconhece do mundo real: a
credencial num balcão de credenciamento, o ingresso numa bilheteria, o recibo num pagamento. Ele
ganha o tratamento especial (o formato do objeto real, a identificação da categoria, a superfície
elevada) e é o lugar ousado da direção (seção 2). O resto da tela fica para a leitura rápida que a
tarefa pede.

Depois, a composição. Cada sintoma tem um experimento visual e um jeito de julgar:

| Sintoma | Experimento | Como julgar |
|---|---|---|
| Cada bloco parece um cartão independente | Tire as caixas de um trecho e reagrupe com alinhamento, proximidade e um divisor entre assuntos. A superfície elevada fica só para o elemento sob medida | A pessoa aponta quais informações pertencem à mesma decisão? |
| Tudo parece título ou legenda | Dê o maior peso à decisão pendente; a explicação fica junto dela, e a referência (a página da norma, o artigo) vira detalhe que se consulta | Depois de uma olhada, o que a pessoa lembra é a decisão que precisa tomar? |
| O formulário parece uma coluna sem fim | Campo do tamanho da resposta esperada; rótulo, controle e ajuda juntos; mais espaço entre os grupos | A mensagem de erro continua junto do campo? O nome completo quebra de um jeito legível no celular? |
| Só a captura inicial parece pronta | Desenhe a passagem entre pendente, em revisão e resolvido (seção 15): o que mudou, em texto, e o foco visível | Quem usa teclado consegue explicar o que aconteceu e seguir para a próxima ação? |

**Para propor, duas composições do mesmo trecho**, com os mesmos dados, no celular e no
computador, incluindo o momento depois da ação principal (o prompt "Compor um trecho difícil", na
seção 21).

**Uma metáfora só: a luz vem de cima.**
- O que se aperta **sobe**: realce no topo, sombra embaixo.
- Onde se digita **afunda**: sombra interna no topo.
- O que está selecionado sobe um nível.
- O que flutua projeta uma sombra mais longa.

A pessoa entende sem ler.

**A elevação em escala** (tokens no tema):

| Nível | Para quê | Sombra no tema claro |
|---|---|---|
| 0 | Fundo da página | Nenhuma; o fundo é levemente tingido, não branco puro |
| 1 | Painel, cartão, item selecionado | Borda translúcida de 1 px e uma sombra curta e suave |
| 2 | Barra fixa, menu, popover, opção marcada | Duas camadas: uma curta e uma média, difusa |
| 3 | Modal, toast, o objeto principal da tela | Duas camadas, a de baixo longa e difusa |

Como fazer a sombra:
- **Em camadas:** uma curta e mais escura (o contato com a mesa) e uma longa e clara (a luz do
  ambiente). Uma camada só parece adesivo colado.
- **Tingida** com o tom da tinta ou do fundo, nunca preto puro, que fica sujo.
- **A luz vem de cima:** a sombra desce (eixo y), nunca vai para o lado.
- **Borda e sombra juntas:** a borda translúcida de 1 px dá o contorno nítido; a sombra dá a
  altura.
- **No escuro, a sombra quase some.** A altura vem da superfície mais clara e de um realce de
  1 px no topo (`inset 0 1px 0`, branco a 4–8%).

**O botão com relevo, em quatro estados:**

| Estado | Primário | Secundário |
|---|---|---|
| Repouso | Cor de ação, realce de 1 px no topo, um gradiente vertical de 3 a 6% e uma sombra curta embaixo | Fundo da superfície, borda, sombra mínima e a borda interna de baixo um pouco mais escura |
| Passar o mouse | Um pouco mais claro | Fundo levemente tingido |
| Apertado | Desce 1 px; a sombra de fora some e entra uma sombra interna: o botão afunda | O mesmo |
| Foco do teclado | Um anel de 3 px com folga, visível nos dois temas | O mesmo |

O botão terciário (fantasma) não tem borda nem sombra: só o estado de passar o mouse.

```css
.botao-primario {
  background: var(--acao) var(--brilho-botao);           /* gradiente de luz, 3 a 6% */
  box-shadow: inset 0 1px 0 oklch(100% 0 0 / .2),        /* realce no topo */
              0 1px 2px var(--sombra-contato),           /* contato */
              0 3px 8px -2px var(--sombra-ambiente);     /* ambiente */
}
.botao-primario:active { background-image: none; box-shadow: inset 0 1px 3px oklch(0% 0 0 / .25); }
@media (prefers-reduced-motion: no-preference) { .botao-primario:active { transform: translateY(1px); } }
```

**O gradiente do botão não é o gradiente de IA.** O sinal de IA é o gradiente colorido de enfeite,
como roxo para azul no fundo, no título ou no hero. O do botão é luz: a mesma cor, de 3 a 6% mais
clara em cima, definida uma vez no tema. O lint continua barrando gradiente avulso nas telas; o
relevo vem de uma classe do tema (`relevo`, no `modelos/interface/tema.css`).

**O campo afundado:** fundo um tom diferente da superfície, borda e uma sombra interna leve no
topo. No foco, a borda escurece e o anel aparece. O placeholder tem contraste suficiente.

**Cantos e bordas: firmes, não rígidos.**
- **Raio por papel, numa escala:**

  | Raio | Onde |
  |---|---|
  | Pequeno (4 a 6 px) | Campo, etiqueta, checkbox |
  | Médio (8 a 12 px) | Botão, cartão pequeno |
  | Grande (14 a 20 px) | Painel, sheet, modal |
  | Total | Só em pílula: chip, selo, chave, avatar |

  O raio cresce com o tamanho do elemento.
- **A personalidade escolhe a escala, no `DESIGN.md`:** mais reta para o técnico e denso, mais
  redonda para o amigável. Uma escala por produto. Canto reto e canto redondo não ficam lado a
  lado na mesma tela.
- **Raio aninhado:** o raio de dentro é o de fora menos o espaço entre eles. Por exemplo, um cartão
  de 16 px com 8 px de padding leva itens de 8 px. Se a conta der zero ou menos, use 2 a 4 px.
- **Canto contínuo:** no iOS, use `borderCurve: 'continuous'` nos cartões e botões do React Native,
  que é o canto do próprio sistema. Na web, use `corner-shape: squircle` dentro de
  `@supports (corner-shape: squircle)`, com o `border-radius` como base.
- **Borda que contorna sem gritar:** 1 px, derivada da cor do texto com transparência (10 a 16% em
  painel e divisor). Nunca preto nem um cinza solto. Onde a sombra já separa, a borda pode sair.
  Borda e divisor juntos, não.
- **O campo precisa aparecer:** o contorno de campo (texto, select) tem 3:1 de contraste contra o
  redor (WCAG 1.4.11), ou o próprio fundo do campo tem esse contraste. É para isso o token
  `borda-campo`: macio, mas visível. Botão e cartão não precisam, porque o texto já os identifica.

**Estados em tudo que se toca:** passar o mouse, apertado, foco visível, selecionado e
desabilitado. Uma tela sem hover parece morta. Linha de tabela e de lista têm hover. O item
selecionado sobe um nível (fundo da superfície e sombra 1) em vez de ganhar uma barra colorida do
lado.

**Detalhes que fecham o acabamento:**
- `accent-color` nos checkboxes e rádios nativos: a cor do produto sem reconstruir o controle;
- `::selection` na cor do produto;
- barra de rolagem discreta nas áreas que rolam (`scrollbar-width: thin` e `scrollbar-color`; o
  Tailwind 4.3 tem utilitários para isso);
- títulos grandes com o espaço entre letras levemente negativo (−0,01em) e `text-wrap: balance`;
- tecla com cara de tecla (`kbd` com a borda de baixo mais grossa);
- esqueleto de carregamento com um brilho que corre, só com `motion-safe`;
- números tabulares onde se compara;
- raio aninhado: o de dentro menor que o de fora.

**O que não é acabamento:**
- a mesma sombra em tudo;
- sombra preta e forte;
- brilho (glow) em volta das coisas;
- vidro em tudo;
- gradiente colorido de fundo;
- cartão que cresce no hover.

**A regra que fica:**
- as sombras são tokens do tema (com o reset, `shadow-lg` não existe) e o lint barra a sombra
  avulsa (`shadow-[...]`);
- o `inventario.mjs` conta as sombras: o número certo é o da escala mais os estados (algo entre 6
  e 9), não 1 nem 30;
- a rubrica ganha a linha "Acabamento".

---

## 12. Movimento

Movimento bom passa despercebido: a interface só parece rápida e clara. Movimento ruim é o que dá a
cara de IA.

**Deve animar?**

| Frequência | Decisão |
|---|---|
| Centenas de vezes por dia (atalho de teclado, abrir a busca) | Nunca |
| Dezenas de vezes por dia (hover, navegar numa lista) | Tirar ou reduzir muito |
| De vez em quando (modal, gaveta, toast) | Animação padrão |
| Raro (primeiro uso, confirmação importante) | Pode ter um momento especial |

O motivo para animar é mostrar o que mudou: de onde a coisa veio, para onde foi, o que a ação
causou. "Fica bonito", num elemento que se vê o dia todo, não é motivo.

**Quer a interface mais viva?** Ponha a vida nas respostas à ação e nos momentos raros: o ícone que
preenche ao ser selecionado, o check que se desenha ao concluir, o cartão que aparece ao emitir. É
desses momentos que a pessoa se lembra (regra do pico e do fim), e eles não cansam quem usa o dia
todo.

**Duração e curva**

| Elemento | Duração |
|---|---|
| Retorno de toque no botão | 100 a 160 ms |
| Tooltip, popover pequeno | 125 a 200 ms |
| Menu, select | 150 a 250 ms |
| Abrir e recolher um bloco no lugar ("Mostrar mais", acordeão) | 200 a 300 ms |
| Modal, gaveta, sheet | 200 a 500 ms |

- **Interface abaixo de 300 ms.** Modal, gaveta e sheet são as exceções.
- **Entrar e sair:** `ease-out`, com curva forte (`cubic-bezier(0.23, 1, 0.32, 1)`). **Nunca
  `ease-in`** na interface: ele começa devagar justamente no momento em que a pessoa está olhando.
- **Mover na tela:** `ease-in-out`. **Movimento constante** (barra de progresso): `linear`.
- **Sair mais rápido que entrar.**

**Física**

- Só `transform` e `opacity`. Animar `width`, `height`, `top` ou `margin` recalcula o layout a cada
  quadro e engasga. **A exceção é abrir e recolher um bloco no lugar** (o "Mostrar mais", o
  acordeão): ali é a altura que mostra o que mudou. Ela anima só pela classe `recolhivel` do tema
  ([seção 9](#conteúdo-que-passa-da-altura-recolher-e-expandir)), um bloco por vez, com
  `interpolate-size: allow-keywords`, que leva a altura até `auto`. No fim de 2026, só o Chrome e
  o Edge animam; no Firefox e no Safari o bloco abre na hora, e nada quebra.
- Nunca `scale(0)`: comece de `scale(0.95)` com `opacity: 0`.
- Popover cresce a partir do botão que o abriu (`transform-origin`), não do centro.
- Toque no botão: `scale(0.97)` no `:active`.
- Animação que a pessoa pode interromper (toggle, toast) usa transição, não keyframe, porque a
  transição muda de rumo no meio e o keyframe recomeça do zero.
- Arrastar e soltar usa *spring*, que guarda a velocidade do dedo. Quique sutil (0,1 a 0,3), só em
  gesto.
- Entrada em grupo: 30 a 80 ms entre os itens, sem bloquear o clique.
- Hover só em `(hover: hover) and (pointer: fine)`: no toque, o hover dispara sem querer.

**Reduzir movimento.** Com a preferência ligada, sai o deslocamento e fica o esmaecer. Reduzir não
é zerar: o que ajuda a entender a mudança continua. Na web, o `motion-safe:` do Tailwind (o lint
cobra) e, no Motion, um `<MotionConfig reducedMotion="user">` na raiz. No Reanimated, as animações
seguem a configuração do sistema por padrão (`ReduceMotion.System`); não troque isso.

**A ferramenta, nesta ordem** (se o projeto já tem uma biblioteca de animação, ela ocupa o lugar
do Motion ou do Reanimated):

1. **CSS:** transições, `@starting-style` para animar a entrada sem JS, e as View Transitions do
   navegador (na mesma página, todos os navegadores principais desde outubro de 2025; entre páginas,
   ainda falta o Firefox, então trate como melhoria progressiva).
2. **React `<ViewTransition>`:** estável desde o React 19.3 (setembro de 2026), anima troca de rota
   e de lista com as View Transitions.
3. **Motion** (`motion/react`, o antigo Framer Motion): quando precisa de layout animado, gesto ou
   animação de saída.
4. **No React Native, Reanimated 4:** transições e animações no estilo, como no CSS, para mudança de
   estado; valores compartilhados com o Gesture Handler para gesto, rodando na thread de UI. Retorno
   tátil (`expo-haptics`) só em evento que importa: confirmar, concluir, errar.

---

## 13. Fluidez

Fluidez é a interface responder antes de a pessoa duvidar. As metas valem no percentil 75 (as das
Core Web Vitals):

| Medida | Meta |
|---|---|
| INP: do toque à próxima pintura | até 200 ms |
| LCP: o maior elemento visível | até 2,5 s |
| CLS: o quanto a tela pula | até 0,1 |
| Salvar, criar, apagar (POST, PATCH, DELETE) | até 500 ms, ou interface otimista |
| No celular | 60 quadros por segundo (120 onde a tela permite), sem travar ao rolar |

O que o agente costuma esquecer:

- **Esqueleto com o formato do conteúdo final.** Spinner no meio da tela parece mais lento, e
  esqueleto com outro formato faz a tela pular quando o conteúdo chega.
- **Interface otimista** com "Desfazer" quando a ação falha.
- **Lista longa virtualizada** a partir de uns 50 itens, com a biblioteca que o projeto já tiver
  (sugestões: TanStack Virtual na web; FlashList v2 ou Legend List no React Native).
- **Imagem com largura e altura declaradas**; fonte com `preload` e `font-display: swap`.
- **React Compiler.** Ele memoiza sozinho: o agente não espalha `useMemo` e `useCallback`. As regras
  do compilador vêm no `eslint-plugin-react-hooks`.
- **No React Native, medir no build de release, num Android barato.** O build de desenvolvimento é
  lento de propósito, e medir nele engana.

**A regra que fica:** o Lighthouse CI com orçamento nas telas-chave (web) e o Reassure (Callstack)
no React Native. O Reassure mede o tempo e o número de renderizações de um componente no branch e
na main, e acusa a piora no PR.

---

## 14. Responsividade

- **Celular primeiro.** Comece pela tela de 320 a 390 px e só depois abra espaço.
- **Quebre pelo conteúdo, não pelo aparelho.** Componente que vive em lugares de larguras
  diferentes usa *container query* (`@container`, que o Tailwind v4 já traz), não o tamanho da
  janela.
- **Tipo fluido só no destaque:** `clamp()` no título grande; o corpo fica fixo.
- **`dvh` no lugar de `vh`** (a barra do navegador do celular come o `100vh`) e áreas seguras
  (`env(safe-area-inset-*)`) em tudo que é fixo.
- **Alvo de toque:** no mínimo 24 × 24 px (WCAG 2.2, critério 2.5.8); no celular, 44 px (Apple) ou
  48 dp (Material).
- **Campo de texto com fonte de 16 px ou mais**, senão o iPhone dá zoom ao tocar. **Nunca bloqueie o
  zoom.**
- **Nada rola para o lado em 320 px** (WCAG 1.4.10).
- **Conteúdo de verdade:** o texto em português é mais comprido que o em inglês; teste nome de 60
  caracteres, número grande e lista vazia. Filho de flex precisa de `min-w-0` para o `truncate`
  funcionar.
- **No React Native:** tablet, aparelho dobrável e janela redimensionável; paisagem; o teclado e as
  barras do sistema (abaixo); e a **fonte do sistema no tamanho máximo**. Nunca
  `allowFontScaling={false}` em texto corrido; `maxFontSizeMultiplier` só onde o layout quebra de
  verdade.

**A regra que fica:** o [`interface.spec.ts`](modelos/interface/interface.spec.ts) percorre as
telas-chave em 320, 390, 768, 1024 e 1440 px e reprova se a página rolar para o lado ou se um alvo
tiver menos de 24 × 24 px. Link no meio do texto é exceção da própria WCAG; outra exceção leva o
atributo `data-alvo-pequeno="motivo"`, que só o humano aprova. No celular, os fluxos do Maestro
tiram screenshot num telefone pequeno, num tablet e com a fonte no máximo.

### No celular: o teclado e as barras do sistema nunca cobrem a interface

O app desenha de ponta a ponta (*edge-to-edge*): no Android 16 isso é obrigatório, e no Expo, a
partir do SDK 54, é sempre assim. A tela passa por baixo da barra de status e da barra de navegação
(os gestos ou os três botões voltar, início e recentes). E o teclado sobe por cima do que estiver
embaixo. Sem cuidado, o botão "Continuar" fica atrás dos botões do Android e o campo que a pessoa
está digitando some atrás do teclado. A regra é prevenir, não corrigir depois.

**Barras do sistema: a área segura**
- **Uma biblioteca só:** a de área segura que o projeto já usa. Se não houver, a sugestão é a
  `react-native-safe-area-context`, com o `SafeAreaProvider` na raiz (o Expo Router já põe), e o
  `useSafeAreaInsets()` ou o `SafeAreaView` dela, com `edges` explícito. O `SafeAreaView` do
  próprio React Native está depreciado e não protege no Android; o lint barra.
- **Fundo pode passar por baixo das barras; texto e alvo de toque, nunca.** O fundo da tela e a
  imagem de capa vão até a borda; o conteúdo entra com o inset.
- **Elemento fixo embaixo** (botão principal, barra de ação, aba feita à mão):
  `paddingBottom: insets.bottom + espaco.md`. Nunca um número fixo no lugar do inset: ele muda de
  aparelho para aparelho, e a barra de três botões é mais alta que a de gestos.
- **Lista que rola até o fim:** o inset de baixo vai no `contentContainerStyle`, para o último item
  passar acima da barra. No `style`, ele corta.
- **Sem desconto duplo:** o cabeçalho e as abas nativos (`Stack` e `NativeTabs` do Expo Router) já
  descontam a área segura. A tela dentro deles usa só as bordas que sobram (por exemplo,
  `edges={['bottom']}`, ou nenhuma). Desconto duplo deixa um vão.
- **Paisagem:** `left` e `right` também, por causa do recorte da câmera e da barra de navegação de
  lado.
- **Modal e sheet também:** o conteúdo de baixo leva o inset.
- **Ícones da barra de status legíveis nos dois temas:** `expo-status-bar` com `style="auto"`.

**Teclado: o campo em foco sempre à vista**
- **Uma biblioteca só:** a de teclado que o projeto já usa, desde que cumpra as regras abaixo. Se
  não houver, a sugestão é a `react-native-keyboard-controller` (a que o Expo recomenda; usa o
  Reanimated), com o `KeyboardProvider` na raiz. Os nomes abaixo são os dela. O
  `KeyboardAvoidingView` do próprio React Native se comporta diferente em cada plataforma; o lint
  barra.
- **Formulário:** uma rolagem que acompanha o teclado (`KeyboardAwareScrollView`) no lugar do
  `ScrollView`, com um respiro entre o campo e o teclado (`bottomOffset`, com um token de espaço,
  como `espaco.lg`). Ela rola até o campo em foco, também quando o foco passa de um campo para o
  outro.
- **Botão fixo embaixo** (Continuar, Enviar, a caixa de mensagem de um chat): sobe junto com o
  teclado (`KeyboardStickyView`). Fechado, o botão respeita o inset de baixo; aberto, fica colado no
  teclado, sem o vão do inset (ajuste com o `offset` e confira no aparelho).
- **Formulário longo:** uma barra com anterior, próximo e "Concluído" acima do teclado
  (`KeyboardToolbar`). O teclado numérico do iPhone não tem Enter, e sem a barra a pessoa fica presa
  no campo.
- **Enter leva adiante:** `returnKeyType="next"` e `onSubmitEditing` focando o próximo campo, com
  `submitBehavior="submit"` para o teclado não fechar e abrir entre um e outro. No último campo,
  `returnKeyType="done"` (ou `"send"`), e o Enter envia.
- **O teclado certo para o dado:** `keyboardType` (`email-address`, `phone-pad`, `number-pad` para
  CPF e CEP), `autoComplete` e `textContentType` (iOS) para o sistema sugerir o dado salvo, e
  `autoCapitalize="none"` no e-mail.
- **O primeiro toque funciona com o teclado aberto:** `keyboardShouldPersistTaps="handled"` em
  toda rolagem que tem campo. `keyboardDismissMode="interactive"` (iOS) ou `"on-drag"` fecha o
  teclado ao rolar.
- **Erro depois de enviar:** o foco vai para o primeiro campo com erro, e a rolagem leva até ele
  (na sugestão, `assureFocusedInputVisible()`, quando o erro aparece sem o foco mudar).
- **Campo dentro de modal e de sheet:** o mesmo cuidado. O sheet sobe com o teclado.

**Na web, no celular**
- Viewport: `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">`.
  O `viewport-fit=cover` liga o `env(safe-area-inset-*)`, e o `interactive-widget` faz o teclado
  encolher a página no Chrome do Android, em vez de cobri-la.
- Barra fixa embaixo: `padding-bottom: calc(<espaço> + env(safe-area-inset-bottom))`; altura de
  tela em `dvh`.
- Com barra fixa embaixo, `scroll-padding-bottom` no contêiner com a altura da barra, para o campo
  em foco não parar atrás dela.

**A regra que fica:**
- o lint (`eslint.mobile.mjs`) barra o `SafeAreaView` e o `KeyboardAvoidingView` do `react-native`;
- um fluxo do Maestro por formulário toca no **último campo**, digita, tira screenshot com o
  teclado aberto e toca em "Enviar" **sem** `hideKeyboard`: se o teclado cobrir o botão, o toque
  não chega a ele e o fluxo falha;

  ```yaml
  # .maestro/telas/cadastro-teclado.yaml
  appId: com.seuapp
  ---
  - launchApp
  - tapOn:
      id: "campo-observacoes"   # o último campo do formulário
  - inputText: "Teste com o teclado aberto"
  - takeScreenshot: cadastro-teclado-aberto
  - tapOn:
      id: "botao-continuar"     # sem hideKeyboard antes
  - assertVisible: "Revisar dados"
  ```

- os mesmos fluxos rodam também com a **navegação de três botões** ligada, num telefone pequeno e
  com a fonte no máximo. No Android, por `adb`:

  ```bash
  adb shell cmd overlay list | grep navbar     # os nomes no seu aparelho
  adb shell cmd overlay enable com.android.internal.systemui.navbar.threebutton
  adb shell cmd overlay enable com.android.internal.systemui.navbar.gestural    # volta aos gestos
  ```

- no simulador do iPhone, desligue o teclado físico (I/O, Keyboard, Connect Hardware Keyboard):
  com ele ligado, o teclado da tela não aparece e o teste passa sem testar nada.

---

## 15. Estados

Toda tela tem mais estados do que o caminho feliz, e é neles que a interface feita às pressas se
entrega.

| Estado | O que a tela faz |
|---|---|
| Carregando | Esqueleto com o formato do conteúdo |
| Vazio (primeiro uso) | Diz o que é e oferece **uma** ação clara |
| Erro | Diz o que houve e como resolver, perto de onde aconteceu |
| Poucos itens / muitos itens | Não fica esquisita com 1 item nem com 500 |
| Texto longo | Nome de 60 caracteres, título de três linhas; o que passa da altura do componente recolhe com "Mostrar mais" ([seção 9](#conteúdo-que-passa-da-altura-recolher-e-expandir)) |
| Sem permissão | Explica e indica o caminho |
| Sem conexão ou lento (celular) | Mostra o que tem e avisa o que não salvou |
| Sucesso | Confirma com o mesmo verbo da ação ("Consulta remarcada") |

**A passagem entre estados também se desenha.** Não basta a captura inicial ficar pronta: desenhe
o caminho de pendente para em revisão e para resolvido. A cada passagem, um texto curto diz o que
mudou (num `role="status"`), o foco segue para a próxima ação e o movimento respeita a redução de
movimento.

**Com agente na tela, três estados que nunca se confundem:** a **sugestão do agente**, a **decisão
de quem opera** e o **resultado final** (o documento emitido, o pagamento feito). Cada um tem
rótulo e aparência próprios. A sugestão aparece como proposta ("Proposta do agente: aguarda sua
confirmação") até alguém confirmar; a confirmação diz quem decidiu; o resultado tem o seu próprio
estado de conclusão. Revisar a sugestão permite voltar para conferir um dado sem perder o que já
foi preenchido.

- **Na spec:** quais estados a tela tem (seção "Interface" do modelo de spec do playbook).
- **No Storybook:** uma história por estado, com nomes fixos (`Carregando`, `Vazio`, `Erro`,
  `TextoLongo`).
- **Na grade de telas do PR:** os estados aparecem lado a lado. No ambiente de teste, cada estado
  precisa ser alcançável por uma rota ou parâmetro (ex.: `/agenda?estado=vazio`), com dados
  sintéticos.
- **A regra que fica:** um teste estrutural confere que toda tela em `src/telas/` tem um arquivo de
  histórias com os estados obrigatórios exportados.

---

## 16. Acessibilidade

Acessibilidade é qualidade, não um extra, e no Brasil é lei: a Lei Brasileira de Inclusão
(Lei 13.146/2015, art. 63) obriga a acessibilidade nos sites de empresas com sede ou representação
no país e nos de órgãos de governo. A referência técnica é a WCAG 2.2, nível AA.

- **Semântica nativa primeiro:** `button`, `a`, `label`, `table`. ARIA só quando não houver
  elemento nativo.
- **Teclado:** tudo alcançável, foco visível (`:focus-visible`), foco preso no modal e devolvido ao
  fechar. Nunca `outline: none` sem um substituto visível.
- **Nome acessível e dica** em todo botão só com ícone ([seção 7](#dicas-tooltip-texto-de-ajuda-e-toggletip)).
- **Contraste:** 4,5:1 no texto, 3:1 em texto grande e em borda de controle. Informação nunca só
  pela cor.
- **Texto que aguenta ajuste:** com a letra em 200% (WCAG 1.4.4) ou com o espaçamento de texto
  aumentado (WCAG 1.4.12), nada some nem se sobrepõe. Por isso tamanho em `rem`, caixa que cresce
  com o texto e nada de `overflow: hidden` em texto ([seção 9](#conteúdo-que-passa-da-altura-recolher-e-expandir)).
- **No React Native:** `accessibilityRole` e `accessibilityLabel`; o retorno tátil não substitui o
  anúncio do leitor de tela.

**A regra que fica:**

- `eslint-plugin-jsx-a11y` no lint;
- o axe (`@axe-core/playwright`) no `interface.spec.ts`, nos dois temas;
- o teste de espaçamento de texto (WCAG 1.4.12) no `interface.spec.ts`;
- o addon de acessibilidade do Storybook em cada história;
- **testes que buscam pelo papel e pelo nome:** `getByRole('button', { name: 'Marcar horário' })` no
  Playwright e no React Native Testing Library. Se o botão perder o nome acessível, o teste quebra.

**O limite das ferramentas.** O axe pega só parte dos problemas. Ele não mede contraste em cima de
gradiente (mais um motivo para o lint barrar gradiente) nem o contorno de campo (por isso o teste
de 3:1 da seção 11). Em fluxo novo ou vermelho, faça cinco minutos só com o teclado e cinco com o
VoiceOver ou o TalkBack.

---

## 17. Texto da interface

Texto também é design, e copy genérica dá cara de modelo pronto tanto quanto um gradiente.

- **Escreva do ponto de vista de quem usa:** "notificações", não "configuração de webhook".
- **O botão diz o que acontece:** "Salvar alterações", não "Enviar".
- **O mesmo verbo no fluxo todo:** o botão "Publicar" gera o aviso "Publicado".
- **Um nome para cada coisa:** se é "consulta" numa tela, não vira "sessão" na outra.
- **Erro diz o que houve e o que fazer**, na voz da interface: sem "Ops!" e sem pedir desculpa.
- **Tela vazia é um convite para agir**, não um lamento.
- **Sem enchimento:** cada frase faz um trabalho só.
- **Formatos do Brasil:** `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`,
  `Intl.DateTimeFormat('pt-BR')`, o caractere de reticências "…" e o espaço que não quebra em
  "R$&nbsp;10".

**A regra que fica:** uma lista de expressões proibidas no texto da interface (arquivos de tradução
ou texto no JSX), checada por script no CI. Comece com "desbloqueie", "potencialize",
"revolucion", "experiência perfeita", "Ops!" e o "Enviar" sozinho, e cresça a lista com o que você
corrigir duas vezes.

---

## 18. O ciclo visual: o agente olha o que fez

Lint e testes garantem o piso. O resto se vê na tela. O ciclo é este:

1. **O agente implementa** usando tokens e componentes; o lint segura os desvios.
2. **Tira as screenshots:** as telas afetadas, em três larguras (390, 768 e 1440 px), nos dois temas
   e em cada estado da spec. Na web, o [`telas.mjs`](modelos/interface/telas.mjs) gera a grade
   numa página só; no celular, o `takeScreenshot` do Maestro.
3. **Critica contra o DESIGN.md**, com a rubrica abaixo, e corrige. No máximo duas ou três voltas,
   porque screenshot custa tokens.
4. **O avaliador independente** (Fase 7 do playbook) recebe só as screenshots, o DESIGN.md e a spec,
   sem o código. Sem ver o código, ele julga o que a pessoa vai ver.
5. **Você revisa a grade no PR, não o JSX.** Dois testes rápidos:
   - **cinco segundos:** dá para dizer o que é a tela e qual a ação principal?
   - **olho semicerrado:** com a tela borrada, a hierarquia ainda aparece?
6. **Para pedir ajuste, aponte, não descreva.** Marque na screenshot ou use uma ferramenta como o
   Agentation, que deixa você clicar no elemento e manda o seletor para o agente.

**Rubrica** (a mesma para o agente, para o avaliador e para você):

| Critério | Pergunta |
|---|---|
| Hierarquia | Em 5 segundos, sei o que é a tela e qual a ação principal? |
| Uso | A tarefa principal sai sem pensar? O foco segue o fluxo? Há atalho no que se repete? |
| Controles | Cada escolha usa o controle certo (seção 7)? |
| Fidelidade | Só tokens; tipografia e cores do DESIGN.md; o lugar ousado existe e é um só? |
| Ritmo | Menos espaço dentro do grupo que entre grupos? Os alinhamentos são deliberados? |
| Tipografia | Poucos tamanhos, todos da escala? Entrelinha folgada no corpo e justa no título? Linhas de até 75 caracteres? |
| Listas | Lista longa tem busca, paginação ou rolagem com motivo? Dá para rolar com o teclado? |
| Texto longo | Algum texto cortado sem jeito de ler? O que recolhe mostra que tem mais, abre inteiro e só esconde o complementar? |
| Ícones | Cada ícone ajuda a reconhecer, tem texto junto e é do mesmo conjunto? |
| Dicas | Onde a pessoa pode ficar em dúvida, a dica está lá? O que é essencial está visível, não só no tooltip? |
| Acabamento | Botão sobe, campo afunda? Tudo que se toca tem os estados? A elevação e os raios seguem a escala? O campo tem contorno visível? |
| Composição | O que se percebe primeiro, o que se entende em seguida e o que se faz por último estão nessa ordem? Há um elemento sob medida, e só um tem superfície elevada? |
| Estados | Todos os da spec existem e parecem do mesmo produto? A passagem entre eles está desenhada? Sugestão do agente, decisão humana e resultado são distinguíveis? |
| Sinais de IA | Algum item da seção 1 apareceu sem motivo? |
| Movimento | Só o que a spec pede; respeita a redução de movimento? |
| Responsivo | Nada cortado, sobreposto ou rolando para o lado? No celular, o teclado e as barras do sistema deixam o campo e o botão à vista? |
| Texto | Verbos de ação, sem enchimento, o mesmo termo no fluxo todo? |

**Regressão visual só nas telas-chave.** O `toHaveScreenshot` do Playwright compara a tela com a
referência, com as animações desligadas. Comparar tudo gera alarme falso e ninguém olha mais.
**Atualizar a referência é mudar teste:** o PR fica amarelo e explica o porquê (Fase 8). Sem essa
regra, o agente "resolve" a diferença atualizando a referência, e a regressão vira enfeite.

**Opcional:** o detector do Impeccable procura padrões de "feito por IA" sem usar modelo
(`npx impeccable detect src/`). Confira a licença da versão antes de usar.

---

## 19. Projeto existente: o tapa de design

Num projeto que já existe, o tapa de design segue a mesma lógica do resto do repo: primeiro medir,
depois mudar aos poucos, com prova. E com uma restrição: **o tapa de design não muda
comportamento.** Os testes de aceitação ficam intocados (a guarda da Fase 1 cuida disso). Só as
referências de screenshot mudam, e cada mudança diz o porquê.

**1. A linha de base (só lê).**
- **Inventário:** `node scripts/inventario.mjs <url> <telas-chave> --salvar docs/design/inventario-antes.json`.
  Ele mede, nos estilos que o navegador calculou de fato, quantas cores, tamanhos de fonte, pesos,
  espaços, raios, sombras, durações e tamanhos de ícone a interface usa. Também lista os espaços
  fora da escala de 4 px, as áreas com rolagem própria (e se o teclado alcança cada uma) e as
  listas com mais de 50 itens no DOM.
- **A grade de telas de antes** (`telas.mjs`).
- **O `interface.spec.ts` rodando:** as falhas dele viram parte da lista de problemas.
- **A [auditoria de interface](#auditoria-de-interface-só-lê)**, com a rubrica da seção 18.

**2. O DESIGN.md a partir do que existe.** O agente propõe a consolidação a partir do inventário:
as cores, fontes e espaços mais usados viram tokens, e os outros são mapeados para o token mais
próximo (por exemplo, 23 cinzas viram 5). A ideia não é reinventar a marca, é arrumar. Você
aprova.

**3. Uma passada por PR**, na ordem que dá mais ganho com menos risco:

| Passada | O que muda |
|---|---|
| 1. Tokens | Cores, fontes, espaços, raios e sombras viram tokens; o tema perde a paleta padrão |
| 2. Espaço, tipografia e alinhamento | Padding por nível, `gap` no pai, largura de leitura, escala de tipos e entrelinha (seção 8) |
| 3. Controles | Select de poucas opções vira rádio, chave em formulário vira checkbox (seção 7) |
| 4. Estados | Vazio, erro, carregando e texto longo nas telas mais usadas; texto cortado vira texto que quebra ou que recolhe (seção 9); a passagem entre os estados (seção 15) |
| 5. Listas e rolagem | Busca, paginação, virtualização, rolagem acessível (seção 9) |
| 6. Ícones | Um conjunto só, com texto, no lugar dos emojis (seção 10) |
| 7. Composição | O elemento sob medida; grupos por decisão em vez de um cartão para cada bloco; a decisão pendente com o maior peso (seção 11) |
| 8. Acabamento | Elevação em escala, relevo nos botões, campo afundado, estados em tudo que se toca (seção 11) |
| 9. Uso | Foco que segue o fluxo, atalhos, o teste de tarefa (seção 3) |
| 10. Movimento e texto | Tirar o que sobra, pôr o retorno que falta; verbos nos botões (seções 12 e 17) |

Cada PR traz o inventário e a grade de antes e de depois, e o risco amarelo (Fase 8).

**4. Travar o ganho.** As regras de lint que entraram como aviso viram erro quando a contagem chega
a zero, e o `inventario.mjs --comparar docs/design/inventario.json` no CI reprova o PR que fizer
algum número subir.

---

## 20. O stack em novembro de 2026

As peças abaixo são sugestões para quando o projeto ainda não tem uma para o mesmo papel. Se já
tiver, fica a do projeto ([Bibliotecas: primeiro a do projeto](#bibliotecas-primeiro-a-do-projeto)).

As versões mudam rápido. Antes de usar uma API, o agente confere a **versão instalada** no projeto
e a documentação dessa versão (fundamento 11). O Next.js, por exemplo, já traz a documentação dentro
do pacote, em `node_modules/next/dist/docs`.

**Web**

| Peça | Estado atual | Nota |
|---|---|---|
| React | 19.2 (Activity, `useEffectEvent`) e 19.3 (`<ViewTransition>` e refs em Fragment estáveis) | |
| React Compiler | 1.0 | Memoização automática; regras no `eslint-plugin-react-hooks` |
| Tailwind CSS | v4.3 | Configuração no CSS (`@theme`); container queries embutidas |
| Componentes | shadcn/ui sobre Base UI (padrão) ou Radix; React Aria para widgets complexos | O código fica no seu repositório |
| Animação | CSS primeiro; Motion (`motion/react`) quando precisar | |
| Plataforma | View Transitions na mesma página, `@starting-style`, Popover API, posicionamento por âncora, `text-wrap: balance`, `text-box`, a unidade `lh`, `mask-image` e cores em OKLCH | Confira o suporte das animações ligadas à rolagem, das View Transitions entre páginas, do `interpolate-size` (só Chrome e Edge), do `text-wrap: pretty` (falta o Firefox) e do `hidden="until-found"` (falta o Safari) |
| Ícones | Lucide (`lucide-react`, a do shadcn/ui), Phosphor, Tabler ou Material Symbols: um só | |
| Testes | Playwright com `@axe-core/playwright`; Storybook 10 com os addons de Vitest e de acessibilidade; Lighthouse CI | Regressão visual pelo Playwright, ou por Chromatic ou Argos |
| Tokens | DESIGN.md (alpha) e o formato do W3C (DTCG 2025.10, o primeiro estável) | O `design.md export --format dtcg` converte |

**React Native**

| Peça | Estado atual | Nota |
|---|---|---|
| Expo SDK | 58 (outubro de 2026): React Native 0.88, React 19.2, iOS 27 | Só a Nova Arquitetura |
| Navegação | Expo Router com `Stack` e `NativeTabs` nativos | `expo-router/native-tabs` a partir do SDK 58 |
| Controles nativos | `@expo/ui` (SwiftUI e Jetpack Compose) | Confira o que já é estável na sua versão |
| Animação | Reanimated 4 (transições e animações no estilo) com Gesture Handler | Exige a Nova Arquitetura |
| Listas | FlashList v2 ou Legend List | Sem estimar o tamanho dos itens |
| Teclado e área segura | `react-native-keyboard-controller` e `react-native-safe-area-context` | O `KeyboardAvoidingView` e o `SafeAreaView` do próprio React Native, não (o lint barra) |
| Estilo | `StyleSheet` com o tema tipado; Unistyles 3; NativeWind (a v5 ainda em prévia); Tamagui para web e celular juntos | |
| Plataforma | Liquid Glass do iOS (revisto no iOS 27) e Material 3 Expressive no Android | Use o componente nativo em vez de imitar |
| Vidro | `expo-glass-effect` | Não anime a opacidade do próprio `GlassView` (o efeito some); anime um contêiner em volta |
| Ícones | SF Symbols pelo `expo-symbols` no iOS (com os efeitos `bounce`, `pulse` e `scale`); Material Symbols no Android | |
| Testes | Jest com React Native Testing Library, Maestro e Reassure | |

---

## 21. Prompts

### Implantar o sistema de interface

```text
Leia ui-ux.md e os modelos em modelos/interface/. Vamos montar o sistema de interface deste
projeto, uma etapa por vez, parando para eu aprovar cada uma. Siga as regras de conduta do
playbook: nenhuma barreira enfraquecida, regra nova com muitas violações entra como aviso.

1. Inventário (só leitura): stack de interface, como os estilos são escritos, quantas cores em
   hex, valores arbitrários, classes da paleta padrão e fontes existem hoje (com contagem e os 5
   arquivos que mais têm). Diga se existe DESIGN.md. Liste as bibliotecas que o projeto já tem
   para cada papel (componentes, ícones, animação, listas, datas, formulário; no celular, teclado
   e área segura) e aponte papel com duas. Os modelos se ajustam a elas: nada de instalar a
   sugestão do ui-ux.md por cima de uma que já existe.
2. DESIGN.md: se não existir, rode o prompt de direção antes (seção 2 do ui-ux.md). Se existir,
   rode o lint dele com o checar-design.mjs e corrija só os erros.
3. Tema: o tema com os tokens do DESIGN.md, com o reset das escalas padrão. Se o projeto já usa
   a paleta padrão, NÃO apague nada: proponha o mapeamento das classes atuais para os tokens e
   migre por pasta, em PRs separados.
4. Lint: eslint.web.mjs (ou eslint.mobile.mjs) e o stylelint, ligados no hook pós-edição e no
   CI. Mostre cada regra FALHANDO num exemplo ruim e PASSANDO no bom. Onde houver muitas
   violações, a regra entra como aviso e o número não pode subir.
5. Testes de tela: interface.spec.ts com as telas-chave do feature map; no celular, fluxos do
   Maestro com screenshot em telefone pequeno, tablet e fonte no máximo, e um fluxo por
   formulário com o teclado aberto no último campo e a navegação de três botões (seção 14).
   Mostre um teste reprovando de propósito antes de aprovar.
6. Teste de tarefa: para as 3 telas mais usadas, a tarefa principal só com teclado, com orçamento
   de passos (seção 3). Se o teste mostrar foco perdido, proponha a correção, mas não aplique.
7. Inventário: inventario.mjs nas telas-chave, salvo em docs/design/inventario.json, e o
   --comparar no CI.
8. Evidência: telas.mjs gerando a grade e a seção "Telas" no template de PR.
9. Uma linha no AGENTS.md/CLAUDE.md: "Toda mudança de interface segue o DESIGN.md e usa só os
   tokens do tema; entregue a grade de telas."

Não mude a aparência de nenhuma tela nesta tarefa, exceto o que o reset obrigar, e isso só
depois do meu OK no mapeamento.
```

### Auditoria de interface (só lê)

```text
Audite a interface deste projeto. Nesta tarefa você NÃO altera nenhum arquivo do projeto, não
instala dependência no projeto e não roda migration. Pode subir o app em modo de desenvolvimento
e tirar screenshots para uma pasta fora do git.

1. Rode o app e tire screenshots das telas principais (feature map, se existir) em 390 e 1440 px,
   nos temas claro e escuro.
2. Rode o inventário (modelos/interface/inventario.mjs) nessas telas e guarde o relatório.
3. Avalie cada tela com a rubrica da seção 18 do ui-ux.md e a lista de sinais da seção 1.
4. No código, conte: cores soltas (hex, rgb), valores arbitrários, classes da paleta padrão,
   transition-all, animação de propriedade de layout, div com onClick, imagem sem alt, botão só
   com ícone sem nome ou sem dica, title usado como dica, emoji usado como ícone, duas
   bibliotecas para o mesmo papel (ícones, componentes, animação). No React Native: SafeAreaView
   ou KeyboardAvoidingView do react-native, padding de área segura com número fixo, formulário
   cuja rolagem não acompanha o teclado.
5. Controles (seção 7): select com até 5 opções, chave em formulário com "Salvar", calendário em
   data de nascimento, type="number" em CPF, CEP ou cartão, placeholder no lugar de rótulo.
6. Listas e rolagem (seção 9): listas longas sem busca, paginação ou virtualização; áreas com
   rolagem sem acesso pelo teclado; rolagem dentro de rolagem no celular.
7. Uso (seção 3): faça a tarefa principal das 3 telas mais usadas só com o teclado e conte os
   passos. Anote onde o foco se perde.
8. Confira os estados das 3 telas mais usadas (carregando, vazio, erro, texto longo), 320 px
   (rolagem lateral), os alvos de toque menores que 24 px e o texto que some com o espaçamento
   da WCAG 1.4.12 (cortado por overflow, line-clamp ou slice no código, sem jeito de ler o resto).
9. Tipografia (seção 8): quantos tamanhos, pesos e entrelinhas a interface usa, font-size em px,
   corpo abaixo de 16 px e fonte puxada de CDN de terceiros.

Entregue AUDITORIA-UI.md (não vai para o git), com:
- os números do inventário;
- uma tabela: achado, tela, evidência (screenshot ou arquivo:linha), impacto para quem usa,
  correção proposta e passada do tapa de design (seção 19);
- no fim, os 5 achados de maior impacto, nesta ordem de desempate: acessibilidade que bloqueia
  alguém → tarefa principal difícil → estado que falta num fluxo principal → quebra no celular →
  inconsistência visual → cara de IA.
```

### Compor um trecho difícil

```text
Composição do trecho <tela e trecho>. Leia o DESIGN.md e a spec da tela.

1. Monte o caso mais difícil com dados plausíveis (nome comprido, exceção, pendências de
   gravidades diferentes) e escreva o que a pessoa precisa perceber primeiro, entender em seguida
   e fazer por último.
2. Escolha o elemento do domínio que recebe tratamento sob medida (seção 11) e diga por quê.
3. Proponha duas composições para o trecho, só com os componentes e os tokens do projeto. As duas
   com os mesmos dados, no celular e no computador, nos dois temas.
4. Inclua o momento depois da ação principal: o que muda na tela, o texto que avisa e para onde
   vai o foco. Explique o que muda para quem opera só com o teclado.
5. Diga qual sintoma da tabela da seção 11 cada versão resolve e como julgar. Não escolha por
   mim: espere a minha escolha antes de aplicar.
```

### Jornada de uma dúvida de uso

```text
Jornada da dúvida <o trecho em que ninguém sabe qual caminho funciona>, seguindo a seção 3 do
ui-ux.md ("Quando a dúvida é de uso: a jornada"). Uma etapa por vez, parando para o meu OK.

1. Formule a dúvida como uma pergunta que se responde vendo alguém agir.
2. Pesquise por tarefa: percursos completos em produtos comparáveis e num domínio vizinho. Para
   cada referência, a fonte, a sequência, o detalhe que guia a atenção e quando faria sentido
   aqui. A busca não leva dados do projeto.
3. Prototipe só o trecho duvidoso em duas versões clicáveis, com uma diferença só (por exemplo,
   um parâmetro na URL), mantendo o teste de tarefa passando nas duas.
4. Escreva o roteiro da sessão com pessoas do público: a tarefa, o que não ensinar, o que
   registrar. A sessão é com a equipe; não invente resultado.
5. Depois da sessão, transforme o que aprendemos em critério de aceitação na spec e num teste.
```

### Polir uma tela

```text
Polimento da tela <rota ou componente>. Leia o DESIGN.md e a spec da tela.

1. Gere a grade (telas.mjs) desta tela: 390, 768 e 1440 px, claro e escuro, com todos os estados.
2. Avalie com a rubrica da seção 18 do ui-ux.md e liste os 5 problemas de maior impacto, em ordem.
3. Corrija um por vez, só com tokens e componentes existentes. Precisou de token novo? Pare e
   proponha a mudança no DESIGN.md.
4. A cada correção, gere a grade de novo e mostre antes e depois.
5. No fim, tire um acessório: aponte o elemento que pode sair sem perda e pergunte se eu quero
   tirar.

Não mexa em outra tela. Se uma correção mudar um componente compartilhado, pare e me mostre
onde mais ele aparece.
```

### Tapa de design (projeto existente)

```text
Vamos dar um tapa de design neste projeto, seguindo a seção 19 do ui-ux.md. Uma passada por vez,
cada uma num PR, parando para o meu OK entre elas.

Regra principal: o tapa não muda comportamento. Não altere testes de aceitação nem regras de
negócio. Se uma melhoria de design pedir mudança de comportamento (ex.: trocar um fluxo), pare e
proponha como spec separada.

1. Linha de base: rode o inventário nas telas-chave e salve em docs/design/inventario-antes.json;
   gere a grade de telas; rode o interface.spec.ts; traga o AUDITORIA-UI.md, se já existir.
2. Proponha o DESIGN.md a partir do que existe: a paleta, as fontes e os espaços mais usados
   viram tokens; mostre o mapeamento dos outros valores para o token mais próximo. Espere meu OK.
3. Para a passada <número e nome, da tabela da seção 19>:
   - liste o que vai mudar e em que arquivos;
   - aplique só com tokens e componentes existentes;
   - rode lint, testes e inventário; mostre o antes e o depois (números e grade);
   - atualize as referências de screenshot só das telas que mudaram, dizendo o porquê.
4. No fim de cada passada, diga qual regra de lint pode passar de aviso para erro.

Não comece a passada seguinte sem o meu OK.
```

---

## 22. As regras que ficam

| Regra | Ferramenta | Fase do playbook |
|---|---|---|
| Biblioteca nova só quando nenhuma do projeto faz o mesmo papel | Dependência nova deixa o PR amarelo; `no-restricted-imports` na segunda do mesmo papel | 2 e 8 |
| Sem a paleta e as escalas padrão; só tokens | Reset no `@theme` e `no-unknown-classes` | 2 |
| Sem valor arbitrário, `transition-all`, `h-screen`, `ease-in`, gradiente; z-index na escala | `no-restricted-classes` | 2 |
| Movimento só com `motion-safe:` | `no-restricted-classes`, com autofix | 2 |
| Sem cor solta em TS, TSX e CSS | `no-restricted-syntax` e stylelint | 2 |
| Sem espaço solto no React Native | Tipo `Espaco` e `no-restricted-syntax` | 2 |
| Semântica e nome acessível | `jsx-a11y`; busca por papel e nome nos testes | 2 e 5 |
| DESIGN.md válido e contraste AA em todos os pares | `designmd lint` e `checar-design.mjs` no CI | 2 |
| Estados existem | Histórias por estado e teste estrutural | 5 |
| Nada rola para o lado; alvos de 24 px; axe sem violação grave | `interface.spec.ts` | 5 |
| Tela-chave igual à referência | `toHaveScreenshot`; atualizar a referência deixa o PR amarelo | 5 e 8 |
| Desempenho não piora | Lighthouse CI; Reassure | 6 e 9 |
| Grade de telas no PR | `telas.mjs` e a seção "Telas" do template de PR | 6 |
| Mudança no DESIGN.md ou no tema | Amarelo no classificador: muda todas as telas | 8 |
| Texto sem as expressões proibidas | Script no CI | 2 |
| Espaço só da escala; componente sem margem externa | `inventario.mjs`; `no-restricted-classes` em `components/ui/` | 2 |
| Tipos só da escala; tamanho em `rem`; entrelinha sem unidade | Reset `--text-*` e `no-unknown-classes`; stylelint; `inventario.mjs` | 2 |
| Texto não some com o espaçamento da WCAG 1.4.12; reticências só com `data-cortado` aprovado | `interface.spec.ts`; `inventario.mjs` | 2 e 5 |
| Texto que passa da altura recolhe pelo componente: botão só quando há o que mostrar, `aria-expanded`, abre inteiro e no foco | `interface.spec.ts` | 5 |
| Altura anima só pela classe `recolhivel` do tema | stylelint | 2 |
| Rolagem acessível pelo teclado; nada de `overflow-y-scroll` | axe; `inventario.mjs`; `no-restricted-classes` | 2 e 5 |
| Uma biblioteca de ícones; nada de emoji como ícone | `no-restricted-imports`; `no-restricted-syntax` | 2 |
| Sombra só dos tokens, numa escala de elevação; relevo pela classe do tema | Reset `--shadow-*` e `no-unknown-classes`; `inventario.mjs` | 2 |
| Raio só da escala; nada de `rounded-xl` nem raio arbitrário | Reset `--radius-*`; `no-unknown-classes` e `no-restricted-classes` | 2 |
| Todo campo tem contorno de 3:1 (WCAG 1.4.11), nos dois temas | `interface.spec.ts` | 5 |
| Botão só com ícone tem nome e dica, que abre no foco e fecha com `Esc` (WCAG 1.4.13); nada de `title` como dica | `interface.spec.ts`; axe (`button-name`); `no-restricted-syntax` | 2 e 5 |
| No React Native, área segura e teclado só pelas bibliotecas | `no-restricted-imports` (`SafeAreaView`, `KeyboardAvoidingView`) | 2 |
| Nada atrás do teclado nem das barras do sistema | Maestro: o último campo com o teclado aberto, a navegação de três botões, telefone pequeno e fonte no máximo | 5 e 6 |
| CPF, CEP e códigos como texto com `inputmode="numeric"` | `no-restricted-syntax` | 2 |
| A tarefa principal só com teclado, dentro do orçamento de passos | Teste de tarefa no Playwright | 5 |
| Sugestão do agente, decisão humana e resultado com estados próprios; voltar da revisão não perde dados; depois da ação, texto que avisa e foco na próxima | Teste de fluxo no Playwright | 5 |
| O que a jornada aprendeu vira critério de aceitação | Teste na suíte de aceitação, guardado pela Fase 1 | 1 e 5 |
| O inventário não piora | `inventario.mjs --comparar` no CI | 2 e 8 |

---

## 23. Por perfil

| Perfil | O que vale |
|---|---|
| Protótipo | A direção rápida e o tema com o reset: dez minutos que já tiram o roxo |
| Projeto pessoal | Mais o lint de tokens e o ciclo de screenshot |
| Produto web | Tudo |
| App mobile | Tudo, com os componentes nativos, o Maestro e o teste com a fonte no máximo, no tablet, com o teclado aberto e com a navegação de três botões |
| Landing page, marketing | Direção forte, um momento de movimento orquestrado, LCP e CLS |
| Painel interno, admin | Densidade, tabelas, `tabular-nums`, teclado; quase nenhuma animação |
| Biblioteca de componentes | Storybook com uma história por estado, regressão visual, acessibilidade e tokens como API |
| Projeto que já existe, com tela | O tapa de design (seção 19) antes de qualquer tela nova; o inventário no CI depois |

---

## Fontes

- Anthropic: [Improving frontend design through Skills](https://claude.com/resources/articles/improving-frontend-design-through-skills) e a skill [frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) (os sinais de IA e o processo em duas passadas)
- Vercel: [Teaching agents product design at Vercel](https://vercel.com/blog/teaching-agents-product-design-at-vercel) (jun/2026), [How our agents build on-brand pages with design.md](https://vercel.com/blog/how-our-agents-build-on-brand-pages-with-design-md), [AGENTS.md outperforms skills in our agent evals](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals)- Vercel: [Web Interface Guidelines](https://vercel.com/design/guidelines) ([repositório](https://github.com/vercel-labs/web-interface-guidelines))
- Emil Kowalski: [Great animations](https://emilkowal.ski/ui/great-animations) e as [skills de animação](https://github.com/emilkowalski/skills)
- ibelick: [ui-skills](https://github.com/ibelick/ui-skills) (a skill `baseline-ui`)
- Paul Bakaus: [Skill engineering and the case against one-shot AI design](https://www.latent.space/p/skill-engineering-design) (Latent Space) e o [Impeccable](https://github.com/pbakaus/impeccable)
- Google: [DESIGN.md](https://github.com/google-labs-code/design.md) e o [anúncio no Stitch](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-design-md/)
- W3C Design Tokens Community Group: [formato 2025.10, a primeira versão estável](https://www.designtokens.org/tr/2025.10/)
- React: [19.2](https://react.dev/blog/2025/10/01/react-19-2), [19.3](https://react.dev/blog/2026/09/09/react-19-3) e o [resumo da React Conf 2025](https://react.dev/blog/2025/10/16/react-conf-2025-recap) (React Compiler 1.0)
- [Tailwind CSS v4.3](https://tailwindcss.com/blog/tailwindcss-v4-3) e o [eslint-plugin-better-tailwindcss](https://github.com/schoero/eslint-plugin-better-tailwindcss)
- shadcn/ui: [Base UI como padrão](https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default) (jul/2026)
- web.dev: [View Transitions na mesma página viram Baseline](https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available) (out/2025) e [os limites das Core Web Vitals](https://web.dev/articles/defining-core-web-vitals-thresholds)
- Expo: [SDK 58](https://expo.dev/changelog/sdk-58), [Native tabs](https://docs.expo.dev/router/advanced/native-tabs/) e [GlassEffect](https://docs.expo.dev/versions/v55.0.0/sdk/glass-effect/); [React Native 0.88](https://reactnative.dev/blog/2026/10/19/react-native-0.88)
- Software Mansion: [Reanimated 4](https://swmansion.com/blog/reanimated-4-stable-release-the-future-of-react-native-animations-ba68210c3713) e o [changelog](https://swmansion.com/changelog/react-native-reanimated/)
- Apple: [mudanças do Liquid Glass no iOS 27](https://macrumors.com/2026/06/10/how-liquid-glass-is-changing-in-ios-27) (MacRumors) e os [kits de design do iOS 27](https://developer.apple.com/news?id=e2lxw9l1)
- Storybook: [testes visuais](https://storybook.js.org/docs/writing-tests/visual-testing) e [acessibilidade](https://storybook.js.org/blog/the-accessibility-pipeline-for-frontend-teams/)
- Callstack: [Reassure](https://github.com/callstack/reassure); Benji Taylor: [Agentation](https://github.com/benjitaylor/agentation)
- Anthropic: [Claude Design](https://www.anthropic.com/news/claude-design-anthropic-labs) (abr/2026)
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) e a [Lei Brasileira de Inclusão](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13146.htm) (art. 63)
- GOV.UK Design System: [select](https://design-system.service.gov.uk/components/select), [date input](https://design-system.service.gov.uk/components/date-input), [check answers](https://design-system.service.gov.uk/patterns/check-answers/) e [por que trocaram o `type="number"`](https://technology.blog.gov.uk/2020/02/24/why-the-gov-uk-design-system-team-changed-the-input-type-for-numbers/) (2020)
- Nielsen Norman Group: [chaves liga-desliga](https://www.nngroup.com/articles/toggle-switch-guidelines/), [usabilidade de ícones](https://www.nngroup.com/articles/icon-usability/) e [rolagem infinita](https://www.nngroup.com/articles/infinite-scrolling-tips/)
- Baymard Institute: [form design](https://baymard.com/learn/form-design)
- Jon Yablonski: [Laws of UX](https://lawsofux.com/) (Fitts, Hick, Jakob, Postel, pico e fim)
- Max Stoiber: [Margin considered harmful](https://mxstbr.com/thoughts/margin) e [Gap is the new margin](https://frontendmasters.com/blog/gap-is-the-new-margin/) (Frontend Masters)
- Expo: [Symbols](https://docs.expo.dev/versions/latest/sdk/symbols/) (SF Symbols e animações no iOS)
- Dicas: [WCAG 1.4.13, conteúdo no hover ou no foco](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html); Nielsen Norman Group, [tooltip guidelines](https://www.nngroup.com/articles/tooltip-guidelines/); Heydon Pickering, [Tooltips & Toggletips](https://inclusive-components.design/tooltips-toggletips/); o Tooltip do [Base UI](https://base-ui.com/react/components/tooltip) e do [Radix](https://www.radix-ui.com/primitives/docs/components/tooltip)
- Tipografia: Robert Bringhurst, *The Elements of Typographic Style* (medida de 45 a 75 caracteres);
  WCAG, [1.4.4 Resize text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) e
  [1.4.12 Text spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing); MDN,
  [`text-box-trim`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-box-trim)
  e [`hyphens`](https://developer.mozilla.org/en-US/docs/Web/CSS/hyphens); web.dev,
  [novidades de agosto de 2026](https://web.dev/blog/web-platform-08-2026) (`text-box` no Firefox
  154); caniuse, [`text-wrap: pretty`](https://caniuse.com/mdn-css_properties_text-wrap_pretty);
  The Register, [o caso do Google Fonts em Munique](https://www.theregister.com/2022/01/31/website_fine_google_fonts_gdpr/) (2022)
- Texto que passa da altura: W3C, [falha F104](https://www.w3.org/WAI/WCAG22/Techniques/failures/F104)
  (texto cortado por `overflow: hidden` com o espaçamento aumentado); Nielsen Norman Group,
  [progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/) e
  [accordions on desktop](https://www.nngroup.com/articles/accordions-on-desktop/); Chrome for
  Developers, [animar até o tamanho intrínseco](https://developer.chrome.com/docs/modern-web-guidance/guides/css/animate-to-intrinsic-sizes)
  (`interpolate-size`) e o guia de
  [conteúdo escondido que a busca acha](https://github.com/GoogleChrome/modern-web-guidance/blob/main/skills/modern-web-guidance/guides/ui-behaviors/search-hidden-content.md);
  caniuse, [`interpolate-size`](https://caniuse.com/mdn-css_properties_interpolate-size_allow-keywords)
- Teclado e barras do sistema: Expo, [keyboard handling](https://docs.expo.dev/guides/keyboard-handling/), [safe areas](https://docs.expo.dev/develop/user-interface/safe-areas/) e [edge-to-edge no Android](https://expo.dev/blog/edge-to-edge-display-now-streamlined-for-android); [react-native-keyboard-controller](https://kirillzyusko.github.io/react-native-keyboard-controller/); [react-native-safe-area-context](https://github.com/AppAndFlow/react-native-safe-area-context); Android, [edge-to-edge](https://developer.android.com/develop/ui/views/layout/edge-to-edge); Chrome, [o teclado e o viewport](https://developer.chrome.com/blog/viewport-resize-behavior)
