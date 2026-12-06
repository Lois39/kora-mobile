import { router, Stack } from 'expo-router';

import { stackScreenLayout, TRANSITION_MS } from '@/components/navigation/ScreenTransition';
import { IconButton } from '@/components/ui';
import { colors, fonts } from '@/theme';

export default function CheckoutLayout() {
  return (
    <Stack
      screenLayout={stackScreenLayout}
      screenOptions={{
        animation: 'slide_from_right',
        animationDuration: TRANSITION_MS,
        headerStyle: { backgroundColor: colors.background },
        headerShadowVisible: false,
        headerTintColor: colors.text,
        headerTitleStyle: { fontFamily: fonts.display, fontSize: 18 },
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: 'Checkout',
          headerLeft: () => (
            <IconButton icon="close" accessibilityLabel="Close checkout" onPress={() => router.back()} />
          ),
        }}
      />
      <Stack.Screen name="delivery" options={{ title: 'Checkout' }} />
      <Stack.Screen name="payment" options={{ title: 'Checkout' }} />
    </Stack>
  );
}
