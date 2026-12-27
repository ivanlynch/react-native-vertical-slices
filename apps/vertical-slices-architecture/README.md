# App de repartidores — proyecto de ejemplo

Implementa la arquitectura de [docs/arquitectura.md](../../docs/arquitectura.md) con tres features relacionadas: `reparto` (ruta, pedidos, alta por código, detalle, entrega y cancelación), `seguimiento` (ubicación atada a la ruta activa y al pedido en curso) y `chat-consumidor` (conversación de un pedido).

## Cómo se organiza con Expo Router

- `src/app/` son las rutas de Expo Router: cada archivo solo importa la pantalla pública de una feature y le pasa sus dependencias.
- `src/composicion/` conecta las features y está fuera de `src/app/` porque Expo Router trata todo lo que está en `src/app/` como pantalla.
- `src/shared/estado/` es la segunda carpeta de `shared`: un store mínimo sobre `useSyncExternalStore` que usan las tres features.
- Dentro de una feature, `model/` usa `data/` y `data/` solo importa tipos de `model/`.

## Comandos

- `npm start` levanta la app.
- `npm test` corre las reglas puras (`model/reglas.test.ts`) y la prueba del verificador de fronteras.
- `npm run check:boundaries` verifica las reglas de dependencia entre módulos y capas.
- `npx tsc --noEmit` hace el typecheck. En un clon nuevo, primero levantá la app una vez: Expo genera ahí `expo-env.d.ts`, que no se versiona.

Los datos (ruta, pedidos, chat, envío de ubicación) son simulados en cada `data/`; están marcados con `shortcut:`.
