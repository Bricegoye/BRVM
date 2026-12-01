/**
 * Étiquette commune à toutes les lectures publiques de données BRVM.
 * La route /api/revalidate l'invalide après chaque collecte.
 *
 * Module séparé du client Supabase : la route de revalidation ne doit
 * pas créer de client (ni exiger ses variables d'environnement).
 */
export const BRVM_DATA_CACHE_TAG = "brvm-data";
