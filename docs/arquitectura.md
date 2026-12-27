# Arquitectura base para React Native

Esta es la norma: vale para cualquier app. [apps/vertical-slices-architecture](../apps/vertical-slices-architecture) la implementa en una app de repartidores. Si algo se contradice, gana este documento.

El skill [aplicar-vertical-slices](https://github.com/ivanlynch/skills/tree/main/skills/aplicar-vertical-slices) lleva esta misma norma a otros proyectos: trae las plantillas de código y los pasos para crear una feature. Un cambio de regla se hace en los dos lados.

## La idea

El código se agrupa por lo que el usuario hace, no por tipo de archivo. Cada módulo tiene un dueño y una sola puerta, y un único lugar conoce a todos y los conecta.

## Las cinco partes

| Parte | Qué es | Cambia cuando |
|---|---|---|
| `src/app/` | Rutas de Expo Router. Cada archivo toma la pantalla pública de una feature y le pasa sus dependencias. | Cambia el mapa de navegación |
| `src/composicion/` | Conecta lo que una feature necesita con quien lo ofrece. Coordina los flujos que cruzan features. | Cambia cómo colaboran las features |
| `src/features/<x>/` | Algo que el usuario hace: pantallas, reglas, estado y datos de ese tema. | Cambia el negocio |
| `src/platform/<x>/` | Una capacidad del dispositivo o del entorno: GPS, cámara, red, almacenamiento. No conoce el negocio. | Cambia un SDK o un permiso |
| `src/shared/<x>/` | Piezas neutras. Hoy son dos: `ui` y `estado`, que solo existe si dos o más features necesitan estado global. Sumar una tercera es una decisión explícita. | Cambia el lenguaje visual o el mecanismo de estado |

`composicion/` está fuera de `app/` porque Expo Router trata todo lo que hay en `src/app/` como una ruta. Sin Expo Router, las rutas van en `app/navegacion/`.

## Las tres reglas de import

```text
app ──► composicion ──► features ──► platform
 │                         │
 └──► features, platform   └──► shared
```

1. **Nadie importa hacia arriba.** Una feature no conoce `composicion/` ni `app/`; `platform/` y `shared/` no conocen a ninguna de ellas.
2. **Nadie importa de costado.** Una feature no importa a otra, ni siquiera un tipo. Tampoco un `platform/x` a otro. La única excepción es `shared/`, donde un módulo puede usar a otro.
3. **Nadie entra salteando la puerta.** Desde afuera solo se importa el `index.ts` del módulo. Desde adentro se usan rutas relativas y nunca el propio `index.ts`.

Con estas tres reglas no puede haber ciclos entre módulos, salvo dentro de `shared/`, donde se cuidan en la revisión.

## Adentro de una feature

```text
features/<x>/
  index.ts    # pantallas, comandos, lecturas y contratos. Nada más.
  ui/         # pantallas, componentes propios, validación de formulario
  model/      # reglas, casos de uso, estado y contratos
  data/       # backend y platform, traducidos a términos de la feature
```

```text
ui ──► model ──► data ──► platform
```

- **`ui` no importa `data`.** Siempre pasa por un caso de uso de `model`.
- **`data` importa de `model` solo tipos**, con `import type`. Así devuelve datos en términos de la feature sin cerrar un ciclo.
- **`model` y `data` no importan `react-native` ni `expo-*`, y `model` tampoco importa `platform`.** El SDK se envuelve en `platform/` y llega por `data/` o por un contrato.
- **`reglas.ts` solo importa de su propio `model/`.** Son funciones puras, sin React, red ni plataforma: reciben estado y devuelven estado nuevo, o lanzan un `Error` con el motivo. Se prueban con `node --test`, sin teléfono ni mocks.
- **Ninguna feature importa `expo-router`.** Pide `abrirX(id)` por contrato y `composicion/` decide la ruta.

Se eligió `model ──► data` directo en vez de invertirlo con interfaces y factories. Lo que más conviene probar ya está aislado en `reglas.ts`, y la inversión agrega un archivo de cableado por feature. El costo es que los casos de uso no se prueban sin su `data/`.

Una carpeta se crea cuando hay un archivo para ella.

## Dónde se corta una feature

Dos cosas que comparten estado y reglas son la misma feature, como la ruta y sus pedidos. Una feature nueva necesita un motivo propio para cambiar.

Si su `model/` crece, primero se parte por subdominio (`model/pedidos/`, `model/entrega/`), nunca por capa. Se divide en dos features cuando dos personas o equipos la tocan por motivos que nunca coinciden.

## Cómo colaboran dos features

| Situación | Mecanismo | Ejemplo en la app |
|---|---|---|
| A necesita que pase algo afuera | A declara un contrato en `model/dependencias.ts`, la pantalla lo recibe por la prop `deps` y `composicion/` lo cumple | `reparto` pide `abrirChat(pedidoId)` |
| B debe reaccionar a lo que pasa en A | A expone un `observarX` de solo lectura y un flujo de `composicion/flujos/` se lo pasa a B | `operar-ruta` ata el seguimiento a la ruta |
| A y B necesitan los tipos del otro | El límite está mal: se mueve el concepto o se unen las features | — |

Entre features viajan ids y datos primitivos, nunca entidades. No hay bus de eventos, porque esconde quién reacciona a qué.

Lo que debe seguir vivo fuera de una pantalla, como el seguimiento de ubicación, es un flujo que se monta una sola vez en el layout raíz.

## Estado, errores y sesión

- **Estado.** Cada dato tiene una sola feature dueña y solo ella lo escribe. En un caso de uso con `await`, el store se lee después de esperar, para no pisar cambios ocurridos en el medio. El store no se exporta: se exportan lecturas y comandos.
- **Errores.** Las reglas y los casos de uso lanzan `Error` con un mensaje para el usuario; `ui/` lo muestra. `data/` traduce los errores técnicos antes de que lleguen a `model/`.
- **Permisos.** La UI puede anticipar una regla, pero el caso de uso la aplica siempre y el servidor decide al final.
- **Sesión.** `composicion/` le pasa el token a `platform/red`; ninguna feature importa a `sesion` para pedir datos. La app de referencia todavía no lo implementa.

## Dónde va este archivo

Se responde en orden y gana el primer sí.

1. ¿Es una ruta? `app/`.
2. ¿Conecta dos módulos? `composicion/`.
3. ¿Su nombre o sus props usan una palabra del negocio? La feature dueña.
4. ¿Toca un SDK del dispositivo o del entorno? `platform/`.
5. ¿Lo usan dos features con el mismo significado? `shared/`.
6. Si no, queda en la feature que lo usa, aunque parezca reutilizable.

No existen `utils/`, `helpers/`, `common/` ni `lib/`. Si algo de `shared/` empieza a tener ramas por pantalla o por caso de negocio, vuelve a la feature.

## Cómo se hace cumplir

`npm run check:boundaries` verifica las tres reglas de import y las de las capas, y tiene que correr en CI junto con `npm test` y `npx tsc --noEmit`. El código que todavía está fuera de la estructura no lo hace fallar: si lo importa cualquier parte de la estructura que no sea una ruta, aparece como aviso. Dónde va cada cosa y qué se exporta en cada `index.ts` se cuida en la revisión.

Cambiar una regla es cambiar este documento y `scripts/check-boundaries.mjs` en el mismo commit.

## Cómo se adopta en una app que ya existe

No se reescribe entera. El código nuevo nace con estas reglas y el viejo se mueve a su feature cuando una tarea cambia sus reglas. Si la tarea solo necesita un dato de él, la feature lo pide por contrato y la composición lo cumple con el código viejo.

## Qué no es parte de la base

Librería de estado, cliente HTTP, persistencia, cola offline, backend y transporte de mensajes. Cada app los elige, y quedan detrás de `data/`, `platform/` o `shared/estado`.
