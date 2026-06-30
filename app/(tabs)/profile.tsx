import type { ComponentProps } from 'react';
import { useState } from 'react';
import { useAuth, useUser } from '@clerk/expo';
import { router } from 'expo-router';
import { ActivityIndicator, Image, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { Modal } from '@/components/Modal';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { useAuthProfile } from '@/hooks/useAuthProfile';

type IoniconsName = ComponentProps<typeof Ionicons>['name'];

function getInitials(name: string | null, email: string): string {
  if (name) {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2)
      return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.substring(0, 2).toUpperCase();
  }
  return email.substring(0, 2).toUpperCase();
}

function formatMemberSince(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export default function ProfileScreen() {
  const { signOut } = useAuth();
  const { user } = useUser();
  const { profile, loading, error } = useAuthProfile();

  const [signOutVisible, setSignOutVisible] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const displayName =
    profile?.full_name ?? user?.fullName ?? user?.firstName ?? 'Membre';
  const email =
    profile?.email ?? user?.primaryEmailAddress?.emailAddress ?? '';
  const avatarUrl = profile?.avatar_url ?? user?.imageUrl ?? null;
  const initials = getInitials(
    profile?.full_name ?? user?.fullName ?? null,
    email,
  );
  const isAdmin = profile?.role === 'admin';
  const memberSince = profile?.created_at
    ? formatMemberSince(profile.created_at)
    : '';

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      setSignOutVisible(false);
      router.replace('/sign-in');
    } catch {
      // ignore — the modal stays open
    } finally {
      setSigningOut(false);
    }
  };

  // --- Loading -------------------------------------------------------------
  if (loading) {
    return (
      <Screen header>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#171717" />
        </View>
      </Screen>
    );
  }

  // --- Error ---------------------------------------------------------------
  if (error && !profile) {
    return (
      <Screen header>
        <EmptyState
          icon="cloud-offline-outline"
          title="Profil inaccessible"
          subtitle={error}
        />
      </Screen>
    );
  }

  // --- Populated -----------------------------------------------------------
  return (
    <Screen header>
      <View className="px-5 pb-5 pt-3">
        <Text className="font-sans-extrabold text-3xl text-neutral-900">
          Profil
        </Text>
      </View>

      {/* Avatar + identity */}
      <View className="items-center px-5">
        {avatarUrl ? (
          <Image
            source={{ uri: avatarUrl }}
            className="h-24 w-24 rounded-full bg-neutral-100"
            resizeMode="cover"
          />
        ) : (
          <View className="h-24 w-24 items-center justify-center rounded-full bg-neutral-900">
            <Text className="font-sans-bold text-3xl text-white">
              {initials}
            </Text>
          </View>
        )}
        <Text className="mt-4 font-sans-bold text-2xl text-neutral-900">
          {displayName}
        </Text>
        <Text className="mt-1 text-sm text-neutral-500">{email}</Text>

        {/* Role badge */}
        <View
          className={`mt-3 flex-row items-center gap-1.5 rounded-full px-3 py-1.5 ${
            isAdmin ? 'bg-amber-50' : 'bg-neutral-100'
          }`}
        >
          <Ionicons
            name={isAdmin ? 'shield-checkmark' : 'person'}
            size={13}
            color={isAdmin ? '#D97706' : '#737373'}
          />
          <Text
            className={`text-xs font-sans-semibold ${
              isAdmin ? 'text-amber-700' : 'text-neutral-600'
            }`}
          >
            {isAdmin ? 'Administrateur' : 'Membre'}
          </Text>
        </View>
      </View>

      {/* Info card */}
      <View className="mt-8 px-5">
        <View className="overflow-hidden rounded-2xl bg-white">
          {profile?.phone ? (
            <InfoRow
              icon="call-outline"
              label="Téléphone"
              value={profile.phone}
            />
          ) : null}
          {memberSince ? (
            <InfoRow
              icon="calendar-outline"
              label="Membre depuis"
              value={memberSince}
            />
          ) : null}
          <InfoRow
            icon="mail-outline"
            label="E-mail"
            value={email}
            last
          />
        </View>
      </View>

      {/* Sign out */}
      <View className="mt-auto px-5 pb-8 pt-8">
        <Button variant="secondary" onPress={() => setSignOutVisible(true)}>
          Se déconnecter
        </Button>
      </View>

      <Modal
        visible={signOutVisible}
        title="Se déconnecter ?"
        message="Vous devrez vous reconnecter pour accéder au matériel du club."
        confirmLabel="Se déconnecter"
        cancelLabel="Annuler"
        loading={signingOut}
        onConfirm={() => void handleSignOut()}
        onCancel={() => setSignOutVisible(false)}
      />
    </Screen>
  );
}

// --- Sub-component ---------------------------------------------------------

function InfoRow({
  icon,
  label,
  value,
  last,
}: {
  icon: IoniconsName;
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View
      className={`flex-row items-center px-4 py-4 ${
        last ? '' : 'border-b border-neutral-100'
      }`}
    >
      <View className="h-9 w-9 items-center justify-center rounded-full bg-neutral-100">
        <Ionicons name={icon} size={16} color="#525252" />
      </View>
      <View className="ml-3 flex-1">
        <Text className="text-xs text-neutral-400">{label}</Text>
        <Text className="mt-0.5 text-sm text-neutral-900">{value}</Text>
      </View>
    </View>
  );
}
