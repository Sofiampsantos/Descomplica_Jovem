import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { AppHeader } from '@/components/app-header';
import { useTheme } from '@/hooks/use-theme';
import { createListPageStyles } from '@/styles/list-pages';

// Página de Questionários (estrutura base pronta para ligar à base de dados na próxima etapa)
export default function QuestionariosScreen() {
  const router = useRouter();
  const colors = useTheme();
  const styles = createListPageStyles(colors);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <AppHeader />

        <Text style={styles.pageTitle}>Questionários</Text>
        <Text style={styles.pageSubtitle}>
          Testa os teus conhecimentos e acompanha os teus resultados.
        </Text>

        <View style={styles.emptyState}>
          <Text style={styles.emptyStateEmoji}>❓</Text>
          <Text style={styles.emptyStateTitle}>Em breve</Text>
          <Text style={styles.emptyStateDesc}>
            Aqui vais poder responder a questionários de escolha múltipla sobre
            Educação, Apoios Sociais, Saúde e Cidadania e ver a tua pontuação.
          </Text>
        </View>
      </ScrollView>

      {/* ── BOTTOM NAV ─────────────────────────────────────────── */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/abas')}>
          <Text style={styles.navIcon}>🏠</Text>
          <Text style={styles.navLabel}>Início</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Text style={[styles.navIcon, styles.navIconActive]}>❓</Text>
          <Text style={[styles.navLabel, styles.navLabelActive]}>
            Questionários
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push('/abas/favoritos')}
        >
          <Text style={styles.navIcon}>🔖</Text>
          <Text style={styles.navLabel}>Favoritos</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push('/abas/tarefas')}
        >
          <Text style={styles.navIcon}>📋</Text>
          <Text style={styles.navLabel}>Tarefas</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
