import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';
import type { ComponentProps } from 'react';

import { TRANSITION_MS, transitionEasing } from '@/components/navigation/ScreenTransition';
import { useAppStore } from '@/stores/app-store';
import { useCartCount } from '@/stores/cart-store';
import { colors, fonts } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

function tabIcon(name: IconName, focusedName: IconName) {
  function TabIcon({ color, focused }: { color: string; focused: boolean }) {
    return <Ionicons name={focused ? focusedName : name} size={22} color={color} />;
  }
  return TabIcon;
}

export default function TabsLayout() {
  const hasOnboarded = useAppStore((s) => s.hasOnboarded);
  const cartCount = useCartCount();

  if (!hasOnboarded) return <Redirect href="/onboarding" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        // Tabs glide sideways in the direction of travel instead of cutting.
        animation: 'shift',
        transitionSpec: { animation: 'timing', config: { duration: TRANSITION_MS - 60, easing: transitionEasing } },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textSubtle,
        tabBarLabelStyle: { fontFamily: fonts.bodyMedium, fontSize: 11 },
        tabBarStyle: { backgroundColor: colors.background, borderTopColor: colors.border },
        tabBarBadgeStyle: { backgroundColor: colors.accent, color: colors.onAccent, fontFamily: fonts.bodySemiBold, fontSize: 10 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: tabIcon('home-outline', 'home') }} />
      <Tabs.Screen name="search" options={{ title: 'Search', tabBarIcon: tabIcon('search-outline', 'search') }} />
      <Tabs.Screen
        name="wishlist"
        options={{ title: 'Wishlist', tabBarIcon: tabIcon('heart-outline', 'heart') }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Bag',
          tabBarIcon: tabIcon('bag-outline', 'bag'),
          tabBarBadge: cartCount > 0 ? cartCount : undefined,
          tabBarAccessibilityLabel: cartCount > 0 ? `Bag, ${cartCount} items` : 'Bag',
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profile', tabBarIcon: tabIcon('person-outline', 'person') }}
      />
    </Tabs>
  );
}
