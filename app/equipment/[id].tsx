import type { ComponentProps } from 'react';
import { useCallback, useState } from 'react';
import { useFocusEffect, useLocalSearchParams, router } from 'expo-router';
import { useUser } from '@clerk/expo';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BorrowModal } from '@/components/BorrowModal';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { Text } from '@/components/Text';
import { categoryIcon } from '@/components/EquipmentCard';
import { useAuthProfile } from '@/hooks/useAuthProfile';
import { supabase } from '@/lib/supabase/client';
import { TABLES, type ProductRow } from '@/lib/supabase/tables';
import { useEquipmentStore } from '@/store/useEquipmentStore';

type IoniconsName = ComponentProps<typeof Ionicons>['name'];

export default function EquipmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useUser();
  const { profile } = useAuthProfile();
  const fetchProducts = useEquipmentStore((s) => s.fetchProducts);

  const [product, setProduct] = useState<ProductRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [borrowVisible, setBorrowVisible] = useState(false);

  const fetchProduct = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase
        .from(TABLES.products)
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (err) throw err;
      setProduct((data as ProductRow) ?? null);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Impossible de charger l'équipement.",
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      fetchProduct();
    }, [fetchProduct]),
  );

  const isBorrowed = !!product?.current_borrower;
  const borrowerFirstName = product?.current_borrower
    ? product.current_borrower.split(' ')[0]
    : null;

  // The borrower name stored on the product is the member's first name.
  const borrowerName =
    profile?.full_name
      ? profile.full_name.split(' ')[0]
      : (user?.firstName ??
        user?.primaryEmailAddress?.emailAddress?.split('@')[0] ??
        'Membre');
  const userId = user?.id ?? '';

  const handleBorrowSuccess = () => {
    setBorrowVisible(false);
    fetchProducts();
    router.back();
  };

  // --- Loading -------------------------------------------------------------
  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-neutral-50" edges={['top', 'bottom']}>
        <BackBar />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#171717" />
        </View>
      </SafeAreaView>
    );
  }

  // --- Error / not found ---------------------------------------------------
  if (error || !product) {
    return (
      <SafeAreaView className="flex-1 bg-neutral-50" edges={['top', 'bottom']}>
        <BackBar />
        <EmptyState
          icon="alert-circle-outline"
          title="Équipement introuvable"
          subtitle={
            error ?? "Cet équipement n'existe pas ou n'est plus disponible."
          }
        />
      </SafeAreaView>
    );
  }

  const icon = categoryIcon(product.category);

  return (
    <SafeAreaView className="flex-1 bg-neutral-50" edges={['top', 'bottom']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 16 }}
      >
        <BackBar />

        {/* Hero image */}
        <View className="mx-5 overflow-hidden rounded-3xl">
          {product.image_url ? (
            <Image
              source={{ uri: product.image_url }}
              className="aspect-[4/3] w-full bg-neutral-100"
              resizeMode="cover"
            />
          ) : (
            <View className="aspect-[4/3] w-full items-center justify-center bg-neutral-100">
              <Ionicons name={icon} size={64} color="#D4D4D4" />
            </View>
          )}
        </View>

        {/* Category + availability pills */}
        <View className="mt-5 flex-row flex-wrap items-center gap-2 px-5">
          <View className="rounded-full bg-neutral-900 px-3 py-1.5">
            <Text className="text-xs font-sans-semibold text-white">
              {product.category ?? 'Matériel'}
            </Text>
          </View>
          <View
            className={`flex-row items-center gap-1.5 rounded-full px-3 py-1.5 ${
              isBorrowed ? 'bg-rose-50' : 'bg-emerald-50'
            }`}
          >
            <View
              className={`h-1.5 w-1.5 rounded-full ${
                isBorrowed ? 'bg-rose-400' : 'bg-emerald-500'
              }`}
            />
            <Text
              className={`text-xs font-sans-semibold ${
                isBorrowed ? 'text-rose-600' : 'text-emerald-600'
              }`}
            >
              {isBorrowed
                ? `Indisponible · ${borrowerFirstName}`
                : 'Disponible'}
            </Text>
          </View>
        </View>

        {/* Name + description */}
        <View className="mt-4 px-5">
          <Text className="font-sans-extrabold text-2xl text-neutral-900">
            {product.name}
          </Text>
          {product.description ? (
            <Text className="mt-3 text-base leading-6 text-neutral-600">
              {product.description}
            </Text>
          ) : null}
        </View>

        {/* Spec cards */}
        <View className="mt-6 flex-row gap-3 px-5">
          <SpecCard
            icon="cash-outline"
            label="Valeur"
            value={`${product.price} ${product.currency ?? 'EUR'}`}
          />
          <SpecCard
            icon="cube-outline"
            label="Stock"
            value={String(product.stock ?? 1)}
          />
          <SpecCard
            icon="pricetag-outline"
            label="Catégorie"
            value={product.category ?? '—'}
          />
        </View>
      </ScrollView>

      {/* Sticky CTA */}
      <View className="border-t border-neutral-100 bg-white/95 px-5 pb-3 pt-3">
        {isBorrowed ? (
          <View className="flex-row items-center justify-center rounded-2xl bg-neutral-100 py-4">
            <Ionicons name="lock-closed" size={18} color="#A3A3A3" />
            <Text className="ml-2 font-sans-semibold text-neutral-400">
              {`Indisponible · emprunté par ${borrowerFirstName}`}
            </Text>
          </View>
        ) : (
          <Button onPress={() => setBorrowVisible(true)}>Emprunter</Button>
        )}
      </View>

      <BorrowModal
        visible={borrowVisible}
        equipmentId={product.id}
        equipmentName={product.name}
        borrowerName={borrowerName}
        userId={userId}
        onClose={() => setBorrowVisible(false)}
        onSuccess={handleBorrowSuccess}
      />
    </SafeAreaView>
  );
}

// --- Sub-components --------------------------------------------------------

function BackBar() {
  return (
    <View className="px-4 py-2">
      <Pressable
        onPress={() => router.back()}
        hitSlop={8}
        className="h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white"
      >
        <Ionicons name="chevron-back" size={20} color="#171717" />
      </Pressable>
    </View>
  );
}

function SpecCard({
  icon,
  label,
  value,
}: {
  icon: IoniconsName;
  label: string;
  value: string;
}) {
  return (
    <View className="flex-1 rounded-2xl bg-white p-4">
      <View className="h-9 w-9 items-center justify-center rounded-full bg-neutral-100">
        <Ionicons name={icon} size={16} color="#525252" />
      </View>
      <Text className="mt-2 text-xs text-neutral-400">{label}</Text>
      <Text
        className="mt-0.5 font-sans-bold text-sm text-neutral-900"
        numberOfLines={1}
      >
        {value}
      </Text>
    </View>
  );
}
