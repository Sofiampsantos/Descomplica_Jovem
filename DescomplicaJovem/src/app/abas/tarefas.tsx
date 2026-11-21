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
import type { ColorRole } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { createListPageStyles } from '@/styles/list-pages';

type Tarefa = {
  id: number;
  categoria: string;
  colorRole: ColorRole;
  titulo: string;
  concluida: boolean;
};

const TAREFAS_INICIAIS: Tarefa[] = [
  { id: 1, categoria: 'EDUCAÇÃO', colorRole: 'primary', titulo: 'Separar documentos para pedir bolsa de estudo', concluida: false },
  { id: 2, categoria: 'APOIOS SOCIAIS', colorRole: 'success', titulo: 'Preparar a prova escolar', concluida: false },
  { id: 3, categoria: 'CIDADANIA', colorRole: 'info', titulo: 'Ativar a Chave Móvel Digital', concluida: false },
  { id: 4, categoria: 'SAÚDE', colorRole: 'secondary', titulo: 'Ler o guia do SNS', concluida: true },
];

type Filtro = 'Todas' | 'Pendentes' | 'Concluídas';

export default function TarefasScreen() {
  const router = useRouter();
  const colors = useTheme();
  const styles = createListPageStyles(colors);
  const roleColors: Record<ColorRole, string> = {
    primary: colors.primary,
    secondary: colors.secondary,
    success: colors.success,
    info: colors.info,
  };
  const [tarefas, setTarefas] = useState<Tarefa[]>(TAREFAS_INICIAIS);
  const [filtro, setFiltro] = useState<Filtro>('Todas');
  const [modalVisible, setModalVisible] = useState(false);
  const [novaTarefa, setNovaTarefa] = useState('');

  const total      = tarefas.length;
  const concluidas = tarefas.filter((t) => t.concluida).length;
  const pendentes  = total - concluidas;
  const progresso  = total > 0 ? Math.round((concluidas / total) * 100) : 0;

  const tarefasFiltradas = tarefas.filter((t) => {
    if (filtro === 'Pendentes')  return !t.concluida;
    if (filtro === 'Concluídas') return t.concluida;
    return true;
  });

  const toggleTarefa = (id: number) => {
    setTarefas((prev) =>
      prev.map((t) => (t.id === id ? { ...t, concluida: !t.concluida } : t))
    );
  };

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
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* ── HEADER ─────────────────────────────────────────────── */}
        <View style={styles.header}>
          <Text style={styles.logoText}>descomplica <Text style={styles.logoDot}>·</Text></Text>
          <View style={styles.langBadge}>
            <Text style={styles.langText}>Portugal</Text>
          </View>
        </View>

        {/* ── TÍTULO ─────────────────────────────────────────────── */}
        <Text style={styles.pageTitle}>Tarefas</Text>
        <Text style={styles.pageSubtitle}>Pequenos passos para seguir em frente.</Text>

        {/* ── PROGRESSO ──────────────────────────────────────────── */}
        <View style={styles.progressCard}>
          <View style={styles.progressTop}>
            <Text style={styles.progressLabel}>Seu progresso</Text>
            <Text style={styles.progressPct}>{progresso}%</Text>
          </View>
          <Text style={styles.progressDesc}>{concluidas} de {total} tarefas concluídas</Text>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${progresso}%` as any }]} />
          </View>
        </View>

        {/* ── FILTROS ────────────────────────────────────────────── */}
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

        {/* ── LISTA ──────────────────────────────────────────────── */}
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
            <View style={[styles.checkbox, tarefa.concluida && styles.checkboxConcluido]}>
              {tarefa.concluida && <Text style={styles.checkmark}>✓</Text>}
            </View>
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

      {/* ── BOTÃO NOVA TAREFA ───────────────────────────────────────── */}
      <View style={styles.addBtnWrapper}>
        <TouchableOpacity style={styles.addBtn} activeOpacity={0.85} onPress={() => setModalVisible(true)}>
          <Text style={styles.addBtnText}>+ Nova tarefa</Text>
        </TouchableOpacity>
      </View>

      {/* ── BOTTOM NAV ─────────────────────────────────────────────── */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/abas/index')}>
          <Text style={styles.navIcon}>🏠</Text>
          <Text style={styles.navLabel}>Início</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/abas/index')}>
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

      {/* ── MODAL NOVA TAREFA ───────────────────────────────────────── */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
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

