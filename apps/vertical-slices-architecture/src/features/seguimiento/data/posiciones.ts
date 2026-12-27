import { observarPosicion } from '@/platform/ubicacion';

import type { Muestra } from '../model/reglas';

export { observarPosicion };

// shortcut: las muestras se guardan en memoria porque no hay backend ni protocolo definido; acá va el envío real y su cola offline.
const enviadas: Muestra[] = [];

export async function enviarMuestra(muestra: Muestra): Promise<void> {
  enviadas.push(muestra);
}
