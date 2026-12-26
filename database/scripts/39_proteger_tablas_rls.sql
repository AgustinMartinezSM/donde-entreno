-- ============================================================
-- Script 39 — Proteger las tablas del acceso directo (RLS)
-- ============================================================
-- Supabase expone el esquema public por su propia API REST. Sin RLS,
-- quien tenga la clave pública del proyecto puede leer y modificar
-- cualquier tabla salteando el backend: usuarios, mensajes y sesiones
-- incluidos.
--
-- DondeEntreno NO usa esa API: todo pasa por el backend, que se conecta
-- como dueño de las tablas. Por eso alcanza con cerrar la puerta:
--   1. RLS activado y SIN políticas = nadie más ve ni toca filas.
--   2. Permisos revocados a los roles públicos (anon, authenticated).
--   3. Lo mismo, por defecto, para las tablas que se creen después.
--
-- NO se usa FORCE ROW LEVEL SECURITY a propósito: alcanzaría también al
-- dueño y dejaría al backend sin ver ninguna fila.
--
-- No modifica datos. Es idempotente. En una base local sin los roles de
-- Supabase solo activa RLS.
--
-- Las tablas nuevas nacen sin permisos para los roles públicos, pero RLS
-- se activa por tabla: volver a correr este script después de crearlas.
--
-- PRE (correr con el MISMO usuario que usa el backend):
--   SELECT COUNT(*) FROM pg_class c
--    WHERE c.relnamespace = 'public'::regnamespace AND c.relkind IN ('r','p')
--      AND pg_get_userbyid(c.relowner) <> current_user;
--   -- esperado: 0 (si no, el backend perdería acceso a esas tablas: NO seguir)

BEGIN;

-- Si alguna tabla queda ocupada, falla rápido en vez de frenar el sitio.
SET LOCAL lock_timeout = '5s';

DO $$
DECLARE
    tabla RECORD;
    rol TEXT;
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_class c
         WHERE c.relnamespace = 'public'::regnamespace
           AND c.relkind IN ('r', 'p')
           AND pg_get_userbyid(c.relowner) <> current_user
    ) THEN
        RAISE EXCEPTION 'Hay tablas de public que no son de %. No se cambió nada.', current_user;
    END IF;

    FOR tabla IN
        SELECT c.relname FROM pg_class c
         WHERE c.relnamespace = 'public'::regnamespace
           AND c.relkind IN ('r', 'p')
           AND NOT c.relrowsecurity
    LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tabla.relname);
    END LOOP;

    FOR rol IN
        SELECT rolname FROM pg_roles WHERE rolname IN ('anon', 'authenticated')
    LOOP
        EXECUTE format('REVOKE ALL ON ALL TABLES IN SCHEMA public FROM %I', rol);
        EXECUTE format('REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM %I', rol);
        EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM %I', rol);
        EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM %I', rol);
    END LOOP;
END
$$;

COMMIT;

-- POST:
--   SELECT COUNT(*) FROM pg_class c
--    WHERE c.relnamespace = 'public'::regnamespace AND c.relkind IN ('r','p')
--      AND NOT c.relrowsecurity;
--   -- esperado: 0
--   SELECT COUNT(*) FROM information_schema.role_table_grants
--    WHERE table_schema = 'public' AND grantee IN ('anon','authenticated');
--   -- esperado: 0
--   Y que el sitio siga listando actividades y permita iniciar sesión.
--
-- Rollback (vuelve a dejar las tablas ABIERTAS; solo si el backend falla):
--   DO $$ DECLARE t RECORD; BEGIN
--     FOR t IN SELECT c.relname FROM pg_class c
--               WHERE c.relnamespace = 'public'::regnamespace AND c.relkind IN ('r','p')
--     LOOP EXECUTE format('ALTER TABLE public.%I DISABLE ROW LEVEL SECURITY', t.relname); END LOOP;
--   END $$;
--   Los permisos revocados no hacen falta: el backend no usa esos roles.
