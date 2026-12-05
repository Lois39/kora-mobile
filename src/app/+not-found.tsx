import { router, Stack } from 'expo-router';

import { Screen } from '@/components/Screen';
import { EmptyState } from '@/components/ui';

export default function NotFoundScreen() {
  return (
    <Screen>
      <Stack.Screen options={{ title: 'Not found' }} />
      <EmptyState
        icon="compass-outline"
        title="This page doesn’t exist"
        body="The link may be old or mistyped."
        actionLabel="Go to the shop"
        onAction={() => router.replace('/')}
      />
    </Screen>
  );
}
