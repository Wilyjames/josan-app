# I146g · von_profil « chefin » écrit en dur par la Selbstständigkeit : VRAI défaut (trace), proposition 506322

Base : `reprise/pose-1218-n-essai` @ 345b7076f0. **Proposition à C1, NON appliquée par c2.** Aucune porte de droits n'est redéfinie : seule la valeur écrite change.

## Constat
`zwilling_selbststaendigkeit_setzen` (`20261219650000_selbst_recht_1219.sql:115-117`) écrit `von_profil = 'chefin'` en dur dans `zwilling_regler_verlauf`.

## Effet mesuré
- **Lecture** : `zwilling_regler_lesen` renvoie les 40 dernières lignes de `zwilling_regler_verlauf`, `art 'autonomie'` comprise, avec `von_profil`. Sa dernière définition est `20261217200000_fix_profile_sicht.sql:59`.
- **Affichage** : quatre écrans montrent `profilName(von_profil)`, donc `DROLE_LABEL` : `etape7/ReglerSeite.jsx:505`, `reglerPremium/UebersichtVerlaufPremium.jsx:99`, `conceptReste/ReglerReste.jsx:66`, `components/VerteilungRegler.jsx:457`.
- **Droits** : aucune règle de droits ne lit `von_profil`. Le grep des migrations ne trouve que des écritures et ce `select` d'affichage, et côté client seul l'affichage le lit. Le défaut ne trompe donc **aucune porte**.
- **Clé `fix:selbst_recht_1219` AUS** (l'état actuel) : seule la chefin passe la porte, donc « chefin » est juste. **Aujourd'hui, aucun effet.**
- **Clé AN** : un Administrator, ou tout porteur de `sonder.zwilling_selbst_einstellen` (l'Einsatzleitung si on lui donne le droit), qui stoppe est journalisé « chefin ». Le journal du Regler affiche alors « Geschäftsführung » pour un acte qu'elle n'a pas fait. **C'est une trace fausse (audit).** Prouvé en pglite par la contre-épreuve ⓪ et par ④.
- **Pour comparaison** : `zwilling_regler_soll_setzen`, dans la même migration (650000:286/300), écrit bien `v_wer = zwilling_regler_leitung(ich)`.

## Correctif proposé (`von-profil-506322.patch`, 4 fichiers)
- `supabase/migrations/20261219506322_von_profil_selbst_1219.sql` : un trigger BEFORE INSERT sur `zwilling_regler_verlauf`.
  - Il ne s'applique qu'aux lignes de `_setzen` : `art 'autonomie'`, `ziel 'bereich:%'`, `von_profil 'chefin'`, `von` non nul.
  - Il écrit `coalesce(zwilling_regler_leitung(von), zwilling_konto_profile(von)[1], 'chefin')`.
  - **Pourquoi un trigger** : 506322 passe AVANT 650000. Un corps de `_setzen` redéfini ici serait écrasé par 650000 ; un trigger ne l'est pas. De plus, aucune porte n'est touchée.
  - La fonction est révoquée pour public, anon et authenticated.
- `supabase/rollback/20261219506322_von_profil_selbst_1219_inverse.sql` : retire le trigger et la fonction. Aucune donnée n'est réécrite.
- `src/modules/tagesbericht/__tests__/vertretung-pglite.test.js` : 506322 ajoutée dans NACH, à sa place dans le tri (entre 503600 et 510000).
- `src/__tests__/c2-von-profil-1219/von-profil-selbst-pglite.test.js` : le banc de preuve.

## Preuve (patch appliqué, monde PGlite avec toutes les migrations)
`von-profil-selbst-pglite` : 5/5 en UTC et en Europe/Berlin, grep vide ; sous `paie-garde.wache.mjs` : « [wache] 272 lectures, 0 paie ».
- ⓪ sans le trigger, clé AN, l'Administrator stoppe : le journal écrit « chefin » (le défaut) ;
- ① clé AUS : la chefin donne « chefin » (identique) et le master est refusé (42501, comme avant) ;
- ② clé AN : master donne « master », chefin donne « chefin », l'Einsatzleitung porteuse du droit donne « einsatzleiter » ;
- ③ hors du périmètre, rien ne change : `art 'frist'` et `ziel 'schutz:'` gardent « chefin » ; `pg_get_functiondef` de `_setzen`, `_lesen` et `zwilling_selbst_darf` est identique avant et après la migration ;
- ④ après l'inverse, le trigger et la fonction sont absents et le défaut revient.

Avec le patch appliqué :
- `vertretung-pglite` 24/24 et `selbst-recht-d1-pglite` 5/5, en UTC et en Berlin ;
- les 38 bancs qui énumèrent les migrations ou les inverses passent en UTC. Un seul est rouge, `rollen-recht-1219` : c'est le rouge prognoseEcht déjà corrigé sur `reprise/c2-seul-rouges-droits-1219`, sans lien avec ce patch.

## Appliquer (COMPTE 1)
`git apply docs/plan-1217/compte2/besoins/I146g/von-profil-506322/von-profil-506322.patch`
