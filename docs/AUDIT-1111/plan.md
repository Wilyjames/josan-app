# AUDIT 1111 — domaine PLAN (M2.audit-plan)

- Base : prod `coord/train-ecrans-5` = 32i **@c15b37dde7** (plus récente que 9a67ffc849 de la consigne ; la branche en part directement, aucun merge nécessaire).
- Branche : `m2/audit-plan-1111`. Lecture seule du code : seuls ce rapport, `docs/AUDIT-1111/plan-anciens/*.md` et des bancs `src/__tests__/audit-plan-1111/*.rouge.test.js` sont ajoutés.
- Chaque faute ci-dessous a un banc `.rouge` **rouge sur 32i**, vérifié en local (vitest ; PGlite pour le jsonb). Cas inventés, noms fictifs.
- Méthode : lecture par moi (Plansperre, porte du plan, planSenden, planStille, serveur `plan_woche_schreiben`, Baustellenkontrolle) et par trois lecteurs en parallèle (Checkliste ; planFolger / LN ; woche.js). **Chaque faute proposée par un lecteur a été relue dans le code et prouvée par un banc écrit par moi.** Les candidats non prouvés sont écartés (liste en fin de section 3).

## 1. Inventaire

Domaine : 34 fichiers (sans `App.jsx`). Colonne « bancs » = nombre de fichiers de test qui importent le module.

| fichier | lignes | exports principaux | écritures | bancs |
|---|---|---|---|---|
| `src/lib/woche.js` | 1376 | setDurchfuehrung, fingerprint, gleicherFingerprint, packWeek/unpackWeek, weekEinsaetze, buildICS … | state:durchfuehrung | 593 |
| `src/lib/wocheEntwurf.js` | 142 | wocheAendern, istEntwurf | — | 4 |
| `src/lib/wochenplanZeilen.js` | 200 | zeilenOrdnen, zeileVerschieben, vorwocheVon … | — | 5 |
| `src/lib/laufendeWoche.js` | 104 | laufendeWocheAnlegen | plan:week, plan:index (via planung) | 1 |
| `src/lib/checkliste.js` | 1609 | checklisteEntwurf, checklisteGrappen, materialSorte … | state:projekte | 58 |
| `src/lib/dokument/original/checkliste.js` | 331 | checklisteFuellen | — (PDF) | 58 (en chaîne) |
| `src/lib/dokument/planFolger.js` | 500 | planAbleiten, planFolgen, planFolgenAufGeraet, planFolgerSignatur | state:dokumente (ablage), localStorage | 31 |
| `src/lib/lnwPlanEingaben.js` | 368 | lnwPlanEingaben, lnwPlanGrundlage … | lit state:antraege / anwesen | 10 |
| `src/modules/ln/planzeitStand.js` | 141 | istNachAblage | — | 1 |
| `src/modules/ln/rechnungInsPlan.js` | 83 | rechnungImPlanSetzen, rechnungZuordnenMitPlan | state:rechnungzuordnung, plan:week | 7 |
| `src/modules/ln/components/LnPlanLuecken.jsx` | 35 | écran | — | 2 |
| `src/modules/verwaltung/plansperreFunktion.js` | 151 | stufeVon, typMitStufe, strengFuer, hinweiseBerechnen | (via dokumentTypSpeichern) state:verwaltung | 1 |
| `src/modules/verwaltung/plansperreLage.js` | 18 | lageFuerFunktion | — | 1 |
| `src/modules/verwaltung/components/PlansperreJeFunktion.jsx` | 130 | écran | state:verwaltung (dokumentTypSpeichern) | 0 direct |
| `src/data/repositories/planung.js` | 1960 | planungRepository, wochenLesen, rejeu … | plan:week:*, plan:index, plan:praesenz:*, RPC plan_woche_schreiben(_zeile) | 160 |
| `src/lib/planKopie.js` | 163 | personInhalt, inhaltGleich, kopieStempeln … | — | 6 |
| `src/lib/planKopieForm.js` | 35 | kopieNormalisieren | — | 0 |
| `src/lib/planStand.js` | 134 | planStandStempeln … | — | 13 |
| `src/lib/planTeilSchreiben.js` | 23 | persistTeile | — | 1 |
| `src/lib/planMerge.js` | 756 | planZusammenfuehren, konfliktAnwenden | state:ln | 20 |
| `src/lib/planSpeicherWarten.js` / `components/PlanSpeicherWartet.jsx` | 47 / 35 | attente d'écriture | — | 1 / 1 |
| `src/modules/einsatzsteuerung/planSenden.js` | 531 | planAnAlleSenden, planSendenLage, kopieInWocheSchreiben | state:msgs, state:wa, state:notifv2, plan:week | 31 |
| `src/modules/einsatzsteuerung/planStille.js` | 92 | zuweisungAvise | — | 6 |
| `src/modules/bestaetigung/wochenplanBestaetigen.js` | 53 | wochenplanBestaetigen | — | 2 |
| `src/modules/projekte/components/Checkliste.jsx` | 718 | écran | (appelant) | 17 |
| `src/lib/dispo/wocheErsetzenPlan.js`, `wocheLeeren.js`, `wocheUmschluesseln.js`, `kw41Loeschplan.js` | 372 / 209 / 894 / 509 | remplacement / vidage / réindexation de semaine | state:* (plans) | 7 / 2 / 3 / 5 |
| `src/lib/planung/planSatz.js`, `satzPost.js`, `wochenLots.js`, `einstellungen.js` | 159 / 41 / 391 / 113 | aides de planification | — | 3 / 1 / 7 / 2 |
| `src/lib/dokument/kontrolleErfassenTuer.js` (Baustellenkontrolle) | 98 | kontrolleErfassenTuer | state:dokumente | 1 |

Serveur : `plan_woche_schreiben` (`supabase/migrations/20261030340000_ext21_papierkorb_plan.sql:261`, enveloppe du noyau `20261022130000`) — `authorize('plan.write')` sinon `kein_recht`, CAS par empreinte, `for update`. `plan_woche_schreiben_zeile` (D9, `20261031540300`).

**Lus ligne par ligne : 24 / 34.** Non lus ligne par ligne (NON COUVERT par cet audit) : `planMerge.js`, `planSpeicherWarten.js`, `PlanSpeicherWartet.jsx`, les 4 `lib/dispo/*`, les 4 `lib/planung/*` (et `planung.js` lu seulement sur ses écritures et sa porte). La partie Wochenplan d'`App.jsx` n'est lue qu'aux points cités.

## 2. Contrôles par écriture (résumé)

| écriture | client | serveur | erreurs / dates | verdict |
|---|---|---|---|---|
| semaine du plan (`planung.writeWeek*`, RPC) | `mitWache`, CAS empreinte, rejeu hors ligne | `plan.write`, `for update`, kasten_geaendert | rejeu couvert (k1-offline-plan-*) ; lundi en Berlin (K14) | OK |
| porte d'affectation (`darfEingeplantWerden` → `maPlanbar`) | oui | **non : la Plansperre n'est jugée que côté client** | date de la Schicht, Nacht au jour de fin | NON COUVERT serveur (risque : un client ancien ou une écriture directe planifie un homme gesperrt) |
| case Plansperre (`dokumentTypSpeichern`) | interrupteur `plansperre.je_funktion`, `useSchreibWache`, `laeuft` (double clic) | miroir de la liste « sperrt » seulement | **type de l'écran, pas du magasin** | F-PLAN-01 |
| Plan senden (`planAnAlleSenden`) | garde double clic `LAUFEND`, refus → rien | RLS state:msgs | copie écrite sur la semaine relue | F-PLAN-09, F-PLAN-11 |
| LN / Checkliste dérivés (`planFolgenAufGeraet`) | droits attendus (20 s), `darf` | RLS state:dokumente | signature appareil | F-PLAN-06, F-PLAN-07 |
| Rechnung ↔ plan (`rechnungZuordnenMitPlan`) | porte du mois | — | retour arrière si le plan refuse | F-PLAN-08 |
| Baustellenkontrolle (`kontrolleErfassenTuer`) | droit `dateien` ou `qm_freigabe`, gel signé/archivé | RLS | — | OK |
| Checkliste PDF (`checklisteFuellen`) | — | — | annexe, année | F-PLAN-03, F-PLAN-04 |
| dates de semaine (`weekTagFor`, `isoWeek`, `dayDate`, `vorwocheVon`, `weekIndexForDate`) | — | — | changements d'heure 03/10 2026, 2026-W53, passage d'année : justes | OK |

## 3. Fautes neuves (12)

Bancs : `src/__tests__/audit-plan-1111/`. Aucune n'est connue au bus, dans PREUVES-1111, inventaire-zero, ni chez M1.ba-* (vérifié).

| n° | gravité | fichier:ligne | cause | banc | porteur |
|---|---|---|---|---|---|
| **F-PLAN-09** | **MAJEURE — BLOQUANT TERRAIN : confirmer son planning** (déjà envoyée au bus) | `src/lib/planKopie.js:51` | `inhaltGleich` = `JSON.stringify(a) === JSON.stringify(b)` : l'ordre des clés compte ; la copie envoyée (index 17, `schichten.roh` jsonb) revient avec ses clés triées par Postgres. Après relecture : chaque case envoyée se lit « veraltet » (planSenden.js:190/367 → renvoi à tous), et un REFUS se rouvre « neu gefragt » (bestaetigung/logic.js:297). En prod : mode équipe lit les tables par défaut (planung.js:92) | `plankopie-jsonb.rouge.test.js` (PGlite) | A.chef-lib |
| F-PLAN-01 | MAJEURE (latente, interrupteur AUS) | `src/modules/verwaltung/components/PlansperreJeFunktion.jsx:53` et `:68` → `src/modules/verwaltung/repository.js:621` | la case calcule le type neuf sur le `t` rendu et envoie le type entier ; `{ ...alt, ...felder }` écrase : deux postes → la case du premier est perdue sans trace (faute n°402 refaite) | `plansperre-zelle-veraltet.rouge.test.js` | M2 |
| F-PLAN-02 | MAJEURE (latente, interrupteur AUS) | `src/modules/verwaltung/plansperreLage.js:11` (contre `src/modules/einsatzsteuerung/logic.js:538`) | la Lage ne garde que les hommes dont la liste porte le code ; la porte lit l'homme SANS fonction comme Helfer → compte faux et dialogue « Sperre verschärfen? » (PlansperreJeFunktion.jsx:58-59) muet pour lui | `plansperre-lage-ohne-funktion.rouge.test.js` | M2 |
| F-PLAN-03 | MAJEURE | `src/lib/dokument/original/checkliste.js:199` | un article coché qui part en annexe `material_ohne_zeile` perd son visa (nom du contrôleur) : le PDF envoyé ne montre plus le contrôle | `checkliste-annexe-visa.rouge.test.js` | A.chef-lib |
| F-PLAN-06 | MAJEURE | `src/lib/dokument/planFolger.js:251` (+ 461-464) | une naissance refusée (réseau) consomme `einmalJeTab` ; le passage suivant est « gehalten » donc « propre », la signature appareil est rangée : LN et Checkliste ne naissent plus, même après rechargement, tant que le plan ne bouge pas | `planfolger-geraet.rouge.test.js` | A.chef-lib |
| F-PLAN-08 | MAJEURE | `src/modules/ln/rechnungInsPlan.js:56` | le retour arrière quand le plan refuse ré-`bestaetigen` sans `zeitraum/zr_von/zr_bis` et sous l'acteur courant : l'état d'avant est perdu (et journal / avis en double) | `rechnung-zuordnung-rueckweg.rouge.test.js` | M2 |
| F-PLAN-07 | MINEURE | `src/lib/dokument/planFolger.js:444` | la signature appareil ignore `anlass` : un passage « laden » (qui ne crée jamais de version) fait sauter le passage « plan » du même contenu | `planfolger-geraet.rouge.test.js` | A.chef-lib |
| F-PLAN-04 | MINEURE | `src/lib/checkliste.js:1267` | l'année de l'annexe Personal ne lit que `von` : 30.12 → 02.01 sort « Einsatzdatum 2026 » | `checkliste-jahreswechsel-lnstand.rouge.test.js` | A.chef-lib |
| F-PLAN-05 | MINEURE | `src/lib/checkliste.js:1048` | `lnStand` dit « vollständig » quand tous les jours sont storniert | idem | A.chef-lib |
| F-PLAN-10 | MINEURE | `src/lib/woche.js:1356`, `:1367` (`buildICS`) | SUMMARY / DESCRIPTION non échappés (RFC 5545) : un Hinweis multi-ligne injecte un second VEVENT ; DTSTAMP sans `Z` | `woche-ics-avis-fingerprint.rouge.test.js` | A.chef-lib |
| F-PLAN-11 | MINEURE | `src/modules/einsatzsteuerung/planStille.js:73` | `alle[0]` pris pour « le premier Einsatz de la semaine » ; l'entrée suit les blocs, pas les dates : l'avis pointe sur le vendredi | idem | M1 (einsatzsteuerung) |
| F-PLAN-12 | MINEURE | `src/lib/woche.js:83` (+ `:108`) | empreinte jointe par « \| » sans échappement : une Baustelle avec « \| » décale les champs, un changement de fonction ne redemande pas la confirmation | idem | A.chef-lib |

Écartés (non prouvés ou sans effet réel) : sorte de l'article relue du nom au PDF (les noms du catalogue portent leur sorte) ; `packWeek` qui retire un Kasten nul (aucun producteur) ; `wocheAendern` sur une `Date` ; `schichtEnde` sur un lundi « date seule » ; signature hôte sans absences (planFolger.js:328, effet seulement jusqu'au prochain changement du plan) ; comparaison d'horodatages par chaîne (`planzeitStand.js:111`, aucune écriture à décalage aujourd'hui) ; `PLANFOLGER_PAUSE_MS` exporté mais 2000 codé en dur dans App.jsx ; case OK cliquable sur une ligne « entfällt » (Checkliste.jsx:341) ; Zeitraum figé de Checkliste.jsx:122-132 ; `checklisteAnrWahl` qui compte les jours storniert.

## 4. NON COUVERT (aucun banc)

- Serveur : la Plansperre n'est pas jugée par `plan_woche_schreiben` (client seul) ; `mitarbeiter.planbar` ne connaît pas « sperrt auch wenn fehlt » (docs/schalter/plansperre-je-funktion.md).
- `PlansperreJeFunktion.jsx` : aucun banc ne rend l'écran ni `setzen`.
- `planKopie.js` : `personInhalt`, `inhaltGleich`, `kopieVon`, `hatKopieInWoche`, `kopieAus`, `tagAusKopie`, `zeileAusKopie` ; `planKopieForm.kopieNormalisieren` — et aucun banc ne fait l'aller-retour jsonb (d'où F-PLAN-09).
- `checkliste.js` : `eigentumBuendeln`, `rohFunktion`, `einsatzDetails`, `geplantesMaterial`, `materialZeilen`, `psaSollJeFunktion` ; `checklisteFuellen` sans cas d'annexe ni de visa.
- `planFolger.js` : `PLANFOLGER_VON_PLAN`, `PLANFOLGER_PAUSE_MS`, `PLANFOLGER_RECHTE_FRIST_MS`, `PLANFOLGER_DIAG` ; `lnwPlanEingaben.js` : `schichtSid`, `einsaetzeIso`, `lnwOhneAbwesende`, `lnwPersonalnummern`, `lnwPlanKopf`, `lnwPlanErgaenzt`, `PLAN_LUECKE_IST` ; `rechnungInsPlan.tagDerBox`.
- `planStand.schichtHatInhalt`.
- Les 10 fichiers non lus ligne par ligne (section 1).
- Anciens constats corrigés sans banc : 36 (section 5), dont les plus risqués : S018-5 (XSS à l'impression du plan, App.jsx `esc` / `sichereUrl`), S029-5 / S029-8 / S011-5 (écritures dans un mois clos), S020-6 / S020-7, S019-2, A#28 (`waState` après « Plan an alle senden »), RETEST l.223 (motif Storniert fermé sans réponse).

## 5. Anciens audits

Tables complètes : `docs/AUDIT-1111/plan-anciens/bugs947.md`, `dispo-einsatz.md`, `communs.md`. Bancs « corrigée-prouvée » relancés sur 32i : 43 + 57 + 43 fichiers, **tous verts** (336 + 491 + 463 tests). Les corrections BUGS-947 (bugs947/integration, 18.10) sont bien dans 32i pour le domaine Plan, sauf A#5 (« NON FAIT » au RAPPORT-L01).

| source | constats Plan | PROUVÉE | SANS BANC | ENCORE PRÉSENTE | REJETÉE / VOULUE | NON VÉRIFIABLE |
|---|---|---|---|---|---|---|
| BUGS-947 (L03 plan, L10, L11, TOUS-LES-BUGS filtré, CLOTURE, TRAIN-3-DETTES, ROUTAGE) | 74 | 54 | 18 | 1 | 1 | 0 |
| DISPO-444, DISPO-502, KW41-515, WOCHENPLAN-MAQUETTE-399, EINSATZSTEUERUNG | 69 | 29 | 17 | 3 | 11 | 9 |
| communs (AUDIT-*, TEST-ULTIME, TEST-FINAL, SIM5, VT2609, K4, E3-E9, REVUE/PREUVES-1111, inventaire-zero, LOT-L) | 55 | 39 | 1 | 5 | 6 | 4 |
| **total** | **198** | **122** | **36** | **9** | **18** | **13** |

Lus : BUGS-947 197 constats lus dans L03 + L10 + L11 (74 retenus Plan) ; rapports Plan 7 / 7 (données brutes de DISPO-444/502 non lues, voulu) ; communs 47 / 48 fichiers (la mesure brute `MATRICE-RLS-1111-mesure.json` remplacée par sa version `.md`).

Les 9 ENCORE PRÉSENTES :

| réf | état | preuve | suite |
|---|---|---|---|
| BUGS-947 A#5 / X5 — notes `state:hinweise` clé `${wi}_${bi}` (position de la semaine) : `addWeek` re-trie, la note passe sur une autre semaine (App.jsx:9886, :9995, addWeek :2598-2616) | CONNUE (RAPPORT-L01 « NON FAIT », L01 = 7 non faits) | banc accusateur `src/__tests__/bugs947/l16/l16-vivants.test.js` « A#5-① » | rien de neuf |
| EINSATZSTEUERUNG E33 = F12d — 429 / 5xx du géocodage écrit « Startadresse nicht gefunden » pour toujours (`strecke-holen.js:71-74`) | CONNUE (revue M1 einsatzsteuerung, @5f95aa35bf) | `src/modules/einsatzsteuerung/__tests__/f12d-429-ist-kein-nicht-gefunden.test.js.rouge` | rien de neuf |
| RETEST-QUEUE l.216 ① — Bereitschaft : `fahrerKandidaten` jamais passé (App.jsx:10169) | ENCORE PRÉSENTE | `alt-retest216-vt15.rouge.test.js` | FAUTE MINEURE → A.chef-uniques |
| RETEST-QUEUE l.216 ② — pastille masquée quand personne n'est planifié (App.jsx:10093) | ENCORE PRÉSENTE, décision métier attendue (statut RESERVE) | — | décision |
| RETEST-QUEUE l.227 — la corbeille du dernier jour d'un Kasten appelle `delB` (Baustelle entière, toutes semaines ; App.jsx:8435, :8628-8651), garde : mot « LÖSCHEN » | ENCORE PRÉSENTE, décision de Wilfrid attendue (RESERVE) | — | décision |
| RETEST-QUEUE l.264 — import / restauration contournent `darfEingeplantWerden` (App.jsx:2778-2796, excel.js:248-253), sans rapport des noms écartés | ENCORE PRÉSENTE, décision ⓐ/ⓑ/ⓒ non prise (OPEN) | — | décision |
| VT2609 app-befunde[15] — adresse du Kasten (`setAddr`, App.jsx:8773, seul `block.addr`) ne suit pas un renommage (`adresseUmbenennen.js:33` ne lit que le carnet) | ENCORE PRÉSENTE | `alt-retest216-vt15.rouge.test.js` | FAUTE MINEURE → A.chef-lib |
| PREUVES-1111 S-DROITS-02 — `wochenplan_versand` modifiable en REST direct | CONNUE : correctif `20261111424200_m2_droits_spiegel_nur_trigger.sql:24-25` derrière la porte `e42_42` (AUS) | `src/__tests__/m2-s-droits/s-droits-02-spiegel-nur-trigger-pglite.test.js` | allumage = A |
| EINSATZSTEUERUNG E03 — fiche neuve au nom d'un collègue sans avertissement (`bugs947/umbenennen.js:129`) | hors Plan (Stammdaten) | — | réf envoyée à M2 |
| DISPO-444 D444-8 — `.kf-spring` 1.1em hors échelle (`styles.js:2825`) | hors Plan (styles, cosmétique) | — | réf envoyée à M2 |

(E03 et D444-8 sont comptées dans les 3 « encore présentes » du lot DISPO/EINSATZSTEUERUNG ; A#5 et F12d sont CONNUES.)

## 6. Compte final

- Fichiers lus ligne par ligne : 24 / 34.
- Fautes neuves : **12** (MAJEURE 6, dont 1 BLOQUANT TERRAIN : F-PLAN-09 ; MINEURE 6) + 2 anciennes encore présentes prouvées par banc (MINEURE).
- BLOQUANTE : 0.
- Connues : A#5 (L01), F12d (M1), S-DROITS-02 (porte e42_42 AUS), Storniert dans checkliste.js (A.chef-lib), allEinsaetze / P032-4 / P001-4 dans woche.js, hotfix LN-Zeitraum (@6da4d2d25e, AUS).
- Décisions attendues : RETEST l.216 ②, l.227, l.264.
- Interrupteur `plansperre.je_funktion` : **ne pas l'allumer avant la correction de F-PLAN-01 et F-PLAN-02.**
