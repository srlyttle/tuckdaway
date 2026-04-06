import { View, Text, SafeAreaView } from "react-native";

export default function HomeScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 px-4 pt-4">
        <Text className="text-text-primary text-2xl font-bold mb-4">Tuckdaway</Text>
        <Text className="text-text-muted">Home feed coming in Milestone 1.4</Text>
      </View>
    </SafeAreaView>
  );
}
