import { Text, View } from 'react-native';
import { useTheme } from '@/hooks/use-theme';
import { createAppHeaderStyles } from '@/styles/app-header';

export function AppHeader() {
  const colors = useTheme();
  const styles = createAppHeaderStyles(colors);

  return (
    <View style={styles.container}>
      <View accessible accessibilityRole="image" accessibilityLabel="Descomplica" style={styles.brand}>
        <View style={styles.mark}>
          <Text style={styles.markText}>D<Text style={styles.plus}>+</Text></Text>
        </View>
        <Text style={styles.wordmark}>descomplica</Text>
      </View>
      <View style={styles.locale}>
        <Text style={styles.localeText}>Portugal</Text>
      </View>
    </View>
  );
}