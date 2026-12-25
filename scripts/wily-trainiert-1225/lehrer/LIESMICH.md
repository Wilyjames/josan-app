# Der große Lehrer (nur beim Üben, nie in der App)
`lehrer.py` übt ein freies Sprachmodell (multilingual-e5-small, MIT) auf saetze.tsv ; `lesen.py` lässt es jeden Satz und zwei gestörte Fassungen lesen ; `ueben.mjs --lehrer <datei>` gibt das dem kleinen Leser weiter.
Gemessen am 25.12.2026 auf 140 Sätzen von Z0, die keiner kannte : ohne Lehrer 61 % als erste und 77 % unter den ersten drei, mit Lehrer 66 % und 82 %.
Die Datei des Lehrers (12 MB) und sein Modell liegen nicht im Repo. Ohne sie übt `ueben.mjs` wie vorher. `WERK` = Arbeitsordner mit `hf/e5`, `ml/fremd.json`, `ml/z0-halt.json`, `e/` (dieser Baum).
