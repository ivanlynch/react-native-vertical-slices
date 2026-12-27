import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { ThemedText } from './themed-text';
import { Spacing } from './theme';
import { useTheme } from './use-theme';

export type BotonProps = Omit<PressableProps, 'children'> & {
  titulo: string;
  variante?: 'primario' | 'secundario';
};

export function Boton({ titulo, variante = 'primario', disabled, style, ...rest }: BotonProps) {
  const theme = useTheme();
  const primario = variante === 'primario';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      style={(estado) => [
        styles.base,
        { backgroundColor: primario ? theme.text : theme.backgroundElement, opacity: disabled ? 0.4 : estado.pressed ? 0.7 : 1 },
        typeof style === 'function' ? style(estado) : style,
      ]}
      {...rest}>
      <ThemedText type="smallBold" style={{ color: primario ? theme.background : theme.text }}>
        {titulo}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 44,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
