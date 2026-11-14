# A3 (anciens 39) — RENDU final (M1.a2-ma, 14.11 04:22Z)

- Faute : dans la bande des Bereiche (nav.mod-bereiche), le Bereich actif pouvait rester coupé à gauche quand on change de Bereich ailleurs que par sa carte (Reiter).
- Correctif : src/modules/gemeinsam/ModulBereiche.jsx, `aktivZeigen(leiste)` (centre l'actif s'il dépasse), lancé à chaque changement d'`aktiv` après une image et une tâche. Commit 31ba7fbe59 ; tête m1/a2-ma-anciens-39-1114 @e7a7347fe5 (merge a/train39b @bfb0ff2e17, propre). App.jsx, styles.js, roles.js et src/lib ne sont pas touchés.
- Bancs node : a3-bereich-aktiv-im-rahmen, 5/5 rouges sur d420a94717 et 5/5 verts après. Lecteurs du fichier touché (travail/M1.a2-ma/a3-lecteurs.txt) : 0 nouveau rouge. Gemeinsam 20/20 verts après le merge.
- Écran (nav37 …rasv, 04:19Z) : Unterkunft, 390 clair, chefin, rangée poussée au bout, puis clic sur le Reiter « 🏠 Unterkünfte ». AVANT d420a94717, actif −132→30 (coupé). APRÈS 31ba7fbe59, actif 114→276, entier dans 10→380. Défauts vus : 0. Tentatives sortantes : 0.
- A4 : clos, déjà corrigé par le cadre div.jg-glow-rahmen du hotfix du 13.11 (30/30 verts).
- À monter : m1/a2-ma-anciens-39-1114 @e7a7347fe5, si tu es d'accord.
