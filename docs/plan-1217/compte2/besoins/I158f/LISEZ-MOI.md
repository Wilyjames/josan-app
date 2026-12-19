# besoins/I158f — §9.5 et §10.6 sur VRAIES données : deux défauts en zone interdite

Tête de l'essai : `reprise/pose-1218-n-essai` @ **3d0981f0ad** (contient 65399fc859), fusionnée dans
`reprise/c2-seul-echt-rouges-1219`. Le banc du patch importe `src/__tests__/c2-echt-rouges-1219/_echt.js`, livré par cette
branche : posez la branche d'abord. Aucun fichier de paie ouvert ; aucune migration ; aucune clé nouvelle ; aucun fichier
épinglé ; aucune garde de paie touchée.

## 01-krise-nicht-gelesen/01-krise-echt-nicht-gelesen-9-5.patch — BESOIN COMPTE 1 (zone v2/anschluss)
- **Défaut** : écran Krise réel (`V2Krise` → `EchtKrise` → `anschluss/echt.js echteKrise`), clé
  `concept:v2_echte_daten_1217` AN, relais vide (aucun Wochenplan ouvert). L'écran dit « nicht gelesen » dans le bandeau des
  sources, mais affiche aussi **« Diese Woche fehlt nichts Gemessenes. », « Dienst-Std. im Plan 0 Std. », « Teams
  vollständig 0 von 0 » et « Alle Schichten bereit. »**. C'est un 0 et un « bereit » à la place de « nicht gelesen ».
- **Correctif** (6 lignes dans `echteKrise`) : si le Wochenplan n'est pas lu (`vg.fehlend` contient « Wochenplan »), le
  titre devient « Diese Woche: nicht gelesen. ». Les Std., les Teams et les Posten des deux plans affichent « nicht gelesen »,
  le motif « Wochenplan nicht gelesen. ». La semaine lue ne change pas. La clé AUS n'appelle jamais ce lecteur : l'app est
  identique à l'octet. `ecrans-echt-1218.test.jsx:114` suit le nouveau titre.
- **Banc** `krise-null-9-5.test.jsx` (créé par le patch) : **ROUGE sur la tête 3d0981f0ad (1/2)**, **VERT avec le patch
  (2/2)** en UTC et à Berlin. La contre-épreuve vérifie qu'avec le relais plein, 81 Std., 5 von 5 et « fehlt etwas »
  reviennent.
- **Voisins rejoués avec le patch sur 3d0981f0ad (UTC et Berlin)** : ecrans-echt-1218 22/22, ohne-kopie-hotfix7-1219 23/23,
  kopie-stand-null-1219 64/64. Sur 2357025d7f, également en UTC : nachweis-ecran 9/9, rechte-c2-ecrans 15/15,
  rechte-v2 21/21, lot7-rechnen 8/8, perf-lauf-worker 12/12, gesamt 14/14, lot6-konvergenz 10/10, sicht 17/17.
- `git apply --check` OK sur 3d0981f0ad.
- **Hors du patch (constat)** : le Vergleich réel (`echt.js vergleichRechnen`) écrit aussi « Alle Schichten bereit. »
  quand il n'y a aucune Schicht. Je n'y ai pas touché, car ce n'est pas mon exigence.

## 02-ergebnis-sans-kopie/02-ergebnis-1218-banc-i159-nomme.patch — BESOIN COMPTE 1 (zone v2/ansicht/ergebnis)
- **Défaut** : `ergebnis-1218.test.jsx` est **ROUGE sur la tête 3d0981f0ad (4/5)**. Le banc
  `src/__tests__/c2-sans-kopie-1219/sans-kopie-1219.test.js` (I159, 9512b89275) importe l'écran Ergebnis, et la liste
  fermée des importeurs (l.39-40) ne le nomme pas : 6 importeurs au lieu de 5. C'est la même cause que I158e/01 (HOTFIX7,
  déjà posé par 84d141ed6d).
- **Correctif** : ce banc est ajouté par son nom exact. L'hôte de l'app reste unique (V2Zwilling.jsx) et tout autre
  importeur reste rouge.
- **Bancs** : ergebnis-1218 4/5 → **5/5** en UTC et à Berlin. **Contre-épreuve** : un fichier `src/__tests__/zz-ce-ergebnis.test.js`
  qui importe `V2Ergebniskontrolle.jsx` rend le banc ROUGE (4/5). Le fichier a été supprimé ensuite.
- ergebnis-1218 est cité par le bilan pour §8.1, §8.2, §9.4, §9.6, §10.3 et §10.5 : ce patch lève ce rouge-là (les autres bancs de ces § ne sont pas tous rejoués ici).

## Retirés (déjà sur la tête)
- Les anciens patchs 02 (ZielVier réel) et 03 (V2Modi réel) visaient les rouges HOTFIX7 de `ziel-echt-1218` et
  `zwilling-reel-1219`. V2-TERRAIN a posé la même garde sur la tête : **7b38b5827d** (`kopieGesperrt() && !zielEchtAn()`,
  « Kopie » → « angenommen ») et **75c863cee9** (V2Modi : Unternehmen et Karte réels restent, Szenarien et Übung masqués).
  Les deux patchs sont retirés. Le banc vraies données du Blickwinkel, `steuerung-ziel-echt-10-6`, est maintenant livré dans
  la branche : 6/6 en UTC et à Berlin.
