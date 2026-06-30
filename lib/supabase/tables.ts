/**
 * Single source of truth for every Supabase table name in PhotoRent.
 * All table names are prefixed with the app id `app_5c304078_`.
 *
 * Import the supabase client from `@/lib/supabase/client` and reference tables
 * exclusively through `TABLES` — never type a raw table-name string elsewhere.
 */
export const TABLES = {
  users: 'app_5c304078_users',
  products: 'app_5c304078_products',
  loans: 'app_5c304078_loans',
} as const;

/** A row of app_5c304078_users — profil d'un membre du club. */
export type UserRow = {
  id: string;
  user_id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  role: string | null;
  created_at: string;
};

/** A row of app_5c304078_products — un équipement photographique. */
export type ProductRow = {
  id: string;
  name: string;
  description: string | null;
  /** numeric column — may arrive as a string from Supabase. */
  price: number | string;
  currency: string | null;
  image_url: string | null;
  category: string | null;
  status: string | null;
  stock: number | null;
  /** Prénom affiché quand l'équipement est indisponible. */
  current_borrower: string | null;
  created_at: string;
};

/** A row of app_5c304078_loans — un prêt d'équipement. */
export type LoanRow = {
  id: string;
  user_id: string | null;
  equipment_id: string;
  estimated_return_date: string;
  actual_return_date: string | null;
  status: string;
  created_at: string;
};

/** A loan joined with its equipment name — used by the loans store/list. */
export type LoanWithProduct = LoanRow & {
  product_name: string | null;
  product_image: string | null;
  product_category: string | null;
};
