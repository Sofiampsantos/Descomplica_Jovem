// Componente reutilizável que mostra o título, descrição e botão de voltar de uma categoria
import { CategoryInfoScreen } from '@/components/category-info-screen';

// Página da categoria Saúde: apresenta a descrição da área com a cor de destaque "secondary" (rosa)
export default function SaudeScreen() {
  return (
    <CategoryInfoScreen
      title="🩺 Saúde"
      description="Acede ao guia de funcionamento do SNS 24, marcação de consultas no centro de saúde e cuidados essenciais."
      colorRole="secondary"
    />
  );
}
