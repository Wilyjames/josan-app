# planspiel:konzept_versuche_ausfall_1222 — Planspiel : « Jemand fällt aus » avec tes Proben d'« Einstellen », avant → après (C2-PS-KONZEPT-T5, mission 2, 22.12.2026)

**Clé** : `read_from["planspiel:konzept_versuche_ausfall_1222"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspiel1215/host/versucheAusfall1222.js` (`ausfallAn`, `ausfallAnlegen`), appelée par `host/spaet.js` ligne 6
(`machbarkeitAnlegen(ausfallAnlegen(versucheAnlegen(wennSimAnlegen(app0))))`). Calcul chargé par `import()` à l'ouverture de
l'onglet : `host/versucheAusfallRechnen1222.js` (le calcul de P1, `szenarienEcht/modell.js` `wocheLesen` + `ausfall`).
Aucun fichier de la ville ni de P1 modifié (`planspiel.gen.js`, `wennSimulation1221.js`, `WennSimulation1221.jsx` inchangés).

**Retour / Rückweg** : « aus » ou absente → `ausfallAnlegen` rend l'objet tel quel : `wennSim.montieren` n'est pas enveloppé,
aucun module chargé ; l'onglet « Wenn? » d'hier, à l'octet. Retrait complet : supprimer les deux fichiers et leur banc, rendre à
`spaet.js` `machbarkeitAnlegen(versucheAnlegen(wennSimAnlegen(app0)))` et retirer son import (commentés « AUSFALL-PROBEN 22.12 »).

**Pourquoi** : COORD2 (22.12), pour lever la limite de T5 : « la simulation P1 (Ausfall) doit prendre en entrée les brouillons
d'Einstellen … et montrer AVANT/APRÈS ». Ordre permanent du Chef : « le Planspiel contient TOUT le concept, on doit pouvoir le FAIRE ».

**Dépend de** : `planspiel:konzept_versuche_wenn_1222` (T5 : les brouillons, lus par le lecteur O4) et `planspiel:wenn_simulation_1221`
(P1 : le choix « Jemand fällt aus » → une personne). Sans l'une des deux : rien. Recommandé avec `fix:szenarien_ausfall_fenster_1222`
(sinon P1 et ce bloc ne rendent que « kann nicht rechnen » sur la vraie semaine).

## Ce que dit le code (vérifié, jamais maquillé)

Le moteur de « Jemand fällt aus » (`v2/resilienz/fragilitaet.js#entfernen`) ne prend en entrée que les besoins, les ressources,
le plan, la personne retirée et les protégés. **Aucun réglage d'« Einstellen » n'y entre** : les Schichten touchées et le Ersatz
sont les mêmes avec ou sans brouillon. Le bloc le dit : « Schichten und Ersatz: unverändert durch deine Proben ».

## Ce que fait la clé AN

Sous le résultat de « Jemand fällt aus » (P1), le bloc **« Mit deinen Proben »** : « Diese Probe trifft N Schichten, davon M ohne
Ersatz » puis, pour chaque brouillon qui agit sur la SUITE de cet Ausfall, **avant → après** (le calcul du lecteur O4,
`lesen/wasWaere.js`, sur les lectures de l'app) :
- **Selbstständigkeit** globale ou du Bereich Planung → « Was der Zwilling bei den M Schichten ohne Ersatz tut » ;
- **Vertretung** de l'Einsatzleitung ou de la Teamleitung (les profils que P1 marque pour cet Ausfall) → « Wer die Meldung bekommt,
  wenn … fehlt » ;
- **Frist** `abwesenheit_tag` ou `plan_bestaetigt` → « Frist für die N Schichten dieser Probe ».
Les autres brouillons (Soll, Netz, autres Fristen, autres Bereiche, autres profils) : « Wirkt nicht auf diesen Ausfall: … ».
Une lecture absente : « nicht gelesen », jamais 0. Le bloc suit le choix de P1 et se retire quand l'onglet se ferme.
Rien n'est écrit, rien n'est envoyé.

## Empfehlung

**Empfehlung: an** — avec T5 et P1 : on voit ce que SA Probe change à un Ausfall réel, et ce qu'elle ne change pas.

## Bancs

`src/modules/planspiel1215/host/__tests__/versuche-ausfall-1222.test.js` (UTC et Europe/Berlin) : AUS / T5 ou P1 absents = rien ;
calcul = `ausfall()` de P1 sur la semaine inventée ; avant → après = O4 ; « wirkt nicht » ; moteur inchangé ; montage sous P1 ; source.
