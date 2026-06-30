import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

import { Text } from '@/components/Text';

type IoniconsName = ComponentProps<typeof Ionicons>['name'];

type EmptyStateProps = {
  icon?: IoniconsName;
  title: string;
  subtitle?: string;
};

/**
 * Tasteful empty / zero-data state: a soft circular icon badge, a bold French
 * title and a muted subtitle. Used by every list screen when there is nothing
 * to show yet.
 */
export function EmptyState({
  icon = 'camera-outline',
  title,
  subtitle,
}: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center px-8 py-20">
      <View className="h-20 w-20 items-center justify-center rounded-full bg-neutral-100">
        <Ionicons name={icon} size={34} color="#A3A3A3" />
      </View>
      <Text className="mt-5 font-sans-bold text-lg text-neutral-900">
        {title}
      </Text>
      {subtitle ? (
        <Text className="mt-1.5 text-center text-sm leading-5 text-neutral-500">
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}
