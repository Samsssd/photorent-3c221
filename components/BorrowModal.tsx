import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Pressable, ScrollView, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '@/components/Button';
import { Modal } from '@/components/Modal';
import { Text } from '@/components/Text';
import { useEquipmentStore } from '@/store/useEquipmentStore';

const MONTHS_FR = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];
const DOW_FR = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

function pad(n: number): string {
  return String(n).padStart(2, '0');
}
function isoOf(y: number, m: number, d: number): string {
  return `${y}-${pad(m + 1)}-${pad(d)}`;
}
function todayIso(): string {
  const d = new Date();
  return isoOf(d.getFullYear(), d.getMonth(), d.getDate());
}
/** "mardi 14 mai" — human-friendly selected-date label. */
function longFr(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

type FormValues = { estimated_return_date: string };

type BorrowModalProps = {
  visible: boolean;
  equipmentId: string;
  equipmentName: string;
  borrowerName: string;
  userId: string;
  onClose: () => void;
  onSuccess: () => void;
};

/**
 * In-app borrow sheet. react-hook-form (via <Controller>) is the SINGLE source of
 * truth for the return date — the calendar writes to `field.onChange`, nothing
 * else ever overwrites it while the user interacts. Validates with the equipment
 * store's borrow action (which runs the zod schema) and shows inline errors.
 */
export function BorrowModal({
  visible,
  equipmentId,
  equipmentName,
  borrowerName,
  userId,
  onClose,
  onSuccess,
}: BorrowModalProps) {
  const borrow = useEquipmentStore((s) => s.borrow);
  const storeError = useEquipmentStore((s) => s.error);

  const { control, handleSubmit, reset, formState } = useForm<FormValues>({
    defaultValues: { estimated_return_date: '' },
  });
  const dateValue = useWatch({ control, name: 'estimated_return_date' });
  const [submitting, setSubmitting] = useState(false);

  const now = new Date();
  const [view, setView] = useState({
    y: now.getFullYear(),
    m: now.getMonth(),
  });

  // Reset the form + calendar each time the sheet opens.
  useEffect(() => {
    if (visible) {
      reset({ estimated_return_date: '' });
      const d = new Date();
      setView({ y: d.getFullYear(), m: d.getMonth() });
    }
  }, [visible, reset]);

  const today = todayIso();

  const cells = useMemo(() => {
    const first = new Date(view.y, view.m, 1);
    const startOffset = (first.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
    const arr: (string | null)[] = [];
    for (let i = 0; i < startOffset; i++) arr.push(null);
    for (let d = 1; d <= daysInMonth; d++) arr.push(isoOf(view.y, view.m, d));
    // Pad the final row so every row has 7 entries.
    while (arr.length % 7 !== 0) arr.push(null);
    const rows: (string | null)[][] = [];
    for (let i = 0; i < arr.length; i += 7) rows.push(arr.slice(i, i + 7));
    return rows;
  }, [view]);

  const changeMonth = (delta: number) => {
    setView((prev) => {
      const d = new Date(prev.y, prev.m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });
  };

  const onSubmit = async (data: FormValues) => {
    if (!data.estimated_return_date) return;
    setSubmitting(true);
    const ok = await borrow(
      equipmentId,
      data.estimated_return_date,
      borrowerName,
      userId,
    );
    setSubmitting(false);
    if (ok) onSuccess();
  };

  return (
    <Modal visible={visible} dismissable={false} title="Emprunter le matériel">
      <View className="mt-1">
        <Text className="text-sm text-neutral-500">
          {equipmentName} · retour estimé obligatoire
        </Text>
      </View>

      {/* Month navigation */}
      <View className="mt-5 flex-row items-center justify-between">
        <Pressable
          hitSlop={12}
          onPress={() => changeMonth(-1)}
          className="h-9 w-9 items-center justify-center rounded-full bg-neutral-100"
        >
          <Ionicons name="chevron-back" size={18} color="#525252" />
        </Pressable>
        <Text className="font-sans-semibold text-neutral-900 capitalize">
          {MONTHS_FR[view.m]} {view.y}
        </Text>
        <Pressable
          hitSlop={12}
          onPress={() => changeMonth(1)}
          className="h-9 w-9 items-center justify-center rounded-full bg-neutral-100"
        >
          <Ionicons name="chevron-forward" size={18} color="#525252" />
        </Pressable>
      </View>

      {/* Day-of-week header */}
      <View className="mt-4 flex-row">
        {DOW_FR.map((d, i) => (
          <View key={i} className="flex-1 items-center">
            <Text className="text-xs font-sans-medium text-neutral-400">{d}</Text>
          </View>
        ))}
      </View>

      {/* Calendar grid */}
      <View className="mt-2">
        {cells.map((row, ri) => (
          <View key={ri} className="flex-row">
            {row.map((iso, ci) => {
              if (!iso) return <View key={ci} className="flex-1 h-11" />;
              const isPast = iso < today;
              const isSelected = dateValue === iso;
              return (
                <View key={ci} className="flex-1 items-center">
                  <Controller
                    control={control}
                    name="estimated_return_date"
                    render={({ field }) => (
                      <Pressable
                        disabled={isPast}
                        onPress={() => field.onChange(iso)}
                        className={`h-10 w-10 items-center justify-center rounded-full ${
                          isSelected
                            ? 'bg-neutral-900'
                            : isPast
                              ? 'bg-transparent'
                              : 'bg-transparent active:bg-neutral-100'
                        }`}
                      >
                        <Text
                          className={`text-sm ${
                            isSelected
                              ? 'text-white font-sans-bold'
                              : isPast
                                ? 'text-neutral-300'
                                : 'text-neutral-700'
                          }`}
                        >
                          {Number(iso.split('-')[2])}
                        </Text>
                      </Pressable>
                    )}
                  />
                </View>
              );
            })}
          </View>
        ))}
      </View>

      {/* Selected date / inline error */}
      <View className="mt-4 min-h-[20px]">
        {dateValue ? (
          <Text className="text-sm text-neutral-600 capitalize">
            Retour prévu le {longFr(dateValue)}
          </Text>
        ) : (
          <Text className="text-sm text-neutral-400">
            Sélectionnez une date de retour
          </Text>
        )}
      </View>
      {storeError ? (
        <Text className="mt-1 text-sm text-rose-500">{storeError}</Text>
      ) : null}

      {/* Footer actions */}
      <View className="mt-5 flex-row gap-3">
        <View className="flex-1">
          <Button variant="secondary" onPress={onClose} disabled={submitting}>
            Annuler
          </Button>
        </View>
        <View className="flex-1">
          <Button
            onPress={handleSubmit(onSubmit)}
            loading={submitting}
            disabled={!dateValue || submitting}
          >
            Confirmer
          </Button>
        </View>
      </View>
    </Modal>
  );
}
