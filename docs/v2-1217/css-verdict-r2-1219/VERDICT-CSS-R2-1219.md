# VERDICT CSS R2 — décision (V2, 19.12.2026, demande COORD2 10:40Z)

## En bref

| clé | verdict | pourquoi |
|---|---|---|
| `concept:v2_ecran_lage_1217` | **CORRIGER** | Lage voll : onglets « Festgestellt / Prognose » et sommaire « Umfang » à 40 px de haut (< 2.75rem) ; en-tête « Stand: 2026-12-18 » (date ISO). |
| `concept:v2_ecran_lage_voll_1218` | **CORRIGER** | même écran (les deux clés sont nécessaires) : V2LageVoll.jsx l.56 (date) et l.64 (sommaire), onglets du même en-tête. |
| `concept:v2_ecran_wochenplan_1217` | **CORRIGER** | pastille de verdict cliquable (VerdiktChip-bouton) à 28 px ; titre « 2026-12-14 – 2026-12-20 » (EchtAnsicht.jsx, ISO) ; bande « Echte Daten · … · 2026-12-14 – 2026-12-20 » (QuellenBand.jsx l.70). |
| `concept:v2_ecran_dossier_1217` | **CORRIGER** | la même bande des sources (QuellenBand.jsx l.70) avec les dates ISO. |
| `concept:v2_ecran_mz_1217` | **CORRIGER** | « Erneut prüfen » en `data-klein` : 2.25rem = 36 px (stil.js l.33, V2MeinZwilling.jsx l.148). Attribution manuelle : le banc monte V2MeinZwilling directement, l'hôte `mitV2Mz` porte la clé. |
| `concept:v2_lage_kopf_details_1218` | **ALLUMER** | effet visible sur 84 scènes, aucun défaut propre. |
| `concept:v2_lage_gesten_1218` | **ALLUMER** | effet visible sur 84 scènes, aucun défaut propre. |
| `concept:v2_libellen_1218` | **ALLUMER** | effet visible (Mein Zwilling, 24 scènes), aucun défaut. |
| `concept:v2_quellen_zeit_1218` | **ALLUMER** | effet visible (80 scènes), aucun défaut propre (les dates ISO viennent de QuellenBand, pas des tampons « Stand hh:mm »). |
| `concept:v2_warum_1218` | **ALLUMER** | effet visible (Dossier, Wochenplan ouvert), aucun défaut. |
| `concept:v2_ecran_terrain_1217` | **ALLUMER** | effet visible (bloc Terrain dans la Lage, 44 scènes), aucun défaut. Terrain MA mesuré seulement à vide (voir limites). |
| `concept:v2_assistent_1218`, `concept:v2_signale_1218`, `concept:v2_signal_zustaende_1218`, `concept:v2_bedingungen_libell_1218`, `concept:v2_zwilling_echt_1218`, `concept:v2_audit_terrain_1218`, `concept:v2_terrain_l1_1218`, `fix:v2_bestaetigt_ungelesen_1219`, `fix:v2_leitung_kennung_1219` | **NON MESURÉ** | aucun effet visible dans ces écrans avec ces données (texte et nombre de nœuds identiques clé AUS / AN, verdict ouvert et `<details>` dépliés compris). Clés de données/serveur ou d'écrans hors de cette liste (Assistent, Terrain Leitung, Zwilling). Pas de verdict CSS possible ici. |

Rien d'autre relevé, carte complète, UTC et Europe/Berlin : 0 id technique, 0 code technique, 0 montant, 0 motif d'absence, 0 « 0 » inventé (état null), MA sans Planspiel ni nom d'un autre MA, 0 chevauchement, 0 texte coupé, 0 débordement horizontal, 0 erreur de page.

## Limites (à lire avant d'allumer)
- PAIE jamais lue : 37 modules de paie remplacés par une attrape par nom dans l'assemblage (`buendelnOhnePaie.mjs`, noms tirés des importeurs hors paie : `paieNamen.json`, 140 modules / 639 noms). Valeurs neutres. Un vert prouve l'écran V2 avec une paie neutre.
- Terrain MA : ses données passent par `lib/woche.js` (attrape neutre) → l'écran n'est mesuré qu'à vide (« nicht gelesen »).
- Données inventées (`_echtWelt.js`) ; les écrans R3, Vergleich, Krise, Stadt, Modi, Szenarien, Steuerung ne sont pas rendus.
- Attribution par extinction d'UNE clé (390 et 1280, clair) ; une clé dont l'effet dépend d'une autre clé éteinte ailleurs n'est pas isolée.

## Corrections proposées (petites, sous clé, aucune ligne dans les fichiers épinglés)
1. Cibles : `min-height: 2.75rem` pour les onglets et le sommaire Umfang de V2LageVoll, pour `button.v2e-vd`, et `.v2e-knopf[data-klein]` → 2.75rem (CSS V2 rendu sous les clés R2).
2. Dates : `TT.MM.JJJJ` dans V2LageVoll (« Stand »), le titre du Wochenplan réel (EchtAnsicht) et QuellenBand (« von – bis »).
Puis rejouer ce banc : il doit passer au vert.

---

# Verdict CSS des 20 clés R2 (V2, 19.12.2026)

Banc : `src/modules/v2/recette/__tests__/css-verdict-r2-1219-chromium.test.js` sur la prod b1eebe51f3. Chromium local, aucun fichier de paie lu (wache 0) :
chaque module de paie est remplacé par une attrape par nom dans l'assemblage (`cssverdict/buendelnOhnePaie.mjs`, noms tirés des importeurs hors paie).

Carte : clés AN en prod (`cssverdict/clesAnProd.txt`) + les 20 clés R2. Profils : chefin, einsatzleiter, teamleiter, verwaltung, fuhrpark, MA (e01).
Écrans : Lage (kopf), Lage voll, Wochenplan, Dossier, Mein Zwilling (bureau) ; Lage, Wochenplan, Mein Zwilling, Terrain (MA). 360/390/414/1280, clair et sombre, états voll et null.

## Relevés, carte complète

### UTC — 720 scènes, 0 erreur(s) de page, 37 modules de paie remplacés par nom

| relevé | détail | élément | scènes |
|---|---|---|---|
| cible | < 2.75rem | zu bestätigen  · TABLE [data-tabelle=wochenplan-v2-echt data-anker=v2.wochenplan.band] | 400 |
| cible | < 2.75rem | Festgestellt  · v2.lage.voll [data-anker=v2.lage.voll] | 336 |
| cible | < 2.75rem | Prognose  · v2.lage.voll [data-anker=v2.lage.voll] | 336 |
| cible | < 2.75rem | Umfang: Unternehmen  · DETAILS [data-anker=v2.lage.voll] | 336 |
| cible | < 2.75rem | Erneut prüfen  · v2.mz [data-v2mz=unvollstaendig data-anker=v2.mz] | 48 |
| format | date ISO (TT.MM.JJJJ attendu) | neu · V2 LAGE Stand: 2026-12-18 Umfang: Unternehmen KW 51 · Do 17.12. a | 204 |
| format | date ISO (TT.MM.JJJJ attendu) | mit Pflichtteam geplant. neu · V2 LAGE Stand: 2026-12-18 Umfang: Unternehmen KW 51 · Do 17.12. a | 132 |
| format | date ISO (TT.MM.JJJJ attendu) | neu · V2 WOCHENPLAN · VERDIKT JE SCHICHT 2026-12-14 – 2026-12-20 Echte Daten · nur lesen · | 80 |
| format | date ISO (TT.MM.JJJJ attendu) | s wird gespeichert, niemand wird benachrichtigt · 2026-12-14 – 2026-12-20 Wochenplan: teilweise · S | 80 |


### Europe/Berlin — 720 scènes, 0 erreur(s) de page, 37 modules de paie remplacés par nom

| relevé | détail | élément | scènes |
|---|---|---|---|
| cible | < 2.75rem | zu bestätigen  · TABLE [data-tabelle=wochenplan-v2-echt data-anker=v2.wochenplan.band] | 400 |
| cible | < 2.75rem | Festgestellt  · v2.lage.voll [data-anker=v2.lage.voll] | 336 |
| cible | < 2.75rem | Prognose  · v2.lage.voll [data-anker=v2.lage.voll] | 336 |
| cible | < 2.75rem | Umfang: Unternehmen  · DETAILS [data-anker=v2.lage.voll] | 336 |
| cible | < 2.75rem | Erneut prüfen  · v2.mz [data-v2mz=unvollstaendig data-anker=v2.mz] | 48 |
| format | date ISO (TT.MM.JJJJ attendu) | neu · V2 LAGE Stand: 2026-12-18 Umfang: Unternehmen KW 51 · Do 17.12. a | 204 |
| format | date ISO (TT.MM.JJJJ attendu) | mit Pflichtteam geplant. neu · V2 LAGE Stand: 2026-12-18 Umfang: Unternehmen KW 51 · Do 17.12. a | 132 |
| format | date ISO (TT.MM.JJJJ attendu) | neu · V2 WOCHENPLAN · VERDIKT JE SCHICHT 2026-12-14 – 2026-12-20 Echte Daten · nur lesen · | 80 |
| format | date ISO (TT.MM.JJJJ attendu) | s wird gespeichert, niemand wird benachrichtigt · 2026-12-14 – 2026-12-20 Wochenplan: teilweise · S | 80 |


## Verdict clé par clé

| clé | scènes changées si AUS | défauts qui disparaissent si AUS | verdict |
|---|---|---|---|
| `concept:v2_assistent_1218` | 0 () | — | **NON MESURÉ** |
| `concept:v2_audit_terrain_1218` | 0 () | — | **NON MESURÉ** |
| `concept:v2_bedingungen_libell_1218` | 0 () | — | **NON MESURÉ** |
| `concept:v2_ecran_dossier_1217` | 20 (chefin · dossier, einsatzleiter · dossier, fuhrpark · dossier, teamleiter · dossier, verwaltung · dossier) | format: date ISO (TT.MM.JJJJ attendu) (10 sc.) | **CORRIGER** |
| `concept:v2_ecran_lage_1217` | 44 (MA · lage, chefin · lage, chefin · lageOffen, einsatzleiter · lage, einsatzleiter · lageOffen, fuhrpark · lage…) | cible: Festgestellt  · v2.lage.voll [data-anker=v2.lage.voll] (44 sc.); cible: Prognose  · v2.lage.voll [data-anker=v2.lage.voll] (44 sc.); cible: Umfang: Unternehmen  · DETAILS [data-anker=v2.lage.voll] (44 sc.); format: date ISO (TT.MM.JJJJ attendu) (44 sc.) | **CORRIGER** |
| `concept:v2_ecran_lage_voll_1218` | 46 (MA · lage, chefin · lage, chefin · lageOffen, chefin · wochenplan, einsatzleiter · lage, einsatzleiter · lageOffen…) | cible: Festgestellt  · v2.lage.voll [data-anker=v2.lage.voll] (44 sc.); cible: Prognose  · v2.lage.voll [data-anker=v2.lage.voll] (44 sc.); cible: Umfang: Unternehmen  · DETAILS [data-anker=v2.lage.voll] (44 sc.); format: date ISO (TT.MM.JJJJ attendu) (34 sc.) | **CORRIGER** |
| `concept:v2_ecran_mz_1217` | 0 () | — | **NON MESURÉ** |
| `concept:v2_ecran_terrain_1217` | 44 (MA · lage, chefin · lage, chefin · lageOffen, einsatzleiter · lage, einsatzleiter · lageOffen, fuhrpark · lage…) | — | **ALLUMER** |
| `concept:v2_ecran_wochenplan_1217` | 50 (MA · wochenplan, MA · wochenplanOffen, chefin · dossier, chefin · wochenplan, chefin · wochenplanOffen, einsatzleiter · wochenplan…) | cible: zu bestätigen  · TABLE [data-tabelle=wochenplan-v2-echt data-anker=v2.wochenplan.band] (20 sc.); format: date ISO (TT.MM.JJJJ attendu) (20 sc.) | **CORRIGER** |
| `concept:v2_lage_gesten_1218` | 84 (MA · lage, chefin · lage, chefin · lageOffen, chefin · lageVoll, chefin · lageVollOffen, einsatzleiter · lage…) | — | **ALLUMER** |
| `concept:v2_lage_kopf_details_1218` | 84 (MA · lage, chefin · lage, chefin · lageOffen, chefin · lageVoll, chefin · lageVollOffen, einsatzleiter · lage…) | — | **ALLUMER** |
| `concept:v2_libellen_1218` | 24 (MA · mzMa, chefin · mz, einsatzleiter · mz, fuhrpark · mz, teamleiter · mz, verwaltung · mz) | — | **ALLUMER** |
| `concept:v2_quellen_zeit_1218` | 80 (chefin · dossier, chefin · mz, chefin · wochenplan, chefin · wochenplanOffen, einsatzleiter · dossier, einsatzleiter · mz…) | — | **ALLUMER** |
| `concept:v2_signal_zustaende_1218` | 0 () | — | **NON MESURÉ** |
| `concept:v2_signale_1218` | 0 () | — | **NON MESURÉ** |
| `concept:v2_terrain_l1_1218` | 0 () | — | **NON MESURÉ** |
| `concept:v2_warum_1218` | 20 (chefin · dossier, chefin · wochenplanOffen, einsatzleiter · dossier, einsatzleiter · wochenplanOffen, fuhrpark · dossier, fuhrpark · wochenplanOffen…) | — | **ALLUMER** |
| `concept:v2_zwilling_echt_1218` | 0 () | — | **NON MESURÉ** |
| `fix:v2_bestaetigt_ungelesen_1219` | 0 () | — | **NON MESURÉ** |
| `fix:v2_leitung_kennung_1219` | 0 () | — | **NON MESURÉ** |
