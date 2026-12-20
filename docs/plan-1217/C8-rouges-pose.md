# C8 · rouges de la pose 1217 (reprise/c8-rouges-pose-1217, depuis origin/reprise/pose-1216-e 4bd7ed7b43)

## (1) Les 5 bancs rouges du catalogue à 535 Abläufe — vrais défauts corrigés, épinglages revus ligne à ligne

- **Défaut du rassembleur (scripts/ablaeufe-1216/rassembler.mjs)** : 64 Schritte sans geste. Repli seulement
  (`definition || appels[0] || fund[0] || orte(...)[0]`), les orte inchangés.
- **Défaut paie (rassembleur + code-scannen.mjs)** : AbwesenheitenView.jsx, woche.js, vertretungQuelle.js n'étaient pas
  exclus. d4_verwaltung_einsatz_freigabe (#1, #2) citait AbwesenheitenView.jsx : retiré → 534 Abläufe, 1376 Schritte.
  201000 (déjà en prod) reste FIGÉE (`--neu-schreiben` pour la réécrire) : 2 lignes inertes au serveur, nommées au banc
  jumeau-motor-ids (AUS_DEM_KATALOG).
- D5 : ligne vide neuerAuftrag.js:150 → :56 (d5bis/korrekturen.json), D5 régénéré.
- ablaeufe-v2-1216 : exception IDS_GEPRUEFT pour d4_stammdaten_konten_pruefen / _pflegen seulement (témoin).
- signalPlan-1216 : 13 renvois remappés sur le pas qui existe ; ln_freigabe_ohne_empfaenger et tagesbericht_erinnerung → null
  avec raison allemande ; destinataires inchangés. 300000 régénérée ; **20261217201200_signale_v2_plan_ablauf** (12 typ,
  update par égalité, + inverse) pour la prod.
- jumeau-ma-app-1216 : ids moteur (motorId) ; 168 → 252 pas « mitarbeiter » (compté dans le catalogue).
- jumeau-fonctions-1216 : entsprechung1216.gen.json régénéré par le script inchangé : repris 121 → 107, offen 34 → 48
  (21 vers des gestes scan.* disparus ; 7 offen → repris dont 2 douteux : projekt_controlling → aktenRegisterSetzen,
  strafzettel → datencenter — au porteur ABL).
- chiffres-einsatz-1215 : REVUE ligne à ligne de C4 (planZwilling.js, NetzCockpit.jsx : wahrerSatz/stdTief, AUS identiques)
  et C3 (ZwillingModulBand.jsx, WasWaerePanel.jsx +6 lignes : perf:zwilling_schnell_1216, AUS identique) ; la dissection
  D-LOHN (docs/, son banc de documents) n'est pas la paie. Note : ce banc LIT AbwesenheitenView.jsx (préexistant).

## (2) Classes des tables neuves — 20261217201300_tabellen_klassen_vernetzung (+ inverse)

8 tables (pas 5) : referenz = zwilling_ablauf_domaene, zwilling_ablauf_kette, vernetzung_folgen, vernetzung_kettenende
(générées) ; system = zwilling_ablauf_stufe, zwilling_schutz_regler (réglages de la Leitung) ; betrieb =
zwilling_auftraege, vernetzung_ereignis (journal/ordres). Forme de 200600, on conflict do nothing, écrite seulement.

## Gardes revues

- hotfix-profil-1213-transversal : témoin C14 admet `zwilling_verteil_profile(auth.uid())` (C14 37e3fff1a0), commentaires retirés.
- (3) vertretung-pglite : liste NACH NON touchée (C16, 70a16a40c5) — y ajouter 201200 et 201300.
