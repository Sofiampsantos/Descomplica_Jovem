import { Image, Text, View } from 'react-native';
import { useTheme } from '@/hooks/use-theme';
import { createAppHeaderStyles } from '@/styles/app-header';

export function AppHeader() {
  const colors = useTheme();
  const styles = createAppHeaderStyles(colors);

  return (
    <View style={styles.container}>
      <View accessible accessibilityRole="image" accessibilityLabel="Descomplica" style={styles.brand}>
        <Image
          source={require('@/assets/images/logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.wordmark}>descomplica</Text>
      </View>
      <View style={styles.locale}>
        <Text style={styles.localeText}>Portugal</Text>
      </View>
    </View>
  );
}