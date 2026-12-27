import { useState } from 'react';
import { Alert, FlatList, KeyboardAvoidingView, Platform, StyleSheet, TextInput } from 'react-native';

import { Boton, Spacing, ThemedText, ThemedView, useTheme } from '@/shared/ui';

import { enviarMensaje, useMensajes } from '../model/conversacion';
import type { DependenciasChat } from '../model/dependencias';

type Props = { pedidoId: string; deps: DependenciasChat };

export function ChatConsumidor({ pedidoId, deps }: Props) {
  const mensajes = useMensajes(pedidoId);
  const theme = useTheme();
  const [texto, setTexto] = useState('');
  const abierto = deps.pedidoAbierto(pedidoId);

  const enviar = () =>
    enviarMensaje(pedidoId, texto, deps)
      .then(() => setTexto(''))
      .catch((e: Error) => Alert.alert('No se pudo enviar', e.message));

  return (
    <KeyboardAvoidingView style={styles.pantalla} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ThemedView style={styles.pantalla}>
        <FlatList
          data={mensajes}
          keyExtractor={(m) => m.id}
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={styles.lista}
          ListEmptyComponent={<ThemedText themeColor="textSecondary">Escribile al consumidor de este pedido.</ThemedText>}
          renderItem={({ item }) => (
            <ThemedView
              type={item.autor === 'repartidor' ? 'backgroundSelected' : 'backgroundElement'}
              style={[styles.burbuja, item.autor === 'repartidor' && styles.propia]}>
              <ThemedText>{item.texto}</ThemedText>
            </ThemedView>
          )}
        />
        <ThemedView style={styles.fila}>
          <TextInput
            value={texto}
            onChangeText={setTexto}
            editable={abierto}
            placeholder={abierto ? 'Mensaje' : 'Pedido cerrado'}
            placeholderTextColor={theme.textSecondary}
            accessibilityLabel="Mensaje para el consumidor"
            style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundElement }]}
          />
          <Boton titulo="Enviar" disabled={!abierto || !texto.trim()} onPress={enviar} />
        </ThemedView>
      </ThemedView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1 },
  lista: { padding: Spacing.three, gap: Spacing.two },
  burbuja: { padding: Spacing.two, borderRadius: Spacing.two, maxWidth: '80%', alignSelf: 'flex-start' },
  propia: { alignSelf: 'flex-end' },
  fila: { flexDirection: 'row', gap: Spacing.two, padding: Spacing.three },
  input: { flex: 1, minHeight: 44, borderRadius: Spacing.two, paddingHorizontal: Spacing.three },
});
