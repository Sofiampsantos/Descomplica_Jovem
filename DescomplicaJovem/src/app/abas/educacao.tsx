// Importação do React, componentes visuais, navegação e cabeçalho da aplicação
import React, { useCallback, useState } from 'react';
import {
  Linking,
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { AppHeader } from '@/components/app-header';
import { useAuth } from '@/context/auth-context';
import {
  addFavoriteRequest,
  deleteFavoriteRequest,
  getFavoritesRequest,
} from '@/services/api';

// Estrutura de cada tópico de Educação (id, título, resumo, explicação, passos, local e ligação oficial)
interface TopicoEducacao {
  id: string;
  titulo: string;
  resumo: string;
  oQueE: string;
  passosIniciais: string[];
  ondeTratar?: string;
  linkOficial?: string;
  linkLabel?: string;
}

// Lista fixa com os 7 tópicos apresentados nesta página
const TOPICOS_EDUCACAO: TopicoEducacao[] = [
  {
    id: 'acesso-superior',
    titulo: 'Acesso ao ensino superior',
    resumo: 'Concursos, fases de candidatura, médias e acesso.',
    oQueE:
      'Processo de candidatura aos cursos de licenciatura e mestrado integrado nas instituições de ensino superior públicas e privadas.',
    passosIniciais: [
      'Verificar as provas de ingresso pedidas pelo curso pretendido.',
      'Acompanhar os prazos e fases do Concurso Nacional de Acesso (CNA) ou concursos locais.',
      'Confirmar a nota de candidatura e prioridades de opção.',
    ],
    ondeTratar: 'DGES (online)',
    linkOficial: 'https://www.dges.gov.pt/guias/indarea.asp?area=48',
    linkLabel: 'Aceder ao guia da DGES',
  },
  {
    id: 'bolsa-dges',
    titulo: 'Bolsa de estudo (DGES)',
    resumo: 'Apoio financeiro para estudantes do ensino superior.',
    oQueE:
      'Prestação pecuniária anual atribuída para comparticipar nos custos de frequência de um curso do ensino superior.',
    passosIniciais: [
      'Reunir os dados do agregado familiar e rendimentos.',
      'Submeter a candidatura online na plataforma da DGES dentro do prazo.',
      'Acompanhar o pedido e responder a eventuais notificações ou pedidos de documentos.',
    ],
    ondeTratar: 'DGES (online)',
    linkOficial: 'https://www.dges.gov.pt/bolsaincentivo/Account/Login',
    linkLabel: 'Aceder à bolsa da DGES',
  },
  {
    id: 'ficha-enes',
    titulo: 'Ficha ENES',
    resumo: 'Documento indispensável para candidatura ao ensino superior.',
    oQueE:
      'Comprovativo oficial com as classificações dos exames nacionais e das provas de ingresso necessárias à candidatura.',
    passosIniciais: [
      'Pedir a emissão da Ficha ENES na escola secundária onde realizaste os exames.',
      'Confirmar se todas as provas de ingresso e classificações estão corretas.',
      'Guardar o código/dados da ficha para usar na candidatura online.',
    ],
    ondeTratar: 'Escola',
  },
  {
    id: 'maiores-23',
    titulo: 'Exames para maior de 23',
    resumo: 'Via de acesso para quem tem pelo menos 23 anos.',
    oQueE:
      'Concurso especial destinado a candidatos com idade igual ou superior a 23 anos que não possuam habilitação de acesso ao ensino superior.',
    passosIniciais: [
      'Confirmar a condição de idade (23 anos completos até ao final do ano anterior ao da candidatura).',
      'Consultar os prazos e provas específicas definidas por cada instituição de ensino superior.',
      'Preparar o currículo, entrevista e provas exigidas pela instituição.',
    ],
    ondeTratar: 'Consultar no site da universidade pretendida',
  },
  {
    id: 'exame-nacional',
    titulo: 'Exames nacionais',
    resumo: 'Provas de conclusão do secundário e provas de ingresso.',
    oQueE:
      'Avaliações externas a nível nacional que servem para conclusão de disciplina (quando aplicável) e como prova de ingresso.',
    passosIniciais: [
      'Consultar o calendário de inscrições e de realização das provas.',
      'Fazer a inscrição no prazo definido e verificar a disciplina e fase.',
      'Levar documento de identificação e material permitido no dia da prova.',
    ],
    ondeTratar: 'Eduqa / escola',
    linkOficial: 'https://eduqa.pt/provas-e-exames/',
    linkLabel: 'Consultar provas e exames',
  },
  {
    id: 'cet',
    titulo: 'CET',
    resumo: 'Cursos de Especialização Tecnológica (pós-secundários).',
    oQueE:
      'Formações pós-secundárias não superiores que conferem diploma de especialização tecnológica e preparam para o mercado de trabalho ou prosseguimento de estudos.',
    passosIniciais: [
      'Verificar os requisitos de ingresso (conclusão do ensino secundário ou habilitação legalmente equivalente).',
      'Analisar o plano curricular e a componente de formação em contexto de trabalho (estágio).',
      'Consultar as condições de acesso e eventuais créditos para cursos superiores.',
    ],
    ondeTratar: 'IEFP (online)',
    linkOficial: 'https://iefp.pt/cursos-de-especializacao-tecnologica',
    linkLabel: 'Cursos de especialização tecnológica - IEFP',
  },
  {
    id: 'acessos',
    titulo: 'Acessos',
    resumo: 'Regimes de acesso, contingentes e vias alternativas.',
    oQueE:
      'Conjunto de regras, regimes especiais e contingentes que definem como os estudantes podem ingressar em diferentes ofertas formativas.',
    passosIniciais: [
      'Identificar se te enquadras em regimes especiais, concursos especiais ou contingentes próprios.',
      'Confirmar os documentos comprovativos exigidos para cada via.',
      'Comparar prazos e critérios de seriação antes de te candidatares.',
    ],
    ondeTratar: 'Consultar no site da universidade pretendida',
  },
];

// Página de Educação: mostra uma lista de tópicos em acordeão (abrem e fecham ao tocar)
export default function EducacaoScreen() {
  const router = useRouter();
  const { token } = useAuth();

  // Estado que guarda o id do tópico atualmente aberto (começa com o primeiro aberto; null significa todos fechados)
  const [topicoSelecionadoId, setTopicoSelecionadoId] = useState<string | null>(
    TOPICOS_EDUCACAO[0].id
  );
  // Mapa { item_id: id_na_bd } dos tópicos já guardados nos favoritos
  const [favoritosMap, setFavoritosMap] = useState<Record<string, number>>({});
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const carregarFavoritos = useCallback(async () => {
    if (!token) {
      setFavoritosMap({});
      return;
    }
    try {
      const { favorites } = await getFavoritesRequest(token);
      const map: Record<string, number> = {};
      for (const fav of favorites) {
        map[fav.item_id] = fav.id;
      }
      setFavoritosMap(map);
    } catch {
      // Silencioso caso o servidor esteja offline
    }
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      carregarFavoritos();
    }, [carregarFavoritos])
  );

  // Função que abre o tópico clicado ou fecha-o se já estiver aberto
  const toggleTopico = (id: string) => {
    setTopicoSelecionadoId((atual) => (atual === id ? null : id));
  };

  // Guarda ou remove um tópico dos favoritos na base de dados
  const toggleFavorito = async (topico: TopicoEducacao) => {
    if (!token) {
      router.push('/login');
      return;
    }
    const itemId = `educacao-${topico.id}`;
    if (togglingId === itemId) return;
    setTogglingId(itemId);
    try {
      const existingFavId = favoritosMap[itemId];
      if (existingFavId !== undefined) {
        await deleteFavoriteRequest(token, existingFavId);
        setFavoritosMap((prev) => {
          const next = { ...prev };
          delete next[itemId];
          return next;
        });
      } else {
        const { favorite } = await addFavoriteRequest(token, {
          item_id: itemId,
          categoria: 'EDUCAÇÃO',
          titulo: topico.titulo,
          tipo: 'Guia informativo',
          icone: '🎓',
          cor_papel: 'primary',
          rota: '/abas/educacao',
        });
        setFavoritosMap((prev) => ({ ...prev, [itemId]: favorite.id }));
      }
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Área com scroll vertical para percorrer todos os tópicos */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Cabeçalho da aplicação */}
        <AppHeader />

        {/* Botão para regressar ao ecrã anterior */}
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>← Voltar ao Início</Text>
        </TouchableOpacity>

        {/* Título e subtítulo explicativo da página */}
        <Text style={styles.title}>📚 Educação</Text>
        <Text style={styles.subtitle}>
          Toca num tópico para ver o que é e os primeiros passos:
        </Text>

        {/* Lista de cartões de tópicos */}
        <View style={styles.listContainer}>
          {TOPICOS_EDUCACAO.map((topico, index) => {
            // Verifica se este cartão é o que está aberto neste momento
            const aberto = topicoSelecionadoId === topico.id;
            const itemId = `educacao-${topico.id}`;
            const guardado = favoritosMap[itemId] !== undefined;

            return (
              <View key={topico.id} style={styles.topicCard}>
                {/* Cabeçalho clicável do cartão: número (01, 02...), título, resumo, favorito e sinal + ou − */}
                <TouchableOpacity
                  style={styles.topicHeader}
                  onPress={() => toggleTopico(topico.id)}
                  activeOpacity={0.75}
                >
                  <View style={styles.topicHeaderText}>
                    <Text style={styles.topicIndex}>0{index + 1}</Text>
                    <View style={styles.topicTitleGroup}>
                      <Text style={styles.topicTitle}>{topico.titulo}</Text>
                      <Text style={styles.topicResumo}>{topico.resumo}</Text>
                    </View>
                  </View>
                  <View style={styles.headerActions}>
                    <TouchableOpacity
                      onPress={(e) => {
                        e.stopPropagation();
                        toggleFavorito(topico);
                      }}
                      disabled={togglingId === itemId}
                      style={styles.favButton}
                      accessibilityLabel={
                        guardado
                          ? `Remover ${topico.titulo} dos favoritos`
                          : `Guardar ${topico.titulo} nos favoritos`
                      }
                    >
                      <Text style={[styles.favIcon, { opacity: guardado ? 1 : 0.45 }]}>
                        {guardado ? '★' : '🔖'}
                      </Text>
                    </TouchableOpacity>
                    <Text style={styles.chevron}>{aberto ? '−' : '+'}</Text>
                  </View>
                </TouchableOpacity>

                {/* Conteúdo expandido: só aparece quando "aberto" é verdadeiro */}
                {aberto && (
                  <View style={styles.topicBody}>
                    {/* Explicação do tópico */}
                    <Text style={styles.label}>O que é</Text>
                    <Text style={styles.bodyText}>{topico.oQueE}</Text>

                    {/* Lista com os primeiros passos recomendados */}
                    <Text style={[styles.label, styles.stepsLabel]}>
                      Primeiros passos
                    </Text>
                    {topico.passosIniciais.map((passo, i) => (
                      <Text key={i} style={styles.stepItem}>
                        • {passo}
                      </Text>
                    ))}

                    {/* Local onde tratar */}
                    {topico.ondeTratar && (
                      <>
                        <Text style={[styles.label, styles.stepsLabel]}>
                          Onde tratar
                        </Text>
                        <Text style={styles.bodyText}>{topico.ondeTratar}</Text>
                      </>
                    )}

                    {/* Ligação oficial clicável */}
                    {topico.linkOficial && (
                      <TouchableOpacity
                        style={styles.linkButton}
                        onPress={() => Linking.openURL(topico.linkOficial!)}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.linkButtonText}>
                          🔗 {topico.linkLabel ?? 'Abrir ligação oficial'}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Estilos visuais desta página (fundo, botão voltar, cartões, textos e espaçamentos)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 36,
  },
  backButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#e3f2fd',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    marginBottom: 16,
  },
  backButtonText: {
    color: '#1565c0',
    fontSize: 14,
    fontWeight: '600',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    color: '#555',
    marginBottom: 20,
  },
  listContainer: {
    gap: 12,
  },
  topicCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
  },
  topicHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  topicHeaderText: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
    paddingRight: 8,
  },
  topicIndex: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1976d2',
    backgroundColor: '#e3f2fd',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  topicTitleGroup: {
    flex: 1,
  },
  topicTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  topicResumo: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  favButton: {
    padding: 4,
  },
  favIcon: {
    fontSize: 18,
  },
  chevron: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1976d2',
  },
  topicBody: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1976d2',
    textTransform: 'uppercase',
    marginTop: 10,
    marginBottom: 4,
  },
  stepsLabel: {
    marginTop: 12,
  },
  bodyText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  stepItem: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
    marginBottom: 4,
  },
  linkButton: {
    marginTop: 14,
    backgroundColor: '#e3f2fd',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  linkButtonText: {
    color: '#1565c0',
    fontSize: 14,
    fontWeight: '700',
  },
});