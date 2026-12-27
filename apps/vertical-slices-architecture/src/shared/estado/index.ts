import { useSyncExternalStore } from 'react';

// Estado global mínimo sin librería: lo usan reparto, seguimiento y chat-consumidor.
export function crearStore<T>(inicial: T) {
  let estado = inicial;
  const oyentes = new Set<() => void>();
  return {
    leer: () => estado,
    escribir(siguiente: T) {
      estado = siguiente;
      oyentes.forEach((oyente) => oyente());
    },
    suscribir(oyente: () => void) {
      oyentes.add(oyente);
      return () => {
        oyentes.delete(oyente);
      };
    },
  };
}

export type Store<T> = ReturnType<typeof crearStore<T>>;

export function useStore<T>(store: Store<T>): T {
  return useSyncExternalStore(store.suscribir, store.leer, store.leer);
}
