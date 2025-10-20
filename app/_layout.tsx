import { Stack } from "expo-router";
import { I18nextProvider } from "react-i18next";
import i18n from "./i18n/i18n.js";

export default function RootLayout() {
  return (
    <I18nextProvider i18n={i18n}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="worker" options={{ headerShown: false, title: "worker" }} />
        <Stack.Screen name="index" options={{ headerShown: false, title: "Home" }} />
        <Stack.Screen name="report" options={{ headerShown: false, title: "Report Issue" }} />
        <Stack.Screen name="sos" options={{ headerShown: false, title: "SOS" }} />
        <Stack.Screen name="my-issues" options={{ headerShown: false, title: "My Issues" }} />
        <Stack.Screen name="notification" options={{ headerShown: false, title: "Notifications" }} />
        <Stack.Screen name="issues/[id]" options={{ headerShown: false, title: "Issue Detail" }} />
        <Stack.Screen name="public-board" options={{ headerShown: false, title: "Public issues" }} />
      </Stack>
    </I18nextProvider>
  );
}
