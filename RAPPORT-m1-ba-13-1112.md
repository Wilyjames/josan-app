# RAPPORT M1.ba-13 — 12.11.2026 · T51 wagon W4 (Alarm-Zentrale)

| Ligne | Branche | État |
|---|---|---|
| T05 | m1/ba-13-t05-1112 | FINI, RENDU |
| T08 | m1/ba-13-t08-1112 | FINI, RENDU (418510 : OUI d'A.mig) |
| T51 W4 | m1/t51-w4-1112 (depuis la prod @41e9dfc9f7) | CODÉ, bancs verts, RENDU WAGON envoyé ; fusions W6 / W3 en attente de leurs têtes |

## W4 — ce qui est livré (src/modules/projekte seulement)
- `alarmZentrale.js` (neuf, pur) : statut §4.1, Handlung §4.4 (5 issues), prévision §3.3 (Ø Verbrauch, Reichweite,
  Erschöpft voraussichtl., NT-Bedarf bis Projektende), NT-Vorschlag, tri par % Rest, Handlungsbedarf (top 3 + 1re RE offen),
  cloches `lvAlarmeTracker` (étages jetzt / jetzt-erschoepft / laeuft / prognose ; enum info | wichtig | kritisch).
- `components/TrackerAlarm.jsx` (neuf) : l'onglet, un bloc par Los ; null sous AUS ou sans Los. Montage : par l'onglet de W2.
- `components/LvWaechter.jsx` : UNE ligne — `(trackerAn() ? lvAlarmeTracker : lvAlarme)(…, heute: berlinTag(new Date()))` + import.
- `lvLose.js` NON touché.

## Décisions (M1) et écarts déclarés
- E2 : un Abruf avec `bezahltAm` compte au paiement (date ≤ aujourd'hui) ; sans date, à la validation (gezaehlt).
  Nom du champ `bezahltAm` proposé à W6/ba-04, confirmation attendue.
- E14 : % Rest = 1 − quote, même source que losStand (soll = mengeLV + mengeNT, budget.quote).
- E7 : total du projet informatif sous AN, aucune cloche « gesamt ».
- TODO(T51-W6) : seuils figés 25 / 40 / 50 %, MwSt 19 % tant que les Parameter W6 ne sont pas posés
  (lecture déjà prévue : projekt.tracker.{alarm,warn,ziel,mwst,beginn,ende}, sinon lvSchwelle).
- RE offen : facture avec Rechnungs-Nr. sans date de paiement passée — une facture validée sans `bezahltAm` compte
  en Menge (E2) ET reste « offen » côté paiement (comme le tableur).

## Interrupteur
`read_from["projekte:nachtrag_tracker"]` (le même que W1). AUS = `lvAlarme` à l'identique (banc glocke-aus : même sortie
avec ou sans `heute`) et onglet null. La fiche `docs/schalter/projekte-nachtrag-tracker.md` est celle de W1 (ba-14) :
la section W4 ci-dessous lui est envoyée en texte, pas écrite ici (hors périmètre, pas de conflit).

> **Ce que l'interrupteur change (W4)** : l'onglet Alarm-Zentrale (TrackerAlarm.jsx, monté par W2) ; les cloches LV
> passent sur `lvAlarmeTracker` (mêmes préfixe / type / destinataires ; étages jetzt, jetzt-erschoepft (kritisch),
> laeuft « NT läuft – nachfassen », prognose (info) ; pas de cloche gesamt). AUS : `lvAlarme` inchangé.

## Migration
AUCUNE.

## Bancs (vitest, sans navigateur ; $S/vt-sur.sh = filtre transitif --propres puis lanceur-piège)
- 13 fichiers `src/modules/projekte/__tests__/t51-w4-*` (+ aide `_t51w4.js`) : a1-nachfassen (bord D5), a2-jetzt-beantragen,
  a3-prognose (0 LN payé neutralisé), a4-beobachten (bord D6), a5-nichts, a6-erschoepft-vor-ende, tri, handlungsbedarf,
  gesamt-info (E7), glocke-aus, e2-mit-datum, e2-ohne-datum, onglet (SSR).
- ROUGE sur la prod @41e9dfc9f7 (worktree, bancs copiés) : 13/13 échouent ; tentatives sortantes : 0.
- VERT sur la branche : 13 fichiers / 26 tests ; tout src/modules/projekte : 76 fichiers / 506 tests ; tentatives sortantes : 0.
- eslint propre.

- 12.11 (M1) : fichier renommé `alarmZentrale.js` ; adaptateur local TODO(T51-W2) jusqu'à la tête de `tracker.js` (ba-14), où je n'écris pas.

- 12.11 10:4xZ : FUSION W6 (m1/t51-w6-1112 @27380017a6, merge). Conflit d'une ligne dans LvWaechter résolu :
  `const an = trackerAn(), { meldungen, soll } = (an ? lvAlarmeTracker : lvAlarme)(…, trackerAn: an, heute)`. Seuils :
  `trackerParameter(projekt)` de tracker.js (W6) ; mes défauts figés RETIRÉS (TODO W6 levé). trackerAn vient de tracker.js.
- E17 (M1) : positions sans quantité exclues du tri et du Handlungsbedarf (`ohneMenge`). Banc t51-w4-b-az-tri : rouge
  sans le filtre (1 sur 3), vert avec. a5-nichts adapté (la position 0 n'est plus listée).
- Bancs après fusion : projekte 81 fichiers / 534 tests verts ; tentatives sortantes : 0.
- ALERTE à M1 : W6 et W2calc créent chacun un tracker.js différent (add/add). W2calc pas fusionné avant sa décision.

- 12.11 10:40Z : FUSION de m1/t51-w2-1112 @fb1c85f83a (W6 + W2calc unifiés par ba-04). tracker.js = ba-14 ; seuils et
  interrupteur importés de trackerEinstellungen.js. 84 fichiers / 603 tests verts, sortantes 0.
  L'adaptateur local (compté E2, % Rest) RESTE : tracker.js n'a pas encore E2 (heute, validé sans date) et trackerDaten.js
  (registre) n'est pas sur la branche. Je le retire à la tête E2 de ba-14.

- 12.11 10:55Z : fusion de m1/t51-w2-1112 @bd6487751b (écrans W2b) : 87 fichiers / 625 verts. `bezahltAm` confirmé par ba-04.
  Refactor prêt (alarmZentrale sur trackerDaten.trackerStand + tracker.js, adaptateur retiré ; `abruf.validiert` posé par W4),
  gardé dans le scratchpad (w4-refacto/), PAS committé : la tête E2 de ba-14 (@c4b5e25a82) + W2 donne 2 rouges dans
  t51-w2-ecrans (Cockpit, banc de ba-04), reproduits SANS code W4. BLOQUÉ signalé (bus ihsx / czv9, M1).

- 12.11 11:01Z : fusion de m1/t51-w2-1112 @dd9dcc40fd ; REFONTE appliquée : adaptateur retiré, chiffres de tracker.js via
  trackerDaten.trackerStand (validiert posé par le pont), seuils de trackerEinstellungen. 88 fichiers / 633 verts ; sortantes 0.
  Rouge restant déclaré : audit-schirm-rendu ⑨ (+ EinsatzProjektChip, ProjektFacette de W1 ; + TrackerAlarm de W4), fichier hors
  périmètre → FAUTE à ba-14 (bus z84v). RENDU correctif 3 : bus t2qt.

- 12.11 11:05Z : fusion de m1/t51-w2-1112 @4c9caf5277 (ba-14 75d49c96b4, W3 trackerStatus @5ab16c9002, W1 @80a6ddec36), sans
  conflit. 97 fichiers / 1040 verts ; seul rouge : ⑨ (ba-14, un seul auteur ; 3 noms dont TrackerAlarm). Décisions DÉFINITIVES du
  propriétaire appliquées dans W4 : E7 (aucune cloche du total), E17 (sans quantité hors des alarmes) ; E1, E3, E5 = tracker.js / W6.

- 12.11 11:10Z : fusion de m1/t51-w2-1112 @2460388bcd (E13 libellés fixes, E2 définitif ohneDatumZaehltValidiert=false, E7).
  Bancs W4 alignés sur E2 définitif (LN compté seulement payé). 1039 verts, seul rouge ⑨ (ba-14). W4 ne génère aucun « ≤ x % ».

- 12.11 11:27Z : fusion de m1/t51-w2-1112 @8a1127bede (W1 ⑨ avec TrackerAlarm, w2calc @e6e7b327a1, W3 @346601a4a7 ; onglet
  <TrackerAlarm> monté par ba-04). ZÉRO ROUGE : 97 fichiers / 1052 verts (projekte, t51-*, audit-schirm-rendu) ; sortantes 0.

- 12.11 11:33Z : AUDIT métier T51 sur W2 @8a1127bede (bus l34k) : F1–F11, couverture des 195 points, E1–E17. Repros F1–F4
  envoyées à ba-04 (bus 308n). Dispatch M1 : F7 et F8 à moi.
- 12.11 11:45Z : F7 (Handlung en couleur §7.2, bouton d'action par ligne via `onAktion` + droit) et F8 (NT in Prüfung →
  nachfassen). Bancs t51-w4-f7, t51-w4-f8 : rouges avant (4/6), verts. 99 fichiers / 1058 verts ; sortantes 0.

## POINT D'ARRÊT
F7/F8 poussés. Pour que le bouton F7 serve, l'hôte (LvLosePanel, ba-04) passe `onAktion` et `darf` à <TrackerAlarm>.

---

# RAPPORT M1.ba-13 — T08 « Protocole véhicule daté après coup » (12.11.2026)

Branche `m1/ba-13-t08-1112`, tirée de la prod @ed6b4c7ad0 (git merge, jamais de rebase).
Concept : `travail/concepts/T08.md` (bus). Interrupteur : `read_from["fuhrpark:protokoll_datum"]`, **AUS par défaut**.
(T05 est fini sur `m1/ba-13-t05-1112`, avec son propre rapport.)

## Tableau
| livrable du concept | où | état |
|---|---|---|
| Champ date et heure (défaut maintenant, passé permis avec motif, futur refusé) | FahrzeugProtokollSheet.jsx (EIN), `protokollZeit.js` | FAIT |
| Pas de chevauchement avec un autre détenteur | `protokollZeitFehler` (client) + migration (serveur, 42501) | FAIT |
| Le Verlauf garde l'heure de saisie ET l'heure déclarée | repository.js : `ts` + `zeitpunkt`/`zeitpunktGrund` ; Verlauf `zeitpunkt`, `erfasst` | FAIT |
| Migration NEUVE | `20261112418510_t08_fuhrpark_protokoll_datum.sql` (réserve M1 ; était le provisoire 990000) | relecture A.mig |
| Fiche | `docs/schalter/fuhrpark-protokoll-datum.md` | FAIT |

## Décisions (pourquoi)
- **Vide = maintenant, rien n'est envoyé** : le geste d'aujourd'hui reste exactement celui d'aujourd'hui, même sous EIN
  (R33 : la remise des clés ne bloque jamais ; aucune règle nouvelle ne juge un protocole sans `zeitpunkt`).
- **Motif dès 15 min** dans le passé (en dessous, c'est la même remise) ; futur refusé avec 5 min de marge d'horloge.
- **Chevauchement** lu dans les protocoles non révoqués du véhicule, chacun à son heure : Rückgabe refusée si un autre
  détenait la voiture à T, ou si une Rückgabe suit ; Übernahme refusée si la Rückgabe d'un autre suit. Une Übernahme
  sur un détenteur sans Rückgabe ensuite reste une remise de main en main, comme « maintenant » aujourd'hui.
- **Kilométrage** d'un PV antidaté : jugé contre les protocoles d'AVANT son heure (`protokolleVor`), et pas au-dessus
  de celui d'après.
- **Un PV antidaté qui n'est pas le dernier ne déplace pas la Zuordnung** (sinon un trou rempli dans le passé
  enlèverait la voiture à son conducteur actuel). S'il est le dernier, la Zuordnung suit comme aujourd'hui, datée du jour.
- Pour T07 (ba-14, conducteur à la date) : l'heure réelle d'un protocole = `zeitpunkt`, sinon `ts`
  (`protokollWann`, exporté).

## Bancs (vitest, sans navigateur, 4 VITE_SUPABASE_* retirées)
| banc | sur la prod (sans le correctif) | avec |
|---|---|---|
| `src/modules/fuhrpark/__tests__/t08-protokoll-datum.test.js` (11) | 8 rouges (seuls les cas de règle pure et AUS passent) | **11 verts** |
| `src/__tests__/t08/fuhrpark-protokoll-datum-pglite.test.js` (5) | 2 rouges (matrice EIN, fonction serveur) | **5 verts** |
| voisins : 485 fichiers qui nomment fuhrpark (7533 tests) | — | verts sauf 2 : `sceaux-morts-aucun-de-plus` (DÉJÀ rouge sur la prod @ed6b4c7ad0, BEWEIS : pas à moi) ; `r1-nachzug-szenen` (délai de 20 s sous charge, vert seul) |
| PGlite d'inventaire (sondes, déclencheurs app_state, fuhrpark, t08) : 177 fichiers, 3336 tests | — | verts sauf 1 ATTENDU : `c-eventlog-stand-ohne-transition` ⑤ compte les déclencheurs d'app_state — **+1 déclencheur** (trg_17_fuhrpark_protokoll_datum) ; acte de registre combiné demandé par M1 à A.chef-train (avec T11, trg_15c) ; borne NON touchée ici |

## POINT D'ARRÊT
- Tête poussée @df21e75c7e (+ ce rapport). Mes ajouts sont hors des lignes de ba-05 : 0 conflit (merge-tree) avec m1/ba-05-terrain-fuhrpark-1111, m1/t02-1112, m1/ba-14-t07-1112 et la prod.
- Attendu : numéro de migration par A → renommer le fichier (et MIG du banc PGlite), relecture A.mig, RENDU WAGON.
