import React, { useState } from 'react';
import {
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/use-theme';
import { createHomeStyles } from '@/styles/home';

export default function HomeScreen() {
  const router = useRouter();
  const colors = useTheme();
  const styles = createHomeStyles(colors);
  const [activeTab, setActiveTab] = useState<'inicio' | 'categorias' | 'favoritos' | 'tarefas'>('inicio');
  const [search, setSearch] = useState('');

  return (
    <SafeAreaView style={styles.safe}>
      {/* ── CONTEÚDO PRINCIPAL ─────────────────────────────────────── */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── HEADER ───────────────────────────────────────────────── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.logoText}>
              descomplica <Text style={styles.logoDot}>·</Text>
            </Text>
          </View>
          <TouchableOpacity style={styles.langBadge}>
            <Text style={styles.langText}>Portugal</Text>
          </TouchableOpacity>
        </View>

        {/* ── HERO ─────────────────────────────────────────────────── */}
        <Text style={styles.heroLabel}>SEU PRÓXIMO PASSO</Text>
        <Text style={styles.heroTitle}>A vida adulta,{'\n'}sem complicar.</Text>

        {/* ── BARRA DE PESQUISA ────────────────────────────────────── */}
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="O que precisa de saber?"
            placeholderTextColor={colors.placeholder}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* ── CATEGORIAS ───────────────────────────────────────────── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Por onde começar?</Text>
          <Text style={styles.sectionCount}>4 áreas</Text>
        </View>

        <View style={styles.grid}>
          {/* Educação */}
          <TouchableOpacity
            style={[styles.card, styles.cardPrimary]}
            activeOpacity={0.85}
            onPress={() => router.push('/abas/educacao')}
          >
            <View style={styles.cardTopRow}>
              <Text style={styles.cardIcon}>🎓</Text>
              <Text style={styles.cardArrow}>›</Text>
            </View>
            <Text style={[styles.cardTitle, { color: colors.primary }]}>Educação</Text>
            <Text style={[styles.cardDesc, { color: colors.primary }]}>Ensino superior e bolsas</Text>
          </TouchableOpacity>

          {/* Apoios Sociais */}
          <TouchableOpacity
            style={[styles.card, styles.cardSuccess]}
            activeOpacity={0.85}
            onPress={() => router.push('/abas/apoios')}
          >
            <View style={styles.cardTopRow}>
              <Text style={styles.cardIcon}>🤝</Text>
              <Text style={[styles.cardArrow, { color: colors.success }]}>›</Text>
            </View>
            <Text style={[styles.cardTitle, { color: colors.success }]}>Apoios Sociais</Text>
            <Text style={[styles.cardDesc, { color: colors.success }]}>Abono e prova escolar</Text>
          </TouchableOpacity>

          {/* Saúde */}
          <TouchableOpacity
            style={[styles.card, styles.cardSecondary]}
            activeOpacity={0.85}
            onPress={() => router.push('/abas/saude')}
          >
            <View style={styles.cardTopRow}>
              <Text style={styles.cardIcon}>❤️</Text>
              <Text style={[styles.cardArrow, { color: colors.secondary }]}>›</Text>
            </View>
            <Text style={[styles.cardTitle, { color: colors.secondary }]}>Saúde</Text>
            <Text style={[styles.cardDesc, { color: colors.secondary }]}>SNS e cuidados essenciais</Text>
          </TouchableOpacity>

          {/* Cidadania */}
          <TouchableOpacity
            style={[styles.card, styles.cardInfo]}
            activeOpacity={0.85}
            onPress={() => router.push('/abas/cidadania')}
          >
            <View style={styles.cardTopRow}>
              <Text style={styles.cardIcon}>📱</Text>
              <Text style={[styles.cardArrow, { color: colors.info }]}>›</Text>
            </View>
            <Text style={[styles.cardTitle, { color: colors.info }]}>Cidadania e{'\n'}serviços digitais</Text>
            <Text style={[styles.cardDesc, { color: colors.info }]}>Chave Móvel Digital</Text>
          </TouchableOpacity>
        </View>

        {/* ── DESTAQUE ─────────────────────────────────────────────── */}
        <Text style={styles.sectionTitle2}>Um passo de cada vez</Text>

        <View style={styles.featuredCard}>
          <TouchableOpacity style={styles.featuredBadge} activeOpacity={0.8}>
            <Text style={styles.featuredBadgeText}>GUIA PASSO A PASSO</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.bookmarkBtn} activeOpacity={0.8}>
            <Text style={styles.bookmarkIcon}>🔖</Text>
          </TouchableOpacity>

          <Text style={styles.featuredTitle}>Ative sua{'\n'}Chave Móvel Digital</Text>
          <Text style={styles.featuredDesc}>O que ter em mãos e como fazer.</Text>

          <TouchableOpacity
            style={styles.featuredAction}
            activeOpacity={0.8}
            onPress={() => router.push('/abas/cidadania')}
          >
            <Text style={styles.featuredActionText}>Explorar guia</Text>
            <Text style={styles.featuredActionArrow}> →</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>

      {/* ── BOTTOM NAV ───────────────────────────────────────────────── */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <Text style={[styles.navIcon, styles.navIconActive]}>🏠</Text>
          <Text style={[styles.navLabel, styles.navLabelActive]}>Início</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Text style={styles.navIcon}>⊞</Text>
          <Text style={styles.navLabel}>Categorias</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/abas/favoritos')}>
          <Text style={styles.navIcon}>🔖</Text>
          <Text style={styles.navLabel}>Favoritos</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/abas/tarefas')}>
          <Text style={styles.navIcon}>📋</Text>
          <Text style={styles.navLabel}>Tarefas</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
