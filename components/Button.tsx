import { ActivityIndicator, Pressable, type PressableProps } from 'react-native';
import type { ReactNode } from 'react';

import { Text } from '@/components/Text';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'md' | 'lg';

type ButtonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: ReactNode;
} & Omit<PressableProps, 'children'>;

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'px-4 py-3',
  lg: 'px-5 py-4',
};

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-neutral-900',
  secondary: 'bg-white border border-neutral-200',
  danger: 'bg-rose-500',
  ghost: 'bg-transparent',
};

const TEXT_COLOR: Record<ButtonVariant, string> = {
  primary: 'text-white',
  secondary: 'text-neutral-900',
  danger: 'text-white',
  ghost: 'text-neutral-700',
};

const SPINNER_COLOR: Record<ButtonVariant, string> = {
  primary: '#ffffff',
  secondary: '#171717',
  danger: '#ffffff',
  ghost: '#404040',
};

/**
 * Primary reusable button. `primary` is the ink-black CTA, `secondary` a bordered
 * white button, `danger` a rose destructive action, `ghost` a borderless label.
 * Pass a plain string as children for auto-styled text, or a node for custom
 * content (icon + label). Loading swaps content for a spinner and disables.
 */
export function Button({
  variant = 'primary',
  size = 'lg',
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      className={`flex-row items-center justify-center rounded-2xl ${SIZE_CLASSES[size]} ${VARIANT_CLASSES[variant]} ${
        isDisabled ? 'opacity-50' : 'active:opacity-80'
      }`}
      disabled={isDisabled}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={SPINNER_COLOR[variant]} size="small" />
      ) : typeof children === 'string' ? (
        <Text className={`font-sans-semibold text-base ${TEXT_COLOR[variant]}`}>
          {children}
        </Text>
      ) : (
        children
      )}
    </Pressable>
  );
}
