import type { Pedido, Ruta } from '../model/reglas';

// shortcut: datos en memoria porque no hay backend definido; reemplazar el cuerpo de estas funciones por el cliente real sin tocar model/ ni ui/.
const pedidos: Pedido[] = [
  {
    id: 'p-101',
    codigo: 'PED-101',
    consumidor: { nombre: 'Lucía Pérez', telefono: '+54 11 5555-0101' },
    direccion: 'Av. Corrientes 1234, CABA',
    productos: [
      { nombre: 'Cuaderno rayado', cantidad: 6, precioUnitario: 1200 },
      { nombre: 'Caja de lápices', cantidad: 2, precioUnitario: 2100 },
    ],
    pago: { metodo: 'efectivo', total: 11400 },
    estado: 'pendiente',
  },
  {
    id: 'p-102',
    codigo: 'PED-102',
    consumidor: { nombre: 'Martín Gómez', telefono: '+54 11 5555-0102' },
    direccion: 'Thames 800, CABA',
    productos: [{ nombre: 'Vela aromática', cantidad: 12, precioUnitario: 1500 }],
    pago: { metodo: 'pagado', total: 18000 },
    estado: 'pendiente',
  },
];

const fueraDeRuta: Pedido[] = [
  {
    id: 'p-103',
    codigo: 'PED-103',
    consumidor: { nombre: 'Sofía Díaz', telefono: '+54 11 5555-0103' },
    direccion: 'Billinghurst 1500, CABA',
    productos: [{ nombre: 'Maceta chica', cantidad: 4, precioUnitario: 1800 }],
    pago: { metodo: 'tarjeta', total: 7200 },
    estado: 'pendiente',
  },
];

export async function obtenerRutaAsignada(): Promise<Ruta> {
  return { id: 'r-1', activa: false, pedidos, pedidoEnCursoId: null };
}

export async function buscarPedidoPorCodigo(codigo: string): Promise<Pedido | null> {
  const normalizado = codigo.trim().toUpperCase();
  return [...pedidos, ...fueraDeRuta].find((p) => p.codigo === normalizado) ?? null;
}
