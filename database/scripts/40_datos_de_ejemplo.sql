-- ============================================================
-- Script 40 — Datos de ejemplo que no se confundan con nadie real
-- ============================================================
-- Los perfiles de muestra usaban el nombre de un club que existe y
-- teléfonos inventados, que pueden ser de una persona. Este script les
-- da nombres ficticios y un correo @dondeentreno.example: ese dominio
-- está reservado (RFC 2606), así que no puede recibir nada. La web lo
-- reconoce y muestra "Actividad de ejemplo" en vez de abrir un chat.
--
-- También completa la actividad de karate que se cargó como prueba.
--
-- Antes de tocar nada copia las filas al esquema "respaldo", que la API
-- de Supabase no expone. Para volver atrás:
--   database/rollback/40_datos_de_ejemplo_rollback.sql
--
-- Se corre UNA vez: si el respaldo ya existe, se detiene sin cambios.

BEGIN;

SET LOCAL lock_timeout = '5s';

-- ---------- Qué perfiles son de ejemplo ----------

CREATE SCHEMA IF NOT EXISTS respaldo;
REVOKE ALL ON SCHEMA respaldo FROM PUBLIC;

CREATE TEMP TABLE nuevo_perfil (
    slug_anterior TEXT, slug TEXT, nombre TEXT, descripcion TEXT
) ON COMMIT DROP;

INSERT INTO nuevo_perfil VALUES
    ('club-atletico-kimberley', 'club-rompeolas', 'Club Rompeolas',
     'Club de barrio con fútbol, jiu jitsu y pileta. Hay grupos para chicos y para adultos.'),
    ('juan-perez-entrenador', 'nico-al-aire-libre', 'Nico al Aire Libre',
     'Entrenamiento funcional en la plaza, en grupos chicos. Si llueve, se reprograma.'),
    ('laura-yoga-studio', 'bajamar-yoga', 'Bajamar Yoga',
     'Estudio de yoga con clases suaves para empezar de cero y grupos reducidos.'),
    ('escuela-de-boxeo-norte', 'boxeo-la-escollera', 'Boxeo La Escollera',
     'Boxeo recreativo para aprender la técnica y ponerse en forma, sin necesidad de pelear.'),
    ('club-atletico-sur', 'dojo-viento-sur', 'Dojo Viento Sur',
     'Karate para adolescentes y adultos, desde el primer día de cinturón blanco.');

-- ---------- Respaldo ----------

CREATE TABLE respaldo.s40_perfil AS
    SELECT p.* FROM perfil_publicador p JOIN nuevo_perfil n ON n.slug_anterior = p.slug;
CREATE TABLE respaldo.s40_ubicacion AS
    SELECT u.* FROM ubicacion u JOIN respaldo.s40_perfil p ON p.id = u.perfil_publicador_id;
CREATE TABLE respaldo.s40_actividad AS
    SELECT a.* FROM actividad a JOIN respaldo.s40_perfil p ON p.id = a.perfil_publicador_id;
CREATE TABLE respaldo.s40_horario AS
    SELECT h.* FROM horario_actividad h JOIN respaldo.s40_actividad a ON a.id = h.actividad_id;
CREATE TABLE respaldo.s40_imagen AS
    SELECT i.* FROM imagen i
     WHERE i.perfil_publicador_id IN (SELECT id FROM respaldo.s40_perfil)
        OR i.actividad_id IN (SELECT id FROM respaldo.s40_actividad);

-- Los cuatro del seed tienen que estar. El de karate solo existe en producción.
DO $$
BEGIN
    IF (SELECT COUNT(*) FROM respaldo.s40_perfil WHERE slug <> 'club-atletico-sur') <> 4 THEN
        RAISE EXCEPTION 'No están los 4 perfiles de ejemplo esperados. No se cambió nada.';
    END IF;
END $$;

-- ---------- Perfiles ----------

UPDATE perfil_publicador p
   SET nombre = n.nombre,
       slug = n.slug,
       descripcion = n.descripcion,
       email_contacto = n.slug || '@dondeentreno.example',
       whatsapp = NULL,
       whatsapp_normalizado = NULL,
       telefono_contacto = NULL,
       telefono_contacto_normalizado = NULL,
       instagram = NULL,
       sitio_web = NULL,
       updated_at = now()
  FROM nuevo_perfil n
 WHERE p.slug = n.slug_anterior;

-- ---------- Sedes ----------

UPDATE ubicacion u
   SET nombre = CASE u.nombre
           WHEN 'Sede Club Atlético Kimberley' THEN 'Sede Rompeolas'
           WHEN 'Natatorio Kimberley' THEN 'Natatorio Rompeolas'
           WHEN 'Laura Yoga Studio' THEN 'Estudio Bajamar'
           WHEN 'Sede Escuela de Boxeo Norte' THEN 'Gimnasio La Escollera'
           WHEN 'club atletico sur' THEN 'Dojo Viento Sur'
           ELSE u.nombre
       END,
       direccion = CASE u.direccion
           WHEN 'av colon 1233' THEN 'Av. Colón 1233'
           ELSE u.direccion
       END,
       updated_at = now()
 WHERE u.id IN (SELECT id FROM respaldo.s40_ubicacion);

-- ---------- Actividades ----------

UPDATE actividad a
   SET whatsapp_contacto = NULL,
       instagram_contacto = NULL,
       email_contacto = p.email_contacto,
       updated_at = now()
  FROM perfil_publicador p
 WHERE p.id = a.perfil_publicador_id
   AND a.id IN (SELECT id FROM respaldo.s40_actividad);

UPDATE actividad a
   SET slug = v.slug, titulo = v.titulo, descripcion = v.descripcion,
       precio_referencia = COALESCE(v.precio, a.precio_referencia),
       mostrar_precio = (COALESCE(v.precio, a.precio_referencia) IS NOT NULL)
  FROM (VALUES
    ('jiu-jitsu-para-adultos-kimberley', 'jiu-jitsu-para-adultos', 'Jiu jitsu para adultos',
     'Técnica, movilidad y lucha controlada. Los que recién empiezan arrancan en un grupo aparte.', NULL::numeric),
    ('futbol-infantil-categoria-2014-kimberley', 'futbol-infantil', 'Fútbol infantil',
     'Entrenamientos con pelota y partidos cortos para chicos de 10 a 12 años.', 16000),
    ('natacion-para-ninos-kimberley', 'natacion-para-chicos', 'Natación para chicos',
     'Grupos por nivel en pileta climatizada, con profes dentro del agua.', NULL),
    ('boxeo-recreativo-adultos-principiantes', 'boxeo-recreativo-adultos-principiantes', 'Boxeo recreativo para principiantes',
     'Guardia, desplazamientos y bolsa para aprender desde cero. No hace falta experiencia previa.', NULL),
    ('funcional-grupal-al-aire-libre-guemes', 'funcional-grupal-al-aire-libre-guemes', 'Funcional al aire libre',
     'Circuitos de fuerza y resistencia en la plaza. Llevá agua y una colchoneta.', NULL),
    ('yoga-inicial-para-principiantes', 'yoga-inicial-para-principiantes', 'Yoga para empezar de cero',
     'Posturas simples, respiración y relajación. Las colchonetas están en el estudio.', NULL),
    ('entrenamiento-personalizado-juan-perez', 'entrenamiento-personalizado', 'Entrenamiento personalizado',
     'Un plan individual según tu objetivo y tu punto de partida.', NULL),
    ('karate', 'karate-para-adolescentes-y-adultos', 'Karate para adolescentes y adultos',
     'Técnica básica, formas y combate controlado. La primera clase es para probar.', 19000)
  ) AS v(slug_anterior, slug, titulo, descripcion, precio)
 WHERE a.slug = v.slug_anterior
   AND a.id IN (SELECT id FROM respaldo.s40_actividad);

-- ---------- Karate: horario creíble e ilustración en vez de fotos ajenas ----------

UPDATE horario_actividad h
   SET dia_semana = 'MARTES', hora_inicio = '19:00', hora_fin = '20:30', updated_at = now()
  FROM respaldo.s40_actividad a
 WHERE a.slug = 'karate' AND h.actividad_id = a.id
   AND h.id = (SELECT MIN(id) FROM horario_actividad WHERE actividad_id = a.id);

INSERT INTO horario_actividad (actividad_id, dia_semana, hora_inicio, hora_fin, activo)
SELECT a.id, 'JUEVES', '19:00', '20:30', true
  FROM respaldo.s40_actividad a WHERE a.slug = 'karate';

UPDATE imagen i
   SET activa = false, updated_at = now()
 WHERE i.id IN (
     SELECT r.id FROM respaldo.s40_imagen r
      WHERE r.actividad_id IN (SELECT id FROM respaldo.s40_actividad WHERE slug = 'karate')
         OR r.perfil_publicador_id IN (SELECT id FROM respaldo.s40_perfil WHERE slug = 'club-atletico-sur')
 );

COMMIT;

-- POST: todos los contactos de ejemplo, sin teléfonos.
SELECT nombre, slug, email_contacto, whatsapp
  FROM perfil_publicador
 WHERE id IN (SELECT id FROM respaldo.s40_perfil)
 ORDER BY id;
