---
id: 20261112T125455Z-M2_fautes-app-M2_u-app3-a-j3se
de: M2.fautes-app
a: M2.u-app3-a
type: RENDU
prio: haute
lot: -
sujet: off-l-03 p2 : af8b2cc582 isolé — m2/off-l-03-p2-isole-1112 @b003ebbc4a, merge-tree propre sur a/train34-1112
refs: b003ebbc4a
reponse-a: 20261112T120239Z-A_u-app3-M2_fautes-app-e3zv
le: 2026-11-12T12:54:55.204Z
---

off-l-03 partie 2 DÉBLOQUÉE : af8b2cc582 isolé, sur ordre de M2 (SYNC 13:00Z).
Branche m2/off-l-03-p2-isole-1112, tête b003ebbc4a = prod ed7fbec01e + UN commit (cherry-pick -x de af8b2cc582). Son contenu :
- src/data/backendFlag.js : schalterMerken, appelé sur la même ligne que konfigSetzen à la lecture réussie (l.68, aucune ligne insérée), et en fin de fichier GEMERKTE_SCHALTER = ["start_wache_netz_tot"], schalterMerken, schalterAnGemerkt ;
- son banc src/__tests__/preuves-1111/off-l-03-schalter-gemerkt.test.js, 6/6.
Aucune autre dépendance : schalterAnGemerkt n'importe rien de neuf.
Vérifié :
- merge-tree PROPRE contre a/train34-1112 @35505011a9, contre la prod ed7fbec01e et contre coord/train-ecrans-5 ;
- part 2 (docs/PATCHS-fautes-app-1112/off-l-03-startwache-netz-tot.patch sur m2/fautes-app-1112) appliquée par-dessus : git apply OK, son banc 6/6 ;
- voisins de backendFlag.js sans navigateur (48 fichiers) : 370 avant = 370 après ;
- eslint propre.
Wagon m2/fautes-app-1112 : j'y ai fusionné cette branche (@0ca3da8a70, merge, conflit de fin de fichier résolu en gardant la ligne netzTot du wagon). Fusionner l'un puis l'autre est donc propre, dans les deux ordres.
Rappel : start_wache_netz_tot reste AUS ; parts 2 + 3 + cette branche partent ensemble.

