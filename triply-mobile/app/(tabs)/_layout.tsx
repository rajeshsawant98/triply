import { Tabs } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { colors } from "../../theme"

type IoniconsName = React.ComponentProps<typeof Ionicons>["name"]

const TAB_ICONS: Record<string, { active: IoniconsName; inactive: IoniconsName }> = {
  index:       { active: "compass",          inactive: "compass-outline" },
  trips:       { active: "map",              inactive: "map-outline" },
  preferences: { active: "person",           inactive: "person-outline" },
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.sand,
          borderTopColor: colors.linen,
          paddingBottom: 8,
          height: 60,
        },
        tabBarActiveTintColor: colors.terracotta,
        tabBarInactiveTintColor: colors.stone,
        tabBarLabelStyle: { fontSize: 11, fontWeight: "500" },
        tabBarIcon: ({ focused, size }) => {
          const icons = TAB_ICONS[route.name]
          const name = focused ? icons?.active : icons?.inactive
          return (
            <Ionicons
              name={name ?? "ellipse-outline"}
              size={size}
              color={focused ? colors.terracotta : colors.stone}
            />
          )
        },
      })}
    >
      <Tabs.Screen name="index" options={{ title: "Discover" }} />
      <Tabs.Screen name="trips" options={{ title: "Journeys" }} />
      <Tabs.Screen name="preferences" options={{ title: "Preferences" }} />
    </Tabs>
  )
}
