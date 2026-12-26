# Arquitectura

```mermaid
flowchart LR
    V[Navegador] --> W[Next.js<br/>Vercel]
    V -->|con sesión, y búsquedas en vivo| A[API Spring Boot<br/>Render]
    W -->|páginas públicas, con caché| A
    A --> D[(PostgreSQL<br/>Supabase)]
    A --> S[Imágenes<br/>Supabase Storage]
    A -.->|opcional, apagado| G[Google Gemini]
```

## Las partes

**Frontend** (`frontend/donde-entreno-web`). Next.js con App Router.

| Carpeta | Contenido |
|---|---|
| `src/app` | Las rutas |
| `src/components` | Componentes, agrupados por tema |
| `src/services` | Un archivo por recurso de la API. Revisan la forma de cada respuesta antes de usarla |
| `src/lib` | Reglas sin interfaz: horarios, búsqueda, asistente, caché |

**Backend** (`backend/donde-entreno-api/donde-entreno-api`). Spring Boot en capas: `controller`
recibe el pedido, `service` aplica las reglas y maneja la transacción, `repository` consulta la base
y `mapper` arma el `dto` de respuesta. Las entidades no salen de la API. `asistente` y `security`
tienen paquete propio.

**Base de datos** (`database/scripts`). Scripts SQL numerados. Hibernate no crea ni modifica tablas.

## Cómo viaja un pedido

**Una página pública.** Next la arma en el servidor con la última respuesta guardada de la API. Si
esa respuesta tiene más de un minuto, la renueva por detrás. Por eso la página abre aunque la API
esté dormida.

**Una acción con sesión.** El navegador habla directo con la API y manda el token de acceso. Nada de
eso pasa por la caché.

**Una publicación nueva.** Quien da clases manda una solicitud, que no es todavía una actividad. Un
administrador la revisa y, si la aprueba, recién ahí se crea la actividad y aparece en el buscador.

## Permisos

Los define el backend, en `SecurityConfig`: `/api/admin/**` exige rol de administrador,
`/api/publicador/**` exige rol de publicador y `/api/usuario/**` exige sesión. Además, cada consulta
del publicador filtra por su propio perfil.

El frontend también redirige a quien no tiene permiso (`src/proxy.ts`), pero solo por comodidad: esa
cookie se puede falsificar y no protege ningún dato.
