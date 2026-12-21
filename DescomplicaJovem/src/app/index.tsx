// Componente do Expo Router que redireciona automaticamente para outra rota
import { Redirect } from 'expo-router';

// Página inicial ("/"): envia logo o utilizador para a pasta principal das abas ("/abas")
export default function IndexRoute() {
  return <Redirect href="/abas" />;
}