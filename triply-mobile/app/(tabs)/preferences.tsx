import { View, Text, StyleSheet } from "react-native"

export default function PreferencesScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Preferences</Text>
      <Text style={styles.placeholder}>Set your interests, dietary needs, and travel style — these are merged into every trip you plan.</Text>
      {/* TODO: preference form — interests, dietary, pace, group type */}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60 },
  heading: { fontSize: 24, fontWeight: "bold", marginBottom: 12 },
  placeholder: { color: "#6b7280", lineHeight: 22 },
})
