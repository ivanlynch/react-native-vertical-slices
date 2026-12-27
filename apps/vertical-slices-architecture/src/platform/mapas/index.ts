import { Linking, Platform } from 'react-native';

/** Abre la app de mapas del sistema buscando la dirección. */
export async function abrirDireccion(direccion: string): Promise<void> {
  const q = encodeURIComponent(direccion);
  const url = Platform.select({
    ios: `maps:?q=${q}`,
    android: `geo:0,0?q=${q}`,
    default: `https://www.google.com/maps/search/?api=1&query=${q}`,
  });
  await Linking.openURL(url);
}
