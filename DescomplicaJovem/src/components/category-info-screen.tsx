import React, { useCallback, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { AppHeader } from '@/components/app-header';
import type { ColorRole } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';
import {
  addFavoriteRequest,
  deleteFavoriteRequest,
  getFavoritesRequest,
} from '@/services/api';
import { createCategoryStyles } from '@/styles/category';

type CategoryInfoScreenProps = {
  title: string;
  description: string;
  colorRole: ColorRole;
};

const ROLE_META: Record<
  ColorRole,
  { itemId: string; categoria: string; icone: string; rota: string }
> = {
  primary: {
    itemId: 'categoria-geral',
    categoria: 'EDUCAÇÃO',
    icone: '🎓',
    rota: '/abas/educacao',
  },
  success: {
    itemId: 'categoria-apoios',
    categoria: 'APOIOS SOCIAIS',
    icone: '🤝',
    rota: '/abas/apoios',
  },
  secondary: {
    itemId: 'categoria-saude',
    categoria: 'SAÚDE',
    icone: '❤️',
    rota: '/abas/saude',
  },
  info: {
    itemId: 'categoria-cidadania',
    categoria: 'CIDADANIA',
    icone: '📱',
    rota: '/abas/cidadania',
  },
};

export function CategoryInfoScreen({ title, description, colorRole }: CategoryInfoScreenProps) {
  const router = useRouter();
  const { token } = useAuth();
  const colors = useTheme();
  const styles = createCategoryStyles(colors, colorRole);

  const meta = ROLE_META[colorRole];
  const [favoriteId, setFavoriteId] = useState<number | null>(null);
  const [toggling, setToggling] = useState(false);

  const loadFavorite = useCallback(async () => {
    if (!token) {
      setFavoriteId(null);
      return;
    }
    try {
      const { favorites } = await getFavoritesRequest(token);
      const match = favorites.find((f) => f.item_id === meta.itemId);
      setFavoriteId(match ? match.id : null);
    } catch {
      // Silencioso caso o servidor esteja offline
    }
  }, [token, meta.itemId]);

  useFocusEffect(
    useCallback(() => {
      loadFavorite();
    }, [loadFavorite])
  );

  const toggleFavorite = async () => {
    if (!token) {
      router.push('/login');
      return;
    }
    if (toggling) return;
    setToggling(true);
    try {
      if (favoriteId !== null) {
        await deleteFavoriteRequest(token, favoriteId);
        setFavoriteId(null);
      } else {
        const { favorite } = await addFavoriteRequest(token, {
          item_id: meta.itemId,
          categoria: meta.categoria,
          titulo: title.replace(/^[^\p{L}\p{N}]+/u, '').trim() || title,
          tipo: 'Área informativa',
          icone: meta.icone,
          cor_papel: colorRole,
          rota: meta.rota,
        });
        setFavoriteId(favorite.id);
      }
    } finally {
      setToggling(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <AppHeader />
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>

        {colorRole !== 'primary' && (
          <TouchableOpacity
            style={[
              styles.backButton,
              {
                backgroundColor: colors.surfaceMuted,
                borderWidth: 1,
                borderColor: colors.border,
                marginBottom: 12,
              },
            ]}
            onPress={toggleFavorite}
            disabled={toggling}
          >
            <Text style={[styles.backButtonText, { color: colors.text }]}>
              {favoriteId !== null
                ? '★ Guardado nos favoritos'
                : '🔖 Guardar nos favoritos'}
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Voltar ao início</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
