# Audit REMONTÉE — LAUF 4 (prod a1f95e4a4)

Bancs : copier `bancs/*.test.js` dans `src/__tests__/audit-remontee/` puis
`TZ=Europe/Berlin npx vitest run src/__tests__/audit-remontee/<fichier>`.

## Constats

| # | Gravité | Constat | Fichier:ligne | Banc |
|---|---|---|---|---|
| R1 | **Bloquant (paie)** | « Zeile löschen » (splice de la ligne) ne réindexe que `state:conf2` et `state:durchfuehrung` ; `state:ist` (clé `semaine_bloc_jour_pos`) n'est pas réindexé, et la paie lit l'Ist par position sans contrôle du nom → chaque MA sous la ligne supprimée est payé sur le pointage de la ligne au-dessus. Banc : B payé 540 min (pointage de A) au lieu de 330. Même défaut probable pour `state:anwesen` et `state:psaq`. | src/legacy/App.jsx:9471 (splice) · 9483-9487 (réindexation partielle) · src/lib/schichtSpeicher.js:12 (`DUPLIKATION_SCHICHT_SPEICHER`) · src/modules/zeitbefund/adapter.js:~170 (`zb.ist = istBrancheVon(I[k])`) | bancs/r1-ist-gleitet-nach-zeilenloeschung.test.js — ROUGE |
| R2 | **Majeur (Statistik/Kosten)** | Le coût salarial par Baustelle de la Statistik recalcule chaque Schicht avec l'Ist BRUT : il ignore le décompte du Lohn-Manager (`state:zeitbefunde`, art « abrechnung ») et le mode « nur bestätigt ». Banc : paie 100,00 € (300 min décomptées), Statistik 150,00 € ; en « nur bestätigt » une Schicht non confirmée : paie 0 €, Statistik 150 €. L'agrégat déposé `state:lohnkosten` (lu par les comptes sans taux) hérite du même écart. | src/lib/geld.js:488 · src/modules/statistik/components/StatistikBereich.jsx:266 · (paie : src/modules/lohn/logic.js:313 `karte.istFuer`, zeitbefund/abrechnung.js:746) | bancs/r2-statistik-ignoriert-lohnmanager-abrechnung.test.js — ROUGE (2/3) |
