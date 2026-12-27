import { crearStore, useStore } from '@/shared/estado';

import { buscarPedidoPorCodigo, obtenerRutaAsignada } from '../data/rutas';
import type { DependenciasReparto } from './dependencias';
import * as reglas from './reglas';
import type { Ruta } from './reglas';

// shortcut: los cambios de estado viven solo en memoria; cuando haya backend, cada caso de uso persiste vía data/ antes de escribir el store.
const store = crearStore<Ruta | null>(null);

export const useRuta = () => useStore(store);

function aplicar(cambio: (ruta: Ruta) => Ruta) {
  const ruta = store.leer();
  if (!ruta) throw new Error('Todavía no se cargó la ruta');
  store.escribir(cambio(ruta));
}

export async function cargarRuta() {
  if (!store.leer()) store.escribir(await obtenerRutaAsignada());
}

export async function agregarPedidoPorCodigo(codigo: string) {
  if (!codigo.trim()) throw new Error('Ingresá un código');
  const pedido = await buscarPedidoPorCodigo(codigo);
  if (!pedido) throw new Error(`No existe un pedido con el código ${codigo.trim()}`);
  aplicar((ruta) => reglas.agregarPedido(ruta, pedido));
}

export async function iniciarRuta(deps: Pick<DependenciasReparto, 'ubicacionDisponible'>) {
  const ubicacionActiva = await deps.ubicacionDisponible();
  aplicar((ruta) => reglas.iniciarRuta(ruta, ubicacionActiva));
}

export const cerrarRuta = () => aplicar(reglas.cerrarRuta);
export const empezarEntrega = (pedidoId: string) => aplicar((r) => reglas.empezarEntrega(r, pedidoId));
export const confirmarEntrega = (pedidoId: string) => aplicar((r) => reglas.confirmarEntrega(r, pedidoId));
export const cancelarPedido = (pedidoId: string, motivo: string) =>
  aplicar((r) => reglas.cancelarPedido(r, pedidoId, motivo));

export const pedidoAbierto = (pedidoId: string) => reglas.pedidoAbierto(store.leer(), pedidoId);

/** Lo único del estado de reparto que otros módulos pueden observar. */
export type ContextoRuta = { rutaId: string; activa: boolean; pedidoEnCursoId: string | null } | null;

export function observarContextoRuta(alCambiar: (contexto: ContextoRuta) => void): () => void {
  let anterior = '';
  const emitir = () => {
    const ruta = store.leer();
    const contexto: ContextoRuta = ruta && { rutaId: ruta.id, activa: ruta.activa, pedidoEnCursoId: ruta.pedidoEnCursoId };
    const clave = JSON.stringify(contexto);
    if (clave === anterior) return;
    anterior = clave;
    alCambiar(contexto);
  };
  emitir();
  return store.suscribir(emitir);
}
