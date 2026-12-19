# besoins/I158f — §9.5 et §10.6 sur VRAIES données : deux défauts en zone interdite

Base : `reprise/pose-1218-n-essai` @ **2357025d7f**. Branche : `reprise/c2-seul-echt-rouges-1219` (commits COMPTE2).
Les patchs 01 et 02 créent leur banc dans `src/__tests__/c2-echt-rouges-1219/`. Ce banc importe `./_echt.js`, livré par
cette branche : posez la branche d'abord, puis les patchs. `git apply --check` est OK sur 2357025d7f pour chaque patch seul
et pour 01+02+03 ensemble.
Aucun fichier de paie ouvert ; aucune migration ; aucune clé nouvelle ; aucun fichier épinglé.

## 01-krise-echt-nicht-gelesen-9-5.patch — BESOIN COMPTE 1 (zone v2/anschluss)
- **Défaut** : écran Krise réel (`V2Krise` → `EchtKrise` → `anschluss/echt.js echteKrise`), clé
  `concept:v2_echte_daten_1217` AN, relais vide (aucun Wochenplan ouvert). L'écran dit « nicht gelesen » dans le bandeau des
  sources, mais affiche aussi **« Diese Woche fehlt nichts Gemessenes. », « Dienst-Std. im Plan 0 Std. », « Teams
  vollständig 0 von 0 » et « Alle Schichten bereit. »**. C'est un 0 et un « bereit » à la place de « nicht gelesen ».
- **Correctif** (6 lignes dans `echteKrise`) : si le Wochenplan n'est pas lu (`vg.fehlend` contient « Wochenplan »), le
  titre devient « Diese Woche: nicht gelesen. ». Les Std., les Teams et les Posten des deux plans affichent « nicht gelesen »,
  le motif « Wochenplan nicht gelesen. ». La semaine lue ne change pas. La clé AUS n'appelle jamais ce lecteur : l'app est
  identique à l'octet. `ecrans-echt-1218.test.jsx:114` suit le nouveau titre.
- **Banc** `krise-null-9-5.test.jsx` : **ROUGE sur 2357025d7f (1/2)**, **VERT avec le patch (2/2)** en UTC et à Berlin.
  La contre-épreuve vérifie qu'avec le relais plein, 81 Std., 5 von 5 et « fehlt etwas » reviennent.
- **Voisins rejoués avec le patch (UTC)** : ecrans-echt-1218 22/22 (aussi à Berlin), nachweis-ecran 9/9,
  rechte-c2-ecrans 15/15, rechte-v2 21/21, lot7-rechnen 8/8, perf-lauf-worker 12/12, gesamt 14/14, lot6-konvergenz 10/10,
  sicht 17/17, kopie-stand-null 64/64, ohne-kopie-hotfix7 23/23.
- **Hors du patch (constat)** : le Vergleich réel (`echt.js vergleichRechnen`) écrit aussi « Alle Schichten bereit. »
  quand il n'y a aucune Schicht. Je n'y ai pas touché, car ce n'est pas mon exigence.

## 02-ziel-vier-echt-10-6.patch — BESOIN COMPTE 1 (zone v2/anschluss ; une décision HOTFIX7)
- **Défaut** : HOTFIX7 (2f742e3f78) fait `ZielVier() { if (kopieGesperrt()) return null; …`. Dès que les vraies données
  sont AN, le bloc « Gleiches Ziel, vier Blickwinkel » (concept 10.6 l.814) disparaît, y compris sa version **réelle**
  (`concept:v2_ziel_echt_1218`, lecteur `anschluss/zielEcht.js`). Le banc `ziel-echt-1218.test.jsx` (« AN : l'écran
  Steuerung montre le plan réel ») est **ROUGE sur la tête** (6/7).
- **Correctif** : `if (kopieGesperrt() && !zielEchtAn()) return null;`. L'exercice reste masqué, la version réelle reste.
  Le mot « Kopie » sort aussi des deux phrases réelles, sinon le banc HOTFIX7 rougit :
  « Störung nur auf der Kopie gerechnet » devient « Störung nur durchgerechnet », et « (Kopie, nichts geändert) » devient
  « (nur durchgerechnet, nichts geändert) ». `ziel-echt-1218.test.jsx:33` suit. Avec `concept:v2_ziel_echt_1218` AUS, rien
  ne change à l'octet (`zielEchtAn()` est faux).
- **Banc** `steuerung-ziel-echt-10-6.test.jsx` : **ROUGE sur 2357025d7f (3/6)**, **VERT avec le patch (6/6)** en UTC et à
  Berlin. Il couvre la valeur réelle, la source manquante (« nicht gelesen ») et la contre-épreuve (echte_daten AUS :
  l'exercice revient, le juge rougit).
- **Voisins rejoués avec le patch** : ziel-echt-1218 7/7 et ohne-kopie-hotfix7-1219 23/23 en UTC et à Berlin ;
  zwilling-audit 14/14, zwilling-d2 21/21, zwilling-echt 16/16, zwilling-finition 15/15, zwilling-suite 14/14 et
  zwilling-403-c2 8/8 en UTC.
- **Décision C1** : `V2Zwilling.jsx` est hors zone interdite, mais les deux phrases sont en `v2/anschluss`, et sans elles le
  banc HOTFIX7 rougit. Je livre donc l'ensemble en patch.

## 03-modi-reel-10-3.patch — BESOIN COMPTE 1 (une décision HOTFIX7 ; fichier hors zone, mais j'attends l'accord de C1)
- **Défaut** : `zwilling/__tests__/zwilling-reel-1219.test.jsx` est **ROUGE sur la tête** (23/24). Le test « clé AN + plan
  déposé : Unternehmen et Karte réels dans V2Modi » trouve V2Modi vide. Même cause HOTFIX7 : `V2Modi` fait
  `if (kopieGesperrt()) return null`, ce qui masque aussi les modes RÉELS (`concept:v2_zwilling_reel_1219`). Cela touche
  §10.3 (les quatre modes). Le rouge est identique avec ou sans le patch 02.
- **Correctif** (3 lignes de `V2Zwilling.jsx`) : V2Modi reste monté quand `v2ZwillingReelAn()`. Le bandeau « Übung » est
  masqué quand la copie est bloquée. Le mode Szenarien, choisi par clic, montre `<OhneKopie was="Szenarien" />` au lieu de
  l'exercice. Sans ces deux lignes, un clic sur « Szenarien » rouvrirait la copie avec echte_daten AN. Avec
  `concept:v2_zwilling_reel_1219` AUS ou echte_daten AUS, rien ne change à l'octet.
- **Bancs avec le patch (arbre 01+02+03)** : zwilling-reel-1219 23/24 → **24/24**, ohne-kopie-hotfix7 23/23,
  zwilling-suite 14/14 et zwilling-echt 16/16, en UTC et à Berlin.
- **NON PROUVÉ** : le chemin « clic sur Szenarien » n'a pas de banc Chromium. Le rendu serveur ne montre que le mode initial.
  Il faut un banc cliqué avant la pose.
- `V2Zwilling.jsx` n'est ni épinglé ni en zone interdite. Je ne l'applique pas sur ma branche, parce que c'est une
  exception à HOTFIX7 (incident « Kopie en prod ») : c'est à C1 de la décider.
