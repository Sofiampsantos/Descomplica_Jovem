import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { AppHeader } from '@/components/app-header';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';
import {
  createTaskRequest,
  deleteTaskRequest,
  getTasksRequest,
  type Task,
  type TaskCategory,
  type TaskStatus,
  updateTaskRequest,
} from '@/services/api';
import { createListPageStyles } from '@/styles/list-pages';

const CATEGORIES: TaskCategory[] = [
  'Educação',
  'Apoios Sociais',
  'Saúde',
  'Cidadania',
  'Geral',
];

const STATUSES: TaskStatus[] = ['Pendente', 'Em curso', 'Concluída'];

type Filtro = 'Todas' | 'Pendente' | 'Em curso' | 'Concluída';

export default function TarefasScreen() {
  const router = useRouter();
  const { token, user } = useAuth();
  const colors = useTheme();
  const styles = createListPageStyles(colors);

  const [tarefas, setTarefas] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('Todas');

  // Estado do modal (serve tanto para Criar como para Editar)
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TaskCategory>('Geral');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState<TaskStatus>('Pendente');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const categoryColor: Record<TaskCategory, string> = {
    Educação: colors.primary,
    'Apoios Sociais': colors.success,
    Saúde: colors.secondary,
    Cidadania: colors.info,
    Geral: colors.textSecondary,
  };

  const statusColors: Record<TaskStatus, { bg: string; text: string }> = {
    Pendente: { bg: colors.warningSurface, text: colors.warning },
    'Em curso': { bg: colors.infoSurface, text: colors.info },
    Concluída: { bg: colors.successSurface, text: colors.success },
  };

  // READ: carrega as tarefas do utilizador autenticado a partir da API
  const carregarTarefas = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    setError('');
    try {
      const { tasks } = await getTasksRequest(token);
      setTarefas(tasks);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível carregar as tarefas.'
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    carregarTarefas();
  }, [carregarTarefas]);

  // Estatísticas para o cartão de progresso e filtros
  const total = tarefas.length;
  const pendentes = tarefas.filter((t) => t.status === 'Pendente').length;
  const emCurso = tarefas.filter((t) => t.status === 'Em curso').length;
  const concluidas = tarefas.filter((t) => t.status === 'Concluída').length;
  const progresso = total > 0 ? Math.round((concluidas / total) * 100) : 0;

  const tarefasFiltradas = tarefas.filter((t) =>
    filtro === 'Todas' ? true : t.status === filtro
  );

  // Abre o modal vazio para criar uma nova tarefa
  const abrirCriar = () => {
    setEditingTaskId(null);
    setTitle('');
    setDescription('');
    setCategory('Geral');
    setDueDate('');
    setStatus('Pendente');
    setFormError('');
    setModalVisible(true);
  };

  // Abre o modal preenchido para editar uma tarefa existente
  const abrirEditar = (task: Task) => {
    setEditingTaskId(task.id);
    setTitle(task.title);
    setDescription(task.description);
    setCategory(task.category);
    setDueDate(task.due_date ?? '');
    setStatus(task.status);
    setFormError('');
    setModalVisible(true);
  };

  // CREATE / UPDATE: guarda a tarefa no servidor (Neon PostgreSQL)
  const guardarTarefa = async () => {
    if (!token) {
      setFormError('Inicia sessão para guardar tarefas.');
      return;
    }

    const cleanTitle = title.trim();
    const cleanDate = dueDate.trim();

    if (cleanTitle.length < 2) {
      setFormError('O título deve ter pelo menos 2 caracteres.');
      return;
    }

    if (cleanDate !== '' && !/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
      setFormError('A data deve estar no formato AAAA-MM-DD (ex.: 2026-12-31).');
      return;
    }

    setFormError('');
    setSaving(true);

    try {
      const payload = {
        title: cleanTitle,
        description: description.trim(),
        category,
        due_date: cleanDate === '' ? null : cleanDate,
        status,
      };

      if (editingTaskId === null) {
        const { task } = await createTaskRequest(token, payload);
        setTarefas((prev) => [task, ...prev]);
      } else {
        const { task } = await updateTaskRequest(token, editingTaskId, payload);
        setTarefas((prev) => prev.map((t) => (t.id === task.id ? task : t)));
      }

      setModalVisible(false);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Não foi possível guardar a tarefa.'
      );
    } finally {
      setSaving(false);
    }
  };

  // Alterna rapidamente entre Concluída e Pendente ao tocar na checkbox
  const toggleConcluida = async (task: Task) => {
    if (!token) return;
    const nextStatus: TaskStatus =
      task.status === 'Concluída' ? 'Pendente' : 'Concluída';

    setError('');
    try {
      const { task: updated } = await updateTaskRequest(token, task.id, {
        status: nextStatus,
      });
      setTarefas((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível atualizar o estado.'
      );
    }
  };

  // DELETE: pede confirmação e elimina a tarefa na base de dados
  const confirmarEliminar = (task: Task) => {
    const executar = async () => {
      if (!token) return;
      setError('');
      try {
        await deleteTaskRequest(token, task.id);
        setTarefas((prev) => prev.filter((t) => t.id !== task.id));
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Não foi possível eliminar a tarefa.'
        );
      }
    };

    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(`Eliminar "${task.title}"?`)) {
        executar();
      }
      return;
    }

    Alert.alert('Eliminar tarefa', `Tens a certeza que queres eliminar "${task.title}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: executar },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── HEADER ───────────────────────────────────────────── */}
        <AppHeader />

        {/* ── TÍTULO ───────────────────────────────────────────── */}
        <Text style={styles.pageTitle}>Tarefas</Text>
        <Text style={styles.pageSubtitle}>
          Pequenos passos para seguir em frente.
        </Text>

        {/* Se não tiver sessão iniciada, orienta para o Login */}
        {!user && !loading && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>
              Precisas de iniciar sessão para criar e guardar tarefas.
            </Text>
            <TouchableOpacity
              style={[styles.addBtn, { marginTop: 10, paddingVertical: 10 }]}
              onPress={() => router.push('/login')}
            >
              <Text style={[styles.addBtnText, { fontSize: 14 }]}>Ir para Login</Text>
            </TouchableOpacity>
          </View>
        )}

        {error !== '' && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{error}</Text>
          </View>
        )}

        {/* ── PROGRESSO ────────────────────────────────────────── */}
        <View style={styles.progressCard}>
          <View style={styles.progressTop}>
            <Text style={styles.progressLabel}>O teu progresso</Text>
            <Text style={styles.progressPct}>{progresso}%</Text>
          </View>
          <Text style={styles.progressDesc}>
            {concluidas} de {total} tarefas concluídas
          </Text>
          <View style={styles.progressBarBg}>
            <View
              style={[styles.progressBarFill, { width: `${progresso}%` as any }]}
            />
          </View>
        </View>

        {/* ── FILTROS ──────────────────────────────────────────── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtrosRow}
          contentContainerStyle={styles.filtrosContent}
        >
          {(
            [
              { key: 'Todas', label: 'Todas', count: total },
              { key: 'Pendente', label: 'Pendentes', count: pendentes },
              { key: 'Em curso', label: 'Em curso', count: emCurso },
              { key: 'Concluída', label: 'Concluídas', count: concluidas },
            ] as { key: Filtro; label: string; count: number }[]
          ).map((item) => (
            <TouchableOpacity
              key={item.key}
              style={[styles.filtroPill, filtro === item.key && styles.filtroPillAtivo]}
              onPress={() => setFiltro(item.key)}
              activeOpacity={0.8}
            >
              <Text
                style={[styles.filtroText, filtro === item.key && styles.filtroTextAtivo]}
              >
                {item.label} {item.count}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* ── LISTA DE TAREFAS ─────────────────────────────────── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>A tua lista</Text>
          <Text style={styles.sectionCount}>
            {pendentes + emCurso} por concluir
          </Text>
        </View>

        {loading ? (
          <View style={styles.emptyState}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.emptyStateDesc, { marginTop: 10 }]}>
              A carregar as tuas tarefas...
            </Text>
          </View>
        ) : tarefasFiltradas.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateEmoji}>📋</Text>
            <Text style={styles.emptyStateTitle}>
              {total === 0
                ? 'Ainda não tens tarefas'
                : 'Nenhuma tarefa neste filtro'}
            </Text>
            <Text style={styles.emptyStateDesc}>
              {total === 0
                ? 'Toca em "+ Nova tarefa" para adicionares o teu primeiro passo.'
                : 'Experimenta escolher outro estado acima.'}
            </Text>
          </View>
        ) : (
          tarefasFiltradas.map((tarefa) => {
            const concluida = tarefa.status === 'Concluída';
            const badge = statusColors[tarefa.status];

            return (
              <View
                key={tarefa.id}
                style={[styles.tarefaCard, concluida && styles.tarefaCardConcluida]}
              >
                {/* Checkbox para marcar/desmarcar como concluída */}
                <TouchableOpacity
                  style={[styles.checkbox, concluida && styles.checkboxConcluido]}
                  onPress={() => toggleConcluida(tarefa)}
                  activeOpacity={0.8}
                >
                  {concluida && <Text style={styles.checkmark}>✓</Text>}
                </TouchableOpacity>

                {/* Corpo da tarefa */}
                <View style={styles.tarefaBody}>
                  <View style={styles.tarefaMetaRow}>
                    <View
                      style={[
                        styles.categoriaTag,
                        { backgroundColor: colors.surfaceMuted, marginBottom: 0 },
                      ]}
                    >
                      <Text
                        style={[
                          styles.categoriaTagText,
                          {
                            color: concluida
                              ? colors.textDisabled
                              : categoryColor[tarefa.category] ?? colors.primary,
                          },
                        ]}
                      >
                        {tarefa.category.toUpperCase()}
                      </Text>
                    </View>

                    <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
                      <Text style={[styles.statusBadgeText, { color: badge.text }]}>
                        {tarefa.status}
                      </Text>
                    </View>
                  </View>

                  <Text
                    style={[
                      styles.tarefaTitulo,
                      concluida && styles.tarefaTituloConcluido,
                    ]}
                  >
                    {tarefa.title}
                  </Text>

                  {tarefa.description !== '' && (
                    <Text style={styles.tarefaDesc}>{tarefa.description}</Text>
                  )}

                  {tarefa.due_date && (
                    <Text style={styles.tarefaDate}>📅 Data: {tarefa.due_date}</Text>
                  )}

                  {/* Ações: Editar (Update) e Eliminar (Delete) */}
                  <View style={styles.tarefaActions}>
                    <TouchableOpacity
                      style={styles.actionChip}
                      onPress={() => abrirEditar(tarefa)}
                    >
                      <Text style={styles.actionChipText}>✏️ Editar</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.actionChip, styles.actionChipDanger]}
                      onPress={() => confirmarEliminar(tarefa)}
                    >
                      <Text
                        style={[styles.actionChipText, styles.actionChipDangerText]}
                      >
                        🗑️ Eliminar
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          })
        )}

        <View style={{ height: 24 }} />
      </ScrollView>

      {/* ── BOTÃO NOVA TAREFA ──────────────────────────────────── */}
      <View style={styles.addBtnWrapper}>
        <TouchableOpacity
          style={[styles.addBtn, !user && { opacity: 0.5 }]}
          activeOpacity={0.85}
          onPress={abrirCriar}
          disabled={!user}
        >
          <Text style={styles.addBtnText}>+ Nova tarefa</Text>
        </TouchableOpacity>
      </View>

      {/* ── BOTTOM NAV ─────────────────────────────────────────── */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/abas')}>
          <Text style={styles.navIcon}>🏠</Text>
          <Text style={styles.navLabel}>Início</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push('/abas/questionarios')}
        >
          <Text style={styles.navIcon}>❓</Text>
          <Text style={styles.navLabel}>Questionários</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push('/abas/favoritos')}
        >
          <Text style={styles.navIcon}>🔖</Text>
          <Text style={styles.navLabel}>Favoritos</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Text style={[styles.navIcon, styles.navIconActive]}>📋</Text>
          <Text style={[styles.navLabel, styles.navLabelActive]}>Tarefas</Text>
        </TouchableOpacity>
      </View>

      {/* ── MODAL CRIAR / EDITAR TAREFA ────────────────────────── */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>
                {editingTaskId === null ? 'Nova tarefa' : 'Editar tarefa'}
              </Text>

              {formError !== '' && (
                <View style={styles.errorBanner}>
                  <Text style={styles.errorBannerText}>{formError}</Text>
                </View>
              )}

              <Text style={styles.modalFieldLabel}>Título *</Text>
              <TextInput
                style={styles.modalTextInput}
                placeholder="Ex.: Separar documentos para bolsa"
                placeholderTextColor={colors.placeholder}
                value={title}
                onChangeText={setTitle}
              />

              <Text style={styles.modalFieldLabel}>Descrição</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Detalhes ou notas adicionais (opcional)"
                placeholderTextColor={colors.placeholder}
                value={description}
                onChangeText={setDescription}
                multiline
              />

              <Text style={styles.modalFieldLabel}>Categoria</Text>
              <View style={styles.modalChipsRow}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.modalChip,
                      category === cat && styles.modalChipActive,
                    ]}
                    onPress={() => setCategory(cat)}
                  >
                    <Text
                      style={[
                        styles.modalChipText,
                        category === cat && styles.modalChipTextActive,
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.modalFieldLabel}>Estado</Text>
              <View style={styles.modalChipsRow}>
                {STATUSES.map((st) => (
                  <TouchableOpacity
                    key={st}
                    style={[styles.modalChip, status === st && styles.modalChipActive]}
                    onPress={() => setStatus(st)}
                  >
                    <Text
                      style={[
                        styles.modalChipText,
                        status === st && styles.modalChipTextActive,
                      ]}
                    >
                      {st}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.modalFieldLabel}>Data (opcional — AAAA-MM-DD)</Text>
              <TextInput
                style={styles.modalTextInput}
                placeholder="Ex.: 2026-12-31"
                placeholderTextColor={colors.placeholder}
                value={dueDate}
                onChangeText={setDueDate}
                autoCapitalize="none"
              />

              <View style={styles.modalBtnRow}>
                <TouchableOpacity
                  style={styles.modalSecondaryBtn}
                  onPress={() => setModalVisible(false)}
                  disabled={saving}
                >
                  <Text style={styles.modalSecondaryBtnText}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modalBtn, { flex: 1 }, saving && { opacity: 0.7 }]}
                  onPress={guardarTarefa}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color={colors.onPrimary} />
                  ) : (
                    <Text style={styles.modalBtnText}>
                      {editingTaskId === null ? 'Adicionar' : 'Guardar'}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
