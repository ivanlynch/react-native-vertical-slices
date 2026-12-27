import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput } from 'react-native';

import { Boton, Spacing, ThemedText, ThemedView, useTheme } from '@/shared/ui';

import type { DependenciasReparto } from '../model/dependencias';
import { agregarPedidoPorCodigo, cargarRuta, cerrarRuta, iniciarRuta, useRuta } from '../model/reparto';
import { ejecutar } from './ejecutar';
import { etiquetaEstado, precio } from './formato';

type Props = { deps: Pick<DependenciasReparto, 'abrirPedido' | 'ubicacionDisponible'> };

export function ListaPedidos({ deps }: Props) {
  const ruta = useRuta();
  const theme = useTheme();
  const [codigo, setCodigo] = useState('');

  useEffect(() => ejecutar(cargarRuta), []);

  if (!ruta) return <ThemedView style={styles.pantalla} />;

  return (
    <ThemedView style={styles.pantalla}>
      <FlatList
        data={ruta.pedidos}
        keyExtractor={(p) => p.id}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.contenido}
        ListHeaderComponent={
          <ThemedView style={styles.cabecera}>
            <ThemedText type="smallBold">
              Ruta {ruta.id} · {ruta.activa ? 'en curso' : 'sin iniciar'}
            </ThemedText>
            <Boton
              titulo={ruta.activa ? 'Cerrar ruta' : 'Iniciar ruta'}
              onPress={() => ejecutar(() => (ruta.activa ? cerrarRuta() : iniciarRuta(deps)))}
            />
            <ThemedView style={styles.fila}>
              <TextInput
                value={codigo}
                onChangeText={setCodigo}
                placeholder="Código del pedido (ej. PED-103)"
                placeholderTextColor={theme.textSecondary}
                autoCapitalize="characters"
                accessibilityLabel="Código del pedido"
                style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundElement }]}
              />
              <Boton
                titulo="Agregar"
                variante="secundario"
                onPress={() => ejecutar(async () => {
                  await agregarPedidoPorCodigo(codigo);
                  setCodigo('');
                })}
              />
            </ThemedView>
          </ThemedView>
        }
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() => deps.abrirPedido(item.id)}
            style={[styles.tarjeta, { backgroundColor: theme.backgroundElement }]}>
            <ThemedText type="smallBold">
              {item.codigo} · {etiquetaEstado[item.estado]}
            </ThemedText>
            <ThemedText>{item.consumidor.nombre}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {item.direccion} · {precio(item.pago.total)}
            </ThemedText>
          </Pressable>
        )}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1 },
  contenido: { padding: Spacing.three, gap: Spacing.two },
  cabecera: { gap: Spacing.two, marginBottom: Spacing.two },
  fila: { flexDirection: 'row', gap: Spacing.two },
  input: { flex: 1, minHeight: 44, borderRadius: Spacing.two, paddingHorizontal: Spacing.three },
  tarjeta: { padding: Spacing.three, borderRadius: Spacing.two, gap: Spacing.one },
});
