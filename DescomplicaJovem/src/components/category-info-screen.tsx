import { Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { AppHeader } from '@/components/app-header';
import type { ColorRole } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { createCategoryStyles } from '@/styles/category';

type CategoryInfoScreenProps = {
  title: string;
  description: string;
  colorRole: ColorRole;
};

export function CategoryInfoScreen({ title, description, colorRole }: CategoryInfoScreenProps) {
  const router = useRouter();
  const colors = useTheme();
  const styles = createCategoryStyles(colors, colorRole);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <AppHeader />
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Voltar ao início</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}