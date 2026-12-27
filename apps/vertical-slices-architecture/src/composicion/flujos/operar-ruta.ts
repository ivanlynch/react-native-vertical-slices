import { observarContextoRuta } from '@/features/reparto';
import { detenerSeguimiento, iniciarSeguimiento } from '@/features/seguimiento';

/** Mantiene el seguimiento atado a la ruta activa. Reparto no sabe que seguimiento existe. */
export function iniciarFlujoOperarRuta(): () => void {
  const dejarDeObservar = observarContextoRuta((contexto) => {
    if (contexto?.activa) void iniciarSeguimiento({ rutaId: contexto.rutaId, pedidoId: contexto.pedidoEnCursoId });
    else detenerSeguimiento();
  });
  return () => {
    dejarDeObservar();
    detenerSeguimiento();
  };
}
