import { useState } from "react"
import {
  View, Text, ScrollView, TouchableOpacity,
  SafeAreaView, StatusBar, StyleSheet, Switch,
} from "react-native"
import { colors, radius } from "../../theme"

const TRAVEL_STYLES = ["Adventure", "Relaxed", "Cultural", "Foodie", "Budget"]
const DIETARY = ["Vegetarian", "Vegan", "Halal", "Gluten-free", "None"]
const ACCESSIBILITY = ["Wheelchair accessible", "Avoid long walks", "No stairs"]

function SectionLabel({ title }: { title: string }) {
  return <Text style={s.sectionLabel}>{title}</Text>
}

function ChipGroup({
  options,
  selected,
  multi = true,
  onToggle,
}: {
  options: string[]
  selected: string[]
  multi?: boolean
  onToggle: (item: string) => void
}) {
  return (
    <View style={s.chips}>
      {options.map((o) => {
        const active = selected.includes(o)
        return (
          <TouchableOpacity
            key={o}
            onPress={() => onToggle(o)}
            style={[s.chip, active && s.chipActive]}
            activeOpacity={0.7}
          >
            <Text style={[s.chipText, active && s.chipTextActive]}>{o}</Text>
          </TouchableOpacity>
        )
      })}
    </View>
  )
}

export default function PreferencesScreen() {
  const [interests, setInterests] = useState<string[]>([])
  const [dietary, setDietary] = useState<string[]>([])
  const [pace, setPace] = useState<string | null>(null)
  const [group, setGroup] = useState<string | null>(null)
  const [budget, setBudget] = useState<string | null>(null)
  const [accessibility, setAccessibility] = useState<Record<string, boolean>>({})
  const [saved, setSaved] = useState(false)

  function toggleMulti(list: string[], item: string, setList: (v: string[]) => void) {
    setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item])
    setSaved(false)
  }

  function toggleSingle(current: string | null, item: string, set: (v: string | null) => void) {
    set(current === item ? null : item)
    setSaved(false)
  }

  function handleSave() {
    // TODO: persist via Zustand preferencesStore
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.sand} />
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <Text style={s.heading}>Your Preferences</Text>

        {/* Travel Style */}
        <SectionLabel title="Travel Style" />
        <ChipGroup
          options={TRAVEL_STYLES}
          selected={interests}
          onToggle={(o) => toggleMulti(interests, o, setInterests)}
        />

        {/* Travel Pace */}
        <SectionLabel title="Travel Pace" />
        <ChipGroup
          options={["Relaxed", "Balanced", "Packed"]}
          selected={pace ? [pace] : []}
          multi={false}
          onToggle={(o) => toggleSingle(pace, o, setPace)}
        />

        {/* Travelling As */}
        <SectionLabel title="Travelling As" />
        <ChipGroup
          options={["Solo", "Couple", "Friends", "Family"]}
          selected={group ? [group] : []}
          multi={false}
          onToggle={(o) => toggleSingle(group, o, setGroup)}
        />

        {/* Budget */}
        <SectionLabel title="Budget Sensitivity" />
        <ChipGroup
          options={["Budget", "Moderate", "Premium"]}
          selected={budget ? [budget] : []}
          multi={false}
          onToggle={(o) => toggleSingle(budget, o, setBudget)}
        />

        {/* Dietary */}
        <SectionLabel title="Dietary Restrictions" />
        <ChipGroup
          options={DIETARY}
          selected={dietary}
          onToggle={(o) => toggleMulti(dietary, o, setDietary)}
        />

        {/* Accessibility */}
        <SectionLabel title="Accessibility Needs" />
        <View style={s.toggleList}>
          {ACCESSIBILITY.map((a) => (
            <View key={a} style={s.toggleRow}>
              <Text style={s.toggleLabel}>{a}</Text>
              <Switch
                value={!!accessibility[a]}
                onValueChange={(v) => {
                  setAccessibility((prev) => ({ ...prev, [a]: v }))
                  setSaved(false)
                }}
                trackColor={{ false: colors.linen, true: colors.terracotta }}
                thumbColor={colors.white}
              />
            </View>
          ))}
        </View>

        {/* Save */}
        <TouchableOpacity onPress={handleSave} style={s.saveBtn} activeOpacity={0.8}>
          <Text style={s.saveBtnText}>Save preferences</Text>
        </TouchableOpacity>

        {saved && (
          <Text style={s.savedConfirm}>✓ Saved</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.sand },
  scroll: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 48 },
  heading: { fontSize: 26, fontWeight: "700", color: colors.clay, marginBottom: 28 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.terracotta,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginBottom: 10,
    marginTop: 24,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    borderRadius: radius.chip,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.linen,
  },
  chipActive: { backgroundColor: colors.terracotta, borderColor: colors.terracotta },
  chipText: { fontSize: 13, fontWeight: "500", color: colors.clay },
  chipTextActive: { color: colors.white },
  toggleList: { gap: 0 },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.linen,
  },
  toggleLabel: { fontSize: 14, color: colors.clay },
  saveBtn: {
    marginTop: 32,
    backgroundColor: colors.terracotta,
    borderRadius: radius.btn,
    paddingVertical: 16,
    alignItems: "center",
  },
  saveBtnText: { color: colors.white, fontWeight: "600", fontSize: 16 },
  savedConfirm: {
    textAlign: "center",
    color: colors.sage,
    fontWeight: "600",
    marginTop: 12,
    fontSize: 14,
  },
})
