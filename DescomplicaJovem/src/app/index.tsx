// Redireciona o utilizador conforme o estado de autenticação
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';

// Página inicial ("/"): aguarda a verificação da sessão guardada e envia para /abas ou /login
export default function IndexRoute() {
  const { user, loading } = useAuth();
  const colors = useTheme();

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return <Redirect href={user ? '/abas' : '/login'} />;
}
