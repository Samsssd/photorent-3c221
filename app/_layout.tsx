// App default font: Outfit. To change the app font, see the swap procedure in
// constants/fonts.ts (3 surfaces: this useFonts import, tailwind.config.js, and
// constants/fonts.ts).
import {
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
  Outfit_800ExtraBold,
  Outfit_900Black,
} from '@expo-google-fonts/outfit';
import { ClerkProvider, useAuth } from '@clerk/expo';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack, router, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import '../global.css';

import { useColorScheme } from '@/components/useColorScheme';
import { tokenCache } from '@/lib/clerk/tokenCache';
import { FONT_SEMIBOLD } from '@/constants/fonts';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

const clerkPublishableKey = process.env
  .EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY as string;

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_600SemiBold,
    Outfit_700Bold,
    Outfit_800ExtraBold,
    Outfit_900Black,
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <ClerkProvider
      publishableKey={clerkPublishableKey}
      tokenCache={tokenCache}
    >
      <RootLayoutNav />
    </ClerkProvider>
  );
}

const queryClient = new QueryClient();

function RootLayoutNav() {
  // Always 'light' (pinned in components/useColorScheme.ts).
  const scheme = useColorScheme();
  const { isLoaded, isSignedIn } = useAuth();
  const pathname = usePathname();

  // Auth gate — runs only on the client (useEffect never fires during the
  // expo-export SSR prerender, so it can't break static generation). Signed-out
  // users anywhere outside /sign-* are sent to /sign-in; signed-in users on an
  // auth screen are sent home.
  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn && !pathname.startsWith('/sign-')) {
      router.replace('/sign-in');
    } else if (isSignedIn && pathname.startsWith('/sign-')) {
      router.replace('/');
    }
  }, [isLoaded, isSignedIn, pathname]);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <QueryClientProvider client={queryClient}>
        <ThemeProvider value={scheme === 'dark' ? DarkTheme : DefaultTheme}>
          <Stack
            screenOptions={{ headerTitleStyle: { fontFamily: FONT_SEMIBOLD } }}
          >
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
              name="equipment/[id]"
              options={{ headerShown: false }}
            />
          </Stack>
        </ThemeProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
