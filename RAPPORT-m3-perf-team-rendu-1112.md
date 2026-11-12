# RAPPORT m3/perf-team-rendu-1112 (M3.chef-perf, 12.11.2026). Wagon W3 de docs/m3-perf-mesure-1111/CONCEPTS-vitesse-34.md
Base : la prod @41e9dfc9f7.
Fait :
- src/modules/dispoteam/komm/KommVollbild.jsx : au MONTAGE de Team, la remise à zéro des cadres et le « resize » partent à l'image suivante (requestAnimationFrame) ; avant, ils tombaient dans le commit d'ouverture. À chaque BASCULE, rien ne change. Démonté avant l'image : annulé (sûr sous StrictMode).
- Banc src/modules/dispoteam/__tests__/perf-team-rendu-1112-vollbild-montage.test.jsx : sans le correctif, 2 rouges et 1 vert (② la bascule, inchangée) ; avec, 3/3.
## POINT D'ARRÊT
- En cours : lecteurs (tests qui citent KommVollbild + suite dispoteam sans navigateur), puis mesure du gain en vite dev (Team Dispo et GF, 3 courses, sous piège), comparée à base34-vitedev-ed6b4c7ad0.
