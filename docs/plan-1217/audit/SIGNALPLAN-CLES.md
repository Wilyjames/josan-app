# SIGNALPLAN-CLES — règle §2bis sur TOUTES les clés du compte 2 (lot interne I65, fenêtre C2-SIGNALPLAN-CLES, 19.12.2026)

Base : `origin/reprise/c2-integration-1219` @ ca2878e495. Branche : `reprise/c2-signalplan-cles-1219`.
Banc : `src/modules/v2/__tests__/c2-cles-2bis-1219.test.js`. Paie jamais ouverte. signalPlan.js (compte 1) lu seulement.

## Déjà là (non refait)

- `scripts/c2-fichen/pruefen.mjs` (lot F32) : forme des 51 fiches `*-1219.md` (Profil allemand, Rückweg, Empfehlung, défauts + source).
  Il passe : « 51 Fichen geprüft, 0 mit Mängeln ». Le banc ci-dessus **réutilise** `ficheMaengel`, il ne le recopie pas.
- `reprise/c2-besoins-1219` @ 6416bc0060 (lot I1, PRETS l.119) : `docs/plan-1217/compte2/besoins/BESOINS.md` et les patchs signalPlan
  00–09, tous prouvés. Cette branche **n'est pas fusionnée** dans c2-integration. Patchs déjà appliqués par c2-montages (F33) : 00 (banc ⑨/⑩)
  et 08 (`stammdaten_unvollstaendig`).
- **Vérifié ici, à nouveau, sur ca2878e495** : 01, 02, 03, 04, 05, 06, 07 et 09 passent `git apply --check` un par un. Appliqués
  ensemble dans un worktree jetable, signalPlan-1216 donne 46/46 et signal-eintraege-1219 19/19, en UTC et en Europe/Berlin. Le
  `grep failed|skipped|:: *$` est vide. **Aucun nouveau patch** : chaque relais manquant a déjà sa ligne BESOIN et son patch.
  `docs/plan-1217/compte2/besoins/signalplan/` n'est donc pas créé.

## Comment la liste des clés a été tirée

1. Lignes ajoutées par les 318 commits `COMPTE2` de c2-integration (`git log --author=COMPTE2 -p -- src supabase`) : 213 clés
   `concept:|fix:|zwilling:` citées.
2. On retire celles qui existaient avant le compte 2 : arbre `6a43136fc0` (pose-l, base du REGISTRE-C2) et arbre d'avant le premier
   commit COMPTE2. Il reste 61 clés.
3. On retire les clés du compte 1 apparues dans la même fenêtre :
   - 7 clés `*_1218` posées par `REPRISE` sur des branches du compte 1 (reprise/b-*, reprise/c-*) ;
   - 2 clés `fix:*_1218` dont les fiches sont déjà dans pose-l ;
   - `concept:v2_projekte_x`, qui n'est qu'une valeur de banc (pilot-profil-1219).
4. Il reste **51 clés**. Recoupement :
   - REGISTRE-C2 (colonne Clés) : ses 30 clés nouvelles sont toutes dedans ;
   - `fichenIndex.json` : les 51 sont présentes, retour = true ;
   - fiches `docs/schalter/*-1219.md` : exactement 51, une par clé.
   Le banc garde cette liste fermée dans les deux sens.
5. Fiches posées par le compte 2 pour des clés du compte 1 : `concept-v2-autonomie-1216`, `-gedaechtnis-1216`, `-l0-1216` et
   `-zeit-1216`. Elles sont **hors §2bis c2** : on n'y touche pas et on n'invente aucune « Empfehlung ».

## Tableau — une ligne par clé

Colonnes : ① défaut AUS (lecteur) · ② fiche · ③ mention « Lohn/Projekte : manuell, auf Wunsch des Chefs » · ⑤ signaux émis et
présence dans signalPlan.js. Le point ④ (fichenIndex = true) est vrai pour les 51.

| Clé | ① défaut AUS prouvé | ② fiche | ③ Lohn/Projekte | ⑤ signaux / signalPlan |
|---|---|---|---|---|
| `concept:v2_abwaegung_rang_1219` | `v2/ansicht/rang/schalter.js` : « an » strict | ✅ `concept-v2-abwaegung-rang-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_antwort_1219` | `v2/personal/antwortTor.js` : « an » strict | ✅ `concept-v2-antwort-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_arbeit_1219` | `v2/arbeit/schalter.js` : « an » strict | ✅ `concept-v2-arbeit-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_audit11_1219` | `v2/szenario/arbeit11Tor.js` : « an » strict | ✅ `concept-v2-audit11-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_audit_04_05_1219` | `v2/ansicht/arbeitsstand.js` : « an » strict | ✅ `concept-v2-audit-04-05-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_audit_10_4_1219` | `v2/audit104/schalter.js` : « an » strict | ✅ `concept-v2-audit-10-4-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_audit_12_1219` | `v2/propagation/audit12.js` : « an » strict | ✅ `concept-v2-audit-12-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_audit_14_15_1219` | `v2/dossier/variantenVerlauf.js` : « an » strict | ✅ `concept-v2-audit-14-15-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_audit_18_20_1219` | `v2/audit1820/schalter.js` : « an » strict | ✅ `concept-v2-audit-18-20-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_audit_reste_1219` | `v2/auditreste/schalter.js` : « an » strict | ✅ `concept-v2-audit-reste-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_banc_croise_1219` | `v2/ansicht/haus/hausSchalter.js` : « an » strict | ✅ `concept-v2-banc-croise-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_bestaetigung_verantwortlich_1219` | `v2/ansicht/verantwortlich/verantwortlich.js` : « an » strict | ✅ `concept-v2-bestaetigung-verantwortlich-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_bildschirme_1219` | `v2/bildschirme/schalter.js` : « an » strict | ✅ `concept-v2-bildschirme-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_chiffres_1219` | `v2/modell/chiffresSchalter.js` : « an » strict | ✅ `concept-v2-chiffres-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_ecran_choix_1219` | `v2/ansicht/choix/schalter.js` : « an » strict | ✅ `concept-v2-ecran-choix-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_ecran_nutzen_1219` | `v2/ansicht/nutzen/schalter.js` : « an » strict | ✅ `concept-v2-ecran-nutzen-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_ecran_tafel_1219` | `v2/ansicht/tafel/schalter.js` : « an » strict | ✅ `concept-v2-ecran-tafel-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_ecran_zeit_1219` | `v2/ansicht/zeit/V2ZeitBand.jsx` : « an » strict | ✅ `concept-v2-ecran-zeit-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_equipe_1219` | `v2/personal/equipeSchalter.js` : « an » strict | ✅ `concept-v2-equipe-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | `team_posten_ohne_loesung` ⛔ absent |
| `concept:v2_events_factures_1219` | `v2/propagation/geldAuftrag.js` : « an » strict | ✅ `concept-v2-events-factures-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | `rechnung_offen` ⛔ absent ; `auftrag_geaendert` ⛔ absent |
| `concept:v2_faisable_1219` | `v2/szenario/anfrageTor.js` : « an » strict | ✅ `concept-v2-faisable-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_fristen_fragil_1219` | `v2/ansicht/fristen/fristenHost.jsx` : « an » strict | ✅ `concept-v2-fristen-fragil-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_inverse_1219` | `v2/ansicht/inverse/schalter.js` : « an » strict | ✅ `concept-v2-inverse-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_inverse_reel_1219` | `v2/ansicht/inverse/reelSchalter.js` : « an » strict | ✅ `concept-v2-inverse-reel-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_liste_karte_1219` | `v2/ansicht/karte/schalter.js` : « an » strict | ✅ `concept-v2-liste-karte-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_ma_optionen_1219` | `v2/ansicht/maoptionen/schalter.js` : « an » strict | ✅ `concept-v2-ma-optionen-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_maxalter_1219` | `v2/anschluss/maxAlter.js` : « an » strict | ✅ `concept-v2-maxalter-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | `quelle_veraltet` ⛔ absent |
| `concept:v2_messen_1219` | `v2/messen/schalter.js` : « an » strict | ✅ `concept-v2-messen-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | `v2_falsch_bereit` ⛔ absent |
| `concept:v2_modell_ebenen_1219` | `v2/modell/schalterEbenen.js` : « an » strict | ✅ `concept-v2-modell-ebenen-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_niveau4_1219` | `v2/ausfuehrung/nachweis.js` : « an » strict | ✅ `concept-v2-niveau4-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_perf_1219` | `v2/personal/perfSchalter.js` : « an » strict | ✅ `concept-v2-perf-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_pilot_1219` | `v2/pilot/schalter.js` : « an » strict | ✅ `concept-v2-pilot-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | `v2_pilot_anhalten` ⛔ absent |
| `concept:v2_pilot_profil_1219` | `v2/pilot/profilSchalter.js` : « an » strict | ✅ `concept-v2-pilot-profil-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_population_1219` | `v2/pilot/population.js` : « an » strict | ✅ `concept-v2-population-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_ressourcen_1219` | `v2/ansicht/ressourcen/nachweisHost.jsx` : « an » strict | ✅ `concept-v2-ressourcen-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | `v2_nachweis_neu_pruefen` ⛔ absent |
| `concept:v2_signal_eintraege_1219` | `v2/propagation/signalEintraege.js` : « an » strict | ✅ `concept-v2-signal-eintraege-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | `lektion_revision` ⛔ absent ; `v2_falsch_bereit` ⛔ absent ; `v2_nachweis_neu_pruefen` ⛔ absent ; `team_posten_ohne_loesung` ⛔ absent |
| `concept:v2_signal_zyklus_1219` | `v2/propagation/zyklus.js` : « an » strict | ✅ `concept-v2-signal-zyklus-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_stammqualitaet_1219` | `v2/stammqualitaet/schalter.js` : « an » strict | ✅ `concept-v2-stammqualitaet-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | `stammdaten_unvollstaendig` ✅ dans signalPlan (schalter = `concept:v2_stammqualitaet_1219`) |
| `concept:v2_vergleich_1219` | `v2/vergleich/schalter.js` : « an » strict | ✅ `concept-v2-vergleich-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | `v2_vergleich_abweichung` ⛔ absent |
| `concept:v2_versprechen_1219` | `v2/versprechen/schalter.js` : « an » strict | ✅ `concept-v2-versprechen-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_verstehen_1219` | `v2/modell/schalter1219.js` : « an » strict | ✅ `concept-v2-verstehen-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_wahrheit06_1219` | `v2/modell/wahrheit06Schalter.js` : « an » strict | ✅ `concept-v2-wahrheit06-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_zeit_audit13_1219` | `v2/zeit/audit13.js` : « an » strict | ✅ `concept-v2-zeit-audit13-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_zeit_genau_1219` | `v2/zeit/genau.js` : « an » strict | ✅ `concept-v2-zeit-genau-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_ziel_haus_1219` | `v2/ansicht/haus/hausSchalter.js` : « an » strict | ✅ `concept-v2-ziel-haus-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_ziel_rahmen_1219` | aucun lecteur propre (exception nommée) | ✅ `concept-v2-ziel-rahmen-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_zugang_1219` | `v2/ansicht/zugang.js` : « an » strict | ✅ `concept-v2-zugang-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_zwei_tabs_c2_1219` | `v2/kanal/zweiTabs.js` : « an » strict | ✅ `concept-v2-zwei-tabs-c2-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_zwilling_graphe_1219` | `v2/ansicht/zwilling/schalter.js` : « an » strict | ✅ `concept-v2-zwilling-graphe-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `concept:v2_zwilling_reel_1219` | `v2/ansicht/zwilling/schalter.js` : « an » strict | ✅ `concept-v2-zwilling-reel-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | aucun signal émis |
| `zwilling:chat_ereignis_1219` | `v2/kanal/chatEreignis.js` : « an » strict | ✅ `zwilling-chat-ereignis-1219.md` (Profil de, Rückweg, Empfehlung: an, défauts + source) | ✅ | `chat_problem` ⛔ absent |

« an » strict : le lecteur contient `=== "an"` ou `schalterAn(` et aucune négation (`!== "aus"`, `?? "an"`, `|| "an"`). Une clé
absente, "aus", "AN" ou `true` reste donc AUS.

## Exception nommée — `concept:v2_ziel_rahmen_1219` (corrigé ici, fiche seulement)

- **Constat** : la clé est déclarée (`ziel/rahmen.js:18`) mais **personne ne la lit**. `ziel/rahmen.js` est importé par
  `ansicht/inverse/reelWelt.js:17` et `reelSchalter.js:10`, derrière **leur** clé `concept:v2_inverse_reel_1219`, elle aussi AUS par défaut.
  Le banc d'origine (`rahmen-audit08-1219`) admet déjà ces deux importeurs. La fiche, elle, disait encore « aucun écran ne l'importe ».
- **Corrigé** : `docs/schalter/concept-v2-ziel-rahmen-1219.md`, ligne Rückweg. La fiche nomme maintenant les deux importeurs et
  leur clé. Elle précise que les montants restent cachés hors chefin/master. `fichenIndex.json` et `schalterManifest.json` ont été
  vérifiés par leurs scripts : inchangés.
- **AUS prouvé autrement** : sans lecteur, rien ne s'allume par cette clé. Le banc vérifie qu'aucun fichier v2 ne lit
  `["concept:v2_ziel_rahmen_1219"]`.

## Signaux — relais signalPlan.js manquants et leur BESOIN COMPTE 1

| Type | Clé qui le garde | Clé c2 qui le porte | Émis dans le code c2 | signalPlan.js (ca2878e495) | BESOIN COMPTE 1 |
|---|---|---|---|---|---|
| `lektion_revision` | concept:v2_signal_eintraege_1219 | (concept:v2_gedaechtnis_1216, compte 1) | `propagation/signalEintraege.js`, `gedaechtnis/voreinstellung.js:82` | absent | BESOIN COMPTE 1 : PRETS l.9 C2-LERNEN · l.31 C2-SIGNALE · l.119 C2-BESOINS patch 01 |
| `v2_falsch_bereit` | concept:v2_signal_eintraege_1219 | concept:v2_messen_1219 | `signalEintraege.js` (fait mesuré : `messen/indikatoren.js:55`) | absent | BESOIN COMPTE 1 : PRETS l.11 C2-NUTZEN · l.31 · l.119 patch 01 |
| `v2_nachweis_neu_pruefen` | concept:v2_signal_eintraege_1219 | concept:v2_ressourcen_1219 | `signalEintraege.js` | absent | BESOIN COMPTE 1 : PRETS l.18/22 C2-RESSOURCES · l.31 · l.119 patch 01 |
| `team_posten_ohne_loesung` | concept:v2_signal_eintraege_1219 | concept:v2_equipe_1219 | `signalEintraege.js` | absent | BESOIN COMPTE 1 : PRETS l.24 C2-EQUIPE · l.31 · l.119 patch 01 |
| `v2_pilot_anhalten` | concept:v2_pilot_1219 | concept:v2_pilot_1219 | `pilot/plan.js:216` (`SIGNAL_ANHALTEN`) | absent | BESOIN COMPTE 1 : PRETS l.25 C2-PILOT · l.119 patch 03 |
| `v2_vergleich_abweichung` | concept:v2_vergleich_1219 | concept:v2_vergleich_1219 | aucune émission encore (type défini par le patch) | absent | BESOIN COMPTE 1 : PRETS l.42 C2-VERGLEICH · l.119 patch 04 |
| `rechnung_offen` | concept:v2_events_factures_1219 | concept:v2_events_factures_1219 | événement `rechnung` (`propagation/geldAuftrag.js:66-77`) | absent | BESOIN COMPTE 1 : PRETS l.50 C2-EVENTS-FACTURES · l.119 patch 05 |
| `auftrag_geaendert` | concept:v2_events_factures_1219 | concept:v2_events_factures_1219 | `geldAuftrag.js:107` | absent | BESOIN COMPTE 1 : PRETS l.50 C2-EVENTS-FACTURES · l.119 patch 06 |
| `chat_problem` | zwilling:chat_ereignis_1219 | zwilling:chat_ereignis_1219 | `kanal/chatEreignis.js:24` | absent | BESOIN COMPTE 1 : PRETS l.65 C2-CHAT-EREIGNIS · l.119 patch 07 |
| `quelle_veraltet` | concept:v2_maxalter_1219 | concept:v2_maxalter_1219 | aucune émission encore (type défini par le patch) | absent | BESOIN COMPTE 1 : PRETS l.56 C2-MAXALTER · l.119 patch 09 |
| `stammdaten_unvollstaendig` | concept:v2_stammqualitaet_1219 | concept:v2_stammqualitaet_1219 | aucune émission encore | **présent** l.250, `schalter` = la clé, jamais Lohn (posé par c2-montages, patch 08) | — |

Les 10 types absents ont tous une trace BESOIN. Il y a **0 relais « aucune trace »**.
- `concept:v2_audit_12_1219` n'émet aucun type nouveau. Il réutilise 10 types déjà dans signalPlan (`audit12.js:41-45`,
  `HANDELN_SIGNAL`) et laisse Projekte/Geld manuels (`MANUELL`).
- `concept:v2_signal_zyklus_1219` ne crée aucun type. Il pose des marques ; son raccord (patch 15) touche
  `anschluss/signale.js`, pas signalPlan.
- Les 40 autres clés n'émettent aucun signal : c'est vérifié par le banc (liste fermée des fichiers v2 qui définissent un objet signal).

**À faire par le compte 1** : appliquer 01 (puis 02), 03, 04, 05, 06, 07 et 09 de `reprise/c2-besoins-1219`, dans l'ordre de
BESOINS.md. Ils s'appliquent tels quels sur ca2878e495. Ensuite, régénérer fichenIndex, schalterManifest et REGISTRE par leurs scripts.

## Remarque (non corrigée, hors §2bis)

- Le même type `lektion_revision` porte deux libellés :
  - « Lektion zur Prüfung fällig » dans `gedaechtnis/voreinstellung.js:82` ;
  - « Lektion zur Revision fällig » dans `signalEintraege.js`, recopié par le patch 01.
  Il faut en garder un au moment où le compte 1 applique 01.

## I145b — re-mesure sur la tête de l'essai (50e7fd7b83), 19.12.2026

**Règle écrite de l'inventaire** (`c2Fiche` dans le banc, aucune exemption au cas par cas) : une fiche `docs/schalter/*-1219.md`
est c2 si le commit qui l'a ajoutée est d'auteur COMPTE2, ou si son titre dit « compte 2 » ET la fiche porte la mention ③
« Lohn/Projekte : manuell, auf Wunsch des Chefs ». Sur 81 fiches *-1219 de la tête : 59 c2, 22 au compte 1 (dont
`fix-v2-quellen-zustaendig-1219.md` : patch du compte 2, mais fiche écrite par le compte 1 sans la mention c2).

- **Ajoutées (11)** : concept:v2_audit_10_4_suite_1219, concept:v2_audit54_1219, concept:v2_auftrag_ein_fakt_1219,
  concept:v2_ecran_zeit_schnitt_1219, concept:v2_neuberechnen_1219, concept:v2_pilot_p3_1219, concept:v2_ressource_rueckkehr_1219,
  concept:v2_zugang_c1_1219, fix:ereignis_frist_vorwaerts_1219 (lecteur SERVEUR : migration 20261218595600, `->> '…' = 'an'`),
  fix:v2_nutzen_bilanz_1219, fix:v2_zyklus_traeger_1219.
- **En attente de leur lot (3, hors liste, ni fiche ni lecteur « an » exigés ; le banc rougit à leur arrivée)** :
  concept:v2_ziel_haus_1219 (attend ziel-haus, c2-seul-ziel-haus-1219 @51f661bda0), concept:v2_banc_croise_1219 (attend banc-croise),
  concept:v2_zugang_1219 (attend zugang ; la tête porte ZUGANG-C1 sous concept:v2_zugang_c1_1219).
- ① : deux formes écrites en plus — la carte injectée dont le défaut est `schalterAn`, comparée à `=== true` (zugangc1/schalter.js) ;
  « personne ne l'allume » pour concept:v2_neuberechnen_1219 (aucun appelant de `neuberechnenEinrichten`), comme ziel_rahmen.
- ② : trois fiches c2 complétées sur leur **Rückweg** (faisable : une ligne commençait par « #149 » et coupait le paragraphe ;
  ecran-zeit-schnitt, zugang-c1 : « identique » dit en clair).
- Banc : 133/133 en UTC et Europe/Berlin. Contre-épreuve : une clé retirée de la liste → 2 rouges.
- **Sur 0f3c864504** : la fiche banc-croise est arrivée (27a623fbb8) → concept:v2_banc_croise_1219 rentre dans la liste (personne ne
  l'allume : aucun import de weltBruecke.js / kreuzRichter.js) : **60 clés**, 2 en attente (ziel_haus, zugang). Fiches zeit-schnitt et
  zugang-c1 = octets d'I151 (c2-seul-fiches-pruefen-1219 @43cda2aee6, déjà dans la tête). Banc : 135/135 UTC et Europe/Berlin.
- Garde faisable-1219 (décision COORDINATION 2, option a) : la liste fermée de la porte anfrageTor.js ne compte plus les fichiers de
  TEST (src/**/__tests__/** ou *.test.js / *.test.jsx) ; anfrage.js reste interdit partout. Contre-épreuve : un fichier src non-test
  qui cite « szenario/anfrageTor.js" » → rouge (18/19) ; un *.test.js qui l'importe → vert ; code applicatif : toujours Choix.jsx + choixWelt.js.
