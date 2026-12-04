# Schalter `zwilling:lernen_komplett_1204` — Das Netz lernt, komplett (Los T10)

04.12.2026, M10 (Branche `m10/zw-lernen-komplett-1204`, Basis 05c911c11 = `m3/train13-1204`). **Nur Client**, keine Migration,
kein neues RPC (gelesen wird nur das bestehende `netz_schutz_einstufung`, lesend), keine Zeile in `ETAT-CIBLE.json`.
Standard AUS (Schlüssel fehlt; nur « an » schaltet ein — « AN », « an␠ », true: AUS).

## Wann AN wirkt
`lernenKomplettSichtbar(ich)` = `zwilling:lernen_1203` AN (Los L, mit `tagesbericht:netz`) **und** dieser Schlüssel « an »
**und** Leitung (`lernenDarf`). Ohne Los L: keine Karte (wie gestern). Die Messung (`zwilling:messung_1203`) bleibt Voraussetzung.

## Was AN liefert — nur Entwürfe an Los R, nichts wird geschrieben
Modul `src/modules/tagesbericht/zwillingLernenKomplett.js` (rein), Karte `components/LernKarte.jsx` (`LernInhaltKomplett`).

| Abschnitt | Regel | Entwurf |
|---|---|---|
| Engpässe: ein Vorschlag je Engpass | Je gemessenem Engpass (`netz_messung.engpaesse`, höchstens 3) **ein** Vorschlag: (a) **Frist** verlängern, wenn der Median eines Schritts der Funktion (≥ 5 Fälle) die Frist übersteigt (nie kürzen, höchstens 30 Werktage); sonst (b) **anderer Träger**, den der Richter des Clients annimmt; sonst (c) **Vertretung der Funktion** (Erinnerung → Vertretung; nie ein Personenname) — nur auf einem Schritt, den die Einstufung « frei » führt und der weder Lohn noch Geld ist. Sonst gesagt: « zu wenig gemessen », « geschützt », « ohne Funktion », « Einstufung nicht gelesen ». | `frist` · `traeger` · `eskalation ["erinnerung","vertretung"]` |
| Fristen aus der Messung | Alle Schritte mit ≥ 5 Fällen (statt höchstens 5 Zeilen), 5 je Seite, « Weitere anzeigen (n) » (≥ 44 px). Nie ein Ablauf, der als Lohn gilt. | `frist` |
| Erinnern, wenn es oft zu spät wird | Wie Los L, ohne Lohn-Abläufe, paginiert. Über die Erinnerung hinaus **nur** auf einem « frei » eingestuften Schritt (Ablauf und Schritt), ohne Lohn/Geld (Funktion, Katalog, Wörter); sonst nur Erinnerung, markiert « 🔒 Nur Erinnerung … ». Einstufung nicht gelesen: nur Erinnerung. | `eskalation` |
| Könnte wandern (alle Funktionen) | Jede überlastete Funktion (überfällig > 0 oder Engpass), Schritt mit ≥ 5 Fällen, Ziel aus einer **geschlossenen Liste** (dieselbe Abteilung, Stand 28.11; dazu Einsatzleitung → Fuhrpark), Ziel selbst kein Engpass, Rang: Wort im Titel > Nachbar im Ablauf > Abteilung — und der Richter sagt ja. | `traeger` |

Jeder Knopf: `entwurfOeffnen(entwurf)`; nur « Übernehmen » der Leitung in Los R schreibt (`netz_reglage_anwenden`).

## Der Richter des Clients (`traegerUrteil`) = der Wächter des Servers
Ja nur wenn: Einstufung gelesen; Ziel aktive Funktion ≠ Quelle; Ablauf **vor und nach** dem Verschieben nicht Lohn
(`ablaufPaie`: ein Lohnwort irgendwo im Ablauf, Katalog « paie », Lohn-Funktion); keine Lohn/Geld-Funktion auf beiden Seiten
(`LOHN_GELD_FUNKTIONEN`); kein EXTRA-Ablauf (jahresabschluss, steuer_finanzamt, ust_bwa, rechnung_verfolgung,
ausschreibung_angebot); Ablauf **und** Schritt « frei » in der geltenden Einstufung; kein Schutz aus Katalog / Los L; die
Wörter (vollständige Liste des Servers inkl. « plan »: einteil, schicht, disposition, vertretung, einsatztabelle …; gefaltet,
kompakt, Ziffern gefaltet; Nicht-Latein oder Zeichen im Wort → « zweifel ») sagen nichts — vor und nach dem Verschieben.
Strenger als der Server, nie lockerer (Bank ②). Die Entlastungskarte wendet unter AN beim Klick denselben Richter an
(Einstufung beim Klick gelesen; nicht gelesen: gesagt, kein Kandidat).

## Was der Client nicht sieht (deshalb vorsichtig)
`netz_schutz_einstufung` listet nur Ungeklärtes und « frei ». Eine schon als Schutz eingestufte Kategorie (z. B. Geld nur
durch die Tabelle) und `schutz_extra` der Motor-Einstellungen sind für den Client unsichtbar → alles, was nicht « frei » ist,
wird wie Lohn/Geld behandelt (kein Träger, keine Vertretung, Eskalation nur Erinnerung).

## Leistung
Rein, auf höchstens 50 gemessene Schritte begrenzt, `useMemo`; die Einstufung wird **einmal** pro Karte gelesen (ein RPC
zusätzlich, nur unter AN). Gemessen auf dem Prod-Auszug (48 Abläufe): `lernSichtKomplett` 16–32 ms (Bank pglite), < 50 ms
(Bank Einheit, langsamster von 5 Durchläufen).

## AUS
Das Cockpit, die Lernkarte, die Entlastungskarte und die reinen Ausgaben von `zwillingLernen.js` / `entlastung.js` von gestern,
Byte für Byte (md5-Paare gegen die Basis 05c911c11).

## Zurück
Schlüssel AUS (sofort). Nichts zu entfernen.

## Bänke
- `__tests__/zwilling-lernen-komplett-1204-aus.test.jsx` — md5-Paare (`fixtures/zwilling-lernen-komplett-1204-aus.json`, auf
  05c911c11 erzeugt mit `_lernen-komplett-aus-szenen.js`).
- `__tests__/zwilling-lernen-komplett-1204.test.jsx` — Schlüssel, Richter, Wörter, Einstufung, Engpass, Eskalation, Seiten,
  Rendering, Entlastung, Zeit.
- `__tests__/zwilling-lernen-komplett-1204-pglite.test.js` — jeder Vorschlag des Clients auf dem Prod-Auszug: der Server
  (`netz_reglage_anwenden`, zurückgerollt) nimmt ihn an, 0 Ablehnung; Durchlauf Schritte × Funktionen: jedes Ja des Clients
  ist ein Ja des Servers; Entlastung: jeder Kandidat angenommen. Drei Schlüsselstände.
- `__tests__/zwilling-lernen-komplett-1204-browser.test.js` — Chromium 390 / 1280 × hell / dunkel × mit / ohne Los R.
