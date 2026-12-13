# F2B — Leitstand, Fristen serveur, simulateur, objectifs, 5e boucle (13.12)

Branche `z1/f2b-leitstand-1213`, fusionnée avec `origin/z1/zwilling-fusion-1213` (J3 compris, merge 5221968e72).
App.jsx, AssistentFrage.jsx, `src/modules/lohn/**` : aucune ligne de ma part. Aucune clé allumée, rien appliqué nulle part.

## 1. Fristen lues côté serveur — migration `20261213700000_zwilling_f2b_leitstand.sql` (préfixe unique dans la fusion, postérieur à 600100)
- Aides (service_role seul) : `zwilling_frist_wirkt_num/int`, `zwilling_frist_netz_palier`, `zwilling_frist_waechter_tage`. Clé `zwilling:fristen_wirken_1213` éteinte, Frist absente, autre unité ou ≤ 0 → **la valeur d'hier**.
- 11 greffes d'une ligne : délai d'étape (`netz_motor_vorgang_oeffnen`), paliers Erinnerung/Vertretung/Leitung/GF (`netz_motor_ticken`), `aufgabe_eskalation_soll` (24 h + texte), `bestaetigung_erinnern` et `…_einsatzplanung_erinnern` (stufe 1/2), waechter TÜV/Führerschein et leurs 60 j (`_fz_*`).
- **Rouge trouvé et corrigé** : greffées à la pose, elles cassaient 37 tests gardiens dans 23 fichiers (corps épinglés à l'octet/md5). Correction 3957007792 : les greffes passent derrière un **geste explicite** `zwilling_f2b_anwenden()` (GF/chefin, clé allumée, sinon 55000/42501) et `zwilling_f2b_zurueck()`. À la pose, chaque corps = hier à l'octet. Ordre : clé, puis geste ; retour : geste retour, puis clé (fiches mises à jour).
- Inverse `supabase/rollback/…_inverse.sql` : retire chaque greffe (rend le corps précédent, celui de J3 compris), n'efface rien.

## 2. Simulateur commun
- Serveur : `zwilling_szenario_rechnen` connaît `ausfall_personal`, `plan`, `ablauf_ausfall`, `fahrgemeinschaft` (greffe avant le `raise` final, **corps de J3 gardé tel quel**, `baustelle_stopp` non refait) ; bornes serveur ; `speichern` : ces sortes en Übung seulement (0A000 sinon). CHECK `art` élargi (J3 inclus).
- Client (`simulator.js`) : `simulierenGemeinsam` (profil serveur, repli local si erreur), **Machbarkeit** et **Einstellung testen** branchés ; écran Vergleich A/B en premium.

## 3. Objectifs sans source → mesurés (`quellenF2b.js`)
diagnose (même erreur ≥ 2 jours), schalter_fiche (clé « an » sans fiche ou sans retour, index `fichenIndex.json` + `--pruefen`), ausser_lv, schaden (pannes ouvertes ; **Arbeitsunfälle non lus**), Unterkunft anpassung + leer, wirtschaft, miete, fahrt_person. **AU reste non lue** (seule ligne d'`OHNE_QUELLE`). Aucun nom dans les faits.

## 4. 5e boucle et effets croisés (`lernen.js`, `ReglerF2b.jsx`)
Prévision hebdo écrite une fois (`zwilling_prognose_schreiben`, table RLS), comparée à l'Ist sur 4 semaines : biais, facteur par glied (0,5–1,5), Soll proposé (médiane). Effets croisés = taux de transmission **mesurés** vers les glieder aval (plus de chiffres statiques). Onglet Glieder en premium (kit D1).

## Bancs (UTC puis Europe/Berlin)
| Banc | UTC | Berlin |
|---|---|---|
| f2b pglite + unitaires + schirm + J3 pglite + vertretung-pglite (6 fichiers) | 89/89 | 89/89 |
| 23 fichiers gardiens PGlite, avant fusion, sans / avec ma migration | 5 rouges / **les mêmes 5** | — |
| 23 fichiers gardiens sur l'arbre fusionné, avec ma migration | — | 4 rouges (234 verts), tous déjà rouges à la base |

Les 5 rouges sont déjà rouges sans ma migration (netz-echt-schutz F3, netz-motor-2 ⓪, a16c/g6 inverse-gardes, netz-geld-stufe1) : pas de mon fait, non touchés.
`vertretung-pglite` : liste NACH + 700000 (convention du dépôt, ajout trié).

## Captures
`docs/z1-rapports/captures-f2b-leitstand-1213/` — Glieder, Vergleich, Regelkreis Fuhrpark/Master à 2560/1920/1440/390, clair et sombre ; états vide et erreur. Aucune erreur console, aucun débordement.

## Reste
- Mettre en marche : clé `zwilling:fristen_wirken_1213` et/ou `zwilling:leitstand_voll_1213`, puis `select zwilling_f2b_anwenden()` (décision GF, non faite ici).
- Lint : erreurs react-refresh préexistantes (NetzStufe, ReglerVoll, Teile.jsx D1).
