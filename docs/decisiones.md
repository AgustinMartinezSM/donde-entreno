# Decisiones técnicas

Cada una dice qué problema había, qué se eligió y qué costo tiene.

## 1. Las páginas públicas salen de una caché

**Problema.** La API está en un plan gratuito que la duerme. Despertarla puede llevar más de un
minuto, y la primera visita veía bloques grises todo ese tiempo.

**Decisión.** El servidor de Next guarda la última respuesta buena de cada consulta pública y la
renueva por detrás. Un error de la API nunca pisa lo guardado. Un 404 sí se guarda: si una actividad
se pausa, tiene que dejar de verse.

**Se descartó** el `revalidate` de `fetch`, porque solo guarda las respuestas 200 y una actividad
pausada quedaría visible para siempre.

**Costo.** Un cambio puede tardar una visita en aparecer.

Código: `src/lib/cachePublica.ts` y `src/lib/pedirPublico.ts`.

## 2. Token de acceso corto y token de renovación que rota

**Problema.** Con un solo token de 60 minutos había que volver a ingresar todo el tiempo. Uno de 30
días no se puede anular si alguien lo roba.

**Decisión.** El token de acceso dura poco y se renueva con otro que sirve una sola vez. La base
guarda solo su hash. Si aparece uno ya usado, se anula toda la cadena de esa sesión. Hay 30 segundos
de tolerancia para cuando dos pestañas renuevan a la vez.

**Se descartó** guardarlo en una cookie `HttpOnly`: la web y la API están en dominios distintos y
los navegadores bloquean las cookies de terceros.

**Costo.** El token de renovación queda en `localStorage`, al alcance de un ataque XSS. Con un
dominio propio conviene pasarlo a una cookie.

Código: `RefreshTokenService`. Las pruebas de integración encontraron un error que las unitarias no
veían: la anulación se deshacía junto con la transacción que rechazaba el pedido.

## 3. Las publicaciones se revisan; las fotos, no

**Problema.** Un catálogo con datos falsos no le sirve a nadie, pero revisar todo a mano demora a
quien publica.

**Decisión.** Las actividades nuevas y los cambios importantes esperan la aprobación de un
administrador. Mientras tanto se sigue viendo la versión anterior. Las fotos se publican al instante
y se pueden dar de baja después.

**Costo.** Una foto fuera de lugar puede estar visible hasta que alguien la reporte o la revise.

## 4. El asistente no escribe datos

**Problema.** Un modelo de lenguaje puede inventar un club o un teléfono, y acá eso manda a alguien a
un lugar que no existe.

**Decisión.** Dondi entiende la mayoría de las consultas con reglas propias. Si se enciende Gemini,
el modelo solo traduce la pregunta a filtros: el backend los compara con el catálogo, hace la
búsqueda y arma los enlaces. Si el modelo falla o se acaba el límite diario, siguen las reglas.

Ante un síntoma grave no recomienda deportes ni manda el texto a ningún lado. Esa regla se cumple en
el navegador y también en el backend. Las dos versiones corren
[los mismos casos de prueba](../frontend/donde-entreno-web/src/lib/asistente/casosDeSalud.json).

**Costo.** Las reglas entienden menos variantes que un modelo y hay que mantenerlas en dos lenguajes.

## 5. Scripts SQL numerados, sin herramienta de migraciones

**Problema.** El esquema tiene que ser igual en local y en producción, y un cambio no puede romper la
versión publicada.

**Decisión.** Cada cambio es un script nuevo que solo agrega. Se corre antes de publicar el código que
lo usa, y el código anterior lo ignora.

**Costo.** Nadie registra qué scripts corrió cada base: hay que llevar la cuenta. Si el proyecto
suma más personas, conviene pasar a Flyway. Las pruebas automáticas corren todos los scripts sobre
una base vacía en cada cambio.

## 6. Búsqueda sin tildes en PostgreSQL

**Problema.** "natacion" no encontraba "Natación".

**Decisión.** La extensión `unaccent` de PostgreSQL, registrada como función en Hibernate para no
pasar las consultas a SQL nativo.

**Se descartó** un buscador aparte: son pocas actividades y sería otro servicio para mantener.

**Costo.** Recorre la tabla completa. Con miles de actividades haría falta un índice.

## 7. Contactos de ejemplo que no llegan a nadie

**Problema.** Los datos de muestra tenían teléfonos inventados, que podían ser de una persona real.

**Decisión.** Los perfiles de ejemplo usan correos `@dondeentreno.example`, un dominio reservado que
no puede existir. El sitio los reconoce, avisa que son de ejemplo y no abre WhatsApp.
