// As consultas que se repetem usam o índice planejado, com volume de produção no banco de teste.
// E toda chave estrangeira tem índice. Vai para tests/aceitacao/, ao lado do vazamento.test.ts.
//   DATABASE_URL=<banco de teste, com o seed de volume> node --test --test-force-exit \
//     --experimental-strip-types tests/aceitacao/planos.test.ts
// Com Vitest ou Jest, troque os imports de node:test e node:assert pelos do projeto.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { consulta, encerrar } from "../../src/db/index.ts";

// As consultas recorrentes da spec (seção "Consultas recorrentes"), com valores típicos.
// "indice" é o índice que a consulta precisa usar. Consulta nova e recorrente entra aqui no mesmo PR.
const CONSULTAS = [
  {
    nome: "pedidos recentes do cliente",
    sql: "select id, status, total, criado_em from pedidos where cliente_id = $1 order by criado_em desc, id desc limit 20",
    valores: [4242],
    indice: "pedidos_cliente_criado_idx",
  },
  {
    nome: "fila de pedidos pendentes",
    sql: "select id, cliente_id, criado_em from pedidos where status = 'pendente' order by criado_em limit 50",
    valores: [],
    indice: "pedidos_pendentes_idx",
  },
  {
    nome: "cliente pelo e-mail, sem diferenciar maiúsculas",
    sql: "select id, nome from clientes where lower(email) = lower($1)",
    valores: ["Pessoa77@exemplo.com"],
    indice: "clientes_email_lower_idx",
  },
];

// As tabelas que são grandes em produção, com o volume mínimo exigido no banco de teste. Com poucas
// linhas, o banco lê a tabela inteira (e está certo): o plano só vale com volume parecido.
const GRANDES: Record<string, number> = { pedidos: 100_000, clientes: 10_000 };

type No = { "Node Type": string; "Relation Name"?: string; "Index Name"?: string; Plans?: No[] };
const nos = (n: No): No[] => [n, ...(n.Plans ?? []).flatMap(nos)];

before(async () => {
  for (const [tabela, minimo] of Object.entries(GRANDES)) {
    const { rows } = await consulta<{ n: string }>(`select count(*) as n from ${tabela}`);
    assert.ok(Number(rows[0].n) >= minimo, `${tabela} tem ${rows[0].n} linhas; rode o seed de volume (mínimo ${minimo})`);
    await consulta(`analyze ${tabela}`);
  }
});
after(() => encerrar());

for (const c of CONSULTAS) {
  test(`plano: ${c.nome}`, async () => {
    const { rows } = await consulta<{ "QUERY PLAN": [{ Plan: No }] }>(`explain (format json) ${c.sql}`, c.valores);
    const plano = nos(rows[0]["QUERY PLAN"][0].Plan);
    const lidasInteiras = plano.filter((n) => n["Node Type"] === "Seq Scan" && n["Relation Name"]! in GRANDES);
    assert.deepEqual(lidasInteiras.map((n) => n["Relation Name"]), [], `lê a tabela inteira: ${c.sql}`);
    const indices = plano.map((n) => n["Index Name"]).filter(Boolean);
    assert.ok(indices.includes(c.indice), `não usa ${c.indice} (usa: ${indices.join(", ") || "nenhum"})`);
  });
}

test("toda chave estrangeira tem índice que começa pelas colunas dela", async () => {
  const { rows } = await consulta<{ tabela: string; fk: string; colunas: string }>(`
    select c.conrelid::regclass::text as tabela, c.conname as fk,
           string_agg(a.attname, ', ' order by x.n) as colunas
    from pg_constraint c
    cross join lateral unnest(c.conkey) with ordinality as x(attnum, n)
    join pg_attribute a on a.attrelid = c.conrelid and a.attnum = x.attnum
    where c.contype = 'f'
      and c.connamespace = 'public'::regnamespace
      and not exists (
        select 1 from pg_index i
        where i.indrelid = c.conrelid
          and (string_to_array(i.indkey::text, ' ')::int2[])[1:cardinality(c.conkey)] @> c.conkey
          and (string_to_array(i.indkey::text, ' ')::int2[])[1:cardinality(c.conkey)] <@ c.conkey)
    group by c.conrelid, c.conname`);
  assert.deepEqual(rows.map((r) => `${r.tabela}.${r.colunas} (${r.fk})`), []);
});
