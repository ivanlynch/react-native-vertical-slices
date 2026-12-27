import { crearStore, useStore } from '@/shared/estado';

import { enviarMuestra, observarPosicion } from '../data/posiciones';
import { etiquetar, type ContextoSeguimiento } from './reglas';

type Estado = { contexto: ContextoSeguimiento | null; enviadas: number; error: string | null };

const store = crearStore<Estado>({ contexto: null, enviadas: 0, error: null });
let detener: (() => void) | null = null;

export const useSeguimiento = () => useStore(store);

/** Idempotente: si ya está activo, solo cambia el contexto sin reiniciar el GPS. */
export async function iniciarSeguimiento(contexto: ContextoSeguimiento) {
  const yaActivo = store.leer().contexto !== null;
  store.escribir({ ...store.leer(), contexto, error: null });
  if (yaActivo) return;

  try {
    const cancelar = await observarPosicion((posicion) => {
      const { contexto: vigente } = store.leer();
      if (!vigente) return;
      enviarMuestra(etiquetar(posicion, vigente))
        .then(() => store.escribir({ ...store.leer(), enviadas: store.leer().enviadas + 1 }))
        .catch((e: unknown) => store.escribir({ ...store.leer(), error: String(e) }));
    });
    // Si detuvieron el seguimiento mientras se abría el GPS, se cierra enseguida.
    if (store.leer().contexto) detener = cancelar;
    else cancelar();
  } catch (e) {
    store.escribir({ ...store.leer(), error: e instanceof Error ? e.message : String(e) });
  }
}

export function detenerSeguimiento() {
  detener?.();
  detener = null;
  store.escribir({ ...store.leer(), contexto: null });
}
