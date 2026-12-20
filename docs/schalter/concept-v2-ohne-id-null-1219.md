# concept:v2_ohne_id_null_1219

**Profil** : alle Büro-Profile der V2-Schirme (Geschäftsführung `chefin`, Administrator `master`, Teamleitung, Einsatzleitung, Verwaltung) — keine technische Kennung mehr sichtbar, und „nicht gelesen“ / „nicht geprüft“ statt „0“, wo nichts gelesen wurde. Mitarbeiter sehen weiterhin „Du“. Kein neues Recht.

**Clé** : `read_from["concept:v2_ohne_id_null_1219"]` = "an" (AUS par défaut), client seulement. **Empfehlung: an** (règles « aucun id technique visible » et « nicht gelesen au lieu de 0 », relevé r2-kreuz-chromium 19.12).
Lue par `src/modules/v2/ansicht/ohneIdNull.js` (`ohneIdNullAn`). Aucune migration, aucune écriture, aucun réseau, aucune paie.

**Rückweg** : clé absente, ≠ "an" ou carte illisible → chaque fonction de `ohneIdNull.js` rend exactement la valeur d'avant (l'expression de la prod est passée en argument) ; l'écran d'avant, à l'octet. Preuve : banc `src/modules/v2/ansicht/__tests__/ohne-id-null-1219.test.jsx` (① AUS à l'octet, ② AN, ③ contre-épreuve).

**Réserve déclarée (restes ouverts, à décider par le Chef)** — clé AN, la Kennung n'est PAS retirée partout :
- `src/modules/v2/ansicht/mz/V2MeinZwilling.jsx` l.69 et l.192 (fichier ÉPINGLÉ, 0 ligne changée permise) : l'id long reste au survol (`title={a.verdiktId}`, `title={b.verdiktId}`) ; le texte de la Kennung, lui, est vide (filtré dans `mz/modell.js`).
- `src/modules/v2/ansicht/krise/KriseChronik.jsx` l.29 (gardé à l'octet par `krise/__tests__/sprache-1219`) : « Dossier <id> » reste écrit (écran Krise, AUS en R2).

**Ce que fait la clé** (ORDRE N°12, lot P1 n°2 K-OHNE-ID-NULL ; relevé `src/__tests__/quellen-r2-kreuz/r2-kreuz-1219-chromium.test.js`, chefin 1280, 15 constats) :
- **I · keine Kennung** : la Kennung courte « v2·512c » (kurzId de `anschluss/echt.js`, `ansicht/krise.js`, `ansicht/tranche172.js`) n'est plus écrite (Lage voll, Dossier, Teile, Krise, Mein Zwilling, Terrain-Leitung, Tranchenvergleich, Warum) ni portée en `title` ; la ligne « Dieselbe Kennung wie in der Lage » disparaît (Wochenplan, EchtAnsicht) ; là où la Kennung servait de nom (Liste ↔ Karte, mode expert « Objekte », titre « Im Modul öffnen »), on écrit « Baustelle X · Tag ».
- **N · unbekannt ≠ 0** :
  - « nicht geprüft » : déjà dans l'essai (R2 R-2), rien sous la clé. Un domaine sans aucune Schicht jugée parce que rien n'a été lu s'écrit déjà « Fahrzeug: nicht geprüft (Fahrzeuge nicht gelesen) » (`anschluss/echt.js`, `nichtGeprueftText`, essai) ; un 0 JUGÉ (« Fahrzeug: 0 von 2 Schichten geprüft (Fahrzeug nicht zugeordnet) ») reste écrit, clé AUS comme AN (ordre n°20, K-REVUE-2 R3) ; `anschluss/echt.js` = essai, aucun appel de la clé ;
  - Dokumentdeckung : lecture des Einsätze échouée → « nicht gelesen · Einsätze nicht gelesen » (avant : « nicht gemessen ») ; Einsätze lus et aucun bestimmbar → « 0 % · 0 von N Einsätzen bestimmbar » reste, c'est un vrai compte (ordre n°20 de COORD2) ;
  - « Posten offen: 0 » → « kein Posten offen » ;
  - total des Einsätze de la Lage voll, plan non lu : « 0 · Prognose » → « nicht gelesen · Prognose » ;
  - Mein Zwilling sans source lue : « 0 » / « Geprüft: 0 Einsätze dieser Woche für kein Profil. » → « nicht gelesen » / « Eigene Aufgaben nicht gelesen » (le calcul « null statt 0 » de `mz/audit104.js`, déjà livré sous concept:v2_audit_10_4_1219, s'applique aussi sous cette clé).
- Un 0 calculé sur une source lue reste écrit (« 0 Lücken », « 0 Einsätze » de l'horizon lu, ERLAUBT du banc).

**Valeurs par défaut posées (sources)** :
| Valeur | Défaut | Source |
|---|---|---|
| Kennung à l'écran | aucune | règle « aucun id technique visible » (REGLES-FENETRES-C3) |
| Nom à la place de la Kennung | « Baustelle X · Tag » | champs déjà affichés à côté (baustelle, tag) |
| Domaine sans aucune Schicht jugée | — (rien sous la clé) | « nicht geprüft » : déjà dans l'essai (R2 R-2) ; le 0 jugé reste (ordre n°20) |

**Signale** : aucun signal créé.
**Lohn/Projekte : manuell, auf Wunsch des Chefs** — ce lot ne touche ni la paie ni les projets ; aucun montant de paie, aucun motif d'absence.

## Historique prod (hotfix K-OHNE-ID-NULL-PROD, ordre n°53/n°55 de COORD2)

- La partie « Kennung » de cette clé a été déployée en production par le hotfix K-OHNE-ID-NULL-PROD (2d9b15793c, n°55) : la clé `concept:v2_ohne_id_null_1219` est AN en staging et en production depuis 22:03Z (19.12.2026). Ce hotfix ne contenait que `kennungText` et `ortStattKennung` (Mein Zwilling : champ `kurz` ; Lage voll : `span.v2e-id` et « Objekte der Rechnung »).
- Avec ce train, la clé déjà AN allume AUSSI le reste du lot (`kennungTitel`, la partie N « nicht gelesen » à la place de 0, « kein Posten offen ») sans nouvelle décision : à signaler à COORD2 dans la ligne TRAIN-PRÊT.
- Dépendance : aucune clé `concept:v2_*` AN sans `concept:v2_echte_daten_1217` AN. Techniquement le filtre « Kennung » ne dépend que de cette clé (il agit aussi avec 1217 AUS).
- Bancs : `ohne-id-null-1219.test.jsx` (lot complet) et `ohne-id-null-prod-1219.test.jsx` (hotfix prod ; son « avant » est l'arbre moins une liste fermée de 8 blocs, chacun exactement 1 fois, sinon NON PROUVÉ).
- Hotfix prod, partie 2 (K-OHNE-ID-NULL-PROD2, be0b77c3a3) : même clé, Teil 2 : VerdiktBlock (`Teile.jsx`), Dossier (`V2Dossier.jsx`), Krise (`V2Krise.jsx`), Wochenplan (`V2WochenplanBand.jsx`, phrase « Dieselbe Kennung wie in der Lage ») ; AUS : à l'octet. Différence assumée avec le train : la prod2 garde l'infobulle `title={v.id}` (décision D14) ; le train la remplace par `kennungTitel(v.id)` (l'infobulle ne porte plus l'id technique quand la clé est AN). Bancs : `ohne-id-null-prod2-1219.test.jsx` (« avant » calculé sur le code de la prod : NON PROUVÉ sur le train tant qu'il n'est pas adapté).
- Décision COORD3 (22:28Z) : avec le train, l'infobulle perd aussi l'id (kennungTitel), sauf dans V2MeinZwilling.jsx, épinglé.
- Train 5, K-BANCS-PROD-T5 (R3 de K-REVUE-2) : clé AN, le texte d'attente du Wochenplan (`V2WochenplanBand.jsx` l.54) devient « Tippe ein Verdikt an: Grund und Quellen. » (plus de Kennung promise) ; AUS : « … und dieselbe Kennung wie in der Lage. », à l'octet. Restent, déclarés : la même phrase dans `stadt/V2StadtSchicht.jsx` l.51 (écran Stadt OFF, hors de ce lot) et « Dieselbe Kennung wie in Lage und Wochenplan … » dans `mz/V2MeinZwilling.jsx` l.79 et l.199 (ÉPINGLÉ). Bancs `ohne-id-null-prod-1219` et `ohne-id-null-prod2-1219` adaptés au train (note `docs/c3/bancs-prod-t5-1219.md`).


## Historique prod, partie 3 (K-OHNE-ID-NULL-PROD3, 2fc9b21219, déployée)

Texte de la fiche côté prod, gardé tel quel ; le train garde sa version complète ci-dessus.

| Stelle | Vorher | Nachher |
|---|---|---|
| Mein Zwilling · Meine Aufgaben, Fall-Block, Im Blick (`mz/modell.js` l.150 und l.180, Feld `kurz`) | Kennung « v2·512c » neben der Baustelle | leer : der Text der Kennung ist weg |
| Lage voll · Einsatzliste und « Ausgewählte Entscheidung » (`lage/V2LageVoll.jsx`, `span.v2e-id`) | Kennung « v2·512c » | leer |
| VerdiktBlock (`Teile.jsx`, `span.v2e-id`) — Teil 2 : Kopf der Lage (`V2LageKopf`, über dem Leitstand), Dossier (`V2Dossier`), Krise (`V2Krise`), Wochenplan (`V2WochenplanBand` / `EchtAnsicht`), Stadt (`V2StadtSchicht`), Mein Zwilling (Fall-Block) | Kennung « v2·512c » | leer ; der Tooltip `title={v.id}` bleibt (D14) |
| Dossier `V2Dossier.jsx` l.32 und Krise `V2Krise.jsx` l.35 (`span.v2e-id` neben dem Verdikt-Chip) — Teil 2, Befund D1 | Kennung « v2·512c » | leer ; Tooltip bleibt (D14) |
| Wochenplan `V2WochenplanBand.jsx` l.51 (unter dem geöffneten Verdikt) — Teil 2, Befund D1 | « Dieselbe Kennung wie in der Lage: v2·512c » | der ganze Satz entfällt |
| « Warum? » geöffnet (`warum/Warum.jsx` l.79, mit `concept:v2_warum_1218`) und Karten « Heute auf den Baustellen » (`terrain/V2TerrainLeitung.jsx` l.56, mit `concept:v2_ecran_terrain_1217`) — Teil 3 | Kennung « v2·512c » | leer ; Tooltip bleibt (D14) |
| Lage voll · « Objekte der Rechnung » (`lage/modell.js`, nur wenn `concept:v2_echte_daten_1217` AUS) | « v2·512c · Nord · Mo 14.12. » | « Baustelle Nord · Mo 14.12. » |

**Nicht geändert (erklärt)** :
- `V2MeinZwilling.jsx` ist ÉPINGLÉ (0 Zeile) : der Filter sitzt im Modell (`mz/modell.js`), das Feld `kurz` kommt leer an. Die lange Kennung bleibt nur im Tooltip (`title={verdiktId}`, Entscheidung D14, schon erklärt). Die Sätze « Dieselbe Kennung wie in Lage und Wochenplan … » bleiben (Text, keine Kennung).
- `Teile.jsx` (VerdiktBlock, Teil 2 nach dem Befund R2 von K-REVUE-2) : nur der Text der Kennung wird gefiltert (`kennungText`) ; `title={v.id}` bleibt (D14). Abweichung vom Los im Zug 5 : dort auch `kennungTitel` (Tooltip weg) — hier nicht.
- Der Rest des Loses K-OHNE-ID-NULL ist NICHT in diesem Hotfix (kommt mit dem Zug 5) ; mit der Clé AN bleibt die Kennung noch sichtbar in : `warum/DossierWarum.jsx` l.63 und l.86 und `tranchevgl/TrancheVergleich.jsx` l.26 (Clés in der Produktion AUS oder nicht vorhanden ; kommen mit dem Zug 5) ; im Tooltip von `mz/modulWeg.js` l.44 (Knopf « Im Modul öffnen » in Mein Zwilling, nicht in Warum/Terrain : Tooltip wie D14, unverändert) ; im Wartetext des Wochenplans l.54 steht nur das Wort « Kennung », keine Kennung ; « nicht gelesen » statt 0 ebenfalls Zug 5.
- Nicht durch Rendering bewiesen (NON PROUVÉ, nur über die gemeinsame Komponente VerdiktBlock, die allein gerendert wird) : `stadt/V2StadtSchicht.jsx` l.51 (Block öffnet sich nur per Klick, `useState(null)` ; weder jsdom noch happy-dom im Repo) und `anschluss/EchtAnsicht.jsx` l.67 / l.104 (nur mit echten Daten). `EchtAnsicht.jsx` l.68 zeigt die Kennung schon heute nur als Attribut.
- Kopf der Lage, Zweig « gemessen » (`leitstandRechnen` ≠ null) : nicht gerendert (neutraler Bouchon) ; die Verdikte der VerdiktBlock kommen dort aus `useV2Verdikte` (l.23), nicht aus dieser Rechnung.

**Rückweg** : Clé absent, ≠ "an" (« aus », « AN », `true`, leer, « ein ») oder Karte unlesbar → `kennungText` und `ortStattKennung` geben genau den alten Wert zurück : jedes Bild ist das von vorher, à l'octet. Nichts wird gespeichert : nach dem Ausschalten bleibt nichts.

**Abhängigkeit** : technisch hängt der Filter nur an dieser Clé (er wirkt auch mit `concept:v2_echte_daten_1217` AUS). Regel : keine `concept:v2_*` AN ohne `concept:v2_echte_daten_1217` AN.

**Standardwerte** : Kennung am Bildschirm : keine. Name statt Kennung : « Baustelle X · Tag » (Felder, die schon daneben stehen).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Diese Clé liest, zeigt und automatisiert weder Lohn noch Projekte.

**Banc** (UTC + Europe/Berlin, unter der strengen Wache) : `src/modules/v2/ansicht/__tests__/ohne-id-null-prod-1219.test.jsx` — « avant » = Baum minus geschlossene Liste von 8 Blöcken (je genau 1×, sonst NON PROUVÉ) ; ① AUS à l'octet (6 Werte × echte AUS/AN : Mein Zwilling ×4 Profile, Lage voll, Modell, Objekte) ; ② AN : 0 « v2· », 0 id, 0 Kennung im sichtbaren Text ; ③ Gegenproben ROT ; ④ statisches Rendering 390/1280 (file://, http(s) abgebrochen) ; ⑤ Wachen. Teil 2 : `src/modules/v2/ansicht/__tests__/ohne-id-null-prod2-1219.test.jsx` — « avant » = Baum minus 8 Blöcke (`Teile.jsx`, `V2Dossier.jsx`, `V2Krise.jsx`, `V2WochenplanBand.jsx`, je 2) ; ① AUS à l'octet : Kopf der Lage, Dossier, Krise, Wochenplan (zu und geöffnet), Stadt, Mein Zwilling, VerdiktBlock allein ; ② AN : 0 « v2· » / id / Kennung im sichtbaren Text JEDER Ansicht, Tooltip unverändert ; abgedeckt = das « avant » zeigt mindestens eine Kennung (Kopf der Lage, Dossier, Krise, Wochenplan geöffnet, Mein Zwilling, VerdiktBlock) ; ③ Gegenproben ROT pro Ansicht ; ④ Kopf der Lage 390/1280. Teil 3 : `src/modules/v2/ansicht/__tests__/ohne-id-null-prod3-1219.test.jsx` — « avant » = Baum minus 4 Blöcke (`Warum.jsx`, `V2TerrainLeitung.jsx`, je 2) ; « Warum? » geöffnet über den echten Fall-Link (`?v2fall=`), geschlossen, Terrain ; ① AUS à l'octet ; ② AN : 0 Kennung im sichtbaren Text jeder Ansicht, Tooltip unverändert ; ③ Gegenproben ROT pro Ansicht.

**Hinweis (Fiche-Index / Manifest)** : `fichenIndex.json` hat die Clé von Hand bekommen (+1 Clé, wie `css:v2_ohne_marke_1219`) ; `schalterManifest.json` wird NICHT neu erzeugt (Skripte von C). `src/modules/v2/pilot/plan.js` gibt es in der Produktion nicht : keine Zeile im Plan (kommt mit dem Zug 5).
