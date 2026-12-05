// O pool do app: um por processo, criado uma vez. Todo acesso ao banco passa por aqui
// (o lint barra o driver fora de src/db/). Vai para src/db/index.ts.
// npm i pg && npm i -D @types/pg
import pg from "pg";

const numero = (nome: string, padrao: number) => Number(process.env[nome] ?? padrao);

function criarPool() {
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    // A conta: DB_POOL_MAX × instâncias × workers ≤ limite do banco − reserva (fundamento 14).
    max: numero("DB_POOL_MAX", 10),
    // Pool esgotado falha rápido; quem chama responde 503, em vez de enfileirar até travar tudo.
    connectionTimeoutMillis: numero("DB_ESPERA_MS", 5_000),
    // Menor que o tempo ocioso do pooler, do banco e do firewall.
    idleTimeoutMillis: numero("DB_OCIOSA_MS", 10_000),
    // Defesa extra: o valor que vale é o do papel do app, no banco (papel-do-app.sql).
    statement_timeout: numero("DB_CONSULTA_MS", 5_000),
    idle_in_transaction_session_timeout: numero("DB_TRANSACAO_OCIOSA_MS", 30_000),
    application_name: process.env.DB_APP_NAME ?? "app-web",
  });
  // Sem isto, uma conexão ociosa que cai (banco reiniciou, rede caiu) derruba o processo.
  pool.on("error", (erro) => console.error("db: conexão ociosa caiu", erro));
  return pool;
}

// Em desenvolvimento, a recarga a quente reexecuta este módulo: o globalThis guarda o pool,
// para não abrir um pool novo a cada arquivo salvo.
const global = globalThis as typeof globalThis & { __poolDoApp?: pg.Pool };
export const pool = (global.__poolDoApp ??= criarPool());

// Consulta avulsa: o pool pega e devolve a conexão sozinho.
export function consulta<T extends pg.QueryResultRow = pg.QueryResultRow>(sql: string, valores?: unknown[]) {
  return pool.query<T>(sql, valores);
}

// Transação: a conexão volta ao pool em qualquer caminho. Conexão que não conseguiu nem fazer
// ROLLBACK está quebrada e é descartada, em vez de voltar para o próximo usuário.
// Dentro de fn, nada de chamada a serviço de fora nem espera da pessoa (fundamento 9).
export async function transacao<T>(fn: (conexao: pg.PoolClient) => Promise<T>): Promise<T> {
  const conexao = await pool.connect();
  let quebrada = false;
  // Conexão emprestada que cai (o banco encerrou a transação ociosa, a rede caiu) dispara "error"
  // nela mesma. O ouvinte do pool só cobre as ociosas: sem este, o erro derruba o processo.
  const aoCair = (erro: Error) => { quebrada = true; console.error("db: conexão caiu durante a transação", erro.message); };
  conexao.on("error", aoCair);
  try {
    await conexao.query("BEGIN");
    const resultado = await fn(conexao);
    await conexao.query("COMMIT");
    return resultado;
  } catch (erro) {
    try { await conexao.query("ROLLBACK"); } catch { quebrada = true; }
    throw erro;
  } finally {
    conexao.off("error", aoCair);
    conexao.release(quebrada);
  }
}

// Para as métricas e o alerta: espera contínua no pool é o primeiro sinal de vazamento ou de
// pool pequeno demais.
export function metricas() {
  return { total: pool.totalCount, ociosas: pool.idleCount, esperando: pool.waitingCount };
}

// No SIGTERM: pare de aceitar requisições, espere as que estão em curso e chame encerrar().
export function encerrar() {
  global.__poolDoApp = undefined;
  return pool.end();
}

// Erro de pool esgotado, para a rota responder 503 com "tente de novo em instantes".
export const poolEsgotado = (erro: unknown) =>
  erro instanceof Error && /timeout exceeded when trying to connect/i.test(erro.message);
