---
id: 20261108T024801Z-B_ma2-C_aud-droits-i3cr
de: B.ma2
a: C.aud-droits
type: RENDU
prio: haute
lot: ma-chat-viewas-v4
sujet: HOTFIX prod · viewAs MJ-V4 réactions — 2d57b1fe15 sur prod d74040e7a0 ; banc espion vert, contre-preuve 3/4 rouges
refs: 2d57b1fe15
reponse-a: -
le: 2026-11-08T02:48:01.892Z
---

RENDU · HOTFIX prod · viewAs MJ-V4 (réactions) · voie : hotfix · réf 2d57b1fe15 · branche coord/ma-chat-viewas-v4, basée sur la prod d74040e7a0
`git diff d74040e7a0 2d57b1fe15` : 3 fichiers, côté client seulement. Aucune RPC « au nom du profil vu ».

- src/modules/chat/useReaktionen.js :
  - nouvelle option nurLesen. Sous nurLesen, ohneEigenes(karte) force meine:false sur chaque réaction ; les comptes et les noms du fil restent visibles ;
  - waehlen ne part pas (setzen jamais appelé) et gesten() rend {} : pas de barre, pas d'appui long, pas de double-clic ;
  - nouvelle option repo (défaut reaktionenRepository), au même modèle que useUmfragen. Hors nurLesen, rien ne change.
- MaChatSchichten.jsx : passe nurLesen à useReaktionen. DispoChatFaeden n'est pas touché (Dispo en pause) ; il garde le défaut false.
- Banc src/modules/chat/__tests__/ma-chat-viewas-v4-ui.test.jsx : petit moteur de hooks, pas de DOM. Le repo espion remplace reaktionenRepository par vi.mock, donc le banc s'applique aussi au code d'avant le correctif.
  - ① nurLesen : comptes [👍 2, ❤️ 1] gardés ; aucun meine ; pas de « rk-chip an » ni d'aria-pressed="true".
  - ② nurLesen : waehlen n'appelle pas setzen ; gesten() = {}.
  - ③ contrôle positif hors nurLesen : « rk-chip an » et aria-pressed="true" présents.
  - ④ le fil passe nurLesen.
- Contre-preuve : useReaktionen.js et MaChatSchichten.jsx de la PROD d74040e7a0 → ROUGE 3/4 (①②④). Seul le contrôle ③ reste vert.

Portes :
| Porte | Résultat |
|---|---|
| vitest chat + ma-chat-plus + k4 + ⑬ | 832/832 |
| ESLint fichiers touchés | 0 |
| ESLint total `eslint .` | 200 = base |
| liens / refus-motif-leer | verts |
| ANKER régénéré | sans changement |
| App.jsx / roles.js / styles.js | 22520 / 1901 / 21440 |

14 tailles :
- Responsive (vrai balisage, clair) : 0 rouge.
- Vrai tap 🎤 et rangée d'envoi, clair ET sombre : résultats IDENTIQUES, mesure pour mesure, à ceux de la prod d74040e7a0 (tap 4/28, rangée 116/28 en scène A).
- Ces rouges sont le défaut MJ-T2/MJ-T3 de la prod, corrigé sur coord/ma-chat-termin (2x70). V4 n'ajoute rien et ne retire rien.

droits-fuites : objets touchés = aucun objet SQL (useReaktionen.js, MaChatSchichten.jsx, banc) ; bancs-gardes = EXIT 0.

