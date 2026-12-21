# Schalter `ui:zentrale_kopf_kompakt` (M6.DIAG, 17.11.2026 — HF8)

## Worum es geht
Der Kopf « Ressort » von `ui:zentrale_kopf` war ein dunkles Band über die ganze Breite, mitten im Schirm.
Mit diesem Schalter wird er eine Zeile oben, vor der Suche : « RESSORT · Titel · Satz … Zahl Label », ohne Band.

## Schalter
- `app_config.read_from["ui:zentrale_kopf_kompakt"] = "an"` → EIN ; sonst AUS (Standard) : Wort für Wort wie heute.
- Wirkt nur zusammen mit `ui:zentrale_kopf` : allein schaltet er nichts ein.
- Einziger Leser : `zentraleKopfKompaktAn()` in `src/modules/gemeinsam/zentraleKopfKompakt.js`.

## Was EIN ändert
- Ein Attribut `data-kompakt` am Kopf der 6 Zentralen (Fuhrpark, Personal, Lohn & Gehalt, Controlling, LN, Dokumentation).
- Die Feuille `src/modules/gemeinsam/zentraleKopfKompakt.css` (jede Regel unter `[data-kompakt]`), hell, dunkel, Telefon.
- Kein Text, keine Reihenfolge, keine Daten, kein Recht geändert. Die übrigen ModulKopf (Material, Projekte, …) bleiben.

## Banc
`src/__tests__/hf8/hf8-zentrale-kopf-kompakt.test.jsx` (AUS = Rendu des Gel 8b2c35a640 aufs Byte, `gel-rendu.json`).
