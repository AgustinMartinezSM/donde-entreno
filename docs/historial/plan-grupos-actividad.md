# Grupos por actividad (plan propuesto)

Estado: **PROPUESTO**, pendiente de aprobación de Agustín.
Roadmap: `docs/historial/roadmap-social-dondeentreno.md` (Fase 8, punto 3).

## Antes que nada: el trade-off de fondo

Este es **el bloque de mayor costo y mayor riesgo** de todos los que
quedan, y el que menos evidencia de demanda tiene hoy:

- Es la primera superficie donde **una persona le escribe a una
  audiencia de desconocidos** dentro de la app. El inbox es 1:1 —si
  alguien se pasa de la raya, lo lee una sola persona—; un grupo lo
  lee todo el grupo.
- La moderación sigue siendo **unipersonal**.
- Y en producción hoy hay **poco contenido y pocos usuarios**: no hay
  todavía una masa de gente pidiendo un lugar donde hablar entre sí.

**No es una razón para no hacerlo**, y el plan de abajo lo hace. Es una
razón para que el V1 sea **el mínimo que entrega el valor real** y deje
afuera lo que abre el riesgo sin necesidad. El propio roadmap ya lo
anticipa: "chat libre de grupos (V2) y realtime (V3) — solo con la
moderación probada".

## Relevamiento (verificado en código)

- **No existe ninguna forma de "ser miembro" de una actividad.** Lo que
  hay son tres vínculos distintos: `favorito_actividad` (guardar),
  `interes_actividad` (QUIERO_PROBAR / YA_PROBE) y
  `entrenamiento_usuario` (el check-in "entrené acá").
- **Se sigue al PUBLICADOR, no a la actividad**
  (`seguimiento_publicador`). Un grupo por actividad es una audiencia
  que hoy no está modelada.
- **El patrón de comentarios ya existe y es moderable**:
  `comentario_imagen` con estados, `ocultarPorPublicador` y
  `ocultarPorAdmin`. Un comentario en un grupo puede reusar ese molde
  entero en vez de inventar otro.
- Las reacciones (script 37) también son reusables.

## Alcance propuesto (V1)

El grupo es **el espacio de una actividad para quienes van**: el
publicador avisa, los miembros responden. Concretamente:

1. **`miembro_actividad`** (script 38): usuario + actividad + estado
   (`ACTIVO` / `SALIO`). Unirse y salir son del usuario.
2. **`aviso_grupo`**: lo que el publicador le cuenta a ese grupo. Mismo
   molde que `novedad` (texto + foto opcional ya publicada + estado).
3. **Comentarios de los miembros** en cada aviso, reusando el molde de
   `comentario_imagen` (estados, ocultar por publicador, ocultar por
   admin, reportes).
4. **Reacciones** en el aviso, reusando el molde del script 37.
5. **Superficies**: pestaña "Grupo" en el detalle de la actividad
   (visible solo para miembros), y `/publicador/actividades/{id}/grupo`
   para el publicador.

## Decisiones que pide este plan (con recomendación)

### 1. Se entra al grupo EXPLÍCITAMENTE, no por check-in

La tentación es usar `entrenamiento_usuario` ("entrené acá") como
pertenencia automática: el dato ya está. **Recomiendo no hacerlo.**
Marcar que entrenaste una vez es un acto distinto de sumarte a un
espacio donde vas a recibir avisos y donde otros van a ver lo que
escribís. Que la app te meta en un grupo por algo que hiciste con otra
intención es exactamente cómo se pierde la confianza.

Botón explícito: **"Sumarme al grupo"**, y salir cuando quieras.

### 2. En V1 escribe el publicador; los miembros comentan y reaccionan

Es decir: **no hay chat libre miembro↔miembro**. El grupo es un tablón
con respuestas, no una sala de chat.

Esto entrega lo que de verdad hace falta —"mañana se suspende por
lluvia", "cambiamos de cancha"— sin abrir el canal más difícil de
moderar de todo el producto. El chat libre es V2 del roadmap, y
conviene decidirlo cuando haya grupos vivos y se vea cómo se comportan.

### 3. El grupo es PRIVADO para sus miembros, y el admin no lo lee

Mismo criterio que el inbox: no existe endpoint que devuelva el
contenido de un grupo a un admin. Ante un **reporte**, ve el comentario
reportado con contexto mínimo. Y, como en el inbox, esto se escribe en
`/privacidad` y `/normas` en el mismo bloque.

### 4. Notificación solo del AVISO, y con tope

El aviso del publicador notifica a los miembros (es la razón de ser del
grupo). Los **comentarios de otros miembros NO notifican a todos**: un
aviso con quince comentarios sería quince campanitas para cada
miembro. El publicador sí recibe aviso de los comentarios en su grupo,
como ya pasa con los comentarios de sus fotos.

Tope: **2 avisos por día por actividad** — mismo criterio que las
novedades, y acá pesa más porque el grupo es más íntimo.

### 5. Solo actividades PUBLICADAS tienen grupo

Sin esto habría grupos colgando de actividades pausadas o en revisión,
con miembros que no pueden ir a ninguna parte.

## Qué NO entra

- **Chat libre entre miembros** (V2, ver recomendación 2).
- **Realtime** (V3): mismo argumento de siempre — Render free tier hace
  spin-down.
- **Roles dentro del grupo** (moderadores auxiliares): no hay volumen
  que lo justifique.
- **Adjuntar fotos en comentarios**: otra cola de moderación.

## Verificación y deploy

1. Unit (unirse/salir idempotentes, solo miembros ven y comentan, el
   tope de avisos, solo actividades publicadas) + **IT propio** con el
   camino completo: unirse → ver el grupo → el publicador avisa →
   llega la notificación → comentar → el publicador oculta un
   comentario → salir deja de mostrar el grupo. Cada aserción de
   desaparición prueba antes la aparición.
2. **IT de privacidad**: un no-miembro recibe 404 (no 403) al pedir el
   grupo, y **no existe endpoint de admin que devuelva su contenido**.
3. Script 38 (Agustín) → ITs → backend → frontend → su smoke.

---

## Estado: EN PRODUCCIÓN (2026-08-25), pendiente el smoke

`main` = `origin/main` = **`4975ae5`**. Script 38 aplicado por Agustín
antes del deploy. Backend `e76c89e` + frontend `4975ae5`.

Las 5 recomendaciones quedaron en código.

### Detalle de diseño que apareció al implementar

**El publicador NO es miembro de su propio grupo** —no "va" a su
actividad, así que nunca se suma— y su panel recibía la lista vacía.
Ahora el **dueño ve su grupo sin ser miembro** (es su espacio y es
quien lo modera), pero `esMiembro` sigue reflejando la membresía real,
que es lo que decide el botón. Lo fija un test.

### Verificación

- 604 unit + 139 ITs verdes, **al primer intento**.
- `GruposActividadIT` (5 casos) incluye los de privacidad: el curioso
  **y un ADMIN** reciben la lista vacía, y pedir un aviso ajeno da 404
  —con la aparición probada antes en cada caso—.
- Marcador del backend: `OPTIONS /api/usuario/grupos/1/miembros`
  **404 → 200 con `allow: PUT,DELETE,OPTIONS`**, validado con control.
- **Verificación profunda post-deploy** (era el deploy más grande de la
  serie: 4 tablas + CHECK reescrito): catálogo, detalle de actividad,
  perfiles, novedades, eventos y filtros en 200; grupo, inbox y feed en
  401 anónimos.
- Frontend: la sección se ve en el detalle, consola limpia, rutas
  públicas 200, `/publicador/actividades/[id]/grupo` en 307 anónimo, y
  **cero llamadas a `/grupos` como visitante**.

### Para el smoke

Hace falta **dos cuentas**: una que se sume al grupo de una actividad
publicada y la del publicador para mandar el aviso. Con una sola cuenta
solo se ve la invitación.

1. Con la cuenta usuario: entrar a la actividad → "Sumarme al grupo".
2. Con la del publicador: `/publicador/actividades/{id}/grupo` → avisar.
3. Volver a la cuenta usuario: el aviso está y llegó la campanita.
4. Comentar y reaccionar.
5. Con el publicador: ocultar ese comentario y ver que desaparece.
6. Con la cuenta usuario: "Salir del grupo" → deja de ver los avisos.
7. El tercer aviso del día tiene que rebotar.

### La promesa de privacidad, escrita (`1b3f459`)

`/privacidad` tiene la sección "Grupos de actividades" y `/normas`
explica cómo se modera un espacio que nadie más ve. Verificado en
producción por contenido, no solo por estado.

Dos cosas se dicen **antes de que alguien escriba**, porque son
justamente las que sorprenden después:

- los demás miembros ven **tu nombre y la inicial de tu apellido** (es
  la diferencia con el inbox, que es 1:1);
- **salir del grupo NO borra lo que ya escribiste** — para eso están
  los "borrar mi comentario".

Las dos se verificaron en el código antes de escribirlas: `salir` solo
cambia el estado del miembro y no toca los comentarios, y el DTO viaja
con `autorNombre`. **Si alguna cambia, esas páginas cambian con ella.**

---

## ✅ GRUPOS CERRADOS EN PRODUCCIÓN (smoke de Agustín OK, 2026-08-25)

Con esto la **Fase 8 del roadmap queda completa en sus tres puntos**:
canales de novedades, inbox de consultas y grupos por actividad.

### Lo que queda anotado para cuando se retome

- **El chat libre entre miembros (V2) sigue sin hacerse, y a propósito.**
  Es el canal más difícil de moderar del producto. La condición para
  reabrir la discusión no es que pase tiempo: es que haya **grupos
  vivos** y se vea cómo se comportan con el tablón moderado que ya
  existe.
- **Realtime (V3)**: sigue bloqueado por el free tier de Render
  (spin-down). Es una decisión de infraestructura, no de producto.
- **Roles dentro del grupo** (moderadores auxiliares): recién tiene
  sentido con grupos grandes.
- **El trade-off del arranque sigue vigente**: este bloque se hizo con
  poca evidencia de demanda. Si en unas semanas los grupos siguen
  vacíos, la conclusión útil no es "faltan features" sino que el valor
  estaba en otro lado — y conviene mirarlo antes de invertir en V2.
