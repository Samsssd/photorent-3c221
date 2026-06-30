import { z } from 'zod';

/**
 * Zod validation schemas for PhotoRent.
 * Reads back from the database may deliver numeric columns as strings, so the
 * loan insert coerces nothing — the UI always sends canonical yyyy-mm-dd dates
 * and uuid ids that it controls.
 */

// --- Users (membres) -------------------------------------------------------
export const userInsertSchema = z.object({
  user_id: z.string().min(1, 'Identifiant requis'),
  email: z.string().email('Adresse e-mail invalide'),
  full_name: z.string().trim().min(1, 'Le nom ne peut pas être vide').optional(),
  role: z.string().default('member'),
});
export type UserInsert = z.infer<typeof userInsertSchema>;

// --- Loans (prêts) ---------------------------------------------------------
export const loanInsertSchema = z.object({
  equipment_id: z.string().uuid("Identifiant d'équipement invalide"),
  estimated_return_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'La date doit être au format AAAA-MM-JJ'),
  status: z.string().default('active'),
});
export type LoanInsert = z.infer<typeof loanInsertSchema>;

export const loanReturnSchema = z.object({
  actual_return_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'La date doit être au format AAAA-MM-JJ'),
  status: z.literal('returned'),
});
export type LoanReturn = z.infer<typeof loanReturnSchema>;
