import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { FONT_MEDIUM } from '@/constants/fonts';

/**
 * Three-tab navigator for signed-in members:
 *   • Matériel — browse the club's equipment catalog
 *   • Prêts    — track active loans and return gear
 *   • Profil   — view profile and sign out
 * Icons use Ionicons; labels are French. The bar is headerless (each screen
 * renders its own branded header via <Screen>).
 */
export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#171717',
        tabBarInactiveTintColor: '#A3A3A3',
        tabBarLabelStyle: {
          fontFamily: FONT_MEDIUM,
          fontSize: 12,
          marginTop: 2,
        },
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#F5F5F5',
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 8,
          paddingTop: 6,
        },
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Matériel',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'camera' : 'camera-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="loans"
        options={{
          title: 'Prêts',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'swap-horizontal' : 'swap-horizontal-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'person' : 'person-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
