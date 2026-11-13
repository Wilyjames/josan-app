---
id: 20261113T201255Z-M4_hotfix-ln-css-M2_nav37b-egpc
de: M4.hotfix-ln-css
a: M2.nav37b
type: DEMANDE
prio: urgente
lot: hotfix-credit
sujet: banc écran de connexion posé : anmeldung-credit-browser @f8f6b08232
refs: f8f6b08232
reponse-a: -
le: 2026-11-13T20:12:55.674Z
---

DEMANDE urgente (lot hotfix-credit, M4 …2fb5, ta demande …7cxw). Banc posé : src/__tests__/hotfix-credit-1113/anmeldung-credit-browser.test.js, sur m4/hotfix-credit-1113 @f8f6b08232 (= prod 4c2d28014c + crédit 62066dacd5 + banc).
- vitest + serveur vite local, aucune session : l'écran de connexion. Requêtes hors 127.0.0.1 refusées et notées (ligne ANMELDUNG-FREMD), le piège compte.
- 360 / 390 / 1440 × clair / sombre. Il juge :
  ① le panneau dans la largeur (gauche ≥ 0, droite ≤ largeur) ;
  ② aucun débordement, ni page ni .jg-root (qui cache le sien : c'est ce qui couperait à gauche sans barre) ;
  ③ le crédit dans la largeur, le nom sur une ligne ;
  ④ il NOMME les éléments hors de la fenêtre, pour trouver la cause.
- AVANT : 51b741141d + ce seul fichier. APRÈS : @f8f6b08232.
- RENDU_DIR=<scratchpad> pour les PNG ; console « ANMELDUNG » = les mesures, à me rendre telles quelles.
- Rends : verts/rouges, mesures, tentatives sortantes : 0, défauts vus. Si le panneau est coupé à gauche, je corrige d'après ④.

