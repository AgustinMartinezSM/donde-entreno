-- Vuelve atrás el script 40 con las filas guardadas en "respaldo".
-- Repone los datos y conserva el respaldo; para volver a correr el 40
-- hay que borrar antes las tablas respaldo.s40_*.

BEGIN;

UPDATE perfil_publicador p
   SET nombre = r.nombre, slug = r.slug, descripcion = r.descripcion,
       email_contacto = r.email_contacto, whatsapp = r.whatsapp,
       whatsapp_normalizado = r.whatsapp_normalizado,
       telefono_contacto = r.telefono_contacto,
       telefono_contacto_normalizado = r.telefono_contacto_normalizado,
       instagram = r.instagram, sitio_web = r.sitio_web, updated_at = r.updated_at
  FROM respaldo.s40_perfil r WHERE r.id = p.id;

UPDATE ubicacion u
   SET nombre = r.nombre, direccion = r.direccion, updated_at = r.updated_at
  FROM respaldo.s40_ubicacion r WHERE r.id = u.id;

UPDATE actividad a
   SET slug = r.slug, titulo = r.titulo, descripcion = r.descripcion,
       precio_referencia = r.precio_referencia, mostrar_precio = r.mostrar_precio,
       whatsapp_contacto = r.whatsapp_contacto, instagram_contacto = r.instagram_contacto,
       email_contacto = r.email_contacto, updated_at = r.updated_at
  FROM respaldo.s40_actividad r WHERE r.id = a.id;

UPDATE horario_actividad h
   SET dia_semana = r.dia_semana, hora_inicio = r.hora_inicio,
       hora_fin = r.hora_fin, updated_at = r.updated_at
  FROM respaldo.s40_horario r WHERE r.id = h.id;

DELETE FROM horario_actividad h
 USING respaldo.s40_actividad a
 WHERE a.slug = 'karate' AND h.actividad_id = a.id
   AND h.id NOT IN (SELECT id FROM respaldo.s40_horario);

UPDATE imagen i
   SET activa = r.activa, updated_at = r.updated_at
  FROM respaldo.s40_imagen r WHERE r.id = i.id;

COMMIT;
