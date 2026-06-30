import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { useSignIn } from '@clerk/expo/legacy';
import { Link, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';

// Brand logo — hardcoded literal URL (NEVER read from env on-device).
const LOGO_URL =
  'https://d2w5g74r7hbhjx.cloudfront.net/app_5c304078/branding/logo/5114ea13bfde707emr0vux93.png';

type FormValues = { email: string; code: string };

function clerkErrorMessage(err: unknown): string {
  const e = err as { errors?: { message?: string; long_message?: string }[] };
  if (e?.errors?.length) {
    return (
      e.errors[0].long_message ||
      e.errors[0].message ||
      'Une erreur est survenue.'
    );
  }
  if (err instanceof Error) return err.message;
  return 'Une erreur est survenue.';
}

export default function SignInScreen() {
  const { isLoaded, signIn, setActive } = useSignIn();
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  // RHF is the SINGLE source of truth for both fields. Values persist across
  // steps; we only validate the field relevant to the current step via trigger.
  const { control, trigger, getValues } = useForm<FormValues>({
    defaultValues: { email: '', code: '' },
  });

  const sendCode = async () => {
    if (!isLoaded) return;
    const ok = await trigger('email');
    if (!ok) return;
    const email = getValues('email');
    setLoading(true);
    setServerError(null);
    try {
      // email_code strategy: this creates the sign-in attempt AND sends the OTP.
      await signIn.create({ strategy: 'email_code', identifier: email });
      setStep('code');
    } catch (err) {
      setServerError(clerkErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const verifyCode = async () => {
    if (!isLoaded) return;
    const ok = await trigger('code');
    if (!ok) return;
    const code = getValues('code');
    setLoading(true);
    setServerError(null);
    try {
      const res = await signIn.attemptFirstFactor({
        strategy: 'email_code',
        code,
      });
      if (res.status === 'complete') {
        await setActive({ session: res.createdSessionId });
        router.replace('/');
      } else {
        setServerError('Code incorrect. Réessayez.');
      }
    } catch (err) {
      setServerError(clerkErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50" edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Logo */}
          <View className="items-center px-6 pb-6 pt-16">
            <Image
              source={{ uri: LOGO_URL }}
              style={{ height: 40, width: 176 }}
              resizeMode="contain"
              accessibilityLabel="PhotoRent"
            />
          </View>

          {/* Heading */}
          <View className="px-6">
            <Text className="font-sans-bold text-3xl text-neutral-900">
              {step === 'email' ? 'Bon retour' : 'Vérification'}
            </Text>
            <Text className="mt-2 leading-6 text-neutral-500">
              {step === 'email'
                ? 'Connectez-vous pour emprunter du matériel photo.'
                : `Un code de vérification a été envoyé à ${getValues('email')}.`}
            </Text>
          </View>

          {/* Form */}
          <View className="mt-8 px-6">
            {serverError ? (
              <View className="mb-4 rounded-2xl bg-rose-50 px-4 py-3">
                <Text className="text-sm text-rose-600">{serverError}</Text>
              </View>
            ) : null}

            {step === 'email' ? (
              <View>
                <Controller
                  control={control}
                  name="email"
                  rules={{
                    required: "L'e-mail est requis",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: 'Adresse e-mail invalide',
                    },
                  }}
                  render={({ field: { value, onChange, onBlur }, fieldState }) => (
                    <TextField
                      label="Adresse e-mail"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={fieldState.error?.message}
                      placeholder="vous@club-photo.fr"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  )}
                />
                <View className="mt-6">
                  <Button
                    onPress={() => void sendCode()}
                    loading={loading}
                    disabled={loading || !isLoaded}
                  >
                    Envoyer le code
                  </Button>
                </View>
              </View>
            ) : (
              <View>
                <Controller
                  control={control}
                  name="code"
                  rules={{ required: 'Le code est requis' }}
                  render={({ field: { value, onChange, onBlur }, fieldState }) => (
                    <TextField
                      label="Code de vérification"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={fieldState.error?.message}
                      placeholder="123456"
                      keyboardType="number-pad"
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  )}
                />
                <View className="mt-6">
                  <Button
                    onPress={() => void verifyCode()}
                    loading={loading}
                    disabled={loading || !isLoaded}
                  >
                    Vérifier
                  </Button>
                </View>

                <View className="mt-4 flex-row items-center justify-center gap-1.5">
                  <Text className="text-sm text-neutral-500">
                    Pas reçu de code?
                  </Text>
                  <Pressable
                    hitSlop={8}
                    onPress={() => void sendCode()}
                    disabled={loading}
                  >
                    <Text className="text-sm font-sans-semibold text-neutral-900">
                      Renvoyer
                    </Text>
                  </Pressable>
                </View>
                <Pressable
                  hitSlop={8}
                  onPress={() => {
                    setStep('email');
                    setServerError(null);
                  }}
                  className="mt-2 self-center"
                >
                  <Text className="text-sm text-neutral-500">
                    Changer d'adresse e-mail
                  </Text>
                </Pressable>
              </View>
            )}
          </View>

          {/* Sign-up link */}
          <View className="mt-auto flex-row items-center justify-center gap-1.5 px-6 pb-10 pt-8">
            <Text className="text-sm text-neutral-500">Pas encore membre?</Text>
            <Link href="/sign-up" asChild>
              <Pressable hitSlop={8}>
                <Text className="text-sm font-sans-semibold text-neutral-900">
                  Créer un compte
                </Text>
              </Pressable>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
