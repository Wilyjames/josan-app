# planspiel:konzept_versuche_wenn_1222 — Planspiel : « Deine Proben aus Einstellen » passent à « Wenn? » (C2-PS-KONZEPT-T5, 22.12.2026, trou T5 de PLANSPIEL-KONZEPT-ABDECKUNG-1221)

**Clé** : `read_from["planspiel:konzept_versuche_wenn_1222"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspiel1215/host/versucheWenn1222.js` (`versucheAn`, `versucheAnlegen`), appelée par `host/spaet.js` ligne 6
(`machbarkeitAnlegen(versucheAnlegen(wennSimAnlegen(app0)))`, accesseur non énumérable `PL_APP.versucheWenn`).
Point d'écoute : `host/einstellen/versuchMelden1222.js`, appelé dans `probeMachen` (`host/einstellen/steuerung.js`) par deux
fragments ajoutés en fin de ligne (fichier épinglé à l'octet) : ` import { versuchMelden } …` et ` versuchMelden(zeile, r, e);` ;
les bancs einstellen-lesbar-1219, probe-fest-1219 et netzverlauf-ehrlich-1219 les retirent comme ceux des lots voisins.
Aucun fichier de la ville modifié (`planspiel.gen.js` inchangé) : le bloc se monte par `PL_APP.wennSim.montieren`, la ville marque
par `PL.karte.probeZeilen` (existants).

**Retour / Rückweg** : « aus » ou absente → `versucheAnlegen` ne pose rien sur `PL_APP` et ne s'abonne pas : `versuchMelden`
rend la Probe telle quelle (même objet, même phrase) ; l'onglet « Was wäre, wenn? » et la simulation P1 d'hier, à l'octet.
Retrait complet : supprimer `host/versucheWenn1222.js`, `host/einstellen/versuchMelden1222.js` et leur banc, rendre à `spaet.js`
`machbarkeitAnlegen(wennSimAnlegen(app0))` et retirer de `steuerung.js` les deux fragments (et des trois bancs leur liste « T5 22.12 »).

**Pourquoi** : ordre permanent du Chef (21.12) : « le Planspiel contient TOUT le concept, on doit pouvoir le FAIRE ». Trou T5 :
les brouillons du tiroir « Einstellen » ne passaient jamais à « Wenn? » (`appDaten.jsx` appelle `alleLesen` sans `versuche`) : on
voyait les propositions par défaut, jamais l'effet de SA Probe. Carte : `docs/plan-1217/compte2/PLANSPIEL-KONZEPT-ABDECKUNG-1221.md`.

**Profil** : qui peut faire une Probe dans « Einstellen » (Leitung : master, chefin, selon le geste ; règles du geste inchangées).
Lohn : jamais gardé, jamais montré. Aucun nom de personne, aucun montant.

**Dépend de** : `concept:planspiel_1215` (la ville). Avec `planspiel:wenn_simulation_1221` AN (prod), le bloc se place au-dessus de
« Probe auf der echten Woche » ; sans elle, l'onglet reçoit le même conteneur pour ce seul bloc.

## Ce que fait la clé AN

- Chaque **Probe réussie** du tiroir « Einstellen » (gestes Soll, Fristen, Vertretung, Selbstständigkeit, Netz — ceux que le
  lecteur O4 sait recalculer) est **gardée comme brouillon** (au plus 8 ; la même ligne remplace l'ancienne). La phrase de la Probe
  ajoute « Gemerkt unter „Was wäre, wenn?“. ». Rien n'est écrit : « Ja » reste dans « Einstellen », inchangé.
- **Dans le tiroir « Was wäre, wenn? »**, en tête : « Deine Proben aus „Einstellen“ » — pour chaque brouillon, l'effet calculé par
  le lecteur O4 (`lesen/wasWaere.js`, `quellen.versuche` ; les fonctions de l'app, sur les lectures déjà faites) : vorher → nachher,
  les refus de la règle, « nicht gelesen » / « nicht gemessen » quand une lecture manque (jamais 0) ; l'heure (TT.MM.JJJJ, HH:MM,
  Berlin) ; « Diese Probe verwerfen » / « Alle Proben verwerfen » (boutons, aucun `<select>`).
- **Dans la ville** : l'élément de chaque brouillon porte une ligne « Probe: durchgespielt · <Einstellung> »,
  « Probe: so nicht möglich » ou « Probe: Wirkung nicht gemessen » (des mots, sans chiffre). Fermer l'onglet efface les lignes.
- Les brouillons vivent dans la page (mémoire) : une relecture de la ville les garde, recharger l'onglet du navigateur les efface.

## Limite dite honnêtement

La simulation P1 (« Jemand fällt aus », « Ein Fahrzeug fällt weg ») calcule sur le Wochenplan lu ; ses entrées ne sont pas des
réglages d'« Einstellen » : un brouillon ne change pas son calcul. Les deux sont montrés ensemble (même onglet, même ville).

## Empfehlung

**Empfehlung: an** — on voit enfin l'effet de SA Probe avant de dire « Ja » ; lecture seule, le calcul est celui du lecteur O4.

## Bancs

`src/modules/planspiel1215/host/__tests__/versuche-wenn-1222.test.js` (UTC et Europe/Berlin) : AUS = rien posé, Probe à l'octet ;
AN = vraie `probeMachen` → brouillon → `lesenWasWaere` → tiroir (au-dessus de P1) et ville ; sans lecture « nicht gelesen » ; source.
