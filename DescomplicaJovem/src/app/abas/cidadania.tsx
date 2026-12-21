// Componente reutilizável que mostra o título, descrição e botão de voltar de uma categoria
import { CategoryInfoScreen } from '@/components/category-info-screen';

// Página da categoria Cidadania: apresenta a descrição da área com a cor de destaque "info" (azul)
export default function CidadaniaScreen() {
  return (
    <CategoryInfoScreen
      title="🆔 Cidadania"
      description="Aprende passo a passo a ativar e usar a Chave Móvel Digital, o Portal das Finanças e a Segurança Social Direta."
      colorRole="info"
    />
  );
}
