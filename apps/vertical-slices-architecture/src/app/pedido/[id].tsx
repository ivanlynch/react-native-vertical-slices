import { useLocalSearchParams } from 'expo-router';

import { dependenciasReparto } from '@/composicion';
import { DetallePedido } from '@/features/reparto';

export default function PantallaPedido() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <DetallePedido pedidoId={id} deps={dependenciasReparto} />;
}
