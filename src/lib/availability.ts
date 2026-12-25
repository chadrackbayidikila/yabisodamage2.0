import { useEffect, useState } from 'react';
import { supabase } from '@/lib/stats';

// En cas d'erreur réseau, aucun produit n'est bloqué : le site reste utilisable.
export async function fetchUnavailable(): Promise<Set<number> | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from('product_availability').select('product_id').eq('available', false);
  return error ? null : new Set((data ?? []).map((row) => row.product_id as number));
}

export function useUnavailable() {
  const [ids, setIds] = useState<Set<number>>(new Set());
  useEffect(() => {
    const refresh = () => { void fetchUnavailable().then((next) => { if (next) setIds(next); }); };
    refresh();
    const timer = window.setInterval(refresh, 60000);
    document.addEventListener('visibilitychange', refresh);
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', refresh); };
  }, []);
  return ids;
}
