# Vertical slices en React Native

Una arquitectura para apps React Native y Expo que agrupa el código por lo que el usuario hace, no por tipo de archivo, explicada con una app de ejemplo que funciona.

En vez de repartir un cambio entre `screens/`, `hooks/`, `services/` y `utils/`, todo lo de un tema vive en una carpeta: sus pantallas, sus reglas, su estado y sus datos. Cada carpeta tiene una sola puerta de entrada, y un único lugar conecta a unas con otras.

## Cómo se llama esto

- **Vertical Slice Architecture** es el nombre de la idea: cortar la app por funcionalidad en vez de por capa técnica. Es lo que hace este repo.
- **Clean Architecture** ordena por capas, con las dependencias hacia las reglas del negocio. De ahí se toma tener las reglas en funciones puras, pero no las interfaces entre todas las capas.
- **Feature-Sliced Design** es otra metodología, con sus propias capas (`app`, `pages`, `widgets`, `features`, `entities`, `shared`). Se parece en el nombre, pero acá no se usa.

## La estructura

```text
src/
  app/            # rutas de Expo Router, sin lógica
  composicion/    # el único lugar que conoce a todas las features y las conecta
  features/<x>/   # algo que el usuario hace
    index.ts      #   la única puerta de entrada
    ui/           #   pantallas y componentes propios
    model/        #   reglas, casos de uso y estado
    data/         #   backend y dispositivo
  platform/<x>/   # GPS, mapas, cámara: no conocen el negocio
  shared/<x>/     # piezas neutras: botones, textos, store
```

## Las tres reglas

1. **Nadie importa hacia arriba.** Una feature no conoce las rutas ni la composición.
2. **Nadie importa de costado.** Una feature no importa a otra, ni siquiera un tipo.
3. **Nadie entra salteando la puerta.** Desde afuera solo se importa el `index.ts`.

Un script sin dependencias, [check-boundaries.mjs](apps/vertical-slices-architecture/scripts/check-boundaries.mjs), falla cuando un import rompe alguna.

La explicación completa, con el porqué de cada decisión y dónde va cada archivo, está en [docs/arquitectura.md](docs/arquitectura.md).

## El proyecto de ejemplo

[apps/vertical-slices-architecture](apps/vertical-slices-architecture) es una app para repartidores con tres features: `reparto` (la ruta y sus pedidos), `seguimiento` (la ubicación mientras la ruta está activa) y `chat-consumidor`. Los datos son inventados y no hay backend.

Para entenderla, conviene leer en este orden, siempre dentro de `src/`:

1. `features/reparto/model/reglas.ts`: qué se puede hacer con un pedido, en funciones puras.
2. `features/reparto/model/reparto.ts`: los casos de uso que aplican esas reglas al estado.
3. `features/reparto/model/dependencias.ts`: lo que la feature necesita de afuera. Pide `abrirChat(pedidoId)` sin saber que existe una feature de chat.
4. `composicion/dependencias.ts`: quién cumple ese pedido.
5. `composicion/flujos/operar-ruta.ts`: cómo se prende el seguimiento cuando empieza la ruta, sin que `reparto` y `seguimiento` se conozcan.

Para correrla:

```bash
cd apps/vertical-slices-architecture
npm install
npm start
```

`npm test` corre las reglas y la prueba del script de fronteras, y `npm run check:boundaries` controla los imports.

## Usarla en otro proyecto

El skill [aplicar-vertical-slices](https://github.com/ivanlynch/skills/tree/main/skills/aplicar-vertical-slices) le enseña estas reglas a un agente de código, con plantillas y pasos para crear una feature.
