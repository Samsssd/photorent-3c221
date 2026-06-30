import { create } from 'zustand';

import { loanReturnSchema } from '@/lib/schemas';
import { supabase } from '@/lib/supabase/client';
import { TABLES, type LoanWithProduct } from '@/lib/supabase/tables';

type LoansState = {
  loans: LoanWithProduct[];
  loading: boolean;
  error: string | null;
  /** Cached so `returnLoan` can refresh without an extra argument. */
  currentUserId: string | null;
  fetchLoans: (userId: string) => Promise<void>;
  returnLoan: (loanId: string, equipmentId: string) => Promise<boolean>;
};

/**
 * Zustand store for the current member's active loans.
 *
 * `fetchLoans` selects every active loan for the given Clerk user id, joined
 * with the borrowed product's name / image / category. `returnLoan` stamps the
 * loan with an `actual_return_date` and `status = 'returned'`, clears the
 * product's `current_borrower`, then refreshes.
 */
export const useLoansStore = create<LoansState>((set, get) => ({
  loans: [],
  loading: false,
  error: null,
  currentUserId: null,

  fetchLoans: async (userId) => {
    set({ loading: true, error: null, currentUserId: userId });
    try {
      const { data, error } = await supabase
        .from(TABLES.loans)
        .select(
          `*,
           product:app_5c304078_products(name, image_url, category)`,
        )
        .eq('user_id', userId)
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const mapped: LoanWithProduct[] = (data ?? []).map(
        (row: Record<string, unknown>) => {
          const product = (row.product ?? {}) as {
            name: string | null;
            image_url: string | null;
            category: string | null;
          };
          return {
            id: row.id as string,
            user_id: (row.user_id as string) ?? null,
            equipment_id: row.equipment_id as string,
            estimated_return_date: row.estimated_return_date as string,
            actual_return_date: (row.actual_return_date as string) ?? null,
            status: row.status as string,
            created_at: row.created_at as string,
            product_name: product.name ?? null,
            product_image: product.image_url ?? null,
            product_category: product.category ?? null,
          };
        },
      );

      set({ loans: mapped, loading: false });
    } catch (e) {
      const msg =
        e instanceof Error
          ? e.message
          : 'Impossible de charger vos prêts.';
      set({ error: msg, loading: false, loans: [] });
    }
  },

  returnLoan: async (loanId, equipmentId) => {
    set({ error: null });
    try {
      const today = new Date().toISOString().split('T')[0]; // yyyy-mm-dd
      const parsed = loanReturnSchema.parse({
        actual_return_date: today,
        status: 'returned',
      });

      // 1. Close the loan.
      const { error: loanError } = await supabase
        .from(TABLES.loans)
        .update({
          actual_return_date: parsed.actual_return_date,
          status: parsed.status,
        })
        .eq('id', loanId);
      if (loanError) throw loanError;

      // 2. Free the equipment.
      const { error: productError } = await supabase
        .from(TABLES.products)
        .update({ current_borrower: null })
        .eq('id', equipmentId);
      if (productError) throw productError;

      // 3. Refresh the member's loan list.
      const uid = get().currentUserId;
      if (uid) await get().fetchLoans(uid);
      return true;
    } catch (e) {
      let msg = 'Erreur lors du retour du matériel.';
      if (e instanceof Error) msg = e.message;
      const issues = (e as { issues?: { message: string }[] })?.issues;
      if (issues && issues.length > 0) msg = issues[0].message;
      set({ error: msg });
      return false;
    }
  },
}));
