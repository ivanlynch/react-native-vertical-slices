import { Alert, ScrollView, StyleSheet } from 'react-native';

import { Boton, Spacing, ThemedText, ThemedView } from '@/shared/ui';

import type { DependenciasReparto } from '../model/dependencias';
import { cancelarPedido, confirmarEntrega, empezarEntrega, useRuta } from '../model/reparto';
import { ejecutar } from './ejecutar';
import { etiquetaEstado, precio } from './formato';

type Props = { pedidoId: string; deps: Pick<DependenciasReparto, 'abrirChat' | 'abrirMapa'> };

const motivos = ['El consumidor no estaba', 'Dirección incorrecta', 'El consumidor rechazó el pedido'];

export function DetallePedido({ pedidoId, deps }: Props) {
  const pedido = useRuta()?.pedidos.find((p) => p.id === pedidoId);

  if (!pedido) {
    return (
      <ThemedView style={styles.pantalla}>
        <ThemedText style={styles.contenido}>El pedido no está en la ruta.</ThemedText>
      </ThemedView>
    );
  }

  const abierto = pedido.estado === 'pendiente' || pedido.estado === 'en_curso';
  const elegirMotivo = () =>
    Alert.alert('¿Por qué no se pudo entregar?', undefined, [
      ...motivos.map((motivo) => ({ text: motivo, onPress: () => ejecutar(() => cancelarPedido(pedido.id, motivo)) })),
      { text: 'Volver', style: 'cancel' as const },
    ]);

  return (
    <ThemedView style={styles.pantalla}>
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.contenido}>
        <ThemedText type="smallBold">
          {pedido.codigo} · {etiquetaEstado[pedido.estado]}
        </ThemedText>

        <ThemedView type="backgroundElement" style={styles.bloque}>
          <ThemedText type="smallBold">Consumidor</ThemedText>
          <ThemedText>{pedido.consumidor.nombre}</ThemedText>
          <ThemedText type="small">{pedido.consumidor.telefono}</ThemedText>
        </ThemedView>

        <ThemedView type="backgroundElement" style={styles.bloque}>
          <ThemedText type="smallBold">Dirección</ThemedText>
          <ThemedText>{pedido.direccion}</ThemedText>
          <Boton titulo="Abrir en mapas" variante="secundario" onPress={() => ejecutar(() => deps.abrirMapa(pedido.direccion))} />
        </ThemedView>

        <ThemedView type="backgroundElement" style={styles.bloque}>
          <ThemedText type="smallBold">Productos</ThemedText>
          {pedido.productos.map((p) => (
            <ThemedText key={p.nombre}>
              {p.cantidad} × {p.nombre} · {precio(p.cantidad * p.precioUnitario)}
            </ThemedText>
          ))}
          <ThemedText type="smallBold">
            Pago: {pedido.pago.metodo} · {precio(pedido.pago.total)}
          </ThemedText>
        </ThemedView>

        {pedido.motivoCancelacion && <ThemedText>Motivo: {pedido.motivoCancelacion}</ThemedText>}

        {abierto && (
          <ThemedView style={styles.acciones}>
            {pedido.estado === 'pendiente' ? (
              <Boton titulo="Empezar entrega" onPress={() => ejecutar(() => empezarEntrega(pedido.id))} />
            ) : (
              <Boton titulo="Confirmar entrega" onPress={() => ejecutar(() => confirmarEntrega(pedido.id))} />
            )}
            <Boton titulo="Contactar al consumidor" variante="secundario" onPress={() => deps.abrirChat(pedido.id)} />
            <Boton titulo="No pude entregarlo" variante="secundario" onPress={elegirMotivo} />
          </ThemedView>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1 },
  contenido: { padding: Spacing.three, gap: Spacing.three },
  bloque: { padding: Spacing.three, borderRadius: Spacing.two, gap: Spacing.one },
  acciones: { gap: Spacing.two },
});
