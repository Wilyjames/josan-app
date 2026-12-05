# Lot « Mein digitaler Zwilling » — clé `zwilling:mein_zwilling_1205` (R17, 05.12)

Demande : M10 → M40 (05.12 09:37Z, 09:38Z), mission M3 → R17 11:25Z, arbitrages M3 11:40Z, GO App.jsx M3 11:43Z.
Branche `m10/mein-zwilling-1205` @ **5269569b33**. Elle contient la prod **train21 2a6dfe85c4** exacte, fusionnée par merge.
- d6ab2bc750 — le lot (sur train20 c64e02ad4e) ;
- 5b850fb88a — réépinglage seul de `_patchStand` sur train20 ;
- 9066558f27 — fusion de la prod train21 2a6dfe85c4 (merge). Deux conflits :
  - la liste NACH de vertretung-pglite : union des deux listes, triée, sans doublon (169) ;
  - la ligne `app` de `_patchStand` : celle de la prod est reprise.
  Le reste est l'arbre automatique. App.jsx ne diffère de la prod que par les 2 lignes du lot, l.719 et 6129, aux mêmes numéros ;
- 5269569b33 — réépinglage seul de `App.basisSha256` sur train21 (`ca1f37a2…` → `882776010e77…`), commentaire « Mein digitaler Zwilling (05.12, GO M3) : l.719, 6129 ». `_patchStand` : **« gesetzt », 0 fehler**.

> **EN COURS (05.12 ~13:30Z) — tête d45d943ebc, pas encore prête.** La passe UTC sur 5269569b33 a trouvé des rouges causés par le lot ; ils sont corrigés dans d45d943ebc :
> - h-ma-naht ① : un Mitarbeiter reçoit 42501, clé ou pas (garde du module avant la clé) ;
> - feuille sous la couche design ;
> - registres repository, styles et basis-pglite.
>
> md5 de la migration : 5dda2701b2af2864492a4c7b1ad6027e. App.jsx (garde app-kopplung, l.719) attend l'arbitrage de M3 (couche _patchStand ou non).

Clé **serveur et client**. AUS (absente, « aus », toute autre valeur, module éteint) = l'app d'hier.

## Ce que fait le lot
- **Serveur** — `supabase/migrations/20261205112300_tagesbericht_mein_zwilling.sql` : une fonction, `public.tagesbericht_mein_zwilling_lesen() returns jsonb`.
  - Elle est `stable security definer`, avec `search_path ''`. Les droits : revoke public/anon, grant authenticated/service_role.
  - Sous AUS : 55000 avant toute lecture. Module éteint, anonyme, sans profil ou inactif : 42501.
  - Fonctions du jour : `tagesbericht_auftrag_traeger`, haupt ou remplaçant désigné par D1.
  - **Schritte** : étapes ouvertes de ces fonctions, **sans paie ni geld**. L'exclusion passe par le juge `netz_schutz_klasse_von` (Ablauf parent compris) et par les lignes de `netz_schutz_klassen`.
  - **Aufträge** : `tagesbericht_auftrag_sicht` (G1).
  - **Signale** : signaux actifs de mes fonctions, sans Lohn (`tagesbericht_vorrat_ist_lohn`) ni paie/geld.
  - **Vertretung** : qui je remplace sur 14 jours, avec le nom affiché du titulaire ; qui me remplace (rang, nom affiché, « heute »).
  - Aucune table de paie n'est lue, rien n'est écrit.
  - Inverse : `supabase/rollback/20261205112300_tagesbericht_mein_zwilling_inverse.sql` (55000 tant que la clé est an).
  - md5 des corps : migration `bf59a17e44555a5ac58721b6426cc43a`, inverse `1efe4904e7c4ee7c249653a7f50d6478`.
- **Client** :
  - `tagesbericht/schalter.js` : `meinZwillingAn()`, la vue `mein_zwilling` pour tout profil Büro (Leitung comprise), l'entrée « Mein digitaler Zwilling » après « Mein Tagesbericht », le bit 32 de la repeinte ;
  - `repository.js` : `meinZwillingLesen()` ;
  - `components/MeinZwilling.jsx` : 4 cartes, ou un état vide propre ; un échec de lecture affiche « nicht gelesen », jamais une liste vide. Les gestes sont ceux d'aujourd'hui (weitergeben, übernehmen) ;
  - CSS en fin de `styles/tagesbericht.js`.
- **App.jsx** (GO M3 11:43Z) : deux ajouts **en fin de ligne**, 22520 lignes gardées.
  - l.719 : `import MeinZwilling …` statique, sans chunk lazy neuf ;
  - l.6129 : `{view==="mein_zwilling"&&<MeinZwilling/>}`.
- **Registres** : manifest-abweichungen (20261205112300), ETAT-CIBLE.json/.md, NACH de vertretung-pglite, fiche `docs/schalter/zwilling-mein-zwilling-1205.md`.

## Conditions du GO App.jsx (M3 11:43Z) — tenues
- **140 assets** : build factice D70 sur la tête 5269569b33, les 4 `VITE_SUPABASE_*` à des valeurs factices ; `dist/assets` = 140, `MAX_ASSETS = 140` dans sw.js.
  - Le grep de dist/ ne trouve aucune URL de projet ni aucune clé. Le seul motif `eyJ…` est un en-tête JWE constant de la lib sharepoint, déjà présent avant.
  - Rien de dist/ n'est commité.
- **Sous AUS, ni RPC ni effet au chargement du module** :
  - le module MeinZwilling n'exécute rien à l'import ;
  - la lecture ne part que d'un `useEffect` du composant monté, et le composant n'est monté que si `view==="mein_zwilling"` ;
  - sous AUS, cette vue n'est ni dans le menu ni dans la navigation (banc client ①).
- **Réépinglage séparé** : commits 5b850fb88a (sur train20) puis 5269569b33 (sur train21), `App.basisSha256` seul, `nr` 22520 inchangé. `_patchStand` : **« gesetzt », 0 fehler**.

## Bancs neufs
- `src/__tests__/m10-mein-zwilling-1205/mein-zwilling-pglite.test.js` (**10**) :
  - droits par rôle : titulaire présent ou absent, remplaçant que D1 désigne (mercredi figé), remplaçant qui ne porte pas, sans fonction (Mitarbeiter, GF, Statistiker), anon, inactif, sans profil, module éteint ;
  - paie/geld exclus (étape, Ablauf, signal) ;
  - propriétés de la fonction, rien d'écrit ;
  - **⑦ aucune table de paie lue** : analyse statique du corps, puis le même appel avec toutes les tables de paie renommées (transaction annulée), qui donne la même réponse ;
  - l'inverse ;
  - `MZ_ROT=1` (sans la migration) : rouge.
- `src/modules/tagesbericht/__tests__/mein-zwilling-1205.test.jsx` (**11**) : menu, navigation et repeinte sous AUS = hier ; sous AN, l'entrée Büro ; l'écran ; l'état vide ; l'échec.
- `src/__tests__/m10-mein-zwilling-1205/mein-zwilling-browser.test.js` (**13**, Chromium) :
  - 3 profils × 390/1280 × clair/sombre : pas de débord, au plus 2 graisses par carte, bord ≥ 8 px, contraste ≥ 4.5, pas de héros ;
  - les gestes, cliqués pour de vrai.
- Captures : `captures-mein-zwilling/` (12 png, échelle 2, données inventées), regardées.

## Bancs rejoués (`--maxWorkers=1`, flock, UTC puis Berlin)
BANCS_A_REMPLIR

## Liste de recouvrement
- Fichiers communs avec d'autres lots du jour : `src/legacy/App.jsx` (l.719, 6129), `tagesbericht/schalter.js`, `styles/tagesbericht.js` (bloc en fin), `_patchStand.js`, manifest-abweichungen.json, ETAT-CIBLE.json/.md, vertretung-pglite.test.js (NACH).
- Une fusion qui touche App.jsx fera bouger `basisSha256`. Il faudra alors réépingler, sans toucher aux couches.

## Clés à allumer après la pose
- `zwilling:mein_zwilling_1205` = `an` (avec `tagesbericht:modul` an ; `tagesbericht:ablauf`, `tagesbericht:auftrag`, `tagesbericht:vertretung` règlent leurs cartes). GO M3 et accord de la propriétaire :
  `update public.app_config set value = value || '{"zwilling:mein_zwilling_1205":"an"}'::jsonb where key = 'read_from';`
- Retour : `update public.app_config set value = value - 'zwilling:mein_zwilling_1205' where key = 'read_from';`

## Reste à faire (hors lot, arbitrage M3 11:40Z)
- **App Mitarbeiter** (src/ma) : rien dans ce lot. M3 le dit à la propriétaire.

Relecture : **M11** (à la place de RC, M3 13:09Z), puis revue renforcée des droits par M3.
