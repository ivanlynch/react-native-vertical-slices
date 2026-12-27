import * as Location from 'expo-location';

export type Posicion = { lat: number; lng: number; capturadaEn: number };

/** Servicios de ubicación encendidos y permiso concedido (lo pide si falta). */
export async function ubicacionDisponible(): Promise<boolean> {
  if (!(await Location.hasServicesEnabledAsync())) return false;
  const { granted } = await Location.requestForegroundPermissionsAsync();
  return granted;
}

/** Empieza a emitir posiciones y devuelve la función para detenerlas. */
// shortcut: solo primer plano; con la app en segundo plano no hay lecturas. Pasar a startLocationUpdatesAsync + TaskManager cuando producto lo pida.
export async function observarPosicion(alRecibir: (posicion: Posicion) => void): Promise<() => void> {
  const suscripcion = await Location.watchPositionAsync(
    { accuracy: Location.Accuracy.Balanced, timeInterval: 10_000, distanceInterval: 20 },
    (lectura) =>
      alRecibir({ lat: lectura.coords.latitude, lng: lectura.coords.longitude, capturadaEn: lectura.timestamp }),
  );
  return () => suscripcion.remove();
}
