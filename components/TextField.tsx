import { useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';

import { Text } from '@/components/Text';

type TextFieldProps = {
  label: string;
  error?: string;
} & Omit<TextInputProps, 'className'>;

/**
 * Clean bordered input with a label, focus ring and inline error. Designed to
 * pair with react-hook-form's <Controller>: pass `value` / `onChangeText` /
 * `onBlur` from the render-prop's `field` and `error` from `fieldState`.
 */
export function TextField({ label, error, onFocus, onBlur, ...props }: TextFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View>
      <Text className="mb-2 text-sm font-sans-medium text-neutral-700">{label}</Text>
      <TextInput
        placeholderTextColor="#A3A3A3"
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        className={`h-14 rounded-2xl border bg-white px-4 text-base text-neutral-900 font-sans ${
          error
            ? 'border-rose-300'
            : focused
              ? 'border-neutral-900'
              : 'border-neutral-200'
        }`}
        {...props}
      />
      {error ? (
        <Text className="mt-1.5 text-sm text-rose-500">{error}</Text>
      ) : null}
    </View>
  );
}
