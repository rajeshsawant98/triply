import { useState } from "react"
import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, SafeAreaView, StatusBar, StyleSheet,
} from "react-native"
import { router } from "expo-router"
import { EXAMPLE_PROMPTS } from "triply-shared"
import { colors, radius } from "../../theme"

export default function HomeScreen() {
  const [prompt, setPrompt] = useState("")

  function handleSubmit() {
    if (!prompt.trim()) return
    router.push({ pathname: "/itinerary/new", params: { prompt } })
  }

  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.sand} />
      <ScrollView
        contentContainerStyle={s.scroll}
        keyboardShouldPersistTaps="handled"
      >
        {/* Hero */}
        <View style={s.hero}>
          <Text style={s.wordmark}>
            <Text style={s.wordmarkAccent}>T</Text>riply
          </Text>
          <Text style={s.subtitle}>
            Describe your journey. Your personal concierge builds a day-by-day itinerary.
          </Text>
        </View>

        {/* Prompt input */}
        <TextInput
          value={prompt}
          onChangeText={setPrompt}
          placeholder="5 days in Tokyo, budget $2000, love food and temples…"
          placeholderTextColor={colors.stone}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          style={s.input}
        />

        {/* CTA */}
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={!prompt.trim()}
          style={[s.cta, !prompt.trim() && s.ctaDisabled]}
          activeOpacity={0.8}
        >
          <Text style={s.ctaText}>Build my journey →</Text>
        </TouchableOpacity>

        {/* Example prompts */}
        <Text style={s.chipsLabel}>Try one of these</Text>
        <View style={s.chips}>
          {EXAMPLE_PROMPTS.map((p) => (
            <TouchableOpacity
              key={p}
              onPress={() => setPrompt(p)}
              style={[s.chip, prompt === p && s.chipSelected]}
              activeOpacity={0.7}
            >
              <Text
                style={[s.chipText, prompt === p && s.chipTextSelected]}
                numberOfLines={1}
              >
                {p}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={s.footer}>Powered by AI · No account needed</Text>
      </ScrollView>
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.sand },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 48, paddingBottom: 32 },
  hero: { alignItems: "center", marginBottom: 32 },
  wordmark: { fontSize: 52, fontWeight: "700", color: colors.clay, letterSpacing: -1, marginBottom: 12 },
  wordmarkAccent: { color: colors.terracotta },
  subtitle: { fontSize: 16, color: colors.stone, textAlign: "center", lineHeight: 24, maxWidth: 280 },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.linen,
    borderRadius: radius.card,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: colors.clay,
    minHeight: 100,
  },
  cta: {
    marginTop: 12,
    backgroundColor: colors.terracotta,
    borderRadius: radius.card,
    paddingVertical: 16,
    alignItems: "center",
  },
  ctaDisabled: { opacity: 0.4 },
  ctaText: { color: colors.white, fontWeight: "600", fontSize: 16 },
  chipsLabel: {
    fontSize: 11,
    color: colors.stone,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginTop: 28,
    marginBottom: 10,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    borderRadius: radius.chip,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.linen,
  },
  chipSelected: { backgroundColor: colors.terracotta, borderColor: colors.terracotta },
  chipText: { fontSize: 12, color: colors.clay, fontWeight: "500" },
  chipTextSelected: { color: colors.white },
  footer: {
    textAlign: "center",
    fontSize: 11,
    color: colors.stone,
    marginTop: 32,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    opacity: 0.6,
  },
})
