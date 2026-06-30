import { Modal as RNModal, Pressable, View } from 'react-native';
import type { ReactNode } from 'react';

import { Button } from '@/components/Button';
import { Text } from '@/components/Text';

type ModalVariant = 'default' | 'danger';

type ModalProps = {
  visible: boolean;
  title?: string;
  message?: string;
  /** Custom body (form, calendar…). Rendered below the title/message. */
  children?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  loading?: boolean;
  variant?: ModalVariant;
  /** Tap the backdrop to dismiss. Defaults to true. */
  dismissable?: boolean;
};

/**
 * Generic in-app overlay used everywhere a native Alert would otherwise go
 * (confirmations, errors, prompts) — it renders identically on web, iOS and
 * Android. Pass `title`/`message` + `onConfirm`/`onCancel` for an Alert-style
 * dialog, or pass `children` for a custom body (used by the borrow form).
 */
export function Modal({
  visible,
  title,
  message,
  children,
  confirmLabel = 'Confirmer',
  cancelLabel = 'Annuler',
  onConfirm,
  onCancel,
  loading = false,
  variant = 'default',
  dismissable = true,
}: ModalProps) {
  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
    >
      <View className="flex-1 items-center justify-center bg-black/50 px-6">
        {dismissable ? (
          <Pressable className="absolute inset-0" onPress={onCancel} />
        ) : null}
        <View className="w-full max-w-sm rounded-3xl bg-white p-6">
          {title ? (
            <Text className="font-sans-bold text-lg text-neutral-900">
              {title}
            </Text>
          ) : null}
          {message ? (
            <Text className="mt-2 text-sm leading-5 text-neutral-500">
              {message}
            </Text>
          ) : null}
          {children}
          {onConfirm || onCancel ? (
            <View className="mt-6 flex-row gap-3">
              {onCancel ? (
                <View className="flex-1">
                  <Button
                    variant="secondary"
                    onPress={onCancel}
                    disabled={loading}
                  >
                    {cancelLabel}
                  </Button>
                </View>
              ) : null}
              {onConfirm ? (
                <View className="flex-1">
                  <Button
                    variant={variant === 'danger' ? 'danger' : 'primary'}
                    onPress={onConfirm}
                    loading={loading}
                    disabled={loading}
                  >
                    {confirmLabel}
                  </Button>
                </View>
              ) : null}
            </View>
          ) : null}
        </View>
      </View>
    </RNModal>
  );
}
