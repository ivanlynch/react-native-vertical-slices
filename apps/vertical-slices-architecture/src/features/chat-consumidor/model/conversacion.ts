import { crearStore, useStore } from '@/shared/estado';

import { enviarAlConsumidor } from '../data/transporte';
import type { DependenciasChat } from './dependencias';

export type Mensaje = { id: string; autor: 'repartidor' | 'consumidor'; texto: string };

const store = crearStore<Record<string, Mensaje[]>>({});
let secuencia = 0;

function agregar(pedidoId: string, autor: Mensaje['autor'], texto: string) {
  const conversaciones = store.leer();
  const mensaje = { id: String(++secuencia), autor, texto };
  store.escribir({ ...conversaciones, [pedidoId]: [...(conversaciones[pedidoId] ?? []), mensaje] });
}

export const useMensajes = (pedidoId: string) => useStore(store)[pedidoId] ?? [];

export async function enviarMensaje(pedidoId: string, texto: string, deps: DependenciasChat) {
  if (!texto.trim()) return;
  if (!deps.pedidoAbierto(pedidoId)) throw new Error('El pedido ya está cerrado; la conversación es de solo lectura');
  agregar(pedidoId, 'repartidor', texto.trim());
  await enviarAlConsumidor(pedidoId, texto.trim(), (respuesta) => agregar(pedidoId, 'consumidor', respuesta));
}
