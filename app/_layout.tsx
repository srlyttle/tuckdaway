import "../global.css";
import { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { setupDatabase } from "../src/db/client";
import { seedIfNeeded } from "../src/db/seed";

export default function RootLayout() {
  useEffect(() => {
    setupDatabase();
    seedIfNeeded();
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="add" options={{ presentation: "modal" }} />
        <Stack.Screen name="item/[id]" />
      </Stack>
    </>
  );
}
