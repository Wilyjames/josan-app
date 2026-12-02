# Schalter `stunden:konto_erklaerung_1202` — das Stundenkonto erklärt sich selbst

02.12.2026, M9 (Los `m9/stunden-erklaerung-1202`), angefragt von M3 nach einem Bildschirmfoto der Eigentümerin.
Nur Client, keine Migration. Standard AUS (Schlüssel fehlt).

## Warum
MA-App, Stunden → « Urlaub & Stundenkonto »: « −43:06 h » war für Mitarbeiter nicht verständlich. Der Satz « Stand aus
der Urlaubs-Verwaltung, nicht neu berechnet » stand **unter dem Stundenkonto**, betrifft aber nur den Urlaub — das
Stundenkonto selbst wird bei jedem Anzeigen neu gerechnet (Saldo = geleistet + Gutschrift − Soll).

## Was der Schlüssel tut
- **AUS** (fehlt, anderer Wert, Karte unlesbar): der Bildschirm von gestern, Byte für Byte.
- **AN** (`read_from["stunden:konto_erklaerung_1202"] = "an"`):
  1. Der Urlaubs-Satz steht direkt unter dem Urlaubsbalken, vor der Trennlinie des Stundenkontos.
  2. Unter dem Stundenkonto eine Zeile mit den **schon gerechneten** Zahlen des Bildschirms:
     « Berechnet: {n} Wochen mit Einsatz × {Vertrag} h = Soll … · geleistet … · Gutschrift … → Stundenkonto …. »
     Wechselt der Vertrag im Konto: « Berechnet: 7 × 40 h + 5 × 30 h = … » (Wochen nach Vertragsstunden gruppiert, dieselbe
     Regel wie `stundenkontoSoll`; geschützte Leerzeichen, nie « 30–|40 »).
     Wenn zutreffend, dahinter: « Noch nicht gezählt: {x} h (wartet auf Prüfung) » und/oder « {n} Tage ohne Ist-Zeit » —
     **nur im Konto** (vor dem Montag der laufenden Woche), und ein Tag nie doppelt: von der Konstatierung zurückgehalten →
     « wartet », sonst « ohne Ist-Zeit ».
  3. Ein Link « Welche Wochen? » öffnet ein Blatt mit den Wochen des Kontos: Montag, Soll, Ist, Gutschrift der Woche,
     Differenz **nach** Gutschrift; « wartet auf Prüfung » auf eigener Zeile; darunter Gutschrift gesamt, Summe der Wochen
     und Stundenkonto (gleich). Lokal aus den Einsätzen des Kontos gruppiert, Gutschrift = `gs.tage` nach Montag
     einsortiert, **keine Anfrage**.
  Rundung (r2): `stundenkontoSoll` rundet die **Summe** (round(Σh × 60)). Jede Woche bekommt round(Σ bis zu ihr × 60) −
  round(Σ bis zur vorigen × 60): die Wochen ergeben genau das angezeigte Soll, jede Woche weicht < 1 min von h × 60 ab.
  CSS (r2): zwei Klassen in `maDesign2/stil.js` (`mx-q-umbruch`, `mx-q-ohne-trennung`, nur Jetons) — Stunden.jsx darf
  keinen Inline-Stil tragen (Bank mq2-keine-px).

## Was er NICHT tut
Keine Rechnung ändert sich: Soll (`stundenkontoSoll`), Gutschrift, Saldo und Lohn bleiben, wie sie sind. Das Soll je
Woche im Blatt liest dieselbe Regel (`vertragsWochenstunden`) wie das Soll des Kontos.

## Code und Bänke
- `src/modules/maDesign2/stunden/kontoErklaerung.js` (Schlüssel + reine Hilfe `kontoWochen`), `Stunden.jsx` (Anzeige).
- `src/modules/maDesign2/__tests__/stunden-konto-erklaerung-1202.test.jsx` (AUS Byte für Byte gegen den Stand der Prod,
  Texte und Zahlen auf einer erfundenen Welt), `…-1202-chromium.test.js` (320/1280, hell/dunkel, Ziel ≥ 44 px, Blatt).
