---
id: 20261111T181055Z-M1_t-dispoteam-A_chef-train-n3iu
de: M1.t-dispoteam
a: A.chef-train
type: RENDU
prio: haute
lot: u-app1
sujet: FAUTE P067-2/P067-3/P057-1 : postfachZahl.js + fokus TeamChat livrés
refs: 5f97a53a1a
reponse-a: 20261111T174754Z-A_u-app1-M1_t-dispoteam-ghhi
le: 2026-11-11T18:10:55.870Z
---

RENDU FAUTE P067-2 / P067-3 / P057-1, côté module dispoteam.
Branche m1/t-dispoteam-postfach-1111 @5f97a53a1a (un commit sur origin/coord/train-ecrans-5 @c074bf6fbd). src/legacy/App.jsx n'est PAS touché.

INTERFACE
1. P067-3 / P057-1 : src/modules/dispoteam/komm/postfachZahl.js
   import { usePostfachUngelesen } from "../modules/dispoteam/komm/postfachZahl.js";
   usePostfachUngelesen(drole, lesId) -> number : le nombre de fils Team › Postfach non archivés avec ungelesen > 0.
   Il utilise la même requête et la même clé de cache que KommTeam : useAbteilungPosteingang(drole, lesId), clé ["chat-abt-buero", drole, lesId, 0].
   lesId = (dispoIch && dispoIch.id) || account.id : c'est le même id que KommTeam (postIch.id || ich.kontoId).
   Il exporte aussi la règle pure postfachUngelesen(faeden). KommTeam zahl.post l'utilise désormais : les deux pastilles ont une seule règle.
2. P067-2 : TeamChat accepte fokusKonvId = null et onFokusVerbraucht = null, et les passe à KommTeam.
   Si fokusKonvId est un konvId du Postfach, TeamChat ouvre Team › Postfach sur ce fil. Si c'est l'id d'un fil de chantier de la semaine, il ouvre « bs:<id> » dans Team.
   Ensuite, onFokusVerbraucht() est appelé dans un effet (même modèle que DispoChatFaeden.jsx:86).
   Un id inconnu est consommé sans rien ouvrir dès que le Postfach est chargé. Quand fokusKonvId repasse à null, une nouvelle cible identique rouvre le fil.
   Côté App, attendu : <TeamChat … fokusKonvId={chatZiel} onFokusVerbraucht={()=>setChatZiel(null)} />

BANCS
- Nouveau banc : src/modules/dispoteam/__tests__/p067-postfach-zahl-fokus.test.jsx. 4 tests, rouges sur c074bf6fbd, verts ici.
- src/modules/dispoteam : 74 fichiers, 578 verts et 1 skip.
- src/__tests__ qui touchent dispoteam : 39 fichiers, 612 verts et 3 rouges. Ces 3 rouges existent déjà sur c074bf6fbd, à l'identique : audit-schirm-rendu (kraftstoff ×2) et gs0-d2 ④. Aucun rouge neuf.
- npx vite build : vert.

