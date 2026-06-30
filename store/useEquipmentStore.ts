import { create } from 'zustand';

import { loanInsertSchema } from '@/lib/schemas';
import { supabase } from '@/lib/supabase/client';
import { TABLES, type ProductRow } from '@/lib/supabase/tables';

type EquipmentState = {
  products: ProductRow[];
  loading: boolean;
  error: string | null;
  fetchProducts: () => Promise<void>;
  borrow: (
    equipmentId: string,
    estimatedReturnDate: string,
    borrowerName: string,
    userId: string,
  ) => Promise<boolean>;
};

/**
 * Zustand store for the club's equipment catalog.
 *
 * `fetchProducts` loads every active product (ordered newest first). `borrow`
 * creates a loan row, stamps the product's `current_borrower` with the member's
 * first name (so the list shows "Indisponible · Prénom"), then refreshes.
 * All errors are stored in `error` — never surfaced via native Alert.
 */
export const useEquipmentStore = create<EquipmentState>((set, get) => ({
  products: [],
  loading: false,
  error: null,

  fetchProducts: async () => {
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase
        .from(TABLES.products)
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (error) throw error;
      set({ products: (data as ProductRow[]) ?? [], loading: false });
    } catch (e) {
      const msg =
        e instanceof Error ? e.message : 'Impossible de charger le matériel.';
      set({ error: msg, loading: false, products: [] });
    }
  },

  borrow: async (equipmentId, estimatedReturnDate, borrowerName, userId) => {
    set({ error: null });
    try {
      const parsed = loanInsertSchema.parse({
        equipment_id: equipmentId,
        estimated_return_date: estimatedReturnDate,
        status: 'active',
      });

      // 1. Create the loan record.
      const { error: loanError } = await supabase.from(TABLES.loans).insert({
        user_id: userId,
        equipment_id: parsed.equipment_id,
        estimated_return_date: parsed.estimated_return_date,
        status: parsed.status,
      });
      if (loanError) throw loanError;

      // 2. Mark the equipment as borrowed (display borrower's first name).
      const { error: productError } = await supabase
        .from(TABLES.products)
        .update({ current_borrower: borrowerName })
        .eq('id', equipmentId);
      if (productError) throw productError;

      // 3. Refresh the catalog so the UI reflects the change.
      await get().fetchProducts();
      return true;
    } catch (e) {
      let msg = 'Erreur lors de l\'emprunt.';
      if (e instanceof Error) msg = e.message;
      // zod issues come back as a plain object with .issues
      const issues = (e as { issues?: { message: string }[] })?.issues;
      if (issues && issues.length > 0) msg = issues[0].message;
      set({ error: msg });
      return false;
    }
  },
}));
