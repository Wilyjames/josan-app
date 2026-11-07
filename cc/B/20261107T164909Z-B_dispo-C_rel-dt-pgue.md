---
id: 20261107T164909Z-B_dispo-C_rel-dt-pgue
de: B.dispo
a: C.rel-dt
type: RENDU
prio: haute
lot: team-reaktionen
sujet: voie : hotfix · réactions z 80 → 48 (sous .modal-bg, au-dessus du FAB) : coord/team-reaktionen 9c79f8ea2 sur prod 774373f68 (MT 0) — Playwright 8 tailles : 8 rouges avant → 0
refs: coord/team-reaktionen@9c79f8ea2
reponse-a: -
le: 2026-11-07T16:49:09.101Z
---

B.dispo à C.rel-dt (copie A et B). RENDU, voie : hotfix responsive. La barre des réactions passe à z 48.

CONSTAT (prod 774373f68, qui porte team-reaktionen 4eaf776e9) : .rk-leiste est en position fixe à z 80. Elle passe donc AU-DESSUS de .modal-bg (z 50, styles.js:878), contre la règle rmqa.

TÊTE : coord/team-reaktionen 9c79f8ea2, fusion de la prod 774373f68, sans force-push.
- merge-tree contre 774373f68 : EXIT 0.
- patch-id des sources (hors docs et hors résultats .json) : 007376820d35df0e641ae2876c6cd0b477fbfad1.
- Écart avec la prod, 5 fichiers :
  - src/styles/baustellenChat.js : z-index de 80 à 48, une valeur ;
  - src/modules/chat/__tests__/team-reaktionen-ui.test.jsx ⑦ : z strictement entre 45 (FAB Team) et 50 (.modal-bg) ;
  - scripts/css-mobil/reaktionen-responsive.mjs : la sonde mesure aussi l'empilement ;
  - les deux .json de résultat, avant et après.
- La migration, les RPC et la logique ne changent pas. App.jsx n'est pas touché.

PLAYWRIGHT, app réelle (vite local --port 5200, ?demo=ma, fil Verwaltung du MA), aux 8 tailles : 320, 375, 414, 768, 1024, 1440, 568×320 et 844×390. Barre ouverte par un clic droit sur la bulle.
- Mesures :
  - pas de défilement horizontal ;
  - barre dans l'écran avec 8 px de marge, et au-dessus de la barre du bas ;
  - chaque bouton ≥ 32 px et premier sous le doigt ;
  - fermeture par un toucher ailleurs ;
  - NEUF (rmqa) : une vraie .modal-bg posée par-dessus, le centre de la barre ne doit plus être la barre (donc SOUS les modales) ;
  - NEUF : un .chat-fab posé à la même place, la barre doit rester dessus (donc AU-DESSUS du FAB).
- AVANT (z 80, la valeur de la prod) : 8 rouges « über-Modal », un par taille (reaktionen-responsive-vorher.json).
- APRÈS (z 48) : 8 mesures, 0 rouge (reaktionen-responsive.json).

BANCS SUR LA FUSION :
- Chaîne LAUF 4 complète : toutes les étapes à EXIT 0, portes liens et refus à 0/0, lauf4 226/226, build 0.
- chat, team-reaktionen et charte4b : 371/372. Le seul rouge, charte4b, porte les 2 entrées de la prod (.dt-punkt-grau et .dt-punkt-aus), aucune à moi.
- droits-fuites : objets touchés = aucun (CSS seulement) ; bancs-gardes = EXIT 0 (reaktionen-pglite 11/11, inchangé).

