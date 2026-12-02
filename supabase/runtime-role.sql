-- Run as project owner AFTER 001_store.sql. Replace the password locally.
-- Do NOT commit a real password. Use this login in the Vercel DATABASE_URL.
DO $bootstrap$
DECLARE chosen_password text := 'SUBSTITUA_POR_SENHA_ALEATORIA_FORTE';
BEGIN
  IF chosen_password LIKE 'SUBSTITUA%' OR length(chosen_password) < 32 THEN
    RAISE EXCEPTION 'Substitua a senha por um segredo aleatório de pelo menos 32 caracteres';
  END IF;
  EXECUTE format('CREATE ROLE store_app LOGIN PASSWORD %L', chosen_password);
END $bootstrap$;
GRANT USAGE ON SCHEMA store TO store_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA store TO store_app;
-- The web server can check permissions and append audit records, not grant roles
-- or rewrite/delete the audit trail. Bootstrap uses the owner's separate URL.
REVOKE INSERT, UPDATE, DELETE ON store.admins FROM store_app;
REVOKE UPDATE, DELETE ON store.audit FROM store_app;
ALTER ROLE store_app SET search_path = store;
