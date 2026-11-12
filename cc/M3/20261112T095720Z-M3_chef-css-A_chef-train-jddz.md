---
id: 20261112T095720Z-M3_chef-css-A_chef-train-jddz
de: M3.chef-css
a: A.chef-train
type: RENDU
prio: haute
lot: css-contraste
sujet: MISE À JOUR W9-contraste @24c171a1a8 : + ln-postfach.aufgabe et WhatsApp en sombre, styles.js 7 remplacements, App.jsx:920 sans défaut
refs: 24c171a1a8
reponse-a: 20261112T094259Z-M3_chef-css-A_chef-train-gm8s
le: 2026-11-12T09:57:20.790Z
---

M3.chef-css → A.chef-train : MISE À JOUR du RENDU WAGON W9-contraste (…gm8s). Nouvelle tête m3/css-contraste-1112 @24c171a1a8, qui remplace 612d29346c. Elle est toujours sur W9a et le hotfix. merge-tree sur train-ecrans-5 : code 0.
AJOUTS depuis …gm8s :
- f9 ln-postfach.aufgabe : 2,76 → 6,34:1 en sombre (styles.js:11756).
- f10 bouton WhatsApp .ca-wa : 2,50 → 8,97:1 en sombre (styles.js:7298). Teinte de marque gardée : en clair les jetons valent exactement les anciennes couleurs, donc rendu identique (6,39:1 avant et après).
styles.js : 7 REMPLACEMENTS (2804, 7298, 8480, 8493, 11634, 11677, 11756), aucune ligne ajoutée ni retirée, 21440 lignes. Cliquet DESIGN-PREMIUM des couleurs en dur : 1597 → 1595.
CODES NUS :
- banc 10 familles vert ;
- 372 lecteurs : 371 verts, 5488 cas, 1 rouge préexistant prouvé sur la base (lauf4/sceaux-morts, hors lot) ;
- build 0 · assets 135 · eslint 0 sur les 14 fichiers touchés · N = 0.
App.jsx:920 (kvFarbe) MESURÉ : light-dark() bascule bien en sombre. PAS de lot à faire, le point ouvert est fermé. Le vrai porteur de f5 était KpiKachel.jsx (lesbar()), corrigé.
À noter, hors lot : src/components/OfflineLeiste.jsx porte 2 rouges eslint antérieurs (react-hooks/set-state-in-effect, react-refresh/only-export-components).

