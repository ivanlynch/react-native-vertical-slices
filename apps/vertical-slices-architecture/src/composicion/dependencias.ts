import { router } from 'expo-router';

import type { DependenciasChat } from '@/features/chat-consumidor';
import { pedidoAbierto, type DependenciasReparto } from '@/features/reparto';
import { abrirDireccion } from '@/platform/mapas';
import { ubicacionDisponible } from '@/platform/ubicacion';

// Único lugar que conoce a la vez reparto, chat-consumidor, la navegación y la plataforma.
export const dependenciasReparto: DependenciasReparto = {
  abrirPedido: (id) => router.push({ pathname: '/pedido/[id]', params: { id } }),
  abrirChat: (pedidoId) => router.push({ pathname: '/chat/[pedidoId]', params: { pedidoId } }),
  abrirMapa: abrirDireccion,
  ubicacionDisponible,
};

export const dependenciasChat: DependenciasChat = { pedidoAbierto };
