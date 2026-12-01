# Passage de relais initial
Mission : lire la documentation, inspecter le dépôt existant en lecture seule. Relever branche, commit, arborescence, dépendances, workflows, schéma et fonctionnalités réellement implémentées. Vérifier Docker/Airflow/dbt, fondamentaux, auth et couverture sociétés. Produire tableau documenté : confirmé / écart / non vérifiable, avec chemins de fichiers et preuves. Proposer un prochain lot priorisé, sans modification avant validation.

Après chaque session : agent, branche, commit, changements, tests, décisions, blocages, prochaine action et fichiers à lire.

## Relais au 2026-12-01 (Claude)
Audit réalisé : lire `docs/AUDIT_2026-11-30_claude.md` et `docs/PROJECT_STATUS.md` avant toute tâche. La documentation antérieure sous-estimait l'avancement (Docker, dbt, fondamentaux et authentification sont présents). Prochaines tâches, une branche chacune : (1) vérifier la collecte du 30/11 ; (2) versionner le schéma Supabase (tables, RLS, fonctions) ; (3) tests pytest du collecteur sur pages HTML enregistrées ; (4) corriger le lint et resynchroniser `package-lock.json`. Ne pas modifier `dashboard/AGENTS.md` ni `dashboard/CLAUDE.md`, générés par Next.js.
