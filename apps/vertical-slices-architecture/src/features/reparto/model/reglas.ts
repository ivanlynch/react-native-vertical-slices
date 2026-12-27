// Reglas puras de la ruta: sin React, sin red, sin plataforma. Cada una devuelve una ruta nueva o lanza un Error con el motivo.

export type EstadoPedido = 'pendiente' | 'en_curso' | 'entregado' | 'cancelado';

export interface Pedido {
  id: string;
  codigo: string;
  consumidor: { nombre: string; telefono: string };
  direccion: string;
  productos: { nombre: string; cantidad: number; precioUnitario: number }[];
  pago: { metodo: 'efectivo' | 'tarjeta' | 'pagado'; total: number };
  estado: EstadoPedido;
  motivoCancelacion?: string;
}

export interface Ruta {
  id: string;
  activa: boolean;
  pedidos: Pedido[];
  pedidoEnCursoId: string | null;
}

function cambiarPedido(ruta: Ruta, pedidoId: string, cambio: Partial<Pedido>): Pedido[] {
  return ruta.pedidos.map((p) => (p.id === pedidoId ? { ...p, ...cambio } : p));
}

function buscar(ruta: Ruta, pedidoId: string): Pedido {
  const pedido = ruta.pedidos.find((p) => p.id === pedidoId);
  if (!pedido) throw new Error('El pedido no está en la ruta');
  return pedido;
}

export function agregarPedido(ruta: Ruta, pedido: Pedido): Ruta {
  if (ruta.pedidos.some((p) => p.id === pedido.id)) throw new Error('El pedido ya está en la ruta');
  return { ...ruta, pedidos: [...ruta.pedidos, { ...pedido, estado: 'pendiente' }] };
}

export function iniciarRuta(ruta: Ruta, ubicacionActiva: boolean): Ruta {
  if (ruta.activa) throw new Error('La ruta ya está iniciada');
  if (!ubicacionActiva) throw new Error('Activá la ubicación del teléfono para iniciar la ruta');
  if (ruta.pedidos.length === 0) throw new Error('La ruta no tiene pedidos');
  return { ...ruta, activa: true };
}

export function empezarEntrega(ruta: Ruta, pedidoId: string): Ruta {
  if (!ruta.activa) throw new Error('Iniciá la ruta antes de entregar');
  if (ruta.pedidoEnCursoId) throw new Error('Ya hay un pedido en curso');
  if (buscar(ruta, pedidoId).estado !== 'pendiente') throw new Error('El pedido no está pendiente');
  return { ...ruta, pedidoEnCursoId: pedidoId, pedidos: cambiarPedido(ruta, pedidoId, { estado: 'en_curso' }) };
}

export function confirmarEntrega(ruta: Ruta, pedidoId: string): Ruta {
  if (buscar(ruta, pedidoId).estado !== 'en_curso') throw new Error('Solo se confirma un pedido en curso');
  return { ...ruta, pedidoEnCursoId: null, pedidos: cambiarPedido(ruta, pedidoId, { estado: 'entregado' }) };
}

export function cancelarPedido(ruta: Ruta, pedidoId: string, motivo: string): Ruta {
  const { estado } = buscar(ruta, pedidoId);
  if (estado === 'entregado' || estado === 'cancelado') throw new Error('El pedido ya está cerrado');
  if (!motivo.trim()) throw new Error('Indicá el motivo de la cancelación');
  return {
    ...ruta,
    pedidoEnCursoId: ruta.pedidoEnCursoId === pedidoId ? null : ruta.pedidoEnCursoId,
    pedidos: cambiarPedido(ruta, pedidoId, { estado: 'cancelado', motivoCancelacion: motivo.trim() }),
  };
}

export function cerrarRuta(ruta: Ruta): Ruta {
  if (!ruta.activa) throw new Error('La ruta no está iniciada');
  if (ruta.pedidoEnCursoId) throw new Error('Terminá o cancelá el pedido en curso antes de cerrar la ruta');
  return { ...ruta, activa: false };
}

export function pedidoAbierto(ruta: Ruta | null, pedidoId: string): boolean {
  const estado = ruta?.pedidos.find((p) => p.id === pedidoId)?.estado;
  return estado === 'pendiente' || estado === 'en_curso';
}
