# `planung:nur_schreiben_plan` — A16 · K05.22 : seul le droit schreiben.plan écrit le plan côté serveur (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["planung:nur_schreiben_plan"]` = « an ». Absente = l'accès d'aujourd'hui. Serveur : `supabase/migrations/20261113433610_a16_plan_nur_schreiben_plan.sql` (`plan_nur_schreiben_plan_an`, `plan_schreiben_plan_ok`, greffe de l'enveloppe `plan_woche_schreiben`, policies d'écriture des six tables du plan).

**Profil** : Disposition/Einsatzleitung (schreiben.plan); Teamleiter, Kraftstoff, Fuhrpark, Material, LN (nur ihre Spalten).

**Ce que fait la clé** : AN : `plan_woche_schreiben` refuse (42501 « Keine Berechtigung, den Wochenplan zu schreiben ») un appelant `plan.write` SANS `schreiben.plan` dont la semaine change hors de SES colonnes (LN : rn, jour 3/5 ; Material : m) ; les policies REST des six tables exigent schreiben.plan (UPDATE : aussi schreiben.ln / schreiben.material). Le Papierkorb du plan suit la même porte.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'planung:nur_schreiben_plan' where key = 'read_from';`. Complet : rejouer 20261112431130, puis 431170 et 432890 (voir l'en-tête).

**Banc** : `src/__tests__/t42-sql/a16-plan-nur-schreiben-plan-pglite.test.js`, `src/__tests__/app-audit-ln/ln-papier-haken-r9-pglite.test.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
