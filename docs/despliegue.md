# Despliegue

| Parte | Dónde | Cómo se actualiza |
|---|---|---|
| Web | Vercel, desde `frontend/donde-entreno-web` | Sola, con cada cambio en `main` |
| API | Render, con el `Dockerfile` del backend | Sola, con cada cambio en `main` |
| Base e imágenes | Supabase | A mano, con los scripts SQL |

Los tres usan el plan gratuito.

## Publicar un cambio

1. Subirlo a una rama y esperar que pasen las [pruebas](pruebas.md).
2. Si trae un script SQL, correrlo antes en Supabase.
3. Pasarlo a `main`. La web tarda unos minutos en publicarse.
4. Revisar el sitio. La primera visita puede mostrar datos viejos; la segunda ya no.

Para volver atrás, revertir el cambio en `main`.

## Variables

Los valores van en los paneles de Vercel y Render, nunca en el repositorio.

| Dónde | Variable | Obligatoria |
|---|---|---|
| Vercel | `NEXT_PUBLIC_API_URL` | Sí |
| Vercel | `NEXT_PUBLIC_SITE_URL` | No |
| Render | `SPRING_DATASOURCE_URL`, `_USERNAME`, `_PASSWORD` | Sí |
| Render | `APP_CORS_ALLOWED_ORIGINS` | Sí |
| Render | `DONDEENTRENO_AUTH_JWT_SECRET`, `_ISSUER`, `_EXPIRATION_MINUTES` | Sí |
| Render | `DONDEENTRENO_STORAGE_SUPABASE_URL`, `_SERVICE_KEY` | Solo para subir fotos |
| Render | `DONDEENTRENO_ASISTENTE_GEMINI_*` | No |

## La tarea diaria

Supabase pausa las bases gratuitas sin uso y Render duerme la API. Una
[tarea de GitHub](../.github/workflows/mantener-activa.yml) consulta la API una vez por día y después
de cada publicación, y recorre las páginas principales para dejarlas guardadas en la caché. GitHub la
desactiva si el repositorio pasa 60 días sin cambios.
