import assert from 'node:assert/strict';
import { test } from 'node:test';

import { etiquetar } from './reglas.ts';

test('la muestra conserva el pedido del momento de captura', () => {
  const contexto = { rutaId: 'r1', pedidoId: 'a' };
  const muestra = etiquetar({ lat: 1, lng: 2, capturadaEn: 3 }, contexto);
  contexto.pedidoId = 'b';
  assert.deepEqual(muestra, { lat: 1, lng: 2, capturadaEn: 3, rutaId: 'r1', pedidoId: 'a' });
});
