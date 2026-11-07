# PREUVE — T2-a e3 · correctif FAB d3a80746c (coord/t2a-v31-responsive, B.dispo 42qo) : **ACCEPTÉ (responsive)**
Delta 1960cdf8d → d3a80746c : `.chat-fab` passe en z 45 et, sous 620 px, se place au-dessus du J sur le même axe. S'y ajoutent la fusion de la prod (ckns c) et un recalage nommé (team-ma-t2a-e3 ④ : z 55 → 45). patch-id 3ca3b7f9b..d3a80746c : `42314afa8cf6`.
- **MJ-R1 fermé.** Sur Team, à 320, 375, 414, 568×320, 640, 700, 768, 1024 et 1440, le centre du J frappe le J. Le FAB et le J ont des boîtes disjointes : FAB juste au-dessus, 12 px d'écart. Exemple à 375 : J top 692, FAB bottom 680.
- **MJ-R2 fermé.** Modale ouverte, aux 8 tailles : fabZ 45 < modalBgZ 50 ; le centre du FAB frappe la modale ou son fond, jamais le FAB.
- Sonde complète (6 largeurs) : formulaires, feuilles, barre du bas et FAB OK. Un résidu « josan-knopf → DIV.macontent » apparaît au téléphone, mais il est IDENTIQUE sur la prod e811a0745 (resp-team.mjs) : artefact de la sonde. jscroll.mjs montre le J atteignable sur la tête comme sur la prod, avant et après défilement.
- Bancs chat, antraege, team-chat-t2 et fichiers de test touchés : 107 fichiers, 1112/1112. ESLint 0. App.jsx 22520, styles.js 21440.
- merge-tree contre la prod 3e5bb7ca0 : aucun conflit de source.
Reste ouvert (contenu, pas responsive) : App.jsx:22041 « Geht direkt an die Disposition » pour Krank. Décision : Verwaltung, jeton A à prendre (cf. e8cd9dc33).
