# DondeEntreno

[![Pruebas](https://github.com/AgustinMartinezSM/donde-entreno/actions/workflows/pruebas.yml/badge.svg?branch=main)](https://github.com/AgustinMartinezSM/donde-entreno/actions/workflows/pruebas.yml)

Plataforma web para encontrar dónde entrenar en tu ciudad: clubes, gimnasios, profesores
independientes y actividades deportivas, con horarios, precios, ubicación y contacto.

Quien da clases publica su actividad, un administrador la revisa y, una vez aprobada, aparece en
el buscador.

**Sitio:** [donde-entreno-web.vercel.app](https://donde-entreno-web.vercel.app)

![El inicio, una actividad y el perfil de un club, en celular](docs/imagenes/celular.png)

> La API está en un plan gratuito que la duerme si nadie la usa. Las páginas principales abren igual,
> porque salen de una caché. Ingresar o buscar puede tardar un par de minutos la primera vez.

## Estado

El circuito principal está implementado de punta a punta: registro, solicitud de publicación,
revisión del administrador, publicación, búsqueda y contacto. El contenido cargado es de ejemplo.

Lo que falta está en [Pendientes](#pendientes).

## Qué se puede hacer

**Cualquier visitante**
- Buscar actividades por texto, sin importar las tildes, y filtrar, ordenar y paginar.
- Recorrer por ciudad y por deporte, ver eventos y leer guías.
- Ver el detalle de una actividad y el perfil de quien la publica.
- Consultar a Dondi, el asistente que recomienda deportes y busca actividades del catálogo.

**Usuario registrado**
- Guardar favoritos, armar colecciones y elegir sus deportes.
- Seguir publicadores y ver sus novedades.
- Valorar, preguntar y escribirle a quien publica.
- Registrar entrenamientos, sumarse a grupos y recibir notificaciones.

**Publicador**
- Enviar solicitudes de publicación y pedir cambios sobre lo ya publicado.
- Pausar y reactivar actividades.
- Administrar perfil, fotos, novedades, eventos, grupos y consultas, y ver sus métricas.

**Administrador**
- Aprobar o rechazar solicitudes, cambios e imágenes.
- Atender reportes y ver un tablero con los números de la plataforma.

## Tecnologías

| Parte | Tecnologías |
|---|---|
| Backend | Java 21, Spring Boot 3.5, Spring Security (JWT), Spring Data JPA, Maven |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| Datos | PostgreSQL, con scripts SQL versionados |
| Servicios | Supabase (base e imágenes), Render (API), Vercel (web) |

## Algunas decisiones técnicas

- **Sesiones:** token de acceso JWT y token de renovación que rota. Si se reutiliza uno viejo, el
  backend lo detecta.
- **Permisos en el servidor:** las rutas de administrador y de publicador exigen su rol, y hay
  pruebas de que un publicador no puede ver los datos de otro.
- **Moderación previa:** las actividades nuevas y los cambios importantes se revisan antes de ser
  públicos. Las fotos se publican al instante y se pueden dar de baja.
- **Páginas que abren aunque la API duerma:** el servidor de Next guarda la última respuesta buena y
  la renueva por detrás.
- **Asistente con respaldo:** Dondi funciona con reglas propias. Google Gemini es opcional y viene
  apagado; si falla o se agota la cuota, responde el motor propio. La conversación no se guarda en
  el servidor.
- **Límites de uso** en el asistente, para evitar abusos.

El porqué de cada una, lo que se descartó y lo que cuesta está en
[Decisiones técnicas](docs/decisiones.md).

## Cómo correrlo en local

Hace falta Java 21, Node.js 20 o superior y PostgreSQL.

### 1. Base de datos

Crear una base vacía y ejecutar los scripts de [`database/scripts`](database/scripts) en orden
numérico. Los que tienen `_test_` y terminan en `_queries` (04, 06, 08, 09, 11 y 13) son consultas
de verificación y se saltean.

```bash
export PGCLIENTENCODING=UTF8
createdb -U postgres dondeentreno_db
for f in database/scripts/*.sql; do
  case "$f" in *_queries.sql) continue ;; esac
  psql -U postgres -d dondeentreno_db -v ON_ERROR_STOP=1 -f "$f"
done
```

### 2. Backend

```bash
cd backend/donde-entreno-api/donde-entreno-api

export SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/dondeentreno_db
export SPRING_DATASOURCE_USERNAME=postgres
export SPRING_DATASOURCE_PASSWORD=tu_password
export DONDEENTRENO_AUTH_JWT_SECRET=una-clave-larga-de-al-menos-32-caracteres
export DONDEENTRENO_AUTH_JWT_ISSUER=dondeentreno-local
export DONDEENTRENO_AUTH_JWT_EXPIRATION_MINUTES=60

./mvnw spring-boot:run
```

Queda en `http://localhost:8080`. Para comprobarlo: `http://localhost:8080/api/health`.

### 3. Frontend

```bash
cd frontend/donde-entreno-web
cp .env.example .env.local
npm install
npm run dev
```

Queda en `http://localhost:3000`.

### 4. Primer administrador

Los usuarios de ejemplo están inactivos. Para entrar al panel (`/admin/login`), registrar una cuenta
común desde el sitio y darle el rol en la base local:

```sql
UPDATE usuario
SET rol_id = (SELECT id FROM rol WHERE nombre = 'SUPER_ADMIN')
WHERE email = 'tu-email@ejemplo.com';
```

### Variables opcionales

| Variable | Para qué sirve |
|---|---|
| `DONDEENTRENO_STORAGE_SUPABASE_*` | Subir imágenes a Supabase Storage |
| `DONDEENTRENO_ASISTENTE_GEMINI_*` | Encender Gemini en el asistente |
| `APP_CORS_ALLOWED_ORIGINS` | Dominio del frontend en producción |

Las claves van en variables de entorno, nunca en el repositorio.

## Pruebas

GitHub Actions corre todo en cada cambio: las unitarias del backend, las de integración contra un
PostgreSQL creado desde cero con los scripts, y los tipos, lint, pruebas y compilación del frontend.

```bash
./mvnw test                          # backend, unitarias
./mvnw verify -Pintegration-local    # backend, contra PostgreSQL local
npm test                             # frontend
```

Qué cubre cada una y qué falta está en [Pruebas](docs/pruebas.md).

## Estructura

```text
backend/donde-entreno-api/donde-entreno-api   API REST
frontend/donde-entreno-web                    Sitio web
database/scripts                              Esquema, datos de ejemplo y migraciones
docs                                          Arquitectura, decisiones, pruebas y despliegue
```

## Pendientes

- Actividades reales, con fotos propias.
- Dominio propio y emails de la plataforma.
- Corregir el alta automática del primer administrador (`DONDEENTRENO_BOOTSTRAP_SUPER_ADMIN_*`), que
  falla en una base nueva.
- Pruebas de los componentes y de los recorridos en el navegador.

La documentación completa está en [`docs`](docs/README.md).

## Autor

Agustín Martínez · [Portfolio](https://agustinmartinezsm.github.io/AgustinMartinez.github.io/) ·
[LinkedIn](https://www.linkedin.com/in/agustinsm2000/)
