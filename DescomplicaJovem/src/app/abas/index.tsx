// Importação do React, componentes visuais do React Native, navegação e estilos da página inicial
import React, { useEffect, useState } from 'react';
import {
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { AppHeader } from '@/components/app-header';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';
import {
  addFavoriteRequest,
  deleteFavoriteRequest,
  getFavoritesRequest,
} from '@/services/api';
import { createHomeStyles } from '@/styles/home';

const FEATURED_FAVORITE = {
  item_id: 'guia-chave-movel-digital',
  categoria: 'CIDADANIA',
  titulo: 'Ativa a tua Chave Móvel Digital',
  tipo: 'Guia passo a passo',
  icone: '📱',
  cor_papel: 'info' as const,
  rota: '/abas/cidadania',
};

// Ecrã principal da aplicação (Início): mostra pesquisa, categorias, guia em destaque e barra inferior
export default function HomeScreen() {
  // Ferramenta para mudar de ecrã, cores do tema atual e estilos desta página
  const router = useRouter();
  const { token } = useAuth();
  const colors = useTheme();
  const styles = createHomeStyles(colors);

  // Estado que guarda o texto escrito na barra de pesquisa
  const [search, setSearch] = useState('');
  const [featuredFavId, setFeaturedFavId] = useState<number | null>(null);
  const [togglingFav, setTogglingFav] = useState(false);

  // Verifica se o guia em destaque já está guardado nos favoritos do utilizador
  useEffect(() => {
    let active = true;
    async function loadFeaturedFavorite() {
      if (!token) {
        if (active) setFeaturedFavId(null);
        return;
      }
      try {
        const { favorites } = await getFavoritesRequest(token);
        const match = favorites.find((f) => f.item_id === FEATURED_FAVORITE.item_id);
        if (active) setFeaturedFavId(match ? match.id : null);
      } catch {
        // Silencioso no ecrã inicial caso o servidor esteja offline
      }
    }
    loadFeaturedFavorite();
    return () => {
      active = false;
    };
  }, [token]);

  const toggleFeaturedFavorite = async () => {
    if (!token) {
      router.push('/login');
      return;
    }
    if (togglingFav) return;
    setTogglingFav(true);
    try {
      if (featuredFavId !== null) {
        await deleteFavoriteRequest(token, featuredFavId);
        setFeaturedFavId(null);
      } else {
        const { favorite } = await addFavoriteRequest(token, FEATURED_FAVORITE);
        setFeaturedFavId(favorite.id);
      }
    } finally {
      setTogglingFav(false);
    }
  };

  return (
    // SafeAreaView garante que o conteúdo não fica por baixo da barra de estado/câmara do telemóvel
    <SafeAreaView style={styles.safe}>
      {/* ── CONTEÚDO PRINCIPAL (área com scroll vertical) ──────────── */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── CABEÇALHO (logótipo "descomplica" e etiqueta "Portugal") ─ */}
        <AppHeader />

        {/* ── SECÇÃO HERO (etiqueta superior e frase principal de boas-vindas) ─ */}
        <Text style={styles.heroLabel}>O TEU PRÓXIMO PASSO</Text>
        <Text style={styles.heroTitle}>A vida adulta,{'\n'}sem complicar.</Text>

        {/* ── BARRA DE PESQUISA (caixa de texto com lupa para pesquisar) ─ */}
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="O que precisas de saber?"
            placeholderTextColor={colors.placeholder}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* ── CABEÇALHO DAS CATEGORIAS (título da secção e número de áreas) ─ */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Por onde começar?</Text>
          <Text style={styles.sectionCount}>4 áreas</Text>
        </View>

        {/* ── GRELHA DE CATEGORIAS (4 cartões clicáveis organizados em 2 colunas) ─ */}
        <View style={styles.grid}>
          {/* Cartão Educação: abre o ecrã /abas/educacao */}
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

          {/* Cartão Apoios Sociais: abre o ecrã /abas/apoios */}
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

          {/* Cartão Saúde: abre o ecrã /abas/saude */}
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

          {/* Cartão Cidadania: abre o ecrã /abas/cidadania */}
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

        {/* ── SECÇÃO EM DESTAQUE (cartão roxo com guia recomendado e botão de favoritos) ─ */}
        <Text style={styles.sectionTitle2}>Um passo de cada vez</Text>

        <View style={styles.featuredCard}>
          {/* Etiqueta do tipo de conteúdo */}
          <TouchableOpacity style={styles.featuredBadge} activeOpacity={0.8}>
            <Text style={styles.featuredBadgeText}>GUIA PASSO A PASSO</Text>
          </TouchableOpacity>
          {/* Botão de marcador no canto superior direito */}
          <TouchableOpacity
            style={styles.bookmarkBtn}
            activeOpacity={0.8}
            onPress={toggleFeaturedFavorite}
            disabled={togglingFav}
            accessibilityLabel={
              featuredFavId !== null ? 'Remover dos favoritos' : 'Guardar nos favoritos'
            }
          >
            <Text style={[styles.bookmarkIcon, { opacity: featuredFavId !== null ? 1 : 0.55 }]}>
              {featuredFavId !== null ? '★' : '🔖'}
            </Text>
          </TouchableOpacity>

          {/* Título e descrição do guia em destaque */}
          <Text style={styles.featuredTitle}>Ativa a tua{'\n'}Chave Móvel Digital</Text>
          <Text style={styles.featuredDesc}>O que ter à mão e como fazer.</Text>

          {/* Botão que leva o utilizador para a página de Cidadania */}
          <TouchableOpacity
            style={styles.featuredAction}
            activeOpacity={0.8}
            onPress={() => router.push('/abas/cidadania')}
          >
            <Text style={styles.featuredActionText}>Explorar guia</Text>
            <Text style={styles.featuredActionArrow}> →</Text>
          </TouchableOpacity>
        </View>

        {/* Espaço extra no fundo para o scroll não ficar colado à barra inferior */}
        <View style={{ height: 24 }} />
      </ScrollView>

      {/* ── BARRA DE NAVEGAÇÃO INFERIOR (4 botões fixos no fundo do ecrã) ─ */}
      <View style={styles.bottomNav}>
        {/* Aba atual: Início (marcada como ativa) */}
        <TouchableOpacity style={styles.navItem}>
          <Text style={[styles.navIcon, styles.navIconActive]}>🏠</Text>
          <Text style={[styles.navLabel, styles.navLabelActive]}>Início</Text>
        </TouchableOpacity>
        {/* Botão Questionários */}
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/abas/questionarios')}>
          <Text style={styles.navIcon}>❓</Text>
          <Text style={styles.navLabel}>Questionários</Text>
        </TouchableOpacity>
        {/* Botão Favoritos: navega para /abas/favoritos */}
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/abas/favoritos')}>
          <Text style={styles.navIcon}>🔖</Text>
          <Text style={styles.navLabel}>Favoritos</Text>
        </TouchableOpacity>
        {/* Botão Tarefas: navega para /abas/tarefas */}
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/abas/tarefas')}>
          <Text style={styles.navIcon}>📋</Text>
          <Text style={styles.navLabel}>Tarefas</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
