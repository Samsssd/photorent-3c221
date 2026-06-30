import { useUser } from '@clerk/expo';
import { useCallback, useEffect, useState } from 'react';

import { TABLES, type UserRow } from '@/lib/supabase/tables';
import { supabase } from '@/lib/supabase/client';
import { userInsertSchema } from '@/lib/schemas';

type AuthProfileState = {
  profile: UserRow | null;
  loading: boolean;
  error: string | null;
  ensureProfile: (fullName?: string) => Promise<UserRow | null>;
};

/**
 * Keeps the signed-in member's Supabase profile (row in app_5c304078_users)
 * in sync with their Clerk account.
 *
 * On mount (and whenever the Clerk user id changes) it fetches the profile by
 * `user_id`. If it does not exist yet, it inserts a row seeded from Clerk's
 * email + (optional) full name. `ensureProfile(fullName)` lets the sign-up flow
 * force a profile insert once the email-code verification completes.
 */
export function useAuthProfile(): AuthProfileState {
  const { user, isLoaded } = useUser();
  const [profile, setProfile] = useState<UserRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(
    async (clerkId: string, email: string, fullName: string | null) => {
      setLoading(true);
      setError(null);
      try {
        const { data, error: selectError } = await supabase
          .from(TABLES.users)
          .select('*')
          .eq('user_id', clerkId)
          .maybeSingle();

        if (selectError) throw selectError;

        if (data) {
          setProfile(data as UserRow);
          return data as UserRow;
        }

        // Profile missing → create it now.
        const parsed = userInsertSchema.parse({
          user_id: clerkId,
          email,
          full_name: fullName ?? undefined,
          role: 'member',
        });
        const { data: inserted, error: insertError } = await supabase
          .from(TABLES.users)
          .insert({
            user_id: parsed.user_id,
            email: parsed.email,
            full_name: parsed.full_name ?? null,
            role: parsed.role,
          })
          .select('*')
          .single();

        if (insertError) throw insertError;
        setProfile(inserted as UserRow);
        return inserted as UserRow;
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Impossible de charger le profil.';
        setError(msg);
        setProfile(null);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (!isLoaded) return;
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }
    const email = user.primaryEmailAddress?.emailAddress ?? '';
    const fullName = user.fullName ?? user.firstName ?? null;
    fetchProfile(user.id, email, fullName);
  }, [user, isLoaded, fetchProfile]);

  const ensureProfile = useCallback(
    async (fullName?: string): Promise<UserRow | null> => {
      if (!user) return null;
      const email = user.primaryEmailAddress?.emailAddress ?? '';
      return fetchProfile(user.id, email, fullName ?? user.fullName ?? null);
    },
    [user, fetchProfile],
  );

  return { profile, loading, error, ensureProfile };
}
