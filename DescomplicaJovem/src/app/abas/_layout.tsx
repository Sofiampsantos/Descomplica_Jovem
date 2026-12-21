// Importação do navegador em pilha (Stack) para as páginas dentro da pasta "abas"
import { Stack } from 'expo-router';

// Layout das abas: agrupa as páginas principais e esconde o cabeçalho padrão
export default function AbasLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}
