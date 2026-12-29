import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
// Session séparée : un compte client ne touche jamais à la session administrateur.
export const accountClient = url && key ? createClient(url, key, { auth: { storageKey: 'yb-client', detectSessionInUrl: false } }) : null;

export const loginEmail = (phone: string) => `${phone.replace(/\\D/g, '').slice(-9)}@clients.yabiso.invalid`;
export type ReferralStats = {
  dishes: number;
  earned: number;
  balance: number;
  paid: number;
  pending: number;
  referred: number;
  personal_orders_month: number;
  grade: 'Starter' | 'Silver' | 'Platinum' | 'Diamant' | 'Ambassadeur';
  next_grade_target: number;
  commissions_by_generation: Record<string, number>;
};