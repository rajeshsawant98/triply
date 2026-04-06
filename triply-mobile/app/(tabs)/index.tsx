import { useState } from "react"
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from "react-native"
import { router } from "expo-router"
import { EXAMPLE_PROMPTS } from "triply-shared"

export default function HomeScreen() {
  const [prompt, setPrompt] = useState("")

  function handleSubmit() {
    if (!prompt.trim()) return
    // TODO: call plannerApi.planTrip via streaming, navigate to itinerary
    router.push({ pathname: "/itinerary/new", params: { prompt } })
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Triply</Text>
      <Text style={styles.subtitle}>Describe your trip. Get a plan in seconds.</Text>

      <TextInput
        value={prompt}
        onChangeText={setPrompt}
        placeholder="5 days in Tokyo, budget $2000, love food and temples…"
        multiline
        numberOfLines={3}
        style={styles.input}
      />

      <TouchableOpacity onPress={handleSubmit} style={styles.button}>
        <Text style={styles.buttonText}>Plan my trip →</Text>
      </TouchableOpacity>

      <View style={styles.chips}>
        {EXAMPLE_PROMPTS.map((p) => (
          <TouchableOpacity key={p} onPress={() => setPrompt(p)} style={styles.chip}>
            <Text style={styles.chipText}>{p}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { padding: 24, paddingTop: 60 },
  title: { fontSize: 32, fontWeight: "bold", marginBottom: 4 },
  subtitle: { color: "#6b7280", marginBottom: 24 },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    textAlignVertical: "top",
    minHeight: 80,
  },
  button: {
    marginTop: 12,
    backgroundColor: "#2563eb",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 20 },
  chip: { backgroundColor: "#f3f4f6", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  chipText: { fontSize: 13, color: "#374151" },
})
