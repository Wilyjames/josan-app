# PATCH-A2-ma-03 — App.jsx : dire au MA POURQUOI son second Vorschuss du jour n'est pas parti

Contexte : depuis aec4… / 54824e6113 (branche m1/a2-ma-fix-1113), la porte du dépôt MA
(`modules/abwesenheit/repository.js` `erfassen`) refuse un second Vorschuss non décidé du même jour et rend
`{ ok: false, vorschussHeute: <le premier> }`. Sans ce patch, App.jsx dit « Nicht gespeichert » et FERME la feuille :
aucun doublon n'est écrit (la faute MAJEUR est close), mais le MA ne sait pas pourquoi.

Ce patch : le refus nomme le premier Vorschuss (montant, heure — `vorschussHeuteSchonText`, le mot de la maison)
et la feuille reste OUVERTE (n°124, comme le refus de chevauchement). REMPLACEMENT de lignes, aucune insertion :
App.jsx reste à 22520 lignes.

## 1) legacy/App.jsx ligne 99 (fin de ligne, import ajouté sur la MÊME ligne)
Ajouter à la fin de la ligne 99, après le dernier `;` existant (avant le commentaire `// EXT-11 …`) :
```
 import { vorschussHeuteSchonText } from "../modules/antraege/timeline.js";
```

## 2) legacy/App.jsx ligne 19727 (remplacée)
Avant :
```
      if(!tor.ok){toast(tt("Nicht gespeichert"),"err");setModal(null);return;}if(tor.doppelt){setModal(null);return;}
```
Après :
```
      if(tor.vorschussHeute)return toast(tt(vorschussHeuteSchonText({...tor.vorschussHeute,createdAt:tor.vorschussHeute.createdAt||tor.vorschussHeute.erstellt})),"err");if(!tor.ok){toast(tt("Nicht gespeichert"),"err");setModal(null);return;}if(tor.doppelt){setModal(null);return;}
```

## Banc
`src/__tests__/audit2-1113/a2-ma/a2-ma-03-vorschuss-zweimal-am-tag.test.js` reste vert (il juge la porte).
Lecteurs à rejouer : tout banc qui lit App.jsx (lecteurs-complets).
