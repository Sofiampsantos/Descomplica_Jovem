// Importação do React, componentes visuais (incluindo Modal), navegação, tema e estilos partilhados
import React, { useState } from 'react';
import {
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { AppHeader } from '@/components/app-header';
import type { ColorRole } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { createListPageStyles } from '@/styles/list-pages';

// Estrutura de cada tarefa (id, categoria, cor, título e estado de conclusão)
type Tarefa = {
  id: number;
  categoria: string;
  colorRole: ColorRole;
  titulo: string;
  concluida: boolean;
};

// Lista inicial de tarefas sugeridas ao abrir a página
const TAREFAS_INICIAIS: Tarefa[] = [
  { id: 1, categoria: 'EDUCAÇÃO', colorRole: 'primary', titulo: 'Separar documentos para pedir bolsa de estudo', concluida: false },
  { id: 2, categoria: 'APOIOS SOCIAIS', colorRole: 'success', titulo: 'Preparar a prova escolar', concluida: false },
  { id: 3, categoria: 'CIDADANIA', colorRole: 'info', titulo: 'Ativar a Chave Móvel Digital', concluida: false },
  { id: 4, categoria: 'SAÚDE', colorRole: 'secondary', titulo: 'Ler o guia do SNS', concluida: true },
];

// Opções de filtro disponíveis no topo da lista
type Filtro = 'Todas' | 'Pendentes' | 'Concluídas';

// Página de Tarefas: permite marcar tarefas como concluídas, filtrar e adicionar novas tarefas
export default function TarefasScreen() {
  const router = useRouter();
  const colors = useTheme();
  const styles = createListPageStyles(colors);

  // Cores associadas a cada categoria de tarefa
  const roleColors: Record<ColorRole, string> = {
    primary: colors.primary,
    secondary: colors.secondary,
    success: colors.success,
    info: colors.info,
  };

  // Estados: lista de tarefas, filtro ativo, janela modal aberta/fechada e texto da nova tarefa
  const [tarefas, setTarefas] = useState<Tarefa[]>(TAREFAS_INICIAIS);
  const [filtro, setFiltro] = useState<Filtro>('Todas');
  const [modalVisible, setModalVisible] = useState(false);
  const [novaTarefa, setNovaTarefa] = useState('');

  // Cálculos do progresso para mostrar a percentagem e a barra preenchida
  const total      = tarefas.length;
  const concluidas = tarefas.filter((t) => t.concluida).length;
  const pendentes  = total - concluidas;
  const progresso  = total > 0 ? Math.round((concluidas / total) * 100) : 0;

  // Filtra as tarefas conforme o botão selecionado ("Todas", "Pendentes" ou "Concluídas")
  const tarefasFiltradas = tarefas.filter((t) => {
    if (filtro === 'Pendentes')  return !t.concluida;
    if (filtro === 'Concluídas') return t.concluida;
    return true;
  });

  // Alterna o estado de uma tarefa entre concluída e pendente ao tocar nela
  const toggleTarefa = (id: number) => {
    setTarefas((prev) =>
      prev.map((t) => (t.id === id ? { ...t, concluida: !t.concluida } : t))
    );
  };

  // Cria uma nova tarefa com o texto escrito no modal, limpa o campo e fecha o modal
  const adicionarTarefa = () => {
    if (!novaTarefa.trim()) return;
    setTarefas((prev) => [
      ...prev,
      { id: Date.now(), categoria: 'GERAL', colorRole: 'primary', titulo: novaTarefa.trim(), concluida: false },
    ]);
    setNovaTarefa('');
    setModalVisible(false);
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Área principal com scroll vertical */}
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* ── HEADER (logótipo da aplicação) ─────────────────────── */}
        <AppHeader />

        {/* ── TÍTULO (nome e frase introdutória da página) ───────── */}
        <Text style={styles.pageTitle}>Tarefas</Text>
        <Text style={styles.pageSubtitle}>Pequenos passos para seguir em frente.</Text>

        {/* ── PROGRESSO (cartão com percentagem, contagem e barra visual) ─ */}
        <View style={styles.progressCard}>
          <View style={styles.progressTop}>
            <Text style={styles.progressLabel}>Seu progresso</Text>
            <Text style={styles.progressPct}>{progresso}%</Text>
          </View>
          <Text style={styles.progressDesc}>{concluidas} de {total} tarefas concluídas</Text>
          {/* Fundo da barra + barra preenchida com a largura da percentagem */}
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${progresso}%` as any }]} />
          </View>
        </View>

        {/* ── FILTROS (botões para alternar entre Todas, Pendentes e Concluídas) ─ */}
        <View style={styles.filtrosRow}>
          {(['Todas', 'Pendentes', 'Concluídas'] as Filtro[]).map((f) => {
            const count = f === 'Todas' ? total : f === 'Pendentes' ? pendentes : concluidas;
            return (
              <TouchableOpacity
                key={f}
                style={[styles.filtroPill, filtro === f && styles.filtroPillAtivo]}
                onPress={() => setFiltro(f)}
                activeOpacity={0.8}
              >
                <Text style={[styles.filtroText, filtro === f && styles.filtroTextAtivo]}>
                  {f} {count}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ── LISTA (cabeçalho da secção e cartões individuais de tarefa) ─ */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Sua lista</Text>
          <Text style={styles.sectionCount}>{pendentes} pendentes</Text>
        </View>

        {tarefasFiltradas.map((tarefa) => (
          <TouchableOpacity
            key={tarefa.id}
            style={[styles.tarefaCard, tarefa.concluida && styles.tarefaCardConcluida]}
            onPress={() => toggleTarefa(tarefa.id)}
            activeOpacity={0.85}
          >
            {/* Quadrado de seleção: fica verde com "✓" quando concluída */}
            <View style={[styles.checkbox, tarefa.concluida && styles.checkboxConcluido]}>
              {tarefa.concluida && <Text style={styles.checkmark}>✓</Text>}
            </View>
            {/* Corpo da tarefa: etiqueta da categoria, título e indicação "Concluída" */}
            <View style={styles.tarefaBody}>
              <View style={[styles.categoriaTag, { backgroundColor: colors.surfaceMuted }]}>
                <Text style={[styles.categoriaTagText, { color: tarefa.concluida ? colors.textDisabled : roleColors[tarefa.colorRole] }]}>
                  {tarefa.categoria}
                </Text>
              </View>
              <Text style={[styles.tarefaTitulo, tarefa.concluida && styles.tarefaTituloConcluido]}>
                {tarefa.titulo}
              </Text>
              {tarefa.concluida && <Text style={styles.concluidaLabel}>Concluída</Text>}
            </View>
          </TouchableOpacity>
        ))}

        <View style={{ height: 24 }} />
      </ScrollView>

      {/* ── BOTÃO NOVA TAREFA (abre o modal para escrever uma tarefa nova) ─ */}
      <View style={styles.addBtnWrapper}>
        <TouchableOpacity style={styles.addBtn} activeOpacity={0.85} onPress={() => setModalVisible(true)}>
          <Text style={styles.addBtnText}>+ Nova tarefa</Text>
        </TouchableOpacity>
      </View>

      {/* ── BOTTOM NAV (barra fixa no fundo com Tarefas marcada como ativa) ─ */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/abas')}>
          <Text style={styles.navIcon}>🏠</Text>
          <Text style={styles.navLabel}>Início</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/abas/categorias')}>
          <Text style={styles.navIcon}>⊞</Text>
          <Text style={styles.navLabel}>Categorias</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/abas/favoritos')}>
          <Text style={styles.navIcon}>🔖</Text>
          <Text style={styles.navLabel}>Favoritos</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Text style={[styles.navIcon, styles.navIconActive]}>📋</Text>
          <Text style={[styles.navLabel, styles.navLabelActive]}>Tarefas</Text>
        </TouchableOpacity>
      </View>

      {/* ── MODAL NOVA TAREFA (janela inferior com campo de texto e botão Adicionar) ─ */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        {/* Fundo escuro clicável para fechar o modal ao tocar fora */}
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setModalVisible(false)}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Nova tarefa</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Descreve a tua tarefa..."
              placeholderTextColor={colors.placeholder}
              value={novaTarefa}
              onChangeText={setNovaTarefa}
              multiline
              autoFocus
            />
            <TouchableOpacity style={styles.modalBtn} onPress={adicionarTarefa} activeOpacity={0.85}>
              <Text style={styles.modalBtnText}>Adicionar</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

