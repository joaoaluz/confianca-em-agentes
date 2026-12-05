-- Os limites de conexão e os timeouts ficam no papel (role) de cada carga, numa migration
-- versionada: valem para toda conexão desse papel, venha do pool, do pooler ou de um script.
-- Troque os nomes e os números; a conta do CONNECTION LIMIT é a do fundamento 14.
-- Os papéis já precisam existir (CREATE ROLE ... LOGIN, com a senha fora do git).

-- Requisições web: a tela não espera mais que isso.
ALTER ROLE app_web CONNECTION LIMIT 40;
ALTER ROLE app_web SET statement_timeout = '5s';
ALTER ROLE app_web SET lock_timeout = '3s';
ALTER ROLE app_web SET idle_in_transaction_session_timeout = '30s';

-- Jobs em segundo plano: mais tempo por consulta, menos conexões, para não tomar as da web.
ALTER ROLE app_jobs CONNECTION LIMIT 10;
ALTER ROLE app_jobs SET statement_timeout = '5min';
ALTER ROLE app_jobs SET idle_in_transaction_session_timeout = '1min';

-- Os ajustes valem para as conexões abertas depois desta migration. Para conferir:
-- SELECT rolname, rolconnlimit, rolconfig FROM pg_roles WHERE rolname LIKE 'app_%';
