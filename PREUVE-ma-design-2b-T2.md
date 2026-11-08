# PREUVE MA-DESIGN-2b T2 — C.rel-css — Stunden + Plan @ 31abd9f2cc (iz0a, demande A cyil ; remplace aae88432a5)

Verdict sur 31abd9f2cc : **À REPRENDRE** (M1 Plan, M2 Stunden). **Les deux points sont levés sur 410d2a6bc3** (vérification ciblée, voir plus bas).

- App.jsx 22520. Harnais welt=palette, mid=ma-13. 14 tailles + 1100 et 1150, × clair/sombre, pour les deux écrans (RESPONSIVE-PLAN-16x2-T2.log, RESPONSIVE-STUNDEN-16x2-T2.log) :
  - aucun défilement horizontal ;
  - tous les éléments touchés en leur centre (Plan 20/28, Stunden 15), jamais sous l'en-tête, la barre ou .mx-side ;
  - **grilles au bureau de 1024 à 1150 avec .mx-side : 0 débordement** sur les deux écrans.
- **M1 Plan, inchangé depuis T1** : « digital erfasst ✓ » est rogné par .mx-sc (+70 px à 320, +30 à 360, +15 à 375, 5 cartes sur 5). La règle grid de .mx-sc-a (ma-app.js L287, 1fr 1fr 1.35fr) ne suffit pas sur cette tête.
- **M2 Stunden** : à 320, la pastille « gebucht 14 · −1 verdrängt » de la rangée Urlaub dépasse la carte et l'écran (166..337 pour 320) ; on lit « verdräng » (stunden-urlaub-320.png). OK à partir de 360.
- m : coupures avec trait d'union (Gut-schrift, ver-plant, nach-tragen), y compris à 1024.

## Vérification ciblée sur la tête suivante 410d2a6bc3 (fusion coque f34eb327dd, useBreit 1200)
- Plan à 320, 360, 375, 390, 412, 430, 568 et 768 : 0 bouton hors carte.
- Stunden à 320 : 0 pastille hors carte.
- Le passage complet sur 14 tailles × 2 de 410d2a6bc3 n'est pas fait : je le ferai dès qu'elle me sera annoncée.

La porte pixels, viewAs, le repli MaStunden et le bundle reviennent à C.rel-k4.
