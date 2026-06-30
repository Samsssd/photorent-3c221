import { Stack } from 'expo-router';

/**
 * Auth group layout. Sign-in and sign-up are full-screen flows with no header
 * and no tab bar — each screen renders its own SafeAreaView + branded content.
 */
export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#FAFAFA' },
      }}
    />
  );
}
