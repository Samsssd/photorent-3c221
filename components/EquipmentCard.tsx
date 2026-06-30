import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Image, Pressable, View } from 'react-native';

import { Text } from '@/components/Text';
import type { ProductRow } from '@/lib/supabase/tables';

/** Map a category label to an Ionicons glyph for cards / placeholders. */
export function categoryIcon(category: string | null): ComponentProps<typeof Ionicons>['name'] {
  switch ((category ?? '').toLowerCase()) {
    case 'objectifs':
      return 'aperture-outline';
    case 'boîtiers':
    case 'boitiers':
      return 'camera-outline';
    case 'trépieds':
    case 'trepieds':
      return 'color-filter-outline';
    default:
      return 'cube-outline';
  }
}

const PLACEHOLDER_GRADIENT = 'bg-neutral-100';

type EquipmentCardProps = {
  product: ProductRow;
  onPress: () => void;
};

/**
 * Full-width catalog card for one piece of equipment. A 4:3 image (or a soft
 * icon placeholder when no photo exists) sits above the name + category. An
 * availability pill — "Disponible" or "Indisponible · Prénom" — is pinned to the
 * image. The whole card is a Pressable that navigates to the detail screen.
 */
export function EquipmentCard({ product, onPress }: EquipmentCardProps) {
  const isBorrowed = !!product.current_borrower;
  // Use the first name only for the "Indisponible · Prénom" display.
  const borrowerFirstName = product.current_borrower
    ? product.current_borrower.split(' ')[0]
    : null;
  const icon = categoryIcon(product.category);

  return (
    <Pressable
      onPress={onPress}
      className="overflow-hidden rounded-3xl bg-white active:opacity-95"
      style={{
        shadowColor: '#000',
        shadowOpacity: 0.04,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 4 },
        elevation: 1,
      }}
    >
      {/* Image / placeholder */}
      <View className="relative">
        {product.image_url ? (
          <Image
            source={{ uri: product.image_url }}
            className="aspect-[4/3] w-full bg-neutral-100"
            resizeMode="cover"
          />
        ) : (
          <View className={`aspect-[4/3] w-full items-center justify-center ${PLACEHOLDER_GRADIENT}`}>
            <Ionicons name={icon} size={48} color="#D4D4D4" />
          </View>
        )}

        {/* Availability pill */}
        <View className="absolute left-3 top-3">
          <View
            className={`flex-row items-center gap-1.5 rounded-full px-3 py-1.5 ${
              isBorrowed ? 'bg-neutral-900' : 'bg-white'
            }`}
          >
            <View
              className={`h-1.5 w-1.5 rounded-full ${
                isBorrowed ? 'bg-rose-400' : 'bg-emerald-500'
              }`}
            />
            <Text
              className={`text-xs font-sans-semibold ${
                isBorrowed ? 'text-white' : 'text-neutral-900'
              }`}
            >
              {isBorrowed ? `Indisponible · ${borrowerFirstName}` : 'Disponible'}
            </Text>
          </View>
        </View>
      </View>

      {/* Text block */}
      <View className="px-4 pb-4 pt-3.5">
        <View className="flex-row items-center justify-between">
          <Text
            className="flex-1 font-sans-bold text-lg text-neutral-900"
            numberOfLines={1}
          >
            {product.name}
          </Text>
          <Ionicons name={icon} size={16} color="#A3A3A3" />
        </View>
        <Text className="mt-0.5 text-sm text-neutral-500" numberOfLines={1}>
          {product.category ?? 'Matériel'}
        </Text>
      </View>
    </Pressable>
  );
}
