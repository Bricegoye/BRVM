# Audit BRVM Analytics — 30 novembre 2026

**Agent :** Claude (Claude Code) · **Mode :** lecture seule, aucun fichier du dépôt modifié, aucune connexion à la base ni collecte déclenchée.
**Dépôt :** https://github.com/Bricegoye/BRVM · **Branche :** `main` (seule branche) · **Commit audité :** `23a9ddb` (2026-11-21, « Eviter que les classements incomplets bloquent la collecte ») · 26 commits, du 2026-08-18 au 2026-11-21.
**Référence :** pack documentaire `BRVM-collaboration-multi-IA` (CLAUDE.md, AGENTS.md, docs/*.md) préparé par ChatGPT le 2026-11-30.

---

## 1. Synthèse

Le projet est **plus avancé que ce que dit la documentation** sur trois points (Docker, dbt, authentification + fondamentaux sont présents dans le code), mais il présente **cinq écarts structurants** :

1. **Production inaccessible au public** : https://dashboard-brice-goye.vercel.app/ renvoie un `302` vers `vercel.com/login` pour un visiteur anonyme (protection de déploiement Vercel active). Le lien « portfolio » du README ne montre rien à un recruteur.
2. **Schéma de base non reproductible** : `sql/schema.sql` et `sql/seed.sql` sont **vides (0 ligne)**. Les tables `financial_reports`, `financial_statements`, `fundamental_metrics`, `market_*`, `import_runs` et les politiques RLS n'existent que dans Supabase. Seules 2 migrations (fonctions RPC) sont versionnées.
3. **Pas de tests automatisés** : les fichiers `collector/test_*.py` sont des scripts manuels qui interrogent le site BRVM en direct, sans assertion ni pytest. Aucun test n'est exécuté en CI.
4. **dbt exécuté hors CI et sur un schéma « dev » utilisé par la production** : le dashboard appelle des fonctions qui lisent `brvm_dbt_dev.*`. dbt n'est ni dans `requirements.txt` ni dans le workflow.
5. **Lint en échec** (2 erreurs) et **`npm ci` en échec** (lockfile désynchronisé).

Le pack documentaire lui-même **n'est pas encore fusionné** : aucun `CLAUDE.md`, `AGENTS.md` ni `docs/*.md` à la racine du dépôt.

---

## 2. Tableau des écarts : confirmé / écart / non vérifiable

| # | Sujet (doc) | Statut | Preuves (chemins, commits) |
|---|---|---|---|
| 1 | Collecteur Python | ✅ Confirmé | `main.py` → `collector/importer.py` ; parseurs `collector/parsers/market_parser.py`, `market_summary_parser.py` ; source `https://www.brvm.org/fr/cours-actions/officiel` et `/fr/indices` |
| 2 | Contrôles qualité à la collecte | ✅ Confirmé | `importer.py` : date de séance unique et commune aux pages, comptages attendus (48 actions, 12 indices, 3 activités), doublons de symboles, séance périmée (`STALE`), séance déjà importée (`SKIPPED`), séance identique à la précédente, `ON CONFLICT DO NOTHING`, journal `import_runs` (SUCCESS/STALE/SKIPPED/ERROR). Classements TOP5/FLOP5 facultatifs (`23a9ddb`) |
| 3 | GitHub Actions quotidien | ✅ Confirmé (code) | `.github/workflows/brvm-daily.yml` : lun–ven 18h45 UTC + déclenchement manuel ; secrets `DATABASE_*` |
| 4 | Santé des exécutions quotidiennes | ❓ Non vérifiable | Historique des runs non lisible depuis cette session (API GitHub non attachée, page Actions limitée en débit) |
| 5 | Docker (prévu octobre) | ✅ **Réalisé** — écart doc | `Dockerfile` (python:3.13-slim), `.dockerignore` ; le workflow construit et lance l'image (`e1d0d63`, `8ee6887`, 2026-10-27). La doc le présente comme « non vérifié » |
| 6 | Airflow (prévu novembre) | ❌ Absent | Aucun DAG, aucune dépendance ou fichier Airflow. L'orchestration reste GitHub Actions |
| 7 | dbt (prévu décembre) | ✅ **Réalisé en avance** — écart doc | `dbt/` : 5 modèles (stg_companies, stg_daily_prices, mart_daily_prices, mart_adjusted_daily_prices, mart_price_performance), 18 tests, 1 seed (fractionnement Sonatel 10:1 au 2026-10-26). `dbt parse` OK (dbt 1.13 / postgres 1.11). Commits `1255f8e`, `c22716d` |
| 8 | dbt en production | ⚠️ Écart / risque | Vues dans le schéma `brvm_dbt_dev` (cible `dev`) exposées à `anon` via `database/migrations/20261114_*.sql` et `20261121_*.sql`. dbt absent de `requirements.txt` et du CI : un nouveau fractionnement exige un `dbt seed` manuel. Version dbt non épinglée |
| 9 | Fiches par symbole | ✅ Confirmé | `dashboard/app/actions/[symbol]/page.tsx`, `StockHistoryChart.tsx` ; variations ajustées des fractionnements via RPC `get_stock_performance_5_obs` et `get_stock_adjusted_history` (`aa9a0c1`, `41a373d`, `a0cb5f6`) |
| 10 | Fondamentaux | 🟡 Partiel — écart doc | Implémentés côté dashboard (`fondamentaux-preview/page.tsx`, `services/fundamental*.ts`), formules BPA, PER, P/B, rendement, ROE, marge nette, dette/fonds propres, croissances ; dénominateurs nuls ou négatifs → `null` (`fundamental-calculation.ts`). **Mais** : page « preview », réservée au seul propriétaire (UUID en dur `OWNER_ID`) ; tables et RLS non versionnées ; aucun pipeline d'alimentation des états financiers dans le dépôt (saisie manuelle supposée) |
| 11 | Authentification | 🟡 Partiel — écart doc | Supabase Auth : `/connexion`, `/mot-de-passe`, `/auth/recuperation`, `LogoutButton` (2026-10-23). Pas de `proxy`/middleware de rafraîchissement de session (un commentaire dans `lib/supabase/server.ts` l'annonce « à l'étape suivante »). Pas d'inscription : mono-utilisateur |
| 12 | Couverture 47–48 sociétés | ⚠️ Écart | Code : 48 attendues (`EXPECTED_PRICES = 48`, `fffd011`). README : « 47 listed companies ». Couverture réelle en base non vérifiable |
| 13 | Indices (Composite, BRVM 30, Prestige, Principal) | ⚠️ Écart | Le code collecte **12 indices** (principaux, sectoriels, rendement global) ; la doc et le README n'en citent que 4 |
| 14 | Secteurs | ⚠️ Écart | `company_repository.py` insère toutes les sociétés avec `sector_id = 1` en dur. Le README annonce un domaine « sectors » |
| 15 | `sql/schema.sql`, `sql/seed.sql` | ❌ Écart majeur | Fichiers présents mais vides (0 ligne) |
| 16 | Variables d'environnement | ⚠️ Écart | `.env.example` vide ; variables réellement utilisées : `BRVM_BASE_URL`, `BRVM_MARKET_URL`, `DATABASE_HOST/PORT/NAME/USER/PASSWORD`, `DBT_ENV_SECRET_DATABASE_PASSWORD`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Aucun secret trouvé dans le dépôt |
| 17 | Répertoire `services/` | ⚠️ Écart | Contient uniquement un `__init__.py` vide ; la logique est dans `collector/` et `database/` |
| 18 | Dashboard V1 « six pages » | ✅ Confirmé (+) | Vue d'ensemble, Actions, Indices, Activité, Historique, À propos + Analyse fondamentale, connexion, mot de passe. Rafraîchissement ISR toutes les heures (`revalidate = 3600`) |
| 19 | Production accessible | ❌ Écart majeur | `302 → vercel.com/login` sur `/` et `/about` (constaté le 2026-11-30) |
| 20 | Lien « Analyse fondamentale » | ⚠️ Écart UX | Visible dans le menu pour tous, mais renvoie vers la connexion puis une 404 pour tout autre utilisateur que le propriétaire |
| 21 | Métadonnées du site | ⚠️ Écart | `app/layout.tsx` : titre « Create Next App » (gabarit par défaut) |
| 22 | Historiques avancés, scoring, prédictif | ❌ Non commencés | Aucun code correspondant ; conforme à la roadmap |
| 23 | Pack documentaire multi-IA | ⚠️ Non fusionné | Racine sans `CLAUDE.md`/`AGENTS.md`/`docs/*.md`. Attention : `dashboard/AGENTS.md` et `dashboard/CLAUDE.md` existent déjà (règles Next.js générées par `next dev`) et ne doivent pas être écrasés |

---

## 3. Contrôles exécutés (hors production)

Toutes les commandes ont tourné sur une copie locale du commit `23a9ddb`, sans accès à Supabase.

| Commande | Résultat | Commentaire |
|---|---|---|
| `python -m compileall collector config database models utils main.py` (Python 3.13) | ✅ OK | Syntaxe valide |
| `npm ci` (Node 22, npm 10.9) | ❌ Échec | Lockfile désynchronisé : `@emnapi/runtime@1.11.3` et `@emnapi/core@1.11.3` manquants. À confirmer avec la version npm utilisée par Vercel |
| `npm install` (dans une copie) | ✅ OK | |
| `npm run lint` | ❌ 2 erreurs | `react-hooks/static-components` : composant `Navigation` créé pendant le rendu dans `components/dashboard/DashboardSidebar.tsx` (l. 69, utilisé l. 132 et 187) |
| `tsc --noEmit` après génération des types Next | ✅ OK | Avant `next build`, `LayoutProps` est inconnu (normal, type généré) |
| `next build` | ⚠️ Partiel | Compilation et TypeScript OK. Échec au pré-rendu de `/actions` faute d'accès à Supabase (attendu : les pages lisent la base au build). Polices Google neutralisées dans la copie, faute d'accès réseau |
| `dbt parse` | ✅ OK | 5 modèles, 18 tests, 1 seed, 2 sources |
| Tests Python (pytest) | — | Aucun test automatisé n'existe |
| `dbt test`, collecte, migrations | Non exécutés | Nécessitent la base de production : non autorisé |

---

## 4. Prochain lot proposé (priorisé, à valider)

Chaque point = une branche, une revue, aucune action en production sans accord.

1. **P0 — Rendre la production publique** *(action Vercel par toi, sans code)* : désactiver la protection de déploiement sur l'environnement de production, ou vérifier le domaine public réellement utilisé.
2. **P0 — Fusionner le pack documentaire** sur une branche `docs/collaboration-multi-ia`, mis à jour avec ce rapport (statut, décisions, journal), sans toucher `dashboard/AGENTS.md` ni `dashboard/CLAUDE.md`.
3. **P1 — Versionner le schéma** : exporter le schéma Supabase actuel (`supabase db dump --schema-only` ou `pg_dump -s`, tables + RLS + fonctions) dans `sql/schema.sql` ou dans des migrations datées ; remplir `.env.example` avec les noms de variables uniquement.
4. **P1 — Tests de non-régression du collecteur** : fixtures HTML figées + tests pytest des parseurs et des règles de l'importeur (comptages, dates, doublons, séance périmée), exécutés en CI sans base.
5. **P1 — CI de qualité dashboard** : corriger les 2 erreurs de lint, resynchroniser `package-lock.json`, ajouter un workflow lint + typecheck sur les pull requests.
6. **P2 — Industrialiser dbt** : épingler `dbt-postgres`, introduire une cible `prod` (schéma dédié), exécuter `dbt seed/run/test` après la collecte dans le workflow, puis migrer les fonctions RPC vers ce schéma.
7. **P2 — Corrections fonctionnelles mineures** : métadonnées du site, lien « Analyse fondamentale » masqué aux non-propriétaires, `OWNER_ID` en variable d'environnement, README aligné (48 sociétés, 12 indices, Docker, dbt, fondamentaux privés).
8. **À trancher** : Airflow reste-t-il pertinent alors que GitHub Actions + Docker + dbt couvrent le besoin actuel ? Faut-il un référentiel des secteurs avant l'analytics historique ?

**Recommandation :** lancer 1 et 2 immédiatement, puis 3 et 4 avant toute nouvelle fonctionnalité (scoring, historique avancé), car ce sont eux qui sécurisent le travail à plusieurs agents.

---

## 5. Limites de cet audit

- Base Supabase non inspectée : nombre de sociétés réellement couvertes, fraîcheur des données, contenu des tables financières, politiques RLS et état réel de `brvm_dbt_dev` non vérifiés.
- Historique des exécutions GitHub Actions non consulté.
- Contenu de la production non visible (protection Vercel).
- Parseurs non testés sur le HTML BRVM actuel (aucune fixture, pas de collecte déclenchée).
