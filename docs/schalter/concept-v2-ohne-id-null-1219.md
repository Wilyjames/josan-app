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
| Lage voll · « Objekte der Rechnung » (`lage/modell.js`, nur wenn `concept:v2_echte_daten_1217` AUS) | « v2·512c · Nord · Mo 14.12. » | « Baustelle Nord · Mo 14.12. » |

Mit `concept:v2_echte_daten_1217` AN zeigten die « Objekte der Rechnung » schon vorher keine Kennung (`planPostenAn`) : dort ändert sich nichts.

**Nicht geändert (erklärt)** :
- `V2MeinZwilling.jsx` ist ÉPINGLÉ (0 Zeile) : der Filter sitzt im Modell (`mz/modell.js`), das Feld `kurz` kommt leer an. Die lange Kennung bleibt nur im Tooltip (`title={verdiktId}`, Entscheidung D14, schon erklärt). Die Sätze « Dieselbe Kennung wie in Lage und Wochenplan … » bleiben (Text, keine Kennung).
- `Teile.jsx` (VerdiktBlock) bleibt unverändert : es bekommt in Mein Zwilling das schon gefilterte `kurz`.
- Der Rest des Loses K-OHNE-ID-NULL (Dossier, Krise, Wochenplan, Terrain, Warum, Tranche, ListeKarte, « nicht gelesen » statt 0) ist NICHT in diesem Hotfix : er kommt mit dem Zug 5.

**Rückweg** : Clé absent, ≠ "an" (« aus », « AN », `true`, leer, « ein ») oder Karte unlesbar → `kennungText` und `ortStattKennung` geben genau den alten Wert zurück : jedes Bild ist das von vorher, à l'octet. Nichts wird gespeichert : nach dem Ausschalten bleibt nichts.

**Abhängigkeit** : technisch hängt der Filter nur an dieser Clé (er wirkt auch mit `concept:v2_echte_daten_1217` AUS). Regel : keine `concept:v2_*` AN ohne `concept:v2_echte_daten_1217` AN.

**Standardwerte** : Kennung am Bildschirm : keine. Name statt Kennung : « Baustelle X · Tag » (Felder, die schon daneben stehen).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Diese Clé liest, zeigt und automatisiert weder Lohn noch Projekte.

**Banc** (UTC + Europe/Berlin, unter der strengen Wache) : `src/modules/v2/ansicht/__tests__/ohne-id-null-prod-1219.test.jsx` — « avant » = Baum minus geschlossene Liste von 8 Blöcken (je genau 1×, sonst NON PROUVÉ) ; ① AUS à l'octet (6 Werte × echte AUS/AN : Mein Zwilling ×4 Profile, Lage voll, Modell, Objekte) ; ② AN : 0 « v2· », 0 id, 0 Kennung im sichtbaren Text ; ③ Gegenproben ROT ; ④ statisches Rendering 390/1280 (file://, http(s) abgebrochen) ; ⑤ Wachen.

**Hinweis (Fiche-Index / Manifest)** : `fichenIndex.json` hat die Clé von Hand bekommen (+1 Clé, wie `css:v2_ohne_marke_1219`) ; `schalterManifest.json` wird NICHT neu erzeugt (Skripte von C). `src/modules/v2/pilot/plan.js` gibt es in der Produktion nicht : keine Zeile im Plan (kommt mit dem Zug 5).
