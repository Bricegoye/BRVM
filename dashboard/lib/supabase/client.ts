import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/**
 * Étiquette commune à toutes les lectures publiques de données BRVM.
 * La route /api/revalidate l'invalide après chaque collecte.
 */
export const BRVM_DATA_CACHE_TAG = "brvm-data";

/**
 * Version de la clé de cache des requêtes Supabase.
 * L'en-tête change la clé de cache de Next.js : les réponses mises en
 * cache avant l'ajout de l'étiquette ne sont plus réutilisées.
 * À incrémenter pour écarter d'un coup toutes les anciennes réponses.
 */
const CACHE_KEY_VERSION = "2";

/**
 * Toutes les requêtes du client public sont mises en cache au plus une
 * heure et portent l'étiquette BRVM_DATA_CACHE_TAG, pour pouvoir être
 * invalidées à la demande.
 */
const taggedFetch: typeof fetch = (input, init) => {
  const headers = new Headers(init?.headers);
  headers.set("x-brvm-cache-version", CACHE_KEY_VERSION);

  return fetch(input, {
    ...init,
    headers,
    next: {
      revalidate: 3600,
      tags: [BRVM_DATA_CACHE_TAG],
    },
  });
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  global: { fetch: taggedFetch },
});
