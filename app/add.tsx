import { View, Text, SafeAreaView } from "react-native";

export default function AddScreen() {
  return (
    <SafeAreaView className="flex-1 bg-surface">
      <View className="flex-1 px-4 pt-4">
        <Text className="text-text-primary text-2xl font-bold mb-4">Save Item</Text>
        <Text className="text-text-muted">Save flow coming in Milestone 1.3</Text>
      </View>
    </SafeAreaView>
  );
}
