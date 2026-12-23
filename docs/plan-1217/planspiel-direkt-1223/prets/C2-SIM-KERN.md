PRÊT · Bauer `kern` (Z_kern) et le kern.js de la page · c2/direkt-kern-1223 @ e98e6e2200f · égalité : welt-bauen.py 12/12 clés, page contre app 7/7 calculs · 600 à 1 900 ms (lecture de la semaine comprise)
EN COURS · `vorab` (état de départ, calculé dans le Worker)

- **Demande** : `braucht` IQ, D1, KENN (les noms de C2-PS-KONZEPT-ENTSCHEIDUNG-2) ; `gern` FAELLE (il faut le `lauf.js` de c2/direkt-lauf-1223). D1.ma dans l'ordre de IQ.mitarbeiter, KENN = la « kennung » de bauen.mjs.
- **Fälle** : `f.rechnung` = { ids?, ev?, kand?, wenn? } passe d'abord (C2-PS-WENN-EINS) ; sans lui, une règle par `sorte`. Plus aucun cas choisi à la main.
- **kern.js de la page** : `node scripts/planspiel-fassung/kern-bauen.mjs <fichier.js>` (ou `kernBauen()`), 216 Ko, bâti depuis les modules de l'app, aucune donnée. À appeler par le script qui bâtit la page ; mêmes 32 noms que l'ancien.
- **Clés** : l'ancien kern.js calculait avec toutes les clés éteintes, dont `plan.sperre_serveur` : la page pouvait proposer une personne que le serveur refuse. Les 30 clés voyagent maintenant dans `Z_kern.welt.schalter` ; un test tombe si un module bâti en lit une nouvelle.
- **Écarts voulus** : heure, semaine, prix et consommation lus au lieu d'être fixes ; une absence compte dès la première Schicht pas encore commencée (l'original disait « demain ») ; prix et coûts des contrats seulement avec le droit aux montants.
- **Horloge** : la limite « pas avant maintenant » de `patch-uhr-untergrenze.diff` arrive avec le portage d'OPTIMUM (ligne 15), puis il suffit de rebâtir kern.js.
- **Tests** : 29 à moi, UTC et Berlin. Suite plan1222 en UTC : 1 591 verts, 1 rouge qui vient de la base (le dossier `planspielFassung` manque dans INVENTAR-1222.json ; à régénérer à la réunion des branches : `node scripts/planspiel-inventar-1222/inventar.mjs`). Même suite en Berlin : coupée par ma limite de temps, pas finie.
- **Pas vérifié** : la vraie taille de la semaine de production ; le monde inventé a 24 personnes et 27 Schichten.
- **Rejouer** : `scripts/planspiel-fassung/gleich-kern.mjs` (en-tête du fichier).
