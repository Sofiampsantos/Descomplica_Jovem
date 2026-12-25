import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { AppHeader } from '@/components/app-header';
import type { ColorRole } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';
import {
  deleteFavoriteRequest,
  getFavoritesRequest,
  type Favorite,
} from '@/services/api';
import { createListPageStyles } from '@/styles/list-pages';

const FILTROS = ['Todos', 'Educação', 'Saúde', 'Apoios', 'Cidadania'];

// Página de Favoritos: carrega os conteúdos guardados na base de dados (tabela "favoritos")
export default function FavoritosScreen() {
  const router = useRouter();
  const { token, user } = useAuth();
  const colors = useTheme();
  const styles = createListPageStyles(colors);

  const [favoritos, setFavoritos] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtroAtivo, setFiltroAtivo] = useState('Todos');
  const [pesquisa, setPesquisa] = useState('');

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

  const carregarFavoritos = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    setError('');
    try {
      const { favorites } = await getFavoritesRequest(token);
      setFavoritos(favorites);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar os favoritos.'
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      carregarFavoritos();
    }, [carregarFavoritos])
  );

  // Remove acentos e espaços extra para pesquisar/filtrar melhor em português
  const normalizar = (texto: string) =>
    texto
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toLowerCase();

  const termo = normalizar(pesquisa);

  const itensFiltrados = favoritos.filter((item) => {
    const correspondePesquisa =
      termo === '' ||
      normalizar(item.titulo).includes(termo) ||
      normalizar(item.categoria).includes(termo) ||
      normalizar(item.tipo).includes(termo);

    const correspondeFiltro =
      filtroAtivo === 'Todos' ||
      normalizar(item.categoria).includes(normalizar(filtroAtivo));

    return correspondePesquisa && correspondeFiltro;
  });

  // Remove o favorito na base de dados e atualiza a lista
  const removerFavorito = async (id: number) => {
    if (!token) return;
    setError('');
    try {
      await deleteFavoriteRequest(token, id);
      setFavoritos((anteriores) => anteriores.filter((item) => item.id !== id));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível remover o favorito.'
      );
    }
  };

  const abrirRota = (rota: string) => {
    if (
      rota === '/abas/educacao' ||
      rota === '/abas/apoios' ||
      rota === '/abas/saude' ||
      rota === '/abas/cidadania' ||
      rota === '/abas/questionarios' ||
      rota === '/abas/tarefas'
    ) {
      router.push(rota);
      return;
    }
    router.push('/abas');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <AppHeader />

        <Text style={styles.pageTitle}>Favoritos</Text>
        <Text style={styles.pageSubtitle}>
          Os teus conteúdos guardados, sempre à mão.
        </Text>

        {!user && !loading && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>
              Inicia sessão para guardares e consultares os teus favoritos.
            </Text>
            <TouchableOpacity
              style={[styles.addBtn, { marginTop: 10, paddingVertical: 10 }]}
              onPress={() => router.push('/login')}
            >
              <Text style={[styles.addBtnText, { fontSize: 14 }]}>Ir para Login</Text>
            </TouchableOpacity>
          </View>
        )}

        {error !== '' && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{error}</Text>
          </View>
        )}

        {/* Barra de pesquisa */}
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Pesquisar nos favoritos"
            placeholderTextColor={colors.placeholder}
            value={pesquisa}
            onChangeText={setPesquisa}
            returnKeyType="search"
          />
          {pesquisa.length > 0 && (
            <TouchableOpacity
              onPress={() => setPesquisa('')}
              accessibilityLabel="Limpar pesquisa"
            >
              <Text style={{ color: colors.primary, fontSize: 16 }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Filtros por categoria */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtrosRow}
          contentContainerStyle={styles.filtrosContent}
        >
          {FILTROS.map((filtro) => {
            const ativo = filtroAtivo === filtro;
            return (
              <TouchableOpacity
                key={filtro}
                style={[styles.filtroPill, ativo && styles.filtroPillAtivo]}
                onPress={() => setFiltroAtivo(filtro)}
                activeOpacity={0.8}
              >
                <Text
                  style={[styles.filtroText, ativo && styles.filtroTextAtivo]}
                >
                  {filtro}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Os meus favoritos</Text>
          <Text style={styles.sectionCount}>
            {itensFiltrados.length}{' '}
            {itensFiltrados.length === 1 ? 'conteúdo' : 'conteúdos'}
          </Text>
        </View>

        {loading ? (
          <View style={styles.emptyState}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.emptyStateDesc, { marginTop: 10 }]}>
              A carregar os teus favoritos...
            </Text>
          </View>
        ) : itensFiltrados.length > 0 ? (
          itensFiltrados.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.card}
              activeOpacity={0.85}
              onPress={() => abrirRota(item.rota)}
            >
              <View
                style={[
                  styles.cardIconBox,
                  { backgroundColor: roleSurfaces[item.colorRole] },
                ]}
              >
                <Text style={styles.cardIconEmoji}>{item.icone}</Text>
              </View>

              <View style={styles.cardBody}>
                <Text
                  style={[
                    styles.cardCategoria,
                    { color: roleColors[item.colorRole] },
                  ]}
                >
                  {item.categoria}
                </Text>
                <Text style={styles.cardTitulo}>{item.titulo}</Text>
                <Text style={styles.cardTipo}>{item.tipo}</Text>
              </View>

              <View style={styles.cardRight}>
                <TouchableOpacity
                  onPress={(e) => {
                    e.stopPropagation();
                    removerFavorito(item.id);
                  }}
                  activeOpacity={0.7}
                  accessibilityLabel={`Remover ${item.titulo} dos favoritos`}
                >
                  <Text style={styles.bookmarkIcon}>🔖</Text>
                </TouchableOpacity>
                <Text style={styles.cardArrow}>›</Text>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateEmoji}>
              {favoritos.length === 0 ? '🔖' : '🔍'}
            </Text>
            <Text style={styles.emptyStateTitle}>
              {favoritos.length === 0
                ? 'Ainda não tens favoritos'
                : 'Não foram encontrados resultados'}
            </Text>
            <Text style={styles.emptyStateDesc}>
              {favoritos.length === 0
                ? 'Toca no marcador 🔖 nos conteúdos (ex.: no destaque do Início) para os guardares aqui.'
                : 'Experimenta alterar a pesquisa ou escolher outra categoria.'}
            </Text>
          </View>
        )}

        <Text style={styles.footerNote}>
          Toca no marcador para remover um conteúdo dos favoritos.
        </Text>

        <View style={{ height: 24 }} />
      </ScrollView>

      {/* Navegação inferior */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push('/abas')}
        >
          <Text style={styles.navIcon}>🏠</Text>
          <Text style={styles.navLabel}>Início</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push('/abas/questionarios')}
        >
          <Text style={styles.navIcon}>❓</Text>
          <Text style={styles.navLabel}>Questionários</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem}>
          <Text style={[styles.navIcon, styles.navIconActive]}>🔖</Text>
          <Text style={[styles.navLabel, styles.navLabelActive]}>
            Favoritos
          </Text>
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
