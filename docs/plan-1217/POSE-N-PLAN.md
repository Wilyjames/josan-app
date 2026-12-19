# POSE-N-PLAN — préparation de la pose n (lecture seule, rien en base)

Fenêtre B, 19.12.2026, sur ordre de COORD (08:34Z). Essai `reprise/pose-1218-n-essai` @ 3bacf4b2ad ; prod `43a3f1851e` (les lots C et D n'ont pas de migration : l'arbre des migrations de la prod est celui de caa573cb95).
Aucune base touchée, aucune migration appliquée. Outils : `scripts/migrations-pose-n/audit.mjs` (lecture git) et `--rejouer` (PGlite en mémoire, chaîne entière, 1639 migrations), plus des contrôles `git ls-tree`.

## ① Migrations de l'essai absentes de la prod (après 20261218540100), dans l'ordre de pose

Base prod = l'arbre `supabase/migrations` de la prod caa573cb95, qui s'arrête à **20261218540100**, comme le dit COORD. Toutes ses migrations sont identiques à l'octet dans l'essai (blobs comparés).
Attention : `supabase/baseline/manifest-produktion.json` est en retard. Il s'arrête à 20261218160000, donc l'audit compte 39 « nouvelles » ; les 14 premières (170000 → 540100) sont déjà dans la prod.

**25 migrations à poser** ; horodatages uniques et triés ; 0 nom contenant « lohn » (aucune migration de paie dans la pose, donc aucun contenu à masquer) ; inverse `supabase/rollback/<M>_inverse.sql` présent pour les 25.

| # | Migration | Inverse | NACH | SANS_AUCH (g6) | ETAT-CIBLE (read_from) | tabellen_klassen | Rejeu PGlite (fonctions changées · défauts) |
|---|---|---|---|---|---|---|---|
| 1 | `20261218540200_v2_dossier_vorpruefung.sql` | ✓ | ✓ | redéfinit zwilling_entscheidung_entscheiden | ✓ v2audit:g7_vorpruefung_1218 | ✓ zwilling_entscheidung_vorpruefungen | 4 · — |
| 2 | `20261218540300_v2_ticks_datum_sicher.sql` | ✓ | ✓ | redéfinit v2_ereignisse_r10_ticken, v2_befund_l2_ticken | — (ne lit pas read_from) | — (aucune table neuve) | 4 · — |
| 3 | `20261218550000_v2_dossier_zweiter.sql` | ✓ | ✓ | — (ne redéfinit aucune fonction d'avant) | ✓ v2audit:k1_zweiter_1218 | ✓ zwilling_entscheidung_zweite | 5 · — |
| 4 | `20261218560000_fix_403_rest.sql` | ✓ | ✓ | — (ne redéfinit aucune fonction d'avant) | ✓ fix:403_rest_1218 | — (aucune table neuve) | 9 · — |
| 5 | `20261218570000_v2_dossier_zweiter_entscheider.sql` | ✓ | ✓ | redéfinit zwilling_entscheidung_zweiter_setzen | — (ne lit pas read_from) | — (aucune table neuve) | 1 · — |
| 6 | `20261218580000_selbst_rueckgaengig_version.sql` | ✓ | ✓ | — (ne redéfinit aucune fonction d'avant) | — (ne lit pas read_from) | — (aucune table neuve) | 1 · — |
| 7 | `20261218581000_vernetzung_rueckgaengig_reservieren.sql` | ✓ | ✓ | — (ne redéfinit aucune fonction d'avant) | — (ne lit pas read_from) | — (aucune table neuve) | 2 · — |
| 8 | `20261218590000_v2_dossier_zwei_tabs.sql` | ✓ | ✓ | redéfinit zwilling_entscheidung_entscheiden | ✓ fix:v2_dossier_zwei_tabs_1218 | ✓ zwilling_entscheidung_reservierung | 3 · — |
| 9 | `20261218595000_v2_dossier_grund.sql` | ✓ | ✓ | redéfinit v2_dossier_verbotene_schluessel | ✓ v2audit:g6_wohnort_1218 | — (aucune table neuve) | 1 · — |
| 10 | `20261218595100_v2_r10_schicht_offen_schliessen.sql` | ✓ | ✓ | redéfinit v2_ereignisse_r10_ticken | — (ne lit pas read_from) | — (aucune table neuve) | 1 · — |
| 11 | `20261218595200_v2_l2_konflikt_gedeckt.sql` | ✓ | ✓ | redéfinit v2_befund_l2_ticken | — (ne lit pas read_from) | — (aucune table neuve) | 1 · — |
| 12 | `20261218595300_v2_ueberwachung_puls_gruppen.sql` | ✓ | ✓ | redéfinit zwilling_ueberwachung_stand | — (ne lit pas read_from) | — (aucune table neuve) | 1 · — |
| 13 | `20261218595400_v2_signal_marken_serverzeit.sql` | ✓ | ✓ | ⚠ absente (redéfinit v2_signal_marken_vorwaerts) — indice seulement, g6-inverse tranche | — (ne lit pas read_from) | — (aucune table neuve) | 1 · — |
| 14 | `20261218595600_zwilling_ereignis_frist_vorwaerts.sql` | ✓ | ✓ | redéfinit zwilling_ereignis_melden | ✓ fix:ereignis_frist_vorwaerts_1219 | — (aucune table neuve) | 1 · — |
| 15 | `20261218600000_projekte_deckel.sql` | ✓ | ✓ | — (ne redéfinit aucune fonction d'avant) | — (ne lit pas read_from) | ✓ zwilling_projekte_deckel_vorher | 0 · — |
| 16 | `20261219503600_v2_chat_ereignis.sql` | ✓ | ✓ | redéfinit zwilling_ereignis_profile, zwilling_ereignis_titel | ✓ zwilling:chat_ereignis_1219<br>✓ zwilling:alt_rueckbau_1213 | — (aucune table neuve) | 3 · — |
| 17 | `20261219510000_exklusiv_ressource_a4.sql` | ✓ | ✓ | — (ne redéfinit aucune fonction d'avant) | ✓ fix:exklusiv_ressource_1219 | — (aucune table neuve) | 4 · — |
| 18 | `20261219540000_zwilling_fakt_fuer_mich.sql` | ✓ | ✓ | redéfinit zwilling_fakten_lesen | — (ne lit pas read_from) | — (aucune table neuve) | 1 · — |
| 19 | `20261219550000_kv_a10_nk_leeres_objekt.sql` | ✓ | ✓ | — (ne redéfinit aucune fonction d'avant) | — (ne lit pas read_from) | — (aucune table neuve) | 1 · — |
| 20 | `20261219610000_rollen_recht_1219.sql` | ✓ | ✓ | — (ne redéfinit aucune fonction d'avant) | — (ne lit pas read_from) | — (aucune table neuve) | 0 · — |
| 21 | `20261219620000_zwilling_vertretung_bis.sql` | ✓ | ✓ | — (ne redéfinit aucune fonction d'avant) | — (ne lit pas read_from) | — (aucune table neuve) | 1 · — |
| 22 | `20261219640000_v2_kein_40001.sql` | ✓ | ✓ | redéfinit zwilling_entscheidung_entscheiden, zwilling_selbststaendigkeit_zuruecknehmen, zwilling_entscheidung_reservieren | — (ne lit pas read_from) | — (aucune table neuve) | 3 · — |
| 23 | `20261219650000_selbst_recht_1219.sql` | ✓ | ✓ | redéfinit zwilling_selbststaendigkeit_lesen, zwilling_selbststaendigkeit_setzen, zwilling_selbststaendigkeit_zuruecknehmen, v2_selbst_faelle, zwilling_regler_soll_setzen | ✓ fix:selbst_recht_1219 | — (aucune table neuve) | 7 · — |
| 24 | `20261219660000_selbst_eigene_1219.sql` | ✓ | ✓ | redéfinit zwilling_selbst_stufe_mit, zwilling_autonomie_stufen, zwilling_selbst_vorschau | ✓ fix:selbst_eigene_1219 | — (aucune table neuve) | 4 · — |
| 25 | `20261219670000_selbst_stopp_deckel_1219.sql` | ✓ | ✓ | redéfinit zwilling_selbst_stufe_mit, zwilling_autonomie_stufen, zwilling_selbst_vorschau, vernetzung_stufe | ✓ fix:selbst_stopp_deckel_1219 | — (aucune table neuve) | 5 · — |

Contrôles globaux : audit 0 défaut, 0 à trancher ; rejeu PGlite : chaque inverse rend toutes les fonctions changées à leur état d'avant, et ne touche rien d'autre (0 défaut).
Point réglé (décision 4) : **20261218595400_v2_signal_marken_serverzeit.sql** redéfinit `v2_signal_marken_vorwaerts()` (né en 170000) sans être dans SANS_AUCH. L'audit donne cela comme un indice, et c'est g6-inverse-gardes qui tranche. Le rejeu PGlite prouve que l'inverse rend le corps d'avant (0 défaut). À confirmer par g6 avant la pose, ou à ajouter à SANS_AUCH (propriétaire V2).

## Décisions de COORD (19.12, 08:38Z)

1. Les 85 « Empfehlung an » sont à ALLUMER. Ordre du Chef : « toutes les clés allumées après vérification du CSS, sauf ce qui est interdit ». Condition pour chacune : sa ligne de vérification CSS/Chromium doit être **verte sur l'essai avant l'allumage**. Statut : « ALLUMER (Chef, sous vérif CSS) ».
2. Les clés sans fiche ni décision passent chez **DOSSIER**, qui écrit la fiche et l'Empfehlung. Ensuite, même règle (vérif CSS verte, puis allumage).
3. **Restent AUS** (interdit) : Projekte (dont `fix:projekte_kein_falsches_gruen_1219`, prod 43a3f1851e, le Chef l'allume), la paie, R3 (zwilling_suite, ergebnis*, krise_voll, vergleich_tranche, ecran_stadt, ecran_vergleich), ecran_modi, szenarien, steuerung, krise, events_factures, fristen_fragil, et les 2 « Empfehlung aus ». Cet interdit prime sur toute autre ligne de ce document, paquets compris.
4. 20261218595400 et SANS_AUCH : **réglé** (COORD 08:51Z). V2 a prouvé qu'elle n'a pas besoin de SANS_AUCH : g6 10/10 en UTC et en Berlin sur l'essai 7f29601cca, et `v2_signal_marken_vorwaerts()` est née hors de la liste des 34.
6. (COORD 09:16Z) `dokumente:blob` reste « nachzug » et `kv.spiegel_fehler_alarm` reste « ein » : ce sont des valeurs de MODE ; poser « an » les éteindrait. `fix:ma_suche_ersatz_1218` reste AUS (clé de repli : n'allumer que si la palette casse).
7. (COORD 09:21Z, revue SELBST) **Retirées d'ALLUMER, restent AUS** (« hôte interdit R3/Steuerung ») : `concept:v2_ecran_choix_1219`, `concept:v2_inverse_1219`, `concept:v2_inverse_reel_1219`, `concept:v2_audit_reste_1219`, `concept:v2_ressourcen_1219`, `concept:v2_fristen_echt_1219`, `concept:v2_ziel_haus_1219`, `concept:v2_abwaegung_rang_1219`, `concept:v2_vergleich_1219`, `concept:v2_bestaetigung_verantwortlich_1219`, `concept:v2_pilot_1218`, `concept:v2_pilot_1219`, `concept:v2_pilot_p3_1219`, `concept:v2_pilot_profil_1219`. Les clés pilot* sont dans l'écran Zwilling-Steuerung, et « steuerung » est interdit ; bestaetigung_verantwortlich a pour hôte Krise/Szenarien.
8. `fix:v2_wochen_montag_1218` (à trancher par l'hôte) : **RETIRÉE**. Constat dans le code (essai 3bacf4b2ad) : « Strategie 30/90 » = `StrategieEcht` (`src/modules/v2/ansicht/zwilling/V2Zwilling.jsx` l.176), ancre `v2.szenarien.strategie`, montée seulement par la question « strategie » de `SzenarienInhalt` (l.259, l.277-301, sous `v2SzenarienAn`). L'hôte `concept:v2_zwilling_echt_1218` ne la rend nulle part hors Szenarien ; `wochenMontagFixAn` n'est lu que par `zwilling/echt.js` (l.106), qui calcule cette stratégie.
9. `planspiel:baustellen_1218` : « an » (titre de projet en lecture seule, pour les profils qui lisent déjà les projets, aucune clé projekte_*), **après** la correction de forme de PLANSPIEL-3 (642a3deca1).
10. **Script d'allumage** : il exclut explicitement `dokumente:blob`, `kv.spiegel_fehler_alarm` et `fix:ma_suche_ersatz_1218`, et pose toujours la chaîne `"an"` (jamais true, ni 1, ni "AN").
11. **Fiches** : chaque clé ALLUMER sans ligne « Empfehlung » reçoit « Empfehlung: an (COORD, 19.12, paquet allumage) ». SELBST écrit ses 9 (9c87a97b49, posé) ; B écrit les autres (voir la liste en fin de document).
5. `supabase/baseline/manifest-produktion.json` en retard : à régénérer **par son script, au moment de la pose**, pas avant.

## ② CLES-APRES-POSE-N consolidé

Ordre : staging → prod → smoke ; valeur = la chaîne "an". **Projekte reste AUS** (le Chef l'allume) : `concept:v2_projekte_deckel_1219`, `planspiel:innen_projekte_1218`, et toute clé « projekte ».
Les décisions de COORD (CLES-APRES-POSE-N.md, lu sur le bus @ 5bd32d4bd5) priment. La colonne « fiche » donne l'**Empfehlung** de la fiche `docs/schalter/*.md` de l'essai. Les clés déjà "an" en prod (CLES-AN-PROD.txt, 08:07Z) sont exclues.

### Paquets imposés par COORD (inchangés, dans l'ordre)


#### SELBST (relevé COORD 06:14Z, PROD-CLES-0602)
- Contrôle préalable en prod après les migrations : role_permissions 'sonder.zwilling_selbst_einstellen' = administrator + geschaeftsfuehrung (aujourd'hui 0, saat de 650000).
- Paquet 1 : fix:selbst_stopp_deckel_1219 (670000), fix:selbst_recht_1219 (650000), ensemble.
- Paquet 2 : fix:selbst_eigene_1219 (660000).
- Paquet 3 : fix:selbst_geld_zeile_1219 (autopilot:geld_1214 reste aus), fix:ziele_soll_1219.
- Plus tard : fix:vertretung_ende_1219, après la porte QUELLEN et la relecture SELBST.
- Absentes en prod, avec la pose n : fix:selbst_rueckgaengig_1218 (580000), perf:start_schlank_1218, perf:planspiel_vorladen_1219.
- Déjà "an" : concept:v2_ecran_selbst_1217, concept:v2_selbst_faelle_1217, fix:leser_akteur_1218.

#### PLANSPIEL intérieurs (PLANSPIEL-3, 06:15Z)
- Ordre : planspiel:innen_ansicht_1218 + innen_<domaine>, puis fix:planspiel_null_1218, puis fix:planspiel_innen_form_1219.
- Condition : HOTFIX PLANSPIEL (keine_fakezahlen, à la source) en prod et AN AVANT tout intérieur.

#### MA (MZ, 06:27Z)
- ma:heute_block_1219 + ma:heute_karte (les deux "an") : bloc Heute / Nächste Schicht dans l app MA allégée. Après la pose n ; vérification Chromium MA en prod.

#### V2 · B-21 sans code en prod (V2, 07:20Z, relevé sur la prod 1ec2cda549)
Ces 9 clés n'ont AUCUNE ligne de code en prod 1ec2cda549 : `git grep` dans src, hors __tests__ et hors .json, rend 0 fichier. Elles arrivent avec la pose n (essai ca52029794). Les allumer avant n'aurait aucun effet.
B-21 (reprise/c2-b21-1219@a323c31add) les juge ALLUMER, sur l'essai. Après la pose n, les allumer ensemble, après R2, puis repasser klick-r2 et le banc visuel V2.
- concept:v2_audit_reste_1219
- concept:v2_audit_10_4_suite_1219
- concept:v2_audit_18_20_1219
- fix:v2_a53_rueckweg_1219
- fix:v2_quellen_zustaendig_1219
- fix:v2_signal_was_text_1219
- fix:v2_nutzen_bilanz_1219
- concept:v2_ecran_nutzen_1219 : un écran, vérification Chromium GF/Administrator en prod
- v2audit:g7_vorpruefung_1218
Restent AUS, quoi que dise B-21 (COORD) : concept:v2_ecran_vergleich_1217 et concept:v2_ecran_stadt_1217 (R3), concept:v2_events_factures_1219, concept:v2_fristen_fragil_1219.
Présentes en prod, en R2b (moteurs côté serveur, même nom de clé au serveur, hors du banc DOM) : concept:v2_befund_l2_1218, concept:v2_ereignisse_r10_1218.

#### ROUGES (08:05Z)
- fix:planspiel_einstellen_erhalten_1219 ("an") : l'onglet « Einstellen » du Planspiel garde la ligne ouverte quand la fiche se redessine (fin des clics perdus d'app-pruefen ④). Branche reprise/rouges-einstellen-tempo-1219 @ 18936d092c (posée par B). Après la pose n ; contrôle : app-pruefen 1440, ohneBlock = 0.
- Rappel (HOTFIX PLANSPIEL 4ce58c5a4b, pas la pose n) : fix:planspiel_laufend_null_1219 avec fix:planspiel_null_1218 ; fix:planspiel_probe_fest_1219 (lignes fermées au catalogue → grises).

#### V2LageVoll (SELBST, 08:00Z, reprise/selbst-lage-voll-1219 @076aec87bc)
- fix:lage_voll_datum_1219 + fix:lage_voll_c1_1219 : à allumer ENSEMBLE AVEC concept:v2_ecran_lage_voll_1218 (aujourd'hui "aus" en prod), pas avant (sans l'écran, aucun effet).
- Tâche liée à cet allumage : retirer l'entrée `GEERBT` V2LageVoll du banc `c2-regles-ecran-1219` (I158), comme le dit besoins/n1-stand/LISEZ-MOI-02.md l.56. Sinon le banc reste rouge une fois la clé AN.
- Hors clé (décision COORD) : les autres hunks de a131179421 restent tels quels ; sous AUS, ils ne touchent qu'une Lage non lue.


### Ajouts depuis la rédaction de CLES-APRES-POSE-N (lots posés sur l'essai après 08:05Z)

| clé | lot | à allumer avec | vérification |
|---|---|---|---|
| `fix:v2_fahrer_echt_1219` | R09 (RACCORD, fae50f4bb0) | — | aucun écran neuf ; banc fahrer-echt-r09 9/9 |
| `concept:v2_prognose_echt_1219` | I166b (RACCORD, 69f71ea64d) | — | hôte dans l'écran Zeit (V2ZeitBand) : banc prognose-host-1219 20/20 ; vérification visuelle : voir la fiche |
| `fix:v2_ueberwachung_datum_1219` | I163d (RACCORD, 56c0ca6bb7) | — | banc ueberwachung-datum.chromium 4/4 (sha AUS dans la fiche) |
| `fix:planspiel_einstellen_erhalten_1219` | ROUGES 18936d092c | — | app-pruefen 1440, ohneBlock = 0 (déjà dans CLES-APRES-POSE-N) |

La clé du hotfix UUID (`fix:v2_namen_verdikt_1219`) existe déjà ; son état en prod reste celui que COORD a fixé.

### Table complète : 190 clés avec une fiche neuve ou modifiée dans l'essai et AUS en prod

Décompte : RESTE AUS 27 · JAMAIS « an » 2 · ALLUMER 160 · DOSSIER 1.
Statuts : « ALLUMER (COORD · paquet) » = paquet de COORD ; « ALLUMER (Chef, sous vérif CSS) » = Empfehlung an de la fiche, à allumer une fois sa vérification verte sur l'essai ; « DOSSIER » = fiche à écrire ; « RESTE AUS » = interdit (décision 3). La colonne « bus » dit où la clé est citée.

| statut | clé | fiche | à allumer avec | vérification CSS / Chromium (ligne de la fiche) | bus |
|---|---|---|---|---|---|
| RESTE AUS (COORD 08:38, interdit) | `concept:v2_ergebnis_echt_1219` | concept-v2-ergebnis-echt-1219.md | — | — | POSE-N-LISTE:AUS, RALLUMAGE-V2-1219, RALLUMAGE-V2-1219:restent aus |
| JAMAIS « an » (valeur de mode, COORD 09:16Z) | `dokumente:blob` | dokumente-blob.md (Empfehlung Wert „nachzu) | — | — | — |
| JAMAIS « an » (valeur de mode, COORD 09:16Z) | `kv.spiegel_fehler_alarm` | kv-spiegel-fehler-alarm.md (Empfehlung Wert „ein“ b) | — | — | — |
| ALLUMER (COORD · PLANSPIEL intérieurs, innen_<domaine>) | `planspiel:innen_antraege_1218` | planspiel-innen-antraege-1218.md | — | — | — |
| ALLUMER (COORD · PLANSPIEL intérieurs, innen_<domaine>) | `planspiel:innen_baustelle_1218` | planspiel-innen-baustelle-1218.md | — | — | — |
| ALLUMER (COORD · PLANSPIEL intérieurs, innen_<domaine>) | `planspiel:innen_berichte_1218` | planspiel-innen-berichte-1218.md | — | — | — |
| ALLUMER (COORD · PLANSPIEL intérieurs, innen_<domaine>) | `planspiel:innen_fahrgemeinschaft_1218` | planspiel-innen-fahrgemeinschaft-1218.md | — | — | — |
| ALLUMER (COORD · PLANSPIEL intérieurs, innen_<domaine>) | `planspiel:innen_finanzen_1218` | planspiel-innen-finanzen-1218.md | — | — | — |
| ALLUMER (COORD · PLANSPIEL intérieurs, innen_<domaine>) | `planspiel:innen_fuhrpark_1218` | planspiel-innen-fuhrpark-1218.md | — | — | — |
| ALLUMER (COORD · PLANSPIEL intérieurs, innen_<domaine>) | `planspiel:innen_kommunikation_1218` | planspiel-innen-kommunikation-1218.md | — | — | — |
| ALLUMER (COORD · PLANSPIEL intérieurs, innen_<domaine>) | `planspiel:innen_kraftstoff_1218` | planspiel-innen-kraftstoff-1218.md | — | — | — |
| ALLUMER (COORD · PLANSPIEL intérieurs, innen_<domaine>) | `planspiel:innen_material_1218` | planspiel-innen-material-1218.md | — | — | — |
| ALLUMER (COORD · PLANSPIEL intérieurs, innen_<domaine>) | `planspiel:innen_mitarbeiter_1218` | planspiel-innen-mitarbeiter-1218.md | — | — | — |
| ALLUMER (COORD · PLANSPIEL intérieurs, innen_<domaine>) | `planspiel:innen_profile_1218` | planspiel-innen-profile-1218.md | — | — | — |
| ALLUMER (COORD · PLANSPIEL intérieurs, innen_<domaine>) | `planspiel:innen_qm_1218` | planspiel-innen-qm-1218.md | — | — | — |
| ALLUMER (COORD · PLANSPIEL intérieurs, innen_<domaine>) | `planspiel:innen_quellen_1218` | planspiel-innen-quellen-1218.md | — | — | — |
| ALLUMER (COORD · PLANSPIEL intérieurs, innen_<domaine>) | `planspiel:innen_unterkunft_1218` | planspiel-innen-unterkunft-1218.md | — | — | — |
| ALLUMER (COORD · PLANSPIEL intérieurs, innen_<domaine>) | `planspiel:innen_verwaltung_1218` | planspiel-innen-verwaltung-1218.md | — | — | — |
| ALLUMER (COORD · PLANSPIEL intérieurs, innen_<domaine>) | `planspiel:innen_wochenplan_1218` | planspiel-innen-wochenplan-1218.md | — | — | — |
| ALLUMER (COORD · PLANSPIEL intérieurs, innen_<domaine>) | `planspiel:innen_zwilling_1218` | planspiel-innen-zwilling-1218.md | — | — | — |
| DOSSIER (fiche + Empfehlung à écrire, puis même règle) | `planspiel:quartier_autopilot_1218` | planspiel-montagen-1218.md (Empfehlung (`planspiel:) | `concept:v2_echte_daten_1217` `concept:v2_quellen_1218` `planspiel:innen_ansicht_1218` | src/modules/planspiel1215/host/__tests__/montagen-browser-1218.test.js (5, Chromium ; captures avec RELEVES=) ; | — |
| ALLUMER (COORD · MA) | `ma:heute_block_1219` | ma-heute-block-1219.md (Empfehlung an) | — | - Chromium MA 390 et 1280, clair et sombre : scripts/ma-heute-block-1219/chromium.mjs. | CLES-APRES-POSE-N, POSE-N-LISTE, POSE-N-LISTE:AUS |
| ALLUMER (COORD · PLANSPIEL intérieurs) | `fix:planspiel_innen_form_1219` | fix-planspiel-innen-form-1219.md | — | **Pourquoi** : mesure LIVRAISON-COMPLETE §B (PLANSPIEL-3, 19.12, scripts/planspiel-1219/visuel-390.mjs --innen), intérieurs AN, au télépho | CLES-APRES-POSE-N, RESTE-POSE-N, einstellung_VERDICTS-CLES-PLANSPIEL:AUS, einstellung_VERDICTS-CLES-PLANSPIEL |
| ALLUMER (COORD · PLANSPIEL intérieurs) | `fix:planspiel_null_1218` | fix-planspiel-null-1218.md | — | — | CLES-APRES-POSE-N, POSE-N-LISTE, POSE-N-LISTE:rouge, einstellung_VERDICTS-CLES-PLANSPIEL:AUS, einstellung_VERDICTS-CLES-PLANSPIEL |
| ALLUMER (COORD · PLANSPIEL intérieurs) | `planspiel:innen_ansicht_1218` | planspiel-innen-ansicht-1218.md | — | - **Entrer dans un élément** (docs/planspiel-1215/plan/p6-seite.js, innenAuf) : un clic ou une touche Entrée sur un bâtiment ou une mais | CLES-APRES-POSE-N, POSE-N-LISTE:AUS, POSE-N-LISTE, einstellung_VERDICTS-CLES-PLANSPIEL |
| ALLUMER (COORD · ROUGES) | `fix:planspiel_einstellen_erhalten_1219` | fix-planspiel-einstellen-erhalten-1219.md (Empfehlung an) | — | **Relevé** (ROUGES 19.12, app-pruefen 1440 sur l'essai 1872d2782d, tournée instrumentée) : app-pruefung ④ « sans fiche » — un clic sur une | CLES-APRES-POSE-N:vert |
| ALLUMER (COORD · ROUGES) | `fix:planspiel_probe_fest_1219` | fix-planspiel-probe-fest-1219.md (Empfehlung an) | — | **Relevé** (PLANSPIEL-3, app-pruefung ④, prod 3da90656fb, 1440, fiche org.sinne) : 4 lignes s'ouvraient comme réglables sans aucune | CLES-APRES-POSE-N, POSE-N-LISTE:rouge |
| ALLUMER (COORD · SELBST) | `fix:selbst_eigene_1219` | fix-selbst-eigene-1219.md (Empfehlung an) | — | — | CLES-APRES-POSE-N, POSE-N-LISTE:AUS |
| ALLUMER (COORD · SELBST) | `fix:selbst_geld_zeile_1219` | fix-selbst-geld-zeile-1219.md (Empfehlung an) | — | * src/modules/v2/ansicht/selbst/__tests__/selbst-faelle-1217-chromium.test.js « AUDIT-SELBST D3 » (390 et 1280). | CLES-APRES-POSE-N:reste aus, POSE-N-LISTE:AUS |
| ALLUMER (COORD · SELBST) | `fix:selbst_recht_1219` | fix-selbst-recht-1219.md (Empfehlung an) | — | — | CLES-APRES-POSE-N:ensemble, POSE-N-LISTE:AUS |
| ALLUMER (COORD · SELBST) | `fix:selbst_rueckgaengig_1218` | fix-selbst-rueckgaengig-1218.md (Empfehlung an) | — | — | CLES-APRES-POSE-N |
| ALLUMER (COORD · SELBST) | `fix:selbst_stopp_deckel_1219` | fix-selbst-stopp-deckel-1219.md (Empfehlung an) | — | — | CLES-APRES-POSE-N:ensemble |
| ALLUMER (COORD · SELBST) | `fix:vertretung_ende_1219` | fix-vertretung-ende-1219.md (Empfehlung an) | — | — | CLES-APRES-POSE-N:vert, POSE-N-LISTE:vert |
| ALLUMER (COORD · SELBST) | `fix:ziele_soll_1219` | fix-ziele-soll-1219.md (Empfehlung an) | — | — | CLES-APRES-POSE-N:reste aus, POSE-N-LISTE:AUS |
| ALLUMER (COORD · SELBST) | `perf:planspiel_vorladen_1219` | perf-planspiel-vorladen-1219.md (Empfehlung an) | `concept:planspiel_1215` | — | CLES-APRES-POSE-N, POSE-N-LISTE:AUS, POSE-N-LISTE |
| ALLUMER (COORD · SELBST) | `perf:start_schlank_1218` | perf-start-schlank-1218.md (Empfehlung an) | — | — | CLES-APRES-POSE-N, POSE-N-LISTE |
| ALLUMER (COORD · V2 · B-21 sans code en prod) | `concept:v2_audit_10_4_suite_1219` | concept-v2-audit-10-4-suite-1219.md (Empfehlung an) | `concept:v2_audit_10_4_1219` `concept:v2_ecran_mz_1217` | — | CLES-APRES-POSE-N |
| ALLUMER (COORD · V2 · B-21 sans code en prod) | `concept:v2_audit_18_20_1219` | concept-v2-audit-18-20-1219.md (Empfehlung an) | — | — | CLES-APRES-POSE-N, POSE-N-LISTE, compte2_ALLUMAGE-POSE-N-C2, compte2_ALLUMAGE-POSE-N-C2:allumer |
| RESTE AUS (hôte interdit R3/Steuerung, COORD 09:21Z) | `concept:v2_audit_reste_1219` | concept-v2-audit-reste-1219.md (Empfehlung an) | — | — | CLES-APRES-POSE-N, POSE-N-LISTE:AUS, compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (COORD · V2 · B-21 sans code en prod) | `concept:v2_ecran_nutzen_1219` | concept-v2-ecran-nutzen-1219.md (Empfehlung an) | `concept:v2_pilot_1219` `concept:v2_messen_1219` `concept:v2_niveau4_1219` | — | CLES-APRES-POSE-N, compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (COORD · V2 · B-21 sans code en prod) | `fix:v2_a53_rueckweg_1219` | fix-v2-a53-rueckweg-1219.md (Empfehlung an) | — | — | CLES-APRES-POSE-N, POSE-N-LISTE:AUS, POSE-N-LISTE:vert, POSE-N-LISTE |
| ALLUMER (COORD · V2 · B-21 sans code en prod) | `fix:v2_nutzen_bilanz_1219` | fix-v2-nutzen-bilanz-1219.md (Empfehlung an) | `concept:v2_ecran_nutzen_1219` | — | CLES-APRES-POSE-N |
| ALLUMER (COORD · V2 · B-21 sans code en prod) | `fix:v2_quellen_zustaendig_1219` | fix-v2-quellen-zustaendig-1219.md (Empfehlung an) | — | — | CLES-APRES-POSE-N, POSE-N-LISTE:AUS |
| ALLUMER (COORD · V2 · B-21 sans code en prod) | `fix:v2_signal_was_text_1219` | fix-v2-signal-was-text-1219.md | — | — | CLES-APRES-POSE-N, POSE-N-LISTE |
| ALLUMER (COORD · V2 · B-21 sans code en prod) | `v2audit:g7_vorpruefung_1218` | v2audit-g7-vorpruefung-1218.md (Empfehlung an) | `concept:v2_dossier_1218` | — | CLES-APRES-POSE-N |
| ALLUMER (COORD · V2LageVoll) | `fix:lage_voll_c1_1219` | fix-lage-voll-c1-1219.md | `concept:v2_ecran_lage_voll_1218` | — | CLES-APRES-POSE-N:à allumer |
| ALLUMER (COORD · V2LageVoll) | `fix:lage_voll_datum_1219` | fix-lage-voll-datum-1219.md | — | — | CLES-APRES-POSE-N:à allumer |
| RESTE AUS (hôte interdit R3/Steuerung, COORD 09:21Z) | `concept:v2_abwaegung_rang_1219` | concept-v2-abwaegung-rang-1219.md (Empfehlung an) | `concept:v2_ecran_choix_1219` `concept:v2_inverse_reel_1219` | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_antwort_1219` | concept-v2-antwort-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_arbeit_1219` | concept-v2-arbeit-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_audit_04_05_1219` | concept-v2-audit-04-05-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_audit_10_4_1219` | concept-v2-audit-10-4-1219.md (Empfehlung an) | `concept:v2_ecran_mz_1217` | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_audit_12_1219` | concept-v2-audit-12-1219.md (Empfehlung an) | — | — | POSE-N-LISTE, compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_audit_14_15_1219` | concept-v2-audit-14-15-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_audit11_1219` | concept-v2-audit11-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_audit54_1219` | concept-v2-audit54-1219.md (Empfehlung an) | — | — | — |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_auftrag_ein_fakt_1219` | concept-v2-auftrag-ein-fakt-1219.md (Empfehlung an) | — | — | POSE-N-LISTE |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_autonomie_1216` | concept-v2-autonomie-1216.md (Empfehlung an) | — | — | — |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_banc_croise_1219` | concept-v2-banc-croise-1219.md (Empfehlung an) | `concept:v2_ziel_haus_1219` `concept:v2_echte_daten_1217` | — | POSE-N-LISTE:AUS |
| RESTE AUS (hôte interdit R3/Steuerung, COORD 09:21Z) | `concept:v2_bestaetigung_verantwortlich_1219` | concept-v2-bestaetigung-verantwortlich-1219.md (Empfehlung an) | — | — | POSE-N-LISTE, compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_bildschirme_1219` | concept-v2-bildschirme-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_chiffres_1219` | concept-v2-chiffres-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| RESTE AUS (hôte interdit R3/Steuerung, COORD 09:21Z) | `concept:v2_ecran_choix_1219` | concept-v2-ecran-choix-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| RESTE AUS (COORD 08:38, interdit) | `concept:v2_ecran_krise_1217` | concept-v2-ecran-krise-1217.md (Empfehlung an) | — | — | POSE-N-LISTE:VERT, compte2_ALLUMAGE-POSE-N-C2, einstellung_VERDICTS-CLES-V2:ROUGE |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_ecran_tafel_1219` | concept-v2-ecran-tafel-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_ecran_zeit_1219` | concept-v2-ecran-zeit-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_ecran_zeit_schnitt_1219` | concept-v2-ecran-zeit-schnitt-1219.md (Empfehlung an) | — | **Banc** : src/modules/v2/ansicht/zeit/__tests__/zeit-schnitt-1219.test.jsx (UTC + Europe/Berlin) ; Chromium 390 et 1280 : | — |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_einheit_doppelt_echt_1219` | concept-v2-einheit-doppelt-echt-1219.md (Empfehlung an) | `concept:v2_echte_daten_1217` | — | — |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_entscheidung_anlegen_1219` | concept-v2-entscheidung-anlegen-1219.md (Empfehlung an) | — | - src/modules/v2/ansicht/entscheidung/__tests__/entscheidung-anlegen-a2-chromium.test.js : Chromium 390 et 1280, réseau | POSE-N-LISTE |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_equipe_1219` | concept-v2-equipe-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_exposition_echt_1219` | concept-v2-exposition-echt-1219.md (Empfehlung an) | `concept:v2_echte_daten_1217` | — | — |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_fahrzeug_weg_echt_1219` | concept-v2-fahrzeug-weg-echt-1219.md (Empfehlung an) | `concept:v2_echte_daten_1217` | — | — |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_faisable_1219` | concept-v2-faisable-1219.md (Empfehlung an) | — | — | POSE-N-LISTE:AUS, compte2_ALLUMAGE-POSE-N-C2 |
| RESTE AUS (hôte interdit R3/Steuerung, COORD 09:21Z) | `concept:v2_fristen_echt_1219` | concept-v2-fristen-echt-1219.md (Empfehlung an) | `concept:v2_echte_daten_1217` | — | — |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_glossar_1219` | concept-v2-glossar-1219.md (Empfehlung an) | — | - src/modules/v2/ansicht/glossar/__tests__/glossar-a30-chromium.test.js : la Lage complète dans Chromium, 390 et 1280, | POSE-N-LISTE |
| RESTE AUS (hôte interdit R3/Steuerung, COORD 09:21Z) | `concept:v2_inverse_1219` | concept-v2-inverse-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| RESTE AUS (hôte interdit R3/Steuerung, COORD 09:21Z) | `concept:v2_inverse_reel_1219` | concept-v2-inverse-reel-1219.md (Empfehlung an) | `concept:v2_echte_daten_1217` | — | compte2_ALLUMAGE-POSE-N-C2 |
| RESTE AUS (COORD 08:38, interdit) | `concept:v2_krise_voll_1218` | concept-v2-krise-voll-1218.md (Empfehlung an) | `concept:v2_ecran_krise_1217` | — | CLES-V2-ETEINTES-INCIDENT-1219, RALLUMAGE-V2-1219, compte2_ALLUMAGE-POSE-N-C2, einstellung_VERDICTS-CLES-V2:ALLUMER |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_lage_umfang_1218` | concept-v2-lage-umfang-1218.md (Empfehlung an) | `concept:v2_ecran_lage_voll_1218` | **Bancs** : src/modules/v2/ansicht/umfang/__tests__/lage-umfang-1218.test.jsx et lage-umfang-1218-chromium.test.js. | — |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_liste_karte_1219` | concept-v2-liste-karte-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_ma_optionen_1219` | concept-v2-ma-optionen-1219.md (Empfehlung an) | `concept:v2_ecran_terrain_1217` | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_maxalter_1219` | concept-v2-maxalter-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_messen_1219` | concept-v2-messen-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_modell_ebenen_1219` | concept-v2-modell-ebenen-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_neuberechnen_1219` | concept-v2-neuberechnen-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2, compte2_ALLUMAGE-POSE-N-C2:vert |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_niveau4_1219` | concept-v2-niveau4-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_parallel_1218` | concept-v2-parallel-1218.md (Empfehlung an) | `concept:v2_echte_daten_1217` | — | — |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_perf_1219` | concept-v2-perf-1219.md (Empfehlung an) | — | — | POSE-N-LISTE:AUS |
| RESTE AUS (hôte interdit R3/Steuerung, COORD 09:21Z) | `concept:v2_pilot_1218` | concept-v2-pilot-1218.md (Empfehlung an) | `concept:v2_pilot_1219` `concept:v2_echte_daten_1217` `concept:v2_vergleich_1219` | — | — |
| RESTE AUS (hôte interdit R3/Steuerung, COORD 09:21Z) | `concept:v2_pilot_1219` | concept-v2-pilot-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| RESTE AUS (hôte interdit R3/Steuerung, COORD 09:21Z) | `concept:v2_pilot_p3_1219` | concept-v2-pilot-p3-1219.md (Empfehlung an) | `concept:v2_pilot_1218` | — | — |
| RESTE AUS (hôte interdit R3/Steuerung, COORD 09:21Z) | `concept:v2_pilot_profil_1219` | concept-v2-pilot-profil-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_population_1219` | concept-v2-population-1219.md (Empfehlung an) | `concept:v2_pilot_profil_1219` | — | POSE-N-LISTE, compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_prognose_echt_1219` | concept-v2-prognose-echt-1219.md (Empfehlung an) | `concept:v2_echte_daten_1217` | — | — |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_rechnungen_bezahlt_echt_1219` | concept-v2-rechnungen-bezahlt-echt-1219.md (Empfehlung an) | `concept:v2_rechnungen_echt_1219` | — | — |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_rechnungen_echt_1219` | concept-v2-rechnungen-echt-1219.md (Empfehlung an) | `concept:v2_echte_daten_1217` | — | RESTE-POSE-N |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_ressource_rueckkehr_1219` | concept-v2-ressource-rueckkehr-1219.md (Empfehlung an) | — | - Matériel : **1440 min (1 Tag)** après la fin du dernier jour prévu sur la Baustelle — source : concept 5 l. 309 et 7.8 l. 555 (contrôle et | compte2_ALLUMAGE-POSE-N-C2 |
| RESTE AUS (hôte interdit R3/Steuerung, COORD 09:21Z) | `concept:v2_ressourcen_1219` | concept-v2-ressourcen-1219.md (Empfehlung an) | `concept:v2_echte_daten_1217` | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_server_uhr_echt_1219` | concept-v2-server-uhr-echt-1219.md (Empfehlung an) | `concept:v2_echte_daten_1217` | — | — |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_signal_eintraege_1219` | concept-v2-signal-eintraege-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_signal_zyklus_1219` | concept-v2-signal-zyklus-1219.md (Empfehlung an) | `concept:v2_signal_zustaende_1218` | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_signale_alle_1218` | concept-v2-signale-alle-1218.md (Empfehlung an) | — | — | — |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_stammqualitaet_1219` | concept-v2-stammqualitaet-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_tausch_echt_1219` | concept-v2-tausch-echt-1219.md (Empfehlung an) | `concept:v2_echte_daten_1217` | — | — |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_teil_dossier_echt_1219` | concept-v2-teil-dossier-echt-1219.md (Empfehlung an) | `concept:v2_echte_daten_1217` | — | — |
| RESTE AUS (hôte interdit R3/Steuerung, COORD 09:21Z) | `concept:v2_vergleich_1219` | concept-v2-vergleich-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_versprechen_1219` | concept-v2-versprechen-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_verstehen_1219` | concept-v2-verstehen-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_vertraege_echt_1218` | concept-v2-vertraege-echt-1218.md (Empfehlung an) | `concept:v2_echte_daten_1217` | — | — |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_wahrheit06_1219` | concept-v2-wahrheit06-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_warum_1218` | concept-v2-warum-1218.md (Empfehlung an) | `concept:v2_echte_daten_1217` `fix:v2_sans_kopie_1219` | - Banc Chromium src/modules/v2/ansicht/warum/__tests__/warum-parcours-1218-chromium.test.js (vrais composants, une coque | CLES-V2-ETEINTES-INCIDENT-1219, RALLUMAGE-V2-1219, einstellung_VERDICTS-CLES-V2:ALLUMER |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_zeit_audit13_1219` | concept-v2-zeit-audit13-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_zeit_genau_1219` | concept-v2-zeit-genau-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_ziel_echt_1218` | concept-v2-ziel-echt-1218.md (Empfehlung an) | `concept:v2_ecran_steuerung_1218` | — | — |
| RESTE AUS (hôte interdit R3/Steuerung, COORD 09:21Z) | `concept:v2_ziel_haus_1219` | concept-v2-ziel-haus-1219.md (Empfehlung an) | `concept:v2_echte_daten_1217` `concept:v2_banc_croise_1219` | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_ziel_rahmen_1219` | concept-v2-ziel-rahmen-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_zugang_c1_1219` | concept-v2-zugang-c1-1219.md (Empfehlung an) | — | Écrans corrigés (banc chromium zugang-c1-1219-chromium.test.js, 390/1440, clair/sombre) : Lage voll (segments | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_zwei_tabs_c2_1219` | concept-v2-zwei-tabs-c2-1219.md (Empfehlung an) | `zwilling:chat_ereignis_1219` `zwilling:ein_zustand_1213` | Chromium réel, le VRAI chatEreignis.js servi par vite, serveur PGlite (arbre entier des migrations), 0 hôte réel. | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_zwilling_graphe_1219` | concept-v2-zwilling-graphe-1219.md (Empfehlung an) | `concept:v2_zwilling_reel_1219` | téléphone (banc chromium 390). | compte2_ALLUMAGE-POSE-N-C2:À allumer |
| ALLUMER (Chef, sous vérif CSS) | `concept:v2_zwilling_reel_1219` | concept-v2-zwilling-reel-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2, compte2_ALLUMAGE-POSE-N-C2:À allumer |
| ALLUMER (Chef, sous vérif CSS) | `fix:403_rest_1218` | fix-403-rest-1218.md (Empfehlung an) | — | — | — |
| ALLUMER (Chef, sous vérif CSS) | `fix:assistent_ma_abwesend_1219` | fix-assistent-ma-abwesend-1219.md (Empfehlung an) | — | — | — |
| ALLUMER (Chef, sous vérif CSS) | `fix:ausfuehrung_anzeige_1219` | fix-ausfuehrung-anzeige-1219.md (Empfehlung an) | `concept:v2_ausfuehrung_1218` `v2audit:g3_messung_1218` | — | POSE-N-LISTE |
| ALLUMER (Chef, sous vérif CSS) | `fix:bestaetigung_version_1219` | fix-bestaetigung-version-1219.md (Empfehlung an) | — | — | POSE-N-LISTE |
| ALLUMER (Chef, sous vérif CSS) | `fix:datum_anzeige_1219` | fix-datum-anzeige-1219.md (Empfehlung an) | — | — | POSE-N-LISTE |
| ALLUMER (Chef, sous vérif CSS) | `fix:ereignis_frist_vorwaerts_1219` | fix-ereignis-frist-vorwaerts-1219.md (Empfehlung an) | — | — | POSE-N-LISTE |
| ALLUMER (Chef, sous vérif CSS) | `fix:exklusiv_ressource_1219` | fix-exklusiv-ressource-1219.md (Empfehlung an) | — | — | POSE-N-LISTE:AUS, POSE-N-LISTE:rouge |
| ALLUMER (Chef, sous vérif CSS) | `fix:fuhrpark_gleichzeitig_1218` | fix-fuhrpark-gleichzeitig-1218.md (Empfehlung an) | — | — | — |
| ALLUMER (Chef, sous vérif CSS) | `fix:namen_ohne_id_1219` | fix-namen-ohne-id-1219.md (Empfehlung an) | — | — | POSE-N-LISTE, POSE-N-LISTE:AUS |
| ALLUMER (Chef, sous vérif CSS) | `fix:null_statt_0_1218` | fix-null-statt-0-1218.md (Empfehlung an) | — | — | POSE-N-LISTE |
| ALLUMER (Chef, sous vérif CSS) | `fix:pilot_kopie_wort_1219` | fix-pilot-kopie-wort-1219.md (Empfehlung an) | — | Rien d'autre ne change : pas de CSS, pas de donnée. Avec echte_daten AUS, l'écran est sur la copie : le texte d'hier reste vrai et reste. | — |
| ALLUMER (Chef, sous vérif CSS) | `fix:planspiel_gesten_null_1219` | fix-planspiel-gesten-null-1219.md (Empfehlung an) | — | **Pourquoi** : question de PLANSPIEL (vérif CSS de planspiel:ablauf_innen_1218) : l'intérieur d'un Ablauf affichait « 0 Gesten ». Le lecte | POSE-N-LISTE:AUS, POSE-N-LISTE, RESTE-POSE-N |
| ALLUMER (Chef, sous vérif CSS) | `fix:planspiel_namen_recht_1219` | fix-planspiel-namen-recht-1219.md (Empfehlung an) | `planspiel:ablauf_innen_1218` `planspiel:baustellen_1218` | — | POSE-N-LISTE |
| ALLUMER (Chef, sous vérif CSS) | `fix:quellen_widerspruch_1219` | fix-quellen-widerspruch-1219.md (Empfehlung an) | `concept:v2_echte_daten_1217` | **Bancs** : src/modules/v2/zeit/__tests__/a16-a20-quellen-1219.test.js (A20 ①–④) ; src/modules/v2/quellen/__tests__/widerspruch-lage-a42- | POSE-N-LISTE |
| ALLUMER (Chef, sous vérif CSS) | `fix:schluss_veraltet_1219` | fix-schluss-veraltet-1219.md (Empfehlung an) | — | — | POSE-N-LISTE |
| ALLUMER (Chef, sous vérif CSS) | `fix:sicht_reel_leser_1219` | fix-sicht-reel-leser-1219.md (Empfehlung an) | — | — | RESTE-POSE-N:AUS |
| ALLUMER (Chef, sous vérif CSS) | `fix:v2_aufenthalt_grenze_1219` | fix-v2-aufenthalt-grenze-1219.md (Empfehlung an) | — | — | — |
| ALLUMER (Chef, sous vérif CSS) | `fix:v2_bestaetigt_ungelesen_1219` | fix-v2-bestaetigt-ungelesen-1219.md (Empfehlung an) | `concept:v2_echte_daten_1217` | — | — |
| ALLUMER (Chef, sous vérif CSS) | `fix:v2_constats_repli_1219` | fix-v2-constats-repli-1219.md (Empfehlung an) | — | — | — |
| ALLUMER (Chef, sous vérif CSS) | `fix:v2_dossier_garde_1219` | fix-v2-dossier-garde-1219.md (Empfehlung an) | — | — | POSE-N-LISTE, POSE-N-LISTE:AUS |
| ALLUMER (Chef, sous vérif CSS) | `fix:v2_dossier_zwei_tabs_1218` | fix-v2-dossier-zwei-tabs-1218.md (Empfehlung an) | — | — | — |
| ALLUMER (Chef, sous vérif CSS) | `fix:v2_eskalation_katalog_1219` | fix-v2-eskalation-katalog-1219.md (Empfehlung an) | `concept:v2_signale_1218` | — | POSE-N-LISTE |
| ALLUMER (Chef, sous vérif CSS) | `fix:v2_fahrer_echt_1219` | fix-v2-fahrer-echt-1219.md (Empfehlung an) | — | — | — |
| ALLUMER (Chef, sous vérif CSS) | `fix:v2_fermeture_1219` | fix-v2-fermeture-1219.md (Empfehlung an) | — | — | POSE-N-LISTE |
| ALLUMER (Chef, sous vérif CSS) | `fix:v2_glossar_leer_1219` | fix-v2-glossar-leer-1219.md (Empfehlung an) | `concept:v2_glossar_1219` | — | — |
| ALLUMER (Chef, sous vérif CSS) | `fix:v2_inverse_sicht_1219` | fix-v2-inverse-sicht-1219.md (Empfehlung an) | `concept:v2_inverse_reel_1219` | est rendu tel quel (et l'Übung GF éventuelle, qui a sa propre porte). Rien d'autre ne change : pas de CSS, pas de texte, pas de donnée. | — |
| ALLUMER (Chef, sous vérif CSS) | `fix:v2_leitung_kennung_1219` | fix-v2-leitung-kennung-1219.md (Empfehlung an) | `concept:v2_ecran_terrain_1217` | - AN : les 15 profils du bureau et le Mitarbeiter, à 390 et à 1280. | POSE-N-LISTE, einstellung_VERDICTS-CLES-V2 |
| ALLUMER (Chef, sous vérif CSS) | `fix:v2_mz_rechte_ungelesen_1219` | fix-v2-mz-rechte-ungelesen-1219.md (Empfehlung an) | `concept:v2_echte_daten_1217` | Banc : src/__tests__/c2-i161g-1219/ (SSR et Chromium A61 ; UTC et Berlin ; arbre patché : I161G_STRENG=1). Rapport : | — |
| ALLUMER (Chef, sous vérif CSS) | `fix:v2_panne_je_fahrzeug_1219` | fix-v2-panne-je-fahrzeug-1219.md (Empfehlung an) | `fix:v2_signal_domaenen_1219` | — | — |
| ALLUMER (Chef, sous vérif CSS) | `fix:v2_sans_kopie_1219` | fix-v2-sans-kopie-1219.md (Empfehlung an) | — | src/__tests__/c2-sans-kopie-1219/sans-kopie-1219.test.js (Chromium, sans réseau) : echte_daten AN + données réelles | — |
| ALLUMER (Chef, sous vérif CSS) | `fix:v2_signal_domaenen_1219` | fix-v2-signal-domaenen-1219.md (Empfehlung an) | `concept:v2_signale_1218` `fix:v2_panne_je_fahrzeug_1219` | — | POSE-N-LISTE |
| ALLUMER (Chef, sous vérif CSS) | `fix:v2_sprache_1219` | fix-v2-sprache-1219.md (Empfehlung an) | — | — | — |
| ALLUMER (Chef, sous vérif CSS) | `fix:v2_tafel_quellen_frische_1219` | fix-v2-tafel-quellen-frische-1219.md (Empfehlung an) | `concept:v2_echte_daten_1217` | restent tels quels. Rien d'autre ne change : ni les valeurs, ni leur qualification, ni le CSS. La copie (echte_daten AUS) a un | — |
| ALLUMER (Chef, sous vérif CSS) | `fix:v2_ueberwachung_datum_1219` | fix-v2-ueberwachung-datum-1219.md (Empfehlung an) | — | d'avant (banc Chromium : même sha d5a6880a2cb28d0b, remesuré sur la tête fd4be69fb7 sans le correctif). Rien n'est écrit, aucune migration : | RESTE-POSE-N:AUS |
| RESTE AUS (hôte interdit R3/Steuerung, COORD 09:21Z ; Strategie 30/90 rendue dans Szenarien seulement) | `fix:v2_wochen_montag_1218` | fix-v2-wochen-montag-1218.md (Empfehlung an) | — | — | — |
| ALLUMER (Chef, sous vérif CSS) | `fix:v2_zyklus_traeger_1219` | fix-v2-zyklus-traeger-1219.md (Empfehlung an) | `concept:v2_signal_zyklus_1219` `fix:v2_eskalation_katalog_1219` | — | POSE-N-LISTE:AUS |
| ALLUMER (Chef, sous vérif CSS) | `fix:vernetzung_rueckgaengig_1218` | fix-vernetzung-rueckgaengig-1218.md (Empfehlung an) | — | — | — |
| ALLUMER (Chef, sous vérif CSS) | `fix:wochenplan_gleichzeitig_1218` | fix-wochenplan-gleichzeitig-1218.md (Empfehlung an) | — | — | — |
| ALLUMER (Chef, sous vérif CSS) | `hotfix:ecran_abwesend_1219` | hotfix-ecran-abwesend-1219.md (Empfehlung an) | — | — | — |
| ALLUMER (Chef, sous vérif CSS) | `hotfix:ecran_std_1219` | hotfix-ecran-std-1219.md (Empfehlung an) | — | — | — |
| ALLUMER (Chef, sous vérif CSS) | `ma:sicht_nur_ich_1219` | ma-sicht-nur-ich-1219.md (Empfehlung an) | — | Le banc Chromium scripts/c2-sicht-ma-hors-v2/sicht-ma-hors-v2.chromium.test.mjs pose un HOMONYME : une autre fiche, même | POSE-N-LISTE:AUS, POSE-N-LISTE |
| ALLUMER (Chef, sous vérif CSS) | `perf:mz_schnell_1218` | perf-mz-schnell-1218.md (Empfehlung an) | — | — | — |
| ALLUMER (Chef, sous vérif CSS) | `planspiel:ablauf_innen_1218` | planspiel-ablauf-innen-1218.md (Empfehlung an) | `planspiel:innen_ansicht_1218` | **Montage dans l'hôte** (PLANSPIEL, 19.12. ; host/innen.js, host/innenMotor.jsx, host/innenAnsichten.js) : « ablauf.<id 1217> » (la Li | POSE-N-LISTE:AUS, POSE-N-LISTE:rouge |
| ALLUMER (Chef, sous vérif CSS) | `planspiel:audit_1218` | planspiel-audit-1218.md (Empfehlung an) | `concept:planspiel_1215` | — | — |
| ALLUMER (Chef, sous vérif CSS) | `planspiel:baustellen_1218` | planspiel-baustellen-1218.md (Empfehlung an) | `planspiel:jumeau_live_1218` `fix:planspiel_namen_recht_1219` | - **Dans la ville** (docs/planspiel-1215/plan/p8-baustellen.js, crochets dans p1b-app.js, p3-karte.js, p4-blatt.js, p6-seite.js,  | — |
| ALLUMER (Chef, sous vérif CSS) | `planspiel:design_premium_1218` | planspiel-design-premium-1218.md (Empfehlung an) | `concept:planspiel_1215` | **Pourquoi** : demande du Chef (18.12.) — « ultra premium, technologique, beau, raffiné. Ce n'est pas encore le cas. Ça ressemble à un voile | einstellung_VERDICTS-CLES-PLANSPIEL:VERT |
| ALLUMER (Chef, sous vérif CSS) | `planspiel:jumeau_live_1218` | planspiel-jumeau-live-1218.md (Empfehlung an) | `planspiel:baustellen_1218` `planspiel:seit_blick_1218` `concept:planspiel_1215` | — | einstellung_VERDICTS-CLES-PLANSPIEL:VERT |
| ALLUMER (Chef, sous vérif CSS) | `planspiel:liste_1218` | planspiel-liste-1218.md (Empfehlung an) | `planspiel:ablauf_innen_1218` `planspiel:katalog_1217_1218` | - Changer de KW **ne relit rien** : la ville repeint, la liste regarde autrement les lectures déjà faites (app._q). Le banc Chromium le vé | — |
| ALLUMER (Chef, sous vérif CSS) | `planspiel:ohne_maquette_1218` | planspiel-ohne-maquette-1218.md (Empfehlung an) | `concept:planspiel_1215` | — | — |
| ALLUMER (Chef, sous vérif CSS) | `planspiel:pupitre_1217` | planspiel-pupitre-1217.md (Empfehlung an) | `planspiel:pupitre_regeln_1217` `planspiel:pupitre_probe_1218` | — | einstellung_VERDICTS-CLES-PLANSPIEL:ROUGE |
| ALLUMER (Chef, sous vérif CSS) | `planspiel:pupitre_motor_1217` | planspiel-pupitre-motor-1217.md (Empfehlung an) | `planspiel:pupitre_1217` `planspiel:pupitre_probe_1218` | — | — |
| ALLUMER (Chef, sous vérif CSS) | `planspiel:pupitre_probe_1218` | planspiel-pupitre-probe-1218.md (Empfehlung an) | `planspiel:pupitre_1217` `planspiel:pupitre_regeln_1217` | dialogue d'hier (banc à l'octet pupitre-probe-1218.test.jsx ; Chromium : AUS = appel direct). Les hôtes PultRegler.jsx, | — |
| ALLUMER (Chef, sous vérif CSS) | `planspiel:pupitre_regeln_1217` | planspiel-pupitre-regeln-1217.md (Empfehlung an) | `planspiel:pupitre_1217` `planspiel:pupitre_probe_1218` | — | — |
| ALLUMER (Chef, sous vérif CSS) | `planspiel:pupitre_stopp_1217` | planspiel-pupitre-stopp-1217.md (Empfehlung an) | `planspiel:pupitre_1217` `planspiel:pupitre_probe_1218` | — | — |
| ALLUMER (Chef, sous vérif CSS) | `planspiel:seit_blick_1218` | planspiel-seit-blick-1218.md (Empfehlung an) | `planspiel:jumeau_live_1218` | - **Bancs de l'hôte** : host/__tests__/seit-host-1218.test.jsx (16) et seit-browser-1218.test.js (8, Chromium ; ⑦ ⑧ : rien ne se recouvr | POSE-N-LISTE:AUS |
| ALLUMER (Chef, sous vérif CSS) | `planspiel:spiegel_1217` | planspiel-spiegel-1217.md (Empfehlung an) | `zwilling:ein_zustand_1213` `concept:planspiel_1215` | — | POSE-N-LISTE:AUS, POSE-N-LISTE |
| ALLUMER (Chef, sous vérif CSS) | `planspiel:zeit_1218` | planspiel-zeit-1218.md (Empfehlung an) | `zwilling:q6_konzept_1213` `planspiel:baustellen_1218` `concept:planspiel_1215` | src/modules/planspiel1215/host/__tests__/zeit-browser-1218.test.js (5, Chromium ; captures avec RELEVES=) ; scène du banc | POSE-N-LISTE |
| ALLUMER (Chef, sous vérif CSS) | `v2audit:k1_zweiter_1218` | v2audit-k1-zweiter-1218.md (Empfehlung an) | `concept:v2_dossier_1218` | — | POSE-N-LISTE |
| ALLUMER (Chef, sous vérif CSS) | `vernetzung:pont_1218` | vernetzung-pont-1218.md (Empfehlung an) | `concept:vernetzung_1217` | — | compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `zwilling:chat_ereignis_1219` | zwilling-chat-ereignis-1219.md (Empfehlung an) | — | — | compte2_ALLUMAGE-POSE-N-C2:aus, compte2_ALLUMAGE-POSE-N-C2 |
| ALLUMER (Chef, sous vérif CSS) | `zwilling:farbe_premium_1213` | zwilling-farbe-premium-1213.md (Empfehlung an) | — | — | POSE-N-LISTE:AUS |
| RESTE AUS (COORD 08:38, interdit) | `concept:v2_events_factures_1219` | concept-v2-events-factures-1219.md (Empfehlung an) | — | — | CLES-APRES-POSE-N:Restent AUS, compte2_ALLUMAGE-POSE-N-C2, compte2_ALLUMAGE-POSE-N-C2:allumer |
| RESTE AUS (COORD 08:38, interdit) | `concept:v2_fristen_fragil_1219` | concept-v2-fristen-fragil-1219.md (Empfehlung an) | — | — | CLES-APRES-POSE-N:Restent AUS, compte2_ALLUMAGE-POSE-N-C2 |
| RESTE AUS (fiche : Empfehlung aus) | `concept:v2_audit16_1218` | concept-v2-audit16-1218.md (Empfehlung aus) | — | — | — |
| RESTE AUS (fiche : Empfehlung aus) | `concept:v2_buero_listen_1219` | concept-v2-buero-listen-1219.md (Empfehlung aus) | `concept:v2_echte_daten_1217` | — | POSE-N-LISTE:Vert |
| RESTE AUS (clé de repli, COORD 09:16Z) | `fix:ma_suche_ersatz_1218` | fix-ma-suche-ersatz-1218.md (Empfehlung aus) | — | — | einstellung_VERDICTS-CLES-RACCORD |
| RESTE AUS (fiche : Empfehlung aus) | `fix:rollen_recht_1219` | fix-rollen-recht-1219.md (Empfehlung aus) | — | — | POSE-N-LISTE:AUS |
| RESTE AUS (Projekte : le Chef) | `concept:v2_projekte_deckel_1219` | concept-v2-projekte-deckel-1219.md (Empfehlung an) | — | — | POSE-N-LISTE |
| RESTE AUS (Projekte : le Chef) | `fix:projekte_kein_falsches_gruen_1219` | fix-projekte-kein-falsches-gruen-1219.md (Empfehlung an) | — | — | — |
| RESTE AUS (Projekte : le Chef) | `planspiel:innen_projekte_1218` | planspiel-innen-projekte-1218.md | — | — | — |

### Clés citées par COORD sans fiche neuve dans l'essai (11)

- `autopilot:geld_1214` (SELBST) — reste AUS
- `concept:v2_ecran_selbst_1217` (SELBST) — déjà "an"
- `concept:v2_selbst_faelle_1217` (SELBST) — déjà "an"
- `fix:leser_akteur_1218` (SELBST) — déjà "an"
- `ma:heute_karte` (MA) — voir paquet
- `concept:v2_ecran_vergleich_1217` (V2 · B-21 sans code en prod) — reste AUS
- `concept:v2_ecran_stadt_1217` (V2 · B-21 sans code en prod) — reste AUS
- `concept:v2_befund_l2_1218` (V2 · B-21 sans code en prod) — voir paquet
- `concept:v2_ereignisse_r10_1218` (V2 · B-21 sans code en prod) — voir paquet
- `fix:planspiel_laufend_null_1219` (ROUGES) — voir paquet
- `concept:v2_ecran_lage_voll_1218` (V2LageVoll) — voir paquet

Méthode (②) : fiches = `git diff --name-status caa573cb95 HEAD -- docs/schalter` (fiches « lohn » exclues par le nom) ; clé = le jeton dont le nom de fichier est le slug ; « à allumer avec » = clés citées sur une ligne « avec / ENSEMBLE / zusammen mit » de la fiche ; vérification = première ligne de la fiche qui cite Chromium, CSS ou une largeur. Extraction mécanique : la décision reste à COORD.
