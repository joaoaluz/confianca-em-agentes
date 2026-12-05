// O pool devolve toda conexão, falha rápido quando esgota e corta consulta e transação esquecidas.
// Roda contra o banco de TESTE, com pool pequeno para o problema aparecer:
//   DATABASE_URL=<banco de teste> DB_POOL_MAX=2 DB_ESPERA_MS=300 DB_CONSULTA_MS=500 \
//   DB_TRANSACAO_OCIOSA_MS=500 node --test --test-force-exit --experimental-strip-types \
//     tests/aceitacao/vazamento.test.ts
// O --test-force-exit encerra mesmo com conexões vazadas, que manteriam o processo vivo.
// Com Vitest ou Jest, troque os imports de node:test e node:assert pelos do projeto.
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { consulta, encerrar, metricas, poolEsgotado, transacao } from "../../src/db/index.ts";

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));
// Com vazamento, fechar o pool esperaria para sempre as conexões que não voltaram.
after(() => Promise.race([encerrar(), espera(2_000)]));
const limite = { timeout: 15_000 };

test("20 transações ao mesmo tempo, metade falhando no meio: todas as conexões voltam ao pool", limite, async () => {
  const resultados = await Promise.allSettled(
    Array.from({ length: 20 }, (_, i) =>
      transacao(async (c) => {
        await c.query("select pg_sleep(0.02)");
        if (i % 2) throw new Error("falha de propósito no meio da transação");
        return i;
      }),
    ),
  );
  assert.equal(resultados.filter((r) => r.status === "fulfilled").length, 10);
  const m = metricas();
  assert.equal(m.esperando, 0, "requisições ainda esperando conexão");
  assert.equal(m.ociosas, m.total, "conexões que não voltaram ao pool");
  assert.equal((await consulta<{ ok: number }>("select 1 as ok")).rows[0].ok, 1);
});

test("pool esgotado falha rápido, em vez de enfileirar para sempre", limite, async () => {
  // Ocupa todas as conexões (DB_POOL_MAX) com consultas um pouco mais longas que DB_ESPERA_MS.
  const max = Number(process.env.DB_POOL_MAX ?? 10);
  const ocupadas = Array.from({ length: max }, () => consulta("select pg_sleep(0.45)"));
  await espera(50);
  const inicio = Date.now();
  await assert.rejects(consulta("select 1"), (e) => poolEsgotado(e));
  assert.ok(Date.now() - inicio < 2_000, "demorou demais para desistir da conexão");
  await Promise.all(ocupadas);
});

test("consulta lenta é cortada pelo statement_timeout, e a conexão volta", limite, async () => {
  await assert.rejects(consulta("select pg_sleep(5)"), /statement timeout/);
  const m = metricas();
  assert.equal(m.ociosas, m.total);
});

test("transação esquecida aberta é encerrada pelo banco", limite, async () => {
  await assert.rejects(
    transacao(async (c) => {
      await c.query("select 1");
      await espera(1_500); // a transação fica ociosa mais que DB_TRANSACAO_OCIOSA_MS
      await c.query("select 1");
    }),
  );
  const m = metricas();
  assert.equal(m.esperando, 0);
  assert.equal((await consulta<{ ok: number }>("select 1 as ok")).rows[0].ok, 1);
});
