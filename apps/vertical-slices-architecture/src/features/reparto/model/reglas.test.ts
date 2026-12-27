import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as reglas from './reglas.ts';

const pedido = (id: string): reglas.Pedido => ({
  id,
  codigo: id,
  consumidor: { nombre: 'Ana', telefono: '1' },
  direccion: 'Calle 1',
  productos: [],
  pago: { metodo: 'pagado', total: 0 },
  estado: 'pendiente',
});
const ruta = (): reglas.Ruta => ({ id: 'r1', activa: false, pedidos: [pedido('a'), pedido('b')], pedidoEnCursoId: null });

test('no agrega dos veces el mismo pedido', () => {
  assert.throws(() => reglas.agregarPedido(ruta(), pedido('a')), /ya está en la ruta/);
  assert.equal(reglas.agregarPedido(ruta(), pedido('c')).pedidos.length, 3);
});

test('no inicia la ruta sin ubicación', () => {
  assert.throws(() => reglas.iniciarRuta(ruta(), false), /ubicación/);
  assert.equal(reglas.iniciarRuta(ruta(), true).activa, true);
});

test('un solo pedido en curso y ciclo completo de entrega', () => {
  let r = reglas.iniciarRuta(ruta(), true);
  r = reglas.empezarEntrega(r, 'a');
  assert.equal(r.pedidoEnCursoId, 'a');
  assert.throws(() => reglas.empezarEntrega(r, 'b'), /Ya hay un pedido en curso/);
  assert.throws(() => reglas.cerrarRuta(r), /pedido en curso/);
  r = reglas.confirmarEntrega(r, 'a');
  assert.equal(r.pedidoEnCursoId, null);
  assert.equal(reglas.pedidoAbierto(r, 'a'), false);
  assert.throws(() => reglas.cancelarPedido(r, 'a', 'x'), /ya está cerrado/);
  assert.equal(reglas.cerrarRuta(r).activa, false);
});

test('cancelar el pedido en curso lo libera y exige motivo', () => {
  const r = reglas.empezarEntrega(reglas.iniciarRuta(ruta(), true), 'a');
  assert.throws(() => reglas.cancelarPedido(r, 'a', '  '), /motivo/);
  const cancelada = reglas.cancelarPedido(r, 'a', 'No estaba');
  assert.equal(cancelada.pedidoEnCursoId, null);
  assert.equal(cancelada.pedidos[0].motivoCancelacion, 'No estaba');
});
