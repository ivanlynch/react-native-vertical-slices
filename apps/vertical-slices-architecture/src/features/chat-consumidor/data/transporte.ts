// shortcut: no hay transporte de mensajería definido; responde un consumidor simulado. Reemplazar por el canal real del pedido.
export async function enviarAlConsumidor(_pedidoId: string, _texto: string, alResponder: (texto: string) => void) {
  setTimeout(() => alResponder('¡Gracias! Te espero en la puerta.'), 1500);
}
