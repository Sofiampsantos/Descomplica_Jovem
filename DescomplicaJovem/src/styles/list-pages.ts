import { StyleSheet } from 'react-native';
import type { ThemeColors } from '@/constants/theme';

export const createListPageStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    safe: { 
      flex: 1, 
      backgroundColor: colors.background 
    },

    scroll: { 
      flex: 1 
    },

    scrollContent: { 
      paddingHorizontal: 20, 
      paddingTop: 8,
      paddingBottom: 100 
    },

    pageTitle: { 
      fontSize: 32, 
      fontWeight: '800', 
      color: colors.text, 
      marginBottom: 4 
    },

    pageSubtitle: { 
      fontSize: 14, 
      color: colors.textMuted, 
      marginBottom: 20 
    },

    searchBar: {
       flexDirection: 'row', 
       alignItems: 'center', 
       backgroundColor: colors.surfaceMuted, 
       borderRadius: 14, 
       paddingHorizontal: 14, 
       paddingVertical: 12, 
       marginBottom: 16 
      },

    searchIcon: { 
      fontSize: 16, 
      marginRight: 8 
    },

    searchInput: { 
      flex: 1, 
      fontSize: 15, 
      color: colors.text 
    },

    filtrosRow: { 
      marginBottom: 24 
    },

    filtrosContent: { 
      gap: 8, 
      paddingRight: 20 
    },

    filtroPill: { 
      paddingHorizontal: 16, 
      paddingVertical: 8, 
      borderRadius: 20, 
      backgroundColor: colors.surfaceMuted
     },

    filtroPillAtivo: { 
      backgroundColor: colors.primary
     },

    filtroText: { 
      fontSize: 13, 
      color: colors.textSecondary, 
      fontWeight: '500' 
    },

    filtroTextAtivo: { 
      color: colors.onPrimary, 
      fontWeight: '700' 
    },

    sectionHeader: { 
      flexDirection: 'row', 
      justifyContent: 'space-between', 
      alignItems: 'center', 
      marginBottom: 12
     },

    sectionTitle: { 
      fontSize: 17, 
      fontWeight: '700', 
      color: colors.text 
    },

    sectionCount: { 
      fontSize: 13, 
      color: colors.textMuted 
    },

    card: { 
      flexDirection: 'row',
      alignItems: 'center', 
      backgroundColor: colors.surface,
      borderRadius: 16, 
      padding: 14, 
      marginBottom: 10,
      borderWidth: 1,
      borderColor: colors.border, 
      shadowColor: colors.text, 
      shadowOffset: { width: 0, height: 1 }, 
      shadowOpacity: 0.04, 
      shadowRadius: 4, 
      elevation: 1 
    },

    cardIconBox: { 
      width: 44, 
      height: 44, 
      borderRadius: 12, 
      alignItems: 'center', 
      justifyContent: 'center', 
      marginRight: 12 
    },

    cardIconEmoji: { 
      fontSize: 20 
    },

    cardBody: { 
      flex: 1 
    },

    cardCategoria: { 
      fontSize: 10, 
      fontWeight: '700', 
      letterSpacing: 0.6, 
      marginBottom: 2 
    },
    cardTitulo: { 
      fontSize: 15, 
      fontWeight: '700', 
      color: colors.text,
      lineHeight: 20, 
      marginBottom: 2 
    },

    cardTipo: { 
      fontSize: 12, 
      color: colors.textMuted
     },

    cardRight: { 
      alignItems: 'center', 
      gap: 6 
    },
    bookmarkIcon: { 
      fontSize: 16 
    },

    cardArrow: { 
      fontSize: 20, 
      color: colors.textDisabled
     },

    footerNote: { 
      fontSize: 12, 
      color: colors.textDisabled, 
      textAlign: 'center', 
      marginTop: 12 
    },

    progressCard: { 
      backgroundColor: colors.primarySurface, 
      borderRadius: 18, 
      padding: 18, 
      marginBottom: 20
    },

    progressTop: { 
      flexDirection: 'row', 
      justifyContent: 'space-between', 
      alignItems: 'center', 
      marginBottom: 4 
    },

    progressLabel: { 
      fontSize: 12, 
      fontWeight: '600', 
      color: colors.primary 
    },

    progressPct: { 
      fontSize: 16, 
      fontWeight: '800', 
      color: colors.primary 
    },

    progressDesc: { 
      fontSize: 15, 
      fontWeight: '700', 
      color: colors.text, 
      marginBottom: 12 
    },

    progressBarBg: { 
      height: 6, 
      backgroundColor: colors.surfaceSelected, 
      borderRadius: 3 
    },

    progressBarFill: { 
      height: 6, 
      backgroundColor: colors.primary, 
      borderRadius: 3 
    },

    tarefaCard: { 
      flexDirection: 'row', 
      alignItems: 'flex-start', 
      backgroundColor: colors.surface, 
      borderRadius: 16, 
      padding: 14, 
      marginBottom: 10, 
      borderWidth: 1, 
      borderColor: colors.border, 
      shadowColor: colors.text, 
      shadowOffset: { width: 0, height: 1 }, 
      shadowOpacity: 0.04, 
      shadowRadius: 4, 
      elevation: 1 
    },

    tarefaCardConcluida: { 
      backgroundColor: colors.surfaceMuted 
    },

    checkbox: { 
      width: 22, 
      height: 22, 
      borderRadius: 6, 
      borderWidth: 2, 
      borderColor: colors.border, 
      alignItems: 'center', 
      justifyContent: 'center', 
      marginRight: 12, marginTop: 2 
    },

    checkboxConcluido: { 
      backgroundColor: colors.success,
      borderColor: colors.success 
    },

    checkmark: { 
      color: colors.onPrimary, 
      fontSize: 13, 
      fontWeight: '800' 
    },

    tarefaBody: { 
      flex: 1 
    },

    categoriaTag: { 
      alignSelf: 'flex-start', 
      paddingHorizontal: 8, 
      paddingVertical: 3, 
      borderRadius: 10, 
      marginBottom: 6 
    },

    categoriaTagText: { 
      fontSize: 10, 
      fontWeight: '700', 
      letterSpacing: 0.5 
    },

    tarefaTitulo: { 
      fontSize: 15, 
      fontWeight: '600', 
      color: colors.text, 
      lineHeight: 21 
    },

    tarefaTituloConcluido: { 
      textDecorationLine: 'line-through', 
      color: colors.textDisabled
    },

    concluidaLabel: { 
      fontSize: 12, 
      color: colors.success, 
      marginTop: 4, 
      fontWeight: '500'
    },

    addBtnWrapper: { 
      paddingHorizontal: 20, 
      paddingBottom: 8, 
      backgroundColor: colors.background 
    },

    addBtn: { 
      backgroundColor: colors.primary, 
      borderRadius: 16, 
      paddingVertical: 16, 
      alignItems: 'center' 
    },

    addBtnText: { 
      color: colors.onPrimary, 
      fontSize: 16, 
      fontWeight: '700' 
    },

    bottomNav: { 
      flexDirection: 'row', 
      backgroundColor: colors.surface, 
      borderTopWidth: 1, 
      borderTopColor: colors.divider, 
      paddingVertical: 10, 
      paddingHorizontal: 10, 
      paddingBottom: 16 
    },

    navItem: { 
      flex: 1, 
      alignItems: 'center',
      gap: 4 
    },

    navIcon: { 
      fontSize: 20, 
      opacity: 0.4 
    },

    navIconActive: { 
      opacity: 1 
    },

    navLabel: {
      fontSize: 11,
      color: colors.textMuted, 
      fontWeight: '500' 
    },

    navLabelActive: { 
      color: colors.primary, 
      fontWeight: '700'
    },

    modalOverlay: { 
      flex: 1, 
      justifyContent: 'flex-end', 
      backgroundColor: colors.modalBackdrop 
    },

    modalSheet: { 
      backgroundColor: colors.surface, 
      borderTopLeftRadius: 24, 
      borderTopRightRadius: 24, 
      padding: 24, 
      paddingBottom: 40 
    },

    modalTitle: { 
      fontSize: 20, 
      fontWeight: '800', 
      color: colors.text, 
      marginBottom: 16 
    },

    modalInput: { 
      backgroundColor: colors.surfaceMuted, 
      borderRadius: 12, 
      padding: 14, 
      minHeight: 80, 
      fontSize: 15, 
      color: colors.text, 
      textAlignVertical: 'top',
      marginBottom: 16 
    },

    modalBtn: { 
      backgroundColor: colors.primary,
      borderRadius: 14, 
      paddingVertical: 15, 
      alignItems: 'center' 
    },

    modalBtnText: { 
      color: colors.onPrimary, 
      fontSize: 15, 
      fontWeight: '700' 
    },

    errorBanner: {
      backgroundColor: colors.dangerSurface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.danger,
      padding: 12,
      marginBottom: 16,
    },

    errorBannerText: {
      color: colors.danger,
      fontSize: 13,
      fontWeight: '600',
      lineHeight: 18,
    },

    tarefaMetaRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 6,
      marginBottom: 6,
    },

    statusBadge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 10,
    },

    statusBadgeText: {
      fontSize: 10,
      fontWeight: '700',
    },

    tarefaDesc: {
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 18,
      marginTop: 4,
    },

    tarefaDate: {
      fontSize: 12,
      color: colors.textMuted,
      marginTop: 6,
      fontWeight: '500',
    },

    tarefaActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginTop: 10,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: colors.divider,
    },

    actionChip: {
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 8,
      backgroundColor: colors.surfaceMuted,
    },

    actionChipText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textSecondary,
    },

    actionChipDanger: {
      backgroundColor: colors.dangerSurface,
    },

    actionChipDangerText: {
      color: colors.danger,
    },

    modalFieldLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 6,
    },

    modalTextInput: {
      backgroundColor: colors.surfaceMuted,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 11,
      fontSize: 15,
      color: colors.text,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },

    modalChipsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 14,
    },

    modalChip: {
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 16,
      backgroundColor: colors.surfaceMuted,
      borderWidth: 1,
      borderColor: colors.border,
    },

    modalChipActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },

    modalChipText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textSecondary,
    },

    modalChipTextActive: {
      color: colors.onPrimary,
    },

    modalBtnRow: {
      flexDirection: 'row',
      gap: 10,
      marginTop: 4,
    },

    modalSecondaryBtn: {
      flex: 1,
      backgroundColor: colors.surfaceMuted,
      borderRadius: 14,
      paddingVertical: 15,
      alignItems: 'center',
    },

    modalSecondaryBtnText: {
      color: colors.textSecondary,
      fontSize: 15,
      fontWeight: '700',
    },

    emptyState: {
      alignItems: 'center',
      paddingVertical: 36,
      paddingHorizontal: 20,
    },

    emptyStateEmoji: {
      fontSize: 34,
      marginBottom: 10,
    },

    emptyStateTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      textAlign: 'center',
      marginBottom: 4,
    },

    emptyStateDesc: {
      fontSize: 13,
      color: colors.textSecondary,
      textAlign: 'center',
    },

  });