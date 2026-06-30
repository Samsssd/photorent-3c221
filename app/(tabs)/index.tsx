import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  View,
} from 'react-native';

import { EmptyState } from '@/components/EmptyState';
import { EquipmentCard } from '@/components/EquipmentCard';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { useEquipmentStore } from '@/store/useEquipmentStore';
import type { ProductRow } from '@/lib/supabase/tables';

type Category = 'Tous' | 'Objectifs' | 'Boîtiers' | 'Trépieds';

const CATEGORIES: Category[] = ['Tous', 'Objectifs', 'Boîtiers', 'Trépieds'];

export default function EquipmentListScreen() {
  const products = useEquipmentStore((s) => s.products);
  const loading = useEquipmentStore((s) => s.loading);
  const error = useEquipmentStore((s) => s.error);
  const fetchProducts = useEquipmentStore((s) => s.fetchProducts);

  const [activeCategory, setActiveCategory] = useState<Category>('Tous');
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchProducts();
    }, [fetchProducts]),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchProducts();
    setRefreshing(false);
  }, [fetchProducts]);

  const filtered = useMemo(() => {
    if (activeCategory === 'Tous') return products;
    return products.filter(
      (p) => (p.category ?? '').toLowerCase() === activeCategory.toLowerCase(),
    );
  }, [products, activeCategory]);

  const availableCount = products.filter((p) => !p.current_borrower).length;

  // --- Render helpers ------------------------------------------------------

  const renderCard = useCallback(
    ({ item }: { item: ProductRow }) => (
      <EquipmentCard
        product={item}
        onPress={() => router.push(`/equipment/${item.id}`)}
      />
    ),
    [],
  );

  // --- States --------------------------------------------------------------

  if (loading && products.length === 0 && !refreshing) {
    return (
      <Screen header>
        <HeaderSection availableCount={null} />
        <FilterBar
          activeCategory={activeCategory}
          onSelect={setActiveCategory}
        />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#171717" />
          <Text className="mt-3 text-sm text-neutral-400">
            Chargement du matériel…
          </Text>
        </View>
      </Screen>
    );
  }

  if (error && products.length === 0) {
    return (
      <Screen header>
        <HeaderSection availableCount={null} />
        <EmptyState
          icon="cloud-offline-outline"
          title="Impossible de charger"
          subtitle={error}
        />
      </Screen>
    );
  }

  return (
    <Screen header>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderCard}
        ItemSeparatorComponent={() => <View className="h-4" />}
        ListEmptyComponent={
          <EmptyState
            icon="camera-outline"
            title="Aucun matériel"
            subtitle="Aucun équipement dans cette catégorie pour le moment."
          />
        }
        ListHeaderComponent={
          <View>
            <HeaderSection availableCount={availableCount} />
            <FilterBar
              activeCategory={activeCategory}
              onSelect={setActiveCategory}
            />
          </View>
        }
        ListFooterComponent={<View className="h-6" />}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#171717"
          />
        }
      />
    </Screen>
  );
}

// --- Sub-components --------------------------------------------------------

function HeaderSection({ availableCount }: { availableCount: number | null }) {
  return (
    <View className="pb-5 pt-3">
      <Text className="font-sans-extrabold text-3xl text-neutral-900">
        Matériel
      </Text>
      <Text className="mt-1 text-sm text-neutral-500">
        {availableCount === null
          ? 'Inventaire du club photo'
          : `${availableCount} équipement${availableCount > 1 ? 's' : ''} disponible${
              availableCount > 1 ? 's' : ''
            } à l'emprunt`}
      </Text>
    </View>
  );
}

function FilterBar({
  activeCategory,
  onSelect,
}: {
  activeCategory: Category;
  onSelect: (c: Category) => void;
}) {
  return (
    <View className="pb-5">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8, paddingRight: 20 }}
      >
        {CATEGORIES.map((cat) => {
          const active = cat === activeCategory;
          return (
            <Pressable
              key={cat}
              onPress={() => onSelect(cat)}
              className={`rounded-full px-4 py-2 ${
                active ? 'bg-neutral-900' : 'bg-white border border-neutral-200'
              }`}
            >
              <Text
                className={`text-sm font-sans-medium ${
                  active ? 'text-white' : 'text-neutral-600'
                }`}
              >
                {cat}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
