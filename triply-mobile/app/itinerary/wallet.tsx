import { useState } from "react"
import {
  View, Text, ScrollView, TouchableOpacity,
  SafeAreaView, StatusBar, StyleSheet, TextInput, Modal,
} from "react-native"
import { useLocalSearchParams, router } from "expo-router"
import { colors, radius, shadow } from "../../theme"
import type { BudgetSummary, ExpenseCategory } from "triply-shared"

// Mock data — replace with useQuery(getBudgetSummary) once backend is wired
const MOCK_SUMMARY: BudgetSummary = {
  totalBudget: 2000,
  totalSpent: 840,
  remaining: 1160,
  currency: "USD",
  daysRemaining: 3,
  categoryBreakdown: [
    { category: "food",          allocated: 600, spent: 320, remaining: 280 },
    { category: "transport",     allocated: 300, spent: 180, remaining: 120 },
    { category: "accommodation", allocated: 700, spent: 280, remaining: 420 },
    { category: "activities",    allocated: 300, spent: 60,  remaining: 240 },
    { category: "buffer",        allocated: 100, spent: 0,   remaining: 100 },
  ],
}

const CATEGORY_LABELS: Record<string, string> = {
  food: "Food", transport: "Transport", accommodation: "Accommodation",
  activities: "Activities", shopping: "Shopping", buffer: "Buffer", other: "Other",
}

const CATEGORY_DOT: Record<string, string> = {
  food: colors.amber, transport: colors.stone, accommodation: "#5B8A8A",
  activities: "#9B7FBD", buffer: colors.sage, shopping: colors.terracotta, other: colors.pebble,
}

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "food", "transport", "accommodation", "activities", "shopping", "other",
]

// ── Sub-components ─────────────────────────────────────────────────────────────

function ProgressBar({ spent, allocated, color }: { spent: number; allocated: number; color?: string }) {
  const pct = allocated > 0 ? Math.min((spent / allocated) * 100, 100) : 0
  const over = spent > allocated
  return (
    <View style={s.progressTrack}>
      <View style={[s.progressFill, { width: `${pct}%`, backgroundColor: over ? "#ef4444" : (color ?? colors.terracotta) }]} />
    </View>
  )
}

function BudgetCard({ summary }: { summary: BudgetSummary }) {
  const pct = Math.min((summary.totalSpent / summary.totalBudget) * 100, 100)
  const over = summary.totalSpent > summary.totalBudget
  return (
    <View style={s.card}>
      <Text style={s.cardTitle}>Budget Overview</Text>
      <View style={s.budgetGrid}>
        <View style={s.budgetCell}>
          <Text style={s.budgetCellLabel}>Total Budget</Text>
          <Text style={s.budgetCellValue}>{summary.currency} {summary.totalBudget.toLocaleString()}</Text>
        </View>
        <View style={s.budgetCell}>
          <Text style={s.budgetCellLabel}>Spent</Text>
          <Text style={[s.budgetCellValue, { color: over ? "#ef4444" : colors.terracotta }]}>
            {summary.currency} {summary.totalSpent.toLocaleString()}
          </Text>
        </View>
        <View style={s.budgetCell}>
          <Text style={s.budgetCellLabel}>Remaining</Text>
          <Text style={[s.budgetCellValue, { color: over ? "#ef4444" : colors.sage }]}>
            {summary.currency} {summary.remaining.toLocaleString()}
          </Text>
        </View>
      </View>
      <ProgressBar spent={summary.totalSpent} allocated={summary.totalBudget} />
      <Text style={s.budgetPct}>
        {pct.toFixed(0)}% used
        {summary.daysRemaining != null ? ` · ${summary.daysRemaining} days remaining` : ""}
      </Text>
    </View>
  )
}

function CategoryBreakdown({ summary }: { summary: BudgetSummary }) {
  return (
    <View style={s.card}>
      <Text style={s.cardTitle}>By Category</Text>
      {summary.categoryBreakdown.map((row) => (
        <View key={row.category} style={s.catRow}>
          <View style={s.catHeader}>
            <View style={s.catLabelRow}>
              <View style={[s.catDot, { backgroundColor: CATEGORY_DOT[row.category] ?? colors.pebble }]} />
              <Text style={s.catLabel}>{CATEGORY_LABELS[row.category] ?? row.category}</Text>
            </View>
            <Text style={s.catAmount}>
              {summary.currency} {row.spent.toLocaleString()}
              <Text style={s.catAllocated}> / {row.allocated.toLocaleString()}</Text>
            </Text>
          </View>
          <ProgressBar spent={row.spent} allocated={row.allocated} color={CATEGORY_DOT[row.category]} />
        </View>
      ))}
    </View>
  )
}

function LogExpenseModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState<ExpenseCategory>("food")
  const [note, setNote] = useState("")

  function handleSave() {
    // TODO: wire to logExpense API
    setAmount(""); setNote("")
    onClose()
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={s.modalRoot}>
        <View style={s.modalHeader}>
          <Text style={s.modalTitle}>Log an Expense</Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={s.modalClose}>Cancel</Text>
          </TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={s.modalBody}>
          <Text style={s.fieldLabel}>Amount</Text>
          <TextInput
            value={amount}
            onChangeText={setAmount}
            placeholder="0.00"
            placeholderTextColor={colors.stone}
            keyboardType="decimal-pad"
            style={s.input}
          />

          <Text style={s.fieldLabel}>Category</Text>
          <View style={s.catChips}>
            {EXPENSE_CATEGORIES.map((c) => (
              <TouchableOpacity
                key={c}
                onPress={() => setCategory(c)}
                style={[s.catChip, category === c && s.catChipActive]}
                activeOpacity={0.7}
              >
                <Text style={[s.catChipText, category === c && s.catChipTextActive]}>
                  {CATEGORY_LABELS[c]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={s.fieldLabel}>Note</Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="e.g. Dinner at Sukiyabashi Jiro"
            placeholderTextColor={colors.stone}
            style={s.input}
          />

          <TouchableOpacity
            onPress={handleSave}
            style={[s.saveBtn, !amount && s.saveBtnDisabled]}
            disabled={!amount}
            activeOpacity={0.8}
          >
            <Text style={s.saveBtnText}>Save expense</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  )
}

function WalletChat() {
  const [message, setMessage] = useState("")
  const [history, setHistory] = useState<{ role: "user" | "ai"; text: string }[]>([])

  function handleSend() {
    if (!message.trim()) return
    setHistory((h) => [...h, { role: "user", text: message }])
    setMessage("")
    // TODO: wire to sendWalletMessage API
  }

  return (
    <View style={s.card}>
      <Text style={s.cardTitle}>Wallet Concierge</Text>
      <Text style={s.chatHint}>Tell me what you spent and I'll log it.</Text>

      {history.length === 0 ? (
        <Text style={s.chatEmpty}>Try: "Spent ¥2400 on ramen" or "How's my food budget?"</Text>
      ) : (
        <View style={s.chatHistory}>
          {history.map((turn, i) => (
            <View key={i} style={[s.bubble, turn.role === "user" ? s.bubbleUser : s.bubbleAi]}>
              <Text style={[s.bubbleText, turn.role === "user" && s.bubbleTextUser]}>
                {turn.text}
              </Text>
            </View>
          ))}
        </View>
      )}

      <View style={s.chatRow}>
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="e.g. Spent ¥2400 on ramen"
          placeholderTextColor={colors.stone}
          style={s.chatInput}
          returnKeyType="send"
          onSubmitEditing={handleSend}
        />
        <TouchableOpacity
          onPress={handleSend}
          style={[s.sendBtn, !message.trim() && s.sendBtnDisabled]}
          disabled={!message.trim()}
          activeOpacity={0.8}
        >
          <Text style={s.sendBtnText}>Send</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

// ── Screen ─────────────────────────────────────────────────────────────────────

export default function WalletScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [logOpen, setLogOpen] = useState(false)

  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.sand} />

      {/* Header */}
      <View style={s.header}>
        <View>
          <Text style={s.heading}>Trip Wallet</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={s.backLink}>← Back to itinerary</Text>
          </TouchableOpacity>
        </View>
        <View style={s.headerActions}>
          <TouchableOpacity style={s.scanBtn} activeOpacity={0.8}>
            <Text style={s.scanBtnText}>📷 Scan</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.logBtn} onPress={() => setLogOpen(true)} activeOpacity={0.8}>
            <Text style={s.logBtnText}>+ Log</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <BudgetCard summary={MOCK_SUMMARY} />
        <CategoryBreakdown summary={MOCK_SUMMARY} />
        <WalletChat />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity onPress={() => setLogOpen(true)} style={s.fab} activeOpacity={0.85}>
        <Text style={s.fabText}>+</Text>
      </TouchableOpacity>

      <LogExpenseModal visible={logOpen} onClose={() => setLogOpen(false)} />
    </SafeAreaView>
  )
}

// ── Styles ─────────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.sand },
  header: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: colors.linen },
  heading: { fontSize: 22, fontWeight: "700", color: colors.clay },
  backLink: { fontSize: 13, color: colors.terracotta, fontWeight: "500", marginTop: 2 },
  headerActions: { flexDirection: "row", gap: 8, alignItems: "center" },
  scanBtn: { borderWidth: 1, borderColor: colors.terracotta, borderRadius: radius.btn, paddingHorizontal: 12, paddingVertical: 7 },
  scanBtnText: { color: colors.terracotta, fontSize: 13, fontWeight: "600" },
  logBtn: { backgroundColor: colors.terracotta, borderRadius: radius.btn, paddingHorizontal: 12, paddingVertical: 7 },
  logBtnText: { color: colors.white, fontSize: 13, fontWeight: "600" },
  scroll: { padding: 20, paddingBottom: 100 },

  // Card
  card: { backgroundColor: colors.white, borderRadius: radius.card, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: colors.linen, ...shadow.warm },
  cardTitle: { fontSize: 16, fontWeight: "700", color: colors.clay, marginBottom: 14 },

  // Budget
  budgetGrid: { flexDirection: "row", marginBottom: 14 },
  budgetCell: { flex: 1 },
  budgetCellLabel: { fontSize: 10, color: colors.stone, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 4 },
  budgetCellValue: { fontSize: 15, fontWeight: "600", color: colors.clay },
  budgetPct: { fontSize: 11, color: colors.stone, textAlign: "right", marginTop: 6 },

  // Progress bar
  progressTrack: { height: 6, backgroundColor: colors.linen, borderRadius: 3, overflow: "hidden" },
  progressFill: { height: 6, borderRadius: 3 },

  // Category rows
  catRow: { marginBottom: 14 },
  catHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  catLabelRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  catDot: { width: 10, height: 10, borderRadius: 5 },
  catLabel: { fontSize: 13, fontWeight: "500", color: colors.clay },
  catAmount: { fontSize: 13, color: colors.clay, fontWeight: "500" },
  catAllocated: { fontSize: 11, color: colors.stone },

  // Log expense modal
  modalRoot: { flex: 1, backgroundColor: colors.sand },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.linen },
  modalTitle: { fontSize: 17, fontWeight: "600", color: colors.clay },
  modalClose: { color: colors.terracotta, fontSize: 15, fontWeight: "600" },
  modalBody: { padding: 20 },
  fieldLabel: { fontSize: 11, color: colors.stone, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8, marginTop: 16 },
  input: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.linen, borderRadius: radius.btn, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: colors.clay },
  catChips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  catChip: { borderRadius: radius.chip, paddingHorizontal: 14, paddingVertical: 7, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.linen },
  catChipActive: { backgroundColor: colors.terracotta, borderColor: colors.terracotta },
  catChipText: { fontSize: 13, color: colors.clay, fontWeight: "500" },
  catChipTextActive: { color: colors.white },
  saveBtn: { marginTop: 28, backgroundColor: colors.terracotta, borderRadius: radius.btn, paddingVertical: 15, alignItems: "center" },
  saveBtnDisabled: { opacity: 0.4 },
  saveBtnText: { color: colors.white, fontWeight: "600", fontSize: 16 },

  // Chat
  chatHint: { fontSize: 12, color: colors.stone, marginBottom: 12 },
  chatEmpty: { fontSize: 13, color: colors.stone, fontStyle: "italic", marginBottom: 12 },
  chatHistory: { marginBottom: 12, gap: 8 },
  bubble: { maxWidth: "80%", borderRadius: radius.card, paddingHorizontal: 14, paddingVertical: 10 },
  bubbleUser: { alignSelf: "flex-end", backgroundColor: colors.terracotta },
  bubbleAi: { alignSelf: "flex-start", backgroundColor: colors.linen },
  bubbleText: { fontSize: 14, color: colors.clay },
  bubbleTextUser: { color: colors.white },
  chatRow: { flexDirection: "row", gap: 8 },
  chatInput: { flex: 1, backgroundColor: colors.sand, borderWidth: 1, borderColor: colors.linen, borderRadius: radius.btn, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: colors.clay },
  sendBtn: { backgroundColor: colors.terracotta, borderRadius: radius.btn, paddingHorizontal: 16, justifyContent: "center" },
  sendBtnDisabled: { opacity: 0.4 },
  sendBtnText: { color: colors.white, fontWeight: "600" },

  // FAB
  fab: { position: "absolute", bottom: 28, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: colors.terracotta, alignItems: "center", justifyContent: "center", shadowColor: colors.terracotta, shadowOpacity: 0.4, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
  fabText: { color: colors.white, fontSize: 28, fontWeight: "300", lineHeight: 32 },
})
