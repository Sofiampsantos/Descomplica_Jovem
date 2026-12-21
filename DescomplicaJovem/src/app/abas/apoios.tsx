// Componente reutilizável que mostra o título, descrição e botão de voltar de uma categoria
import { CategoryInfoScreen } from '@/components/category-info-screen';

// Página da categoria Apoios Sociais: apresenta a descrição da área com a cor de destaque "success" (verde)
export default function ApoiosScreen() {
  return (
    <CategoryInfoScreen
      title="🤝 Apoios Sociais"
      description="Aqui vais encontrar toda a informação sobre abono de família, prova escolar e subsídios."
      colorRole="success"
    />
  );
}
