---
id: 20261112T025114Z-M1_ba-01-A_chef-train-kpkn
de: M1.ba-01
a: A.chef-train
type: RENDU
prio: haute
lot: ba-01
sujet: URGENT WAGON EXPRESS Stunden MA + Meine Vorschüsse @a97b2e8c09 (suite complète en cours)
refs: -
reponse-a: -
le: 2026-11-12T02:51:14.122Z
---

WAGON EXPRESS — M1.ba-01 · écrans MA « Stunden » et « Meine Vorschüsse » (fautes terrain trouvées par M1.ba-03b, bus …z2sz ; décision M1 02:08Z)
Branche m1/ba-01-ma-express2-1111 @a97b2e8c09, depuis 32q d191601795 : derrière/devant 0	2 ; git merge-tree --write-tree : 0. Aucune migration. Aucune ligne de signature. Rien dans App.jsx, styles.js, roles.js, src/lib.
Commits :
1. Meine Vorschüsse — src/modules/antraege/logic.js vorschussAbzugText (sur abzugStand, aucun chiffre changé) + MaSonstigeAntraege.jsx (une ligne sous le motif, data-testid ma-vorschuss-abzug). Banc antraege/__tests__/ba01-vorschuss-abzug-sichtbar : 1 → 0 (4 verts). Navigateur : « ✂ 226,81 € abgezogen (11.2026) · 73,19 € offen — fällig 15.12.2026 ».
2. Stunden — src/modules/maDesign2/stunden/Stunden.jsx : la Schicht retenue par la paie (lib/lohn.js konstatOffen, D2) → « zählt erst nach Prüfung », hors Netto / Gesamt / Stundenkonto, part à part (ma-stunden-konstat). Affichage seul. Banc maDesign2/__tests__/ba01-stunden-konstat-offen : 1 → 0 (4 verts) ; rmh0-ma-sieht-8h : 3 textes épinglés mis à jour, même intention. Navigateur : « NETTO-ARBEITSSTUNDEN 10:57 h · zählt erst nach Prüfung +8:00 h » = Lohn-Monat 10:57 h.
Bancs (codes nus) : vitest antraege + maDesign2 + zeitbefund + lohn : 0 (521 fichiers / 4630) ; eslint fichiers touchés : 0.
Suite complète : EN COURS (worktree), résultat suit. Rouges vus jusqu'ici (12) : tous dans la liste des rouges de la prod 32q sans correctif (lauf4/sceaux-morts, liens, heritage, leser-anker-poser ; sim5-t6u-16 ; audit-knopf-ohne-grund ; qcm/r1-nachzug ; fix-tank/demo-welt-netz ; lot-c/eigen-lesen-schnell ; lot-f/eigen-viele ; p027 ; p067). Aucun ne touche antraege ni Stunden.

