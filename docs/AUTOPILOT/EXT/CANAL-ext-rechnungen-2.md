# Canal EXT-05b (Rechnungen 3.5) — branche `ext/rechnungen-2`

Suite d'EXT-05 (3.4, gemergt). Base `integration/r34` (`87e8f555a`).
Ce fichier n'existe que parce que GitHub refuse un draft PR sans commit : il ne contient aucun code.

## Auftrag (Koordinator, PR #6, 28.10.2026 02:42)

1. Inhaber-Entscheid : eine Gutschrift mindert den Erlös ihrer Ursprungsrechnung oder Baustelle, außer sie ist
   schon im eingegangenen Betrag abgezogen. Keine doppelte Minderung ; die Erkennung ist durch eine Bank belegt.
2. Inhaber-Entscheid : Monatssperre → erlauben, aber verfolgen. `bestaetigen` in einen geschlossenen Lohn-Monat
   geht durch und wird im Verlauf vermerkt (« nach Abschluss zugeordnet ») ; `ablehnen` und `aufheben` ebenso.
   Hook-Kommentar berichtigen.
3. Abgleich LN ↔ Rechnung (Teilrechnungen, Gutschriften, mehrere Baustellen, Rundung), Ende-zu-Ende-Bank auf VT2609.

## Ligne d'état

- 2026-10-28 · branche posée sur `integration/r34` (`87e8f555a`).
- 2026-10-28 · ② Monatssperre « erlauben, aber verfolgen » (`25fb98d91`) — Bank `ext05b-monatssperre-erlauben-und-verfolgen` 15/15.
- 2026-10-28 · ① Gutschrift mindert den Erlös, nie zweimal (`ee5e91e9b`) — Bank `ext05b-gutschrift-mindert-erloes` 15/15.
- 2026-10-28 · ③ Abgleich LN ↔ Rechnung : Erlös je Kasten aus `buildGeld` (`nurErloes`, 2,9 ms statt 65 ms auf VT2609),
  Teilrechnungen nach Leistungszeitraum, Cent je Rechnung über alle Kästen, Dossier deckt Zeitraum gemeinsam,
  Vermerk nach den Tagen des Kastens — Bänke `ext05b-abgleich-zeigt-das-geld-des-kastens` 8/8,
  `ext05b-ende-zu-ende-abgleich-vt2609` 14/14 (13 rot ohne Fix).
- 2026-10-28 · Nachauftrag (a) des Koordinators (PR #20, 04:37Z) : Migration `20261030050000_ext05_rechnung_rpcs_nur_server.sql`
  — die 5 RPC `rechnung_*` nur noch für `service_role` (Beleg : kein Aufruf mit Nutzer-JWT), Altbestand
  `rechnung_zuordnungen`/`agg_kosten_baustelle` in der Migration benannt ; db-manifest « ausstehend » ; `test:db`
  789/789 (5 rot ohne die Migration).
