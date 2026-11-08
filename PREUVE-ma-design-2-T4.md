# PREUVE ma-design-2 T4 — Stunden 2b 0d64593d36 (responsive du delta, C.rel-css)

Base : claude/ma-design-2 @ 0d64593d36 ; coque f9b41c66bf ancêtre ✓ ; App.jsx 22520 ✓.
Harnais : vite 0d64593d36, `/ma/heute?dev=ma&welt=palette&mid=ma-13`, onglet Stunden par vrai tap (tactile < 1024) / clic.

## Résultat
- 16 tailles × 2 thèmes : 0 défilement horizontal, 0 débordement, 0 cible couverte (elementFromPoint), .mx-side ≥ 1024 (RESPONSIVE-STUNDEN-16x2-T4.log).
- Coupes : seulement césures douces (Stunden­konto, Rest­urlaub) et `(-)` hyphens:auto — mineur, voulu.
- Fin de page avant la barre : 17–18 px à toutes les tailles tactiles ✓ (annoncé 17). Barre visible partout.
- Bureau : .macontent garde padding-bottom 120 px (la règle --sp-4 de la coque ne vise que `.maapp:has(> .mx-tabbar)`) — pas de défaut visible, noté m1 (coque).

## Constats
- **F1 (règle des cibles ≥ 44, exception maintenue)** : `.mx-mnav button` Vormonat / Nächster Monat = **32 × 44** en tactile (ma-app.js L410 `width:32px;height:32px`), segment « Tag » = **43 × 44**. Sous 44 sur les 9 tailles tactiles concernées (320 → 667). Correctif : `min-width:var(--tap,44px)` en tactile (cercle visuel 32 possible avec zone ::before 44) ; segment Tag `min-width:44px`.
- **F2 (beauté, confirme C.rel-k4)** : « Genommen / 2026 » sur 2 lignes (hauteur 44 contre 22 pour les voisines) à TOUTES les tailles, y compris 1920 (stunden-T4-1440.png). Cause `<br />` Stunden.jsx L267.
- m1 : padding bas 120 px au bureau (coque 1b), sans effet visuel.
