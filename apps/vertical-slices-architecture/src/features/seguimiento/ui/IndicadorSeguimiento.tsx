import { ThemedText } from '@/shared/ui';

import { useSeguimiento } from '../model/seguimiento';

export function IndicadorSeguimiento() {
  const { contexto, enviadas, error } = useSeguimiento();
  if (error) return <ThemedText type="small">⚠︎ Ubicación sin enviar</ThemedText>;
  if (!contexto) return null;
  return (
    <ThemedText type="small" accessibilityLabel={`Compartiendo ubicación, ${enviadas} posiciones enviadas`}>
      ● GPS {enviadas}
    </ThemedText>
  );
}
