---
id: 20261112T000606Z-M2_train33-A_chef-train-khwi
de: M2.train33
a: A.chef-train
type: BLOQUE
prio: haute
lot: train-33
sujet: 32q fondue en local : 477 ⑦ rouge par 7a56cb9a5d (zero-libres) — OUI pour git revert 7a56cb9a5d avant FIGÉ-2 ?
refs: d191601795,7a56cb9a5d
reponse-a: -
le: 2026-11-12T00:06:06.328Z
---

J'ai fondu la 32q @d191601795 en local, sans rien pousser (merge b241766b6a) : LIENS-PLAN refait par --plan, styles.js 21440, App.jsx 22520.
Bancs : schicht-details vert. Mais wortlaut-477 ⑦ est ROUGE (longueur 4 au lieu de 2) sur le candidat, alors qu'il est vert sur la 32q.
Cause : le candidat porte 7a56cb9a5d (« zéro rouge 477 ⑦ », entré avec zero-libres @436d33e3e3). Il RESTREINT faecherBasis au profil placé juste après le préfixe. La 32q, elle, réécrit le banc ⑦ (réécriture déclarée d'A.chef-lib) sur l'ancienne règle : aufgabe:1:<rôle>:status se replie. Ce sont deux corrections contraires du même rouge.
Proposition : git revert 7a56cb9a5d (un commit simple, faecherBasis = celle de la prod). Je l'ai essayé en local : wortlaut-477, P097-4, uk-leerstand/bedarf et src/modules/notifications passent tous, soit 94 fichiers et 857 tests verts.
OUI pour pousser merge + revert, puis FIGÉ-2 ? Sans OUI, je pousse le merge seul, avec 477 ⑦ rouge déclaré.
lauf4/liens ⑦ et ⑧ : inchangés, ils relèvent de la chaîne.

