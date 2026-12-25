// Importação da navegação em pilha (Stack), barra de estado, tema e contexto de autenticação
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';

// Layout raiz da aplicação: envolve todas as páginas e define o estilo base
export default function RootLayout() {
  // Obtém as cores do tema atual (claro ou escuro)
  const colors = useTheme();

  return (
    <AuthProvider>
      {/* Barra de estado do telemóvel (hora, bateria, rede) */}
      <StatusBar />

      {/* Navegador principal em pilha sem cabeçalho automático e com cor de fundo do tema */}
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
    </AuthProvider>
  );
}
