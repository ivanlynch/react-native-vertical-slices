import { Alert } from 'react-native';

/** Corre una acción del usuario y muestra el motivo si una regla la rechaza. */
export function ejecutar(accion: () => unknown) {
  Promise.resolve()
    .then(accion)
    .catch((error: unknown) => Alert.alert('No se pudo completar', error instanceof Error ? error.message : String(error)));
}
