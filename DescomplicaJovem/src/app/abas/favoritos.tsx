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
import { AppHeader } from '@/components/app-header';
import type { ColorRole } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { createListPageStyles } from '@/styles/list-pages';

interface FavoritoItem {
  id: number;
  categoria: string;
  titulo: string;
  tipo: string;
  icone: string;
  colorRole: ColorRole;
}

const FAVORITOS_INICIAIS: FavoritoItem[] = [
  {
    id: 1,
    categoria: 'CIDADANIA',
    titulo: 'Ativa a tua Chave Móvel Digital',
    tipo: 'Guia passo a passo',
    icone: '📱',
    colorRole: 'info',
  },
  {
    id: 2,
    categoria: 'EDUCAÇÃO',
    titulo: 'Bolsas de estudo',
    tipo: 'Artigo informativo',
    icone: '🎓',
    colorRole: 'primary',
  },
  {
    id: 3,
    categoria: 'SAÚDE',
    titulo: 'Como aceder aos serviços do SNS',
    tipo: 'Guia passo a passo',
    icone: '❤️',
    colorRole: 'secondary',
  },
  {
    id: 4,
    categoria: 'APOIOS SOCIAIS',
    titulo: 'Prova escolar',
    tipo: 'Guia passo a passo',
    icone: '🤝',
    colorRole: 'success',
  },
];

const FILTROS = ['Todos', 'Educação', 'Saúde', 'Apoios', 'Cidadania'];

export default function FavoritosScreen() {
  const router = useRouter();
  const colors = useTheme();
  const styles = createListPageStyles(colors);

  const [favoritos, setFavoritos] = useState<FavoritoItem[]>(FAVORITOS_INICIAIS);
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

  const termo = pesquisa.trim().toLowerCase();

  const itensFiltrados = favoritos.filter((item) => {
    const correspondePesquisa =
      termo === '' ||
      item.titulo.toLowerCase().includes(termo) ||
      item.categoria.toLowerCase().includes(termo) ||
      item.tipo.toLowerCase().includes(termo);

    const correspondeFiltro =
      filtroAtivo === 'Todos' ||
      item.categoria.toLowerCase().includes(filtroAtivo.toLowerCase());

    return correspondePesquisa && correspondeFiltro;
  });

  const removerFavorito = (id: number) => {
    setFavoritos((anteriores) => anteriores.filter((item) => item.id !== id));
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

        {/* Pesquisa */}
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

        {/* Filtros */}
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

        {/* Lista */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Os meus favoritos</Text>

          <Text style={styles.sectionCount}>
            {itensFiltrados.length}{' '}
            {itensFiltrados.length === 1 ? 'conteúdo' : 'conteúdos'}
          </Text>
        </View>

        {itensFiltrados.length > 0 ? (
          itensFiltrados.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.card}
              activeOpacity={0.85}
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
          <View
            style={{
              alignItems: 'center',
              paddingVertical: 40,
              paddingHorizontal: 20,
            }}
          >
            <Text style={{ fontSize: 36, marginBottom: 12 }}>
              {favoritos.length === 0 ? '🔖' : '🔍'}
            </Text>

            <Text
              style={{
                fontSize: 16,
                fontWeight: '700',
                color: colors.text,
                textAlign: 'center',
                marginBottom: 6,
              }}
            >
              {favoritos.length === 0
                ? 'Ainda não tens favoritos'
                : 'Não foram encontrados resultados'}
            </Text>

            <Text
              style={{
                fontSize: 13,
                color: colors.textSecondary,
                textAlign: 'center',
              }}
            >
              {favoritos.length === 0
                ? 'Guarda os conteúdos que considerares importantes para os encontrares facilmente.'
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
          onPress={() => router.push('/abas')}
        >
          <Text style={styles.navIcon}>⊞</Text>
          <Text style={styles.navLabel}>Categorias</Text>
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
