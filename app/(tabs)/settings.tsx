import { View, Text, SafeAreaView } from "react-native";

export default function SettingsScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 px-4 pt-4">
        <Text className="text-text-primary text-2xl font-bold mb-4">Settings</Text>
        <Text className="text-text-muted">Labels, contexts & archive coming in Milestone 1.6</Text>
      </View>
    </SafeAreaView>
  );
}
