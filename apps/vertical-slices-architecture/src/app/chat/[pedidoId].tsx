import { useLocalSearchParams } from 'expo-router';

import { dependenciasChat } from '@/composicion';
import { ChatConsumidor } from '@/features/chat-consumidor';

export default function PantallaChat() {
  const { pedidoId } = useLocalSearchParams<{ pedidoId: string }>();
  return <ChatConsumidor pedidoId={pedidoId} deps={dependenciasChat} />;
}
