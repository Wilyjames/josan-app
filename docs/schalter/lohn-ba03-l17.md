# Schalter Lohn L16 / L17 / L18 / L23 (M1.ba-03, 12.11.2026) — Runbook für A

Zweig `m1/ba-03-paie-1111`. Vier Schalter. Sie schließen die MAJEUREN L16, L17, L18 und L23 aus `docs/AUDIT-1111/lohn.md` (M2.audit-lohn).
**Nur A schaltet.** Zuerst Staging, dann Prod. Keine Migration. Ort, Umlegen und Zurück wie in `docs/schalter/lohn-ba03-l14-l15.md`.

| Schlüssel | Datei | AUS (heute) | `"an"` | Art | Bank |
|---|---|---|---|---|---|
| `lohn:urlaubsentgelt_nur_bezahlt` | src/modules/lohn/urlaubsentgelt.js | Der 13-Wochen-Schnitt (nur mit Option `13wochen`) zählt Schichten mit `lohnZaehltNicht` (nicht bezahlt) mit : 20,25 €/h statt 15 €/h | Nur bezahlte Schichten zählen (§ 11 BUrlG) | **Lohnbetrag** (Urlaubsentgelt) | `ba03-l17-urlaubsentgelt-nur-bezahlt` |
| `lohn:wochenstunden_vertrag_am` | src/modules/lohn/vertragsWochen.js | Das Wochen-Soll des Stundenkontos liest den Vertrag von HEUTE : eine Oktoberwoche als Werkstudent zählt 38,8 h statt 18,5 h | Der Vertrag des Montags dieser Woche (`vertragVerlauf`, L-M9) | Stundenkonto-Soll (Anzeige MA + Lohn) | `ba03-l18-wochenstunden-vertrag-am` |
| `lohn:azk_vormonat_monat_zu` | src/modules/lohn/components/NachweisTab.jsx (`setVormonat`) | « AZK Vormonat (h) » schreibt `state:nachweis` auch in einem abgeschlossenen Monat (die 3 anderen AZK-Türen verweigern) | Verweigerung mit Satz, wenn `abschlussRepository.istGeschlossen(monat)` ; nach dem Wiedereröffnen wieder möglich | Geste (abgeschlossener Monat bleibt fest) | `ba03-l23-l24-azk-vormonat-monat-zu` |
| `lohn:nachweis_pdf_azk_folgemonat` | src/modules/lohn/nachweisVorlage.js | Das unterschriebene PDF hat keine Zeile für das AZK-Geld « Folgemonat » : Gesamt 1 240 €, Zeilen 640 € (der Schirm hat die Zeilen) | Zwei Zeilen wie am Schirm (« AZK Aufbau (einbehalten, Folgemonat) » −€, « AZK Aufbau Vormonat (ausgezahlt) » +€) : die Zeilen ergeben das Gesamt ; das Gesamt selbst ändert sich nicht | Druck | `ba03-l16-pdf-azk-folgemonat` |

Beide Bänke prüfen AUS (Verhalten von heute) und `"an"`. Ein eigener Eintrag `sd.vertragsWochenstunden` geht weiterhin vor.
