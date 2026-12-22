# C2-NICHT-GELESEN P4 (22.12.2026) — migration I166c livrée en paquet (ordre COORD2 03:32Z : « je les pose en staging puis en prod »)

**Quoi** : la proposition I166c du 19.12 (dossier `migration/`), posée sur la branche `c2/nicht-gelesen-p4-1221` (empilée sur P3) :
- `supabase/migrations/20261219506321_n3_prognose_ist_ist_felder.sql` : trois colonnes NULLABLES de `n3_prognose_ist`
  (`ist_art`, `regel_version`, `quellen`), ajout seul, contraintes CHECK, rejouable (`if not exists`) ; aucun GRANT/REVOKE, RLS inchangée ;
- `supabase/rollback/20261219506321_n3_prognose_ist_ist_felder_inverse.sql` : refuse (55000) tant qu'une ligne porte une valeur, sinon retire ;
- banc `src/__tests__/c2-besoins-i166c-1219/prognose-ist-felder-pglite.test.js` (patchs 0001 + 0002 tels quels) ;
- `vertretung-pglite.test.js` : + le nom dans NACH (le patch 0001 ne s'applique plus sur h81 : ligne refaite à la main, même place triée).

**Pourquoi** (recensement, mention n° 112) : le lecteur V2 `ansicht/prognose134/prognoseEcht.js` demande `ist_art, regel_version,
quellen` ; sans la migration, PostgREST répond 400 42703 et le Wochenplan affiche « n3_prognose_ist: gelesen · ist_art,
regel_version, quellen: nicht gelesen ».

**Pas de clé** : une migration additive n'a pas d'interrupteur côté client ; le lecteur lit déjà ces colonnes. Rückweg = l'inverse.
Les colonnes restent vides tant que `n3_prognose_ist_merken` ne les remplit pas (geste compte 1) : le lecteur dit alors honnêtement
ce qui n'est pas défini — aucun faux chiffre.

**Preuves** :
- banc PGlite i166c 6/6 UTC et Berlin (pose, repose, contraintes 23514, droits identiques avant/après, lecteur à travers la RLS) ;
- prognose134 + c2-prevision-glossaire + migrationen-versionen-eindeutig verts ; c2-nach-vollstaendig : 2 rouges ALSO sur h81
  (20261221090000_klassen_nachtrag_1219 absent de NACH), rien de neuf ;
- `vertretung-pglite` : hors suite (scripts/pglite-ausschluss-1219.json, NON PROUVÉ) — non lançable ici ;
- app montée (monde PGlite construit depuis supabase/migrations, GF /plan 1280 UTC) : sans la migration 400 42703 sur
  /rest/v1/n3_prognose_ist et la mention ci-dessus ; avec : 0 requête en échec, la mention part (27 → 26), 0 mention nouvelle.

**Pose (COORD2)** : migration seule, dans l'ordre des versions ; pas de valeur à poser dans app_config.
