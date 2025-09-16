// app/_layout.tsx (no guards)
import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" options={{ headerShown: false, title: 'Home' }} />
      <Stack.Screen name="report" options={{ headerShown: true, title: 'Report Issue' }} />
      <Stack.Screen name="sos" options={{ headerShown: true, title: 'SOS' }} />
      <Stack.Screen name="my-issues" options={{ headerShown: true, title: 'My Issues' }} />
      <Stack.Screen name="notification" options={{ headerShown: true, title: 'Notifications' }} />
      <Stack.Screen name="issues/[id]" options={{ headerShown: true, title: 'Issue Detail' }} />
      <Stack.Screen name="public-board" options={{ headerShown: true, title: 'Public issues' }} />
      {/* Do not declare login/register here while disabled */}
    </Stack>
  );
}
