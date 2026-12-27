export type ContextoSeguimiento = { rutaId: string; pedidoId: string | null };
export type Muestra = { lat: number; lng: number; capturadaEn: number } & ContextoSeguimiento;

/** La muestra queda atada al contexto vigente al capturarla, aunque se envíe más tarde. */
export function etiquetar(posicion: { lat: number; lng: number; capturadaEn: number }, contexto: ContextoSeguimiento): Muestra {
  return { ...posicion, ...contexto };
}
