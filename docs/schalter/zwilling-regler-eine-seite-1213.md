# Schalter `zwilling:regler_eine_seite_1213` (J2, 13.12.2026 — Tabelle C, Zeile 213, Mission M4.7)

## Worum es geht
M4.7: „Einstellung auf einer Seite: Profil, Träger, Vertretung, Ziele, Stufe.“ Die Übersicht des Reglers zeigte
das alles, aber nur zum Lesen; die Vertretung wurde auf einem anderen Bildschirm (Verteilung) eingestellt.

Mit dem Schalter AN steht unter der Übersicht „Profil einstellen“: ein Profil wählen, dann auf derselben Seite
- **Träger** wählen (Konten an- und abwählen, „Wahl aufheben“ = Regel des Hauptprofils);
- **Vertretung** wählen (ein anderes Profil oder „keine“);
- **Soll** jedes Ziels setzen (Prozent; gilt für das Ziel des Ablaufs, nicht nur für dieses Profil);
- **Stufen**: Zeilen und Stufen des Profils, Knopf direkt zum Reiter „Selbstständigkeit“.

Gespeichert wird erst mit dem Knopf. Nur die Leitung (`darf_regeln`) sieht die Knöpfe; alle anderen lesen.
Keine neue Tür: `zwilling_profil_traeger_setzen`, `zwilling_vertretung_setzen`, `zwilling_regler_soll_setzen`
prüfen ihre Rechte selbst; eine Absage erscheint als deutscher Satz. Sind die Träger nicht lesbar, steht die Zahl der
Konten dort, wie bisher.

## Schalter
- `app_config.read_from["zwilling:regler_eine_seite_1213"] = "an"` → AN. Braucht `zwilling:regler_1213`. Die Träger
  lesen/schreiben braucht serverseitig `fix:nur_hauptprofil_1213` (sonst: Zahl der Konten, keine Wahl).
- fehlt / jeder andere Wert → AUS (Standard, Prod): die Übersicht wie bisher, Zeichen für Zeichen.
- Keine Migration. Client: `src/modules/zwillingRegler/eineSeite/`, eine bestehende Zeile (Übersicht) und eine
  Import-Zeile in `etape7/ReglerSeite.jsx`.

## Bank
`src/modules/zwillingRegler/__tests__/eine-seite-1213.test.jsx`. Szene: `zwillingRegler/__tests__/browser/eine-seite.html`
(`?dark=1`, `?premium=1`, `?drole=lohn`, `?auf=1`).
