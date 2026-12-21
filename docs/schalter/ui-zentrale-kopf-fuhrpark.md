# Schalter `ui:zentrale_kopf` — Fuhrpark (M3.css37b, 13.11.2026 — T32 Rest, Zug 38)

Ergänzt `docs/schalter/ui-zentrale-kopf.md` (Zweig m3/t32-38-1113), gleicher Schalter, gleicher Standard AUS.
- Fuhrpark : Kopf « Ressort · Fuhrpark », Titel allein (kein « X von Y » : wartet auf die Bestätigung des Inhabers).
- Ort : `src/modules/fuhrpark/suche/FuhrparkSuche.jsx` (über allen elf Schirmen gerendert). NICHT in
  `FuhrparkBereich.jsx` : dessen Kopfzeile ist von `lauf4-fuhrpark-suche` ⑤ Wort für Wort gepinnt ; die Pinne bleibt.
- AUS : `ZentraleKopf` gibt `null` → HTML wie heute.
- Bank : `src/modules/gemeinsam/__tests__/t32-fuhrpark-kopf.test.jsx`.
- Rückweg : `update public.app_config set value = value - 'ui:zentrale_kopf' where key='read_from'`.
