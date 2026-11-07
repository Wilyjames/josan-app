# B.ma3 (coord/ma-v22-material) — t-2 6fb6174a0d + t-1 f9b6e36c79 — C.rel-dt

Base prod 09734a96e. Aucun fichier Dispo touché ; App.jsx, roles.js, styles.js intacts.
Sonde `mat.mjs`, 14 tailles (320×568 → 1920×1080), clair ET sombre (`data-theme`), arbre jetable,
stubs non poussés : `stub-mat.py` (force rueckgabeBis + abholungAngefragt) et 2 objets factices dans « mein ».

| Contrôle | Résultat |
|---|---|
| Défilement horizontal | 0 sur 28 mesures |
| Puces hors carte / coupées | 0 |
| Pastille 20×20 hors bulle / coupée | 0 |
| Contraste puces clair | frist 6.42, abh 5.99 — OK |
| Contraste puces SOMBRE | frist **2.49**, abh **2.67** — < 4.5 |
| Pastille, blanc sur palette | 4.32–13, sauf #c87fd5 **2.82** (aria-hidden, nom complet à côté) |

## t-2 6fb6174a0d (pastilles) — ACCEPTÉ
- m-P1 (mineur) : `MitgliedPastille.jsx` PALETTE #c87fd5, initiales blanches 2.82:1. Décoratif, mais à foncer (ex. #9c4fb0).

## t-1 f9b6e36c79 (puces) — REJETÉ
- MJ-M1 : `MaterialMaBereich.jsx`, couleurs en ligne #8A5119 / #3C6598 sans variante sombre → 2.49 / 2.67 en mode sombre
  (voir `dark-375x667-mat.png`). Correctif : classe + jetons avec variante `[data-theme=dark]` (styles MA v22), plus de style en ligne.
- Fonction inerte tant que la Dispo n'écrit pas ces champs (`rueckgabeBis`, `abholungAngefragt`) : aucun code ne les écrit aujourd'hui.
