import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { iniciarFlujoOperarRuta } from '@/composicion';
import { IndicadorSeguimiento, useSeguimiento } from '@/features/seguimiento';

export default function Layout() {
  const colorScheme = useColorScheme();
  const { contexto, error } = useSeguimiento();
  useEffect(() => iniciarFlujoOperarRuta(), []);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      {/* Sin indicador no se pasa headerRight: iOS dibuja un botón vacío aunque el componente devuelva null. */}
      <Stack screenOptions={{ headerRight: contexto || error ? () => <IndicadorSeguimiento /> : undefined }}>
        <Stack.Screen name="index" options={{ title: 'Mi ruta' }} />
        <Stack.Screen name="pedido/[id]" options={{ title: 'Pedido' }} />
        <Stack.Screen name="chat/[pedidoId]" options={{ title: 'Chat con el consumidor' }} />
      </Stack>
    </ThemeProvider>
  );
}
