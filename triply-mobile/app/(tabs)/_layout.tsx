import { Tabs } from "expo-router"

export default function TabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="trips" options={{ title: "My Trips" }} />
      <Tabs.Screen name="preferences" options={{ title: "Preferences" }} />
    </Tabs>
  )
}
