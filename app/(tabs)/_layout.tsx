import { Tabs } from "expo-router";
import { View, Text } from "react-native";

function TabIcon({ focused, icon, label }: { focused: boolean; icon: string; label: string }) {
  return (
    <View className="items-center gap-0.5">
      <Text className={`text-xl ${focused ? "opacity-100" : "opacity-40"}`}>{icon}</Text>
      <Text
        className={`text-[10px] font-medium ${focused ? "text-accent" : "text-text-muted"}`}
      >
        {label}
      </Text>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#1A1A1A",
          borderTopColor: "#2A2A2A",
          borderTopWidth: 1,
          height: 80,
          paddingBottom: 16,
          paddingTop: 8,
        },
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} icon="⊞" label="Home" />
          ),
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} icon="+" label="Add" />
          ),
          href: "/add",
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} icon="⚙" label="Settings" />
          ),
        }}
      />
    </Tabs>
  );
}
