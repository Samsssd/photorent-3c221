import type { ComponentProps } from 'react';
import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useUser } from '@clerk/expo';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { EmptyState } from '@/components/EmptyState';
import { Modal } from '@/components/Modal';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { categoryIcon } from '@/components/EquipmentCard';
import { useLoansStore } from '@/store/useLoansStore';
import type { LoanWithProduct } from '@/lib/supabase/tables';

type IoniconsName = ComponentProps<typeof Ionicons>['name'];

function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function daysUntil(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round(
    (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );
}

export default function LoansScreen() {
  const { user } = useUser();
  const loans = useLoansStore((s) => s.loans);
  const loading = useLoansStore((s) => s.loading);
  const error = useLoansStore((s) => s.error);
  const fetchLoans = useLoansStore((s) => s.fetchLoans);
  const returnLoan = useLoansStore((s) => s.returnLoan);

  const [refreshing, setRefreshing] = useState(false);
  const [returnTarget, setReturnTarget] = useState<LoanWithProduct | null>(
    null,
  );
  const [returning, setReturning] = useState(false);
  const [returnError, setReturnError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (user?.id) fetchLoans(user.id);
    }, [user?.id, fetchLoans]),
  );

  const onRefresh = useCallback(async () => {
    if (!user?.id) return;
    setRefreshing(true);
    await fetchLoans(user.id);
    setRefreshing(false);
  }, [user?.id, fetchLoans]);

  const handleReturn = async () => {
    if (!returnTarget) return;
    setReturning(true);
    setReturnError(null);
    const ok = await returnLoan(returnTarget.id, returnTarget.equipment_id);
    setReturning(false);
    if (ok) {
      setReturnTarget(null);
    } else {
      setReturnError(
        useLoansStore.getState().error ?? 'Erreur lors du retour.',
      );
    }
  };

  // --- Loading -------------------------------------------------------------
  if (loading && loans.length === 0 && !refreshing) {
    return (
      <Screen header>
        <Header count={null} />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#171717" />
          <Text className="mt-3 text-sm text-neutral-400">
            Chargement de vos prêts…
          </Text>
        </View>
      </Screen>
    );
  }

  // --- Error (initial load) ------------------------------------------------
  if (error && loans.length === 0) {
    return (
      <Screen header>
        <Header count={null} />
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
        data={loans}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <LoanCard loan={item} onReturn={() => setReturnTarget(item)} />
        )}
        ItemSeparatorComponent={() => <View className="h-4" />}
        ListEmptyComponent={
          <EmptyState
            icon="checkmark-done-outline"
            title="Aucun prêt en cours"
            subtitle="Vous n'avez aucun matériel emprunté pour le moment."
          />
        }
        ListHeaderComponent={<Header count={loans.length} />}
        ListFooterComponent={<View className="h-6" />}
        contentContainerStyle={{ paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#171717"
          />
        }
      />

      <Modal
        visible={!!returnTarget}
        title="Rendre le matériel ?"
        message={
          returnError
            ? returnError
            : returnTarget
              ? `Confirmer le retour de « ${returnTarget.product_name ?? 'cet équipement'} » ?`
              : ''
        }
        confirmLabel="Marquer comme rendu"
        cancelLabel="Annuler"
        loading={returning}
        onConfirm={() => void handleReturn()}
        onCancel={() => {
          setReturnTarget(null);
          setReturnError(null);
        }}
      />
    </Screen>
  );
}

// --- Sub-components --------------------------------------------------------

function Header({ count }: { count: number | null }) {
  return (
    <View className="pb-5 pt-3">
      <Text className="font-sans-extrabold text-3xl text-neutral-900">
        Mes prêts
      </Text>
      <Text className="mt-1 text-sm text-neutral-500">
        {count === null
          ? 'Matériel que vous empruntez actuellement'
          : count > 0
            ? `${count} matériel${count > 1 ? 's' : ''} en cours d'emprunt`
            : 'Matériel que vous empruntez actuellement'}
      </Text>
    </View>
  );
}

function LoanCard({
  loan,
  onReturn,
}: {
  loan: LoanWithProduct;
  onReturn: () => void;
}) {
  const icon = categoryIcon(loan.product_category);
  const returnDate = formatDate(loan.estimated_return_date);
  const days = daysUntil(loan.estimated_return_date);
  const isOverdue = days < 0;
  const isSoon = days >= 0 && days <= 2;

  return (
    <View
      className="overflow-hidden rounded-3xl bg-white"
      style={{
        shadowColor: '#000',
        shadowOpacity: 0.04,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 4 },
        elevation: 1,
      }}
    >
      <View className="flex-row">
        {/* Thumbnail */}
        {loan.product_image ? (
          <Image
            source={{ uri: loan.product_image }}
            className="h-28 w-28 bg-neutral-100"
            resizeMode="cover"
          />
        ) : (
          <View className="h-28 w-28 items-center justify-center bg-neutral-100">
            <Ionicons name={icon} size={32} color="#D4D4D4" />
          </View>
        )}

        {/* Content */}
        <View className="flex-1 justify-center px-4 py-3">
          <Text
            className="font-sans-bold text-base text-neutral-900"
            numberOfLines={1}
          >
            {loan.product_name ?? 'Équipement'}
          </Text>
          <Text className="mt-0.5 text-xs text-neutral-400" numberOfLines={1}>
            {loan.product_category ?? 'Matériel'}
          </Text>

          <View className="mt-2 flex-row items-center gap-1.5">
            <Ionicons name="calendar-outline" size={13} color="#737373" />
            <Text className="text-xs text-neutral-600">
              Retour prévu : {returnDate}
            </Text>
          </View>

          {isOverdue ? (
            <View className="mt-1.5 flex-row items-center gap-1">
              <Ionicons name="warning" size={12} color="#E11D48" />
              <Text className="text-xs font-sans-semibold text-rose-500">
                En retard de {Math.abs(days)} jour
                {Math.abs(days) > 1 ? 's' : ''}
              </Text>
            </View>
          ) : isSoon ? (
            <View className="mt-1.5 flex-row items-center gap-1">
              <Ionicons name="time-outline" size={12} color="#D97706" />
              <Text className="text-xs font-sans-semibold text-amber-600">
                {days === 0 ? "À rendre aujourd'hui" : `Dans ${days} jour${days > 1 ? 's' : ''}`}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Return button */}
      <View className="border-t border-neutral-100 px-4 py-3">
        <Pressable
          onPress={onReturn}
          className="flex-row items-center justify-center gap-2 py-1"
        >
          <Ionicons name="arrow-undo-outline" size={18} color="#171717" />
          <Text className="font-sans-semibold text-base text-neutral-900">
            Rendre le matériel
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
