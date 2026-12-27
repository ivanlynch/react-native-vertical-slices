import type { EstadoPedido } from '../model/reglas';

export const precio = (valor: number) => `$ ${valor.toLocaleString('es-AR')}`;

export const etiquetaEstado: Record<EstadoPedido, string> = {
  pendiente: 'Pendiente',
  en_curso: 'En curso',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
};
