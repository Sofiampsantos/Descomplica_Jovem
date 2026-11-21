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
import type { ColorRole } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { createListPageStyles } from '@/styles/list-pages';

// ── Dados de exemplo ─────────────────────────────────────────────────────────
const FAVORITOS = [
  {
    id: 1,
    categoria: 'CIDADANIA',
    titulo: 'Ative sua\nChave Móvel Digital',
    tipo: 'Guia passo a passo',
    icone: '📱',
    colorRole: 'info' as ColorRole,
  },
  {
    id: 2,
    categoria: 'EDUCAÇÃO',
    titulo: 'Bolsas de estudo',
    tipo: 'Artigo informativo',
    icone: '🎓',
    colorRole: 'primary' as ColorRole,
  },
  {
    id: 3,
    categoria: 'SAÚDE',
    titulo: 'Como acessar\nos serviços do SNS',
    tipo: 'Guia passo a passo',
    icone: '❤️',
    colorRole: 'secondary' as ColorRole,
  },
  {
    id: 4,
    categoria: 'APOIOS SOCIAIS',
    titulo: 'Prova escolar',
    tipo: 'Guia passo a passo',
    icone: '🤝',
    colorRole: 'success' as ColorRole,
  },
];

const FILTROS = ['Todos', 'Educação', 'Saúde', 'Apoios', 'Cidadania'];

export default function FavoritosScreen() {
  const router = useRouter();
  const colors = useTheme();
  const styles = createListPageStyles(colors);
  const roleColors: Record<ColorRole, string> = {
    primary: colors.primary,
    secondary: colors.secondary,
    success: colors.success,
    info: colors.info,
  };
  const roleSurfaces: Record<ColorRole, string> = {
    primary: colors.primarySurface,
    secondary: colors.secondarySurface,
    success: colors.successSurface,
    info: colors.infoSurface,
  };
  const [filtroAtivo, setFiltroAtivo] = useState('Todos');
  const [search, setSearch] = useState('');

  const itensFiltrados = FAVORITOS.filter((item) => {
    const matchSearch =
      search === '' ||
      item.titulo.toLowerCase().includes(search.toLowerCase()) ||
      item.categoria.toLowerCase().includes(search.toLowerCase());
    const matchFiltro =
      filtroAtivo === 'Todos' ||
      item.categoria.toLowerCase().includes(filtroAtivo.toLowerCase());
    return matchSearch && matchFiltro;
  });

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* ── HEADER ─────────────────────────────────────────────── */}
        <View style={styles.header}>
          <Text style={styles.logoText}>descomplica <Text style={styles.logoDot}>·</Text></Text>
          <View style={styles.langBadge}>
            <Text style={styles.langText}>Portugal</Text>
          </View>
        </View>

        {/* ── TÍTULO ─────────────────────────────────────────────── */}
        <Text style={styles.pageTitle}>Favoritos</Text>
        <Text style={styles.pageSubtitle}>Seus guias salvos, sempre à mão.</Text>

        {/* ── PESQUISA ───────────────────────────────────────────── */}
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Pesquisar nos favoritos"
            placeholderTextColor={colors.placeholder}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* ── FILTROS ────────────────────────────────────────────── */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtrosRow} contentContainerStyle={styles.filtrosContent}>
          {FILTROS.map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.filtroPill, filtroAtivo === f && styles.filtroPillAtivo]}
              onPress={() => setFiltroAtivo(f)}
              activeOpacity={0.8}
            >
              <Text style={[styles.filtroText, filtroAtivo === f && styles.filtroTextAtivo]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* ── LISTA ──────────────────────────────────────────────── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Salvos recentemente</Text>
          <Text style={styles.sectionCount}>{itensFiltrados.length} itens</Text>
        </View>

        {itensFiltrados.map((item) => (
          <TouchableOpacity key={item.id} style={styles.card} activeOpacity={0.85}>
            <View style={[styles.cardIconBox, { backgroundColor: roleSurfaces[item.colorRole] }]}>
              <Text style={styles.cardIconEmoji}>{item.icone}</Text>
            </View>
            <View style={styles.cardBody}>
              <Text style={[styles.cardCategoria, { color: roleColors[item.colorRole] }]}>{item.categoria}</Text>
              <Text style={styles.cardTitulo}>{item.titulo}</Text>
              <Text style={styles.cardTipo}>{item.tipo}</Text>
            </View>
            <View style={styles.cardRight}>
              <Text style={styles.bookmarkIcon}>🔖</Text>
              <Text style={styles.cardArrow}>›</Text>
            </View>
          </TouchableOpacity>
        ))}

        <Text style={styles.footerNote}>Toque no marcador para remover dos favoritos.</Text>
        <View style={{ height: 24 }} />
      </ScrollView>

      {/* ── BOTTOM NAV ─────────────────────────────────────────────── */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/abas/index')}>
          <Text style={styles.navIcon}>🏠</Text>
          <Text style={styles.navLabel}>Início</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/abas/index')}>
          <Text style={styles.navIcon}>⊞</Text>
          <Text style={styles.navLabel}>Categorias</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Text style={[styles.navIcon, styles.navIconActive]}>🔖</Text>
          <Text style={[styles.navLabel, styles.navLabelActive]}>Favoritos</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/abas/tarefas')}>
          <Text style={styles.navIcon}>📋</Text>
          <Text style={styles.navLabel}>Tarefas</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

