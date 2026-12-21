# RAPPORT m3/perf-team-rendu-1112 (M3.chef-perf, 12.11.2026). Wagon W3 de docs/m3-perf-mesure-1111/CONCEPTS-vitesse-34.md
Base : la prod @41e9dfc9f7.
Fait :
- src/modules/dispoteam/komm/KommVollbild.jsx : au MONTAGE de Team, la remise à zéro des cadres et le « resize » partent à l'image suivante (requestAnimationFrame) ; avant, ils tombaient dans le commit d'ouverture. À chaque BASCULE, rien ne change. Démonté avant l'image : annulé (sûr sous StrictMode).
- Banc src/modules/dispoteam/__tests__/perf-team-rendu-1112-vollbild-montage.test.jsx : sans le correctif, 2 rouges et 1 vert (② la bascule, inchangée) ; avec, 3/3.
## Lecteurs (zéro rouge)
- Sans navigateur : tests qui citent KommVollbild / VollbildLeiste / team.vollbild, plus la suite src/modules/dispoteam : 78 fichiers, 587/587.
- Navigateur, un par un, sous vitest + garde (GARDE-OK) + env -u + lanceur-piège M2 :
  - h3-rahmenhoehe-vollbild 2/2, h4-vollbild-am-titel 10/10, h8-tablette-titel 7/7 ;
  - hotfix-team-css-1111-browser 3/3, css-team-1111-browser 9/9, dispoteam-modern-browser 9/9 (1 sauté, déjà en prod) ;
  - hotfix-dispo-standard 3/3, hotfix-team-rubriken 7/7, lot-e-bearbeitet 5/5.
  - Tentatives sortantes 0 partout, chrome 0.
  - ÉCARTÉ : p047-team-schirm-browser. Il lance le Chromium COMPLET (executablePath, N≠0) ; il est porté par M1.ba-02.
## Mesure du gain : NON démontrée en vite dev (honnête)
Team, 3 courses par profil, bank.mjs --vite-dev, sous piège (N=0) ; JSON dans docs/m3-perf-team-rendu-1112/mesure-vitedev/.
| profil | clic→dernier octet ms, avant [3] → après [3] | Σ tâches longues ms, avant → après | n tâches longues |
|---|---|---|---|
| Dispo | [1688, 2856, 2951] méd 2856 → [3241, 2350, 2518] méd 2518 | [1137, 2231, 2042] → [2294, 1967, 2139] | [6, 18, 17] → [18, 17, 17] |
| GF | [1605, 2317, 3025] méd 2317 → [2690, 1732, 2247] méd 2247 | [1257, 2035, 2186] → [2143, 968, 1925] | [6, 19, 18] → [19, 4, 18] |
Lecture : les écarts sont DANS le bruit. Les courses sont bimodales : 0 ou 22 requêtes, et 4–6 ou 17–19 tâches longues, selon que les lectures de Team ont fini avant le clic ou non. Le vite de développement (modules non groupés, transformation à la volée) noie une tâche de ~95 ms (mesure du 11.11 en build, CPU×4). Ce qui EST prouvé : le banc de comportement. Au montage, plus de lecture forcée ni de resize dans le commit d'ouverture.
Conclusion : correct et sans risque (bascule inchangée, 9 bancs navigateur de Team verts), mais le gain ressenti n'est PAS démontré ici. À mesurer en build si A dit OUI à …itcr ; sinon, ne pas le vendre comme un gain.
## POINT D'ARRÊT
- Fait : correctif, banc, lecteurs 0 rouge, mesure vite dev (gain non démontré).
- Prochaine étape : mesure en BUILD (attendre le OUI d'A à …itcr), même scénario (Team, Dispo et GF, 3 courses). Puis RENDU WAGON à A seulement si le gain est démontré. Sinon, proposer le wagon comme « hygiène », sans gain annoncé, ou l'abandonner.
- Mesure instable : avant tout chiffre, il faut un --vor-klick-ms qui attende la fin des lectures de Team (bimodal 0/22 requêtes).
