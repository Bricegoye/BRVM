# Statut au 1er décembre 2026

Source : audit en lecture seule de Claude sur `main@23a9ddb` (détail et preuves : `docs/AUDIT_2026-11-30_claude.md`).

## Opérationnel (vérifié dans le code)
- Collecteur Python (`collector/importer.py`) : 48 actions, 12 indices (principaux, sectoriels, rendement global), activité du marché, classements TOP5/FLOP5 facultatifs.
- Contrôles qualité à la collecte : date de séance unique, comptages attendus, doublons, séance périmée, séance déjà importée, séance identique, journal `import_runs`.
- Collecte quotidienne GitHub Actions (lun–ven 18h45 UTC) exécutée dans une image Docker.
- dbt : 5 modèles, 18 tests, seed des fractionnements (Sonatel 10:1), vues dans `brvm_dbt_dev`, lancé manuellement.
- Dashboard Next.js 16 : vue d'ensemble, actions, fiches par symbole (variations ajustées), indices, activité, historique, à propos.
- Fondamentaux (page `fondamentaux-preview`) et authentification Supabase : accès réservé au propriétaire.
- Production publique depuis le 2026-12-01 : https://dashboard-brice-goye.vercel.app/ (48 sociétés affichées).

## Non réalisé
- Airflow, tests automatisés (pytest, CI), historiques avancés, scoring, prédictif.

## Écarts ouverts
- `sql/schema.sql`, `sql/seed.sql`, `.env.example` vides : base non reproductible depuis le dépôt.
- dbt hors CI ; la production lit le schéma `brvm_dbt_dev`.
- Lint en échec (2 erreurs dans `DashboardSidebar.tsx`) ; `npm ci` en échec avec npm 10 (lockfile).
- Toutes les sociétés insérées avec `sector_id = 1`.
- README : 47 sociétés et 4 indices, contre 48 et 12 dans le code.
- Le 2026-12-01, la production affichait la séance du 27/11 : la collecte du 30/11 est à vérifier.

## Non vérifiable à ce jour
- Contenu réel de la base Supabase (le projet BRVM n'apparaît pas dans le connecteur Supabase disponible).
- Historique des exécutions GitHub Actions.
