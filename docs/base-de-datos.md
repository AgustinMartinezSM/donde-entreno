# Base de datos

PostgreSQL. El esquema sale de los scripts de [`database/scripts`](../database/scripts), que se
corren en orden numérico. El [README](../README.md#1-base-de-datos) tiene el comando.

## Las tablas por tema

| Tema | Tablas |
|---|---|
| Catálogo | `actividad`, `horario_actividad`, `imagen`, `deporte`, `categoria_deportiva` |
| Lugares | `ciudad`, `barrio`, `ubicacion` |
| Cuentas | `usuario`, `rol`, `refresh_token`, `perfil_publicador` |
| Publicación | `solicitud_publicacion`, `solicitud_cambio_actividad` y sus horarios |
| Guardados y gustos | `favorito_actividad`, `coleccion_guardados`, `deporte_preferido`, `foto_guardada` |
| Confianza | `valoracion`, `pregunta_actividad`, `interes_actividad`, `entrenamiento_usuario`, `reporte` |
| Comunidad | `seguimiento_publicador`, `novedad`, `feed_event`, `notificacion`, `comentario_imagen`, `me_gusta_*` |
| Mensajes y grupos | `conversacion`, `mensaje`, `miembro_actividad`, `aviso_grupo`, `comentario_aviso` |
| Eventos | `evento_deportivo`, `interes_evento` |
| Uso | `evento_interaccion` |

Una actividad no guarda su ciudad: la obtiene de su `ubicacion`. La base no impide que una ubicación
tenga un barrio de otra ciudad; eso lo controla el backend.

## Para cambiar el esquema

1. Agregar un script con el número siguiente. Los anteriores no se editan.
2. Que solo agregue: columnas que aceptan `NULL` o tablas nuevas, para que el código publicado siga
   andando.
3. Correrlo en producción antes de publicar el código que lo usa.
4. Si modifica datos, guardar un respaldo y escribir la vuelta atrás en
   [`database/rollback`](../database/rollback).

Los scripts `04`, `06`, `08`, `09`, `11` y `13` son consultas de verificación y no hace falta
correrlos.

## Acceso

Supabase publica el esquema por su propia API. El script `39` activa la seguridad por fila para que
nadie lea las tablas sin pasar por el backend. Una tabla nueva también la necesita.
