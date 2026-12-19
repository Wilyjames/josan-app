# concept:v2_ohne_id_null_1219 — HOTFIX PROD (Teil « Kennung »)

**Clé** : `read_from["concept:v2_ohne_id_null_1219"]` = "an" (AUS par défaut), client seulement. Aucune migration, aucune écriture, aucun réseau, aucune paie.
Lue par `src/modules/v2/ansicht/ohneIdNull.js` (`ohneIdNullAn`, `kennungText`, `ortStattKennung`). Lot K-OHNE-ID-NULL-PROD, ordre n°53 de COORD2, 19.12.2026.

**Profil** : alle Büro-Profile, die « Mein digitaler Zwilling » und die volle Lage sehen (Geschäftsführung, Administrator, Teamleitung, Einsatzleitung, Fuhrpark, Unterkunft, Material, Statistik …). Keine technische Kennung mehr sichtbar. Mitarbeiter : unverändert (« Du »). Kein neues Recht, kein Lohn, kein Betrag, kein Abwesenheitsgrund.

**Empfehlung: an** (Regel « keine technische Kennung sichtbar » ; heute zeigt die Produktion « v2·xxxx » in Mein Zwilling und in der Lage).

## Was die Clé AN ändert

| Ort | Vorher (AUS) | AN |
|---|---|---|
| Mein Zwilling · Meine Aufgaben, Fall-Block, Im Blick (`mz/modell.js` l.150 und l.180, Feld `kurz`) | Kennung « v2·512c » neben der Baustelle | leer : der Text der Kennung ist weg |
| Lage voll · Einsatzliste und « Ausgewählte Entscheidung » (`lage/V2LageVoll.jsx`, `span.v2e-id`) | Kennung « v2·512c » | leer |
| VerdiktBlock (`Teile.jsx`, `span.v2e-id`) — Teil 2 : Kopf der Lage (`V2LageKopf`, über dem Leitstand), Dossier (`V2Dossier`), Krise (`V2Krise`), Wochenplan (`V2WochenplanBand` / `EchtAnsicht`), Stadt (`V2StadtSchicht`), Mein Zwilling (Fall-Block) | Kennung « v2·512c » | leer ; der Tooltip `title={v.id}` bleibt (D14) |
| Dossier `V2Dossier.jsx` l.32 und Krise `V2Krise.jsx` l.35 (`span.v2e-id` neben dem Verdikt-Chip) — Teil 2, Befund D1 | Kennung « v2·512c » | leer ; Tooltip bleibt (D14) |
| Wochenplan `V2WochenplanBand.jsx` l.51 (unter dem geöffneten Verdikt) — Teil 2, Befund D1 | « Dieselbe Kennung wie in der Lage: v2·512c » | der ganze Satz entfällt |
| « Warum? » geöffnet (`warum/Warum.jsx` l.79, mit `concept:v2_warum_1218`) und Karten « Heute auf den Baustellen » (`terrain/V2TerrainLeitung.jsx` l.56, mit `concept:v2_ecran_terrain_1217`) — Teil 3 | Kennung « v2·512c » | leer ; Tooltip bleibt (D14) |
| Lage voll · « Objekte der Rechnung » (`lage/modell.js`, nur wenn `concept:v2_echte_daten_1217` AUS) | « v2·512c · Nord · Mo 14.12. » | « Baustelle Nord · Mo 14.12. » |

Mit `concept:v2_echte_daten_1217` AN zeigten die « Objekte der Rechnung » schon vorher keine Kennung (`planPostenAn`) : dort ändert sich nichts.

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
