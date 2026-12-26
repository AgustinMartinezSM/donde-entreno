# Pruebas

[GitHub Actions](../.github/workflows/pruebas.yml) corre todo en cada cambio, en tres trabajos en
paralelo.

| Trabajo | Qué comprueba | En local |
|---|---|---|
| Backend, unitarias | Reglas de cada servicio y permisos de cada ruta | `./mvnw test` |
| Backend, contra PostgreSQL | Que los scripts SQL creen una base desde cero, y los circuitos completos contra esa base | `./mvnw verify -Pintegration-local` |
| Frontend | Tipos, lint, reglas de `src/lib` y `src/services`, y que compile sin la API | `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` |

## Las de integración

Usan PostgreSQL de verdad porque ya aparecieron errores que con un repositorio simulado no se ven:
una transacción que deshacía una anulación, o SQL nativo con una columna mal escrita.

Escriben datos, así que se niegan a correr contra una base que no sea local. Necesitan
`DONDEENTRENO_TEST_DB_USERNAME` y `DONDEENTRENO_TEST_DB_PASSWORD`. Si PostgreSQL responde "too many
clients", hay que subir `max_connections`.

## Qué falta

- Pruebas de los componentes y de los recorridos en el navegador. Hoy se revisan a mano en celular,
  computadora y modo oscuro.
- Medir cuánto código cubren las pruebas.
