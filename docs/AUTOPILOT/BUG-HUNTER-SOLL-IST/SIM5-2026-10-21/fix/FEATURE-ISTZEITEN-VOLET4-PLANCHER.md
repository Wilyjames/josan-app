# Volet 4 — Le plancher de paie de 8 h, avec Sonderfaelle (ordre 22.10, 15 h 05)

**Règle** : toute journée travaillée de 8 h ou moins se paie 8 h (majoration
automatique au calcul de paie) ; au-delà, le réel. Réglage MANUEL par cas :
un jour marqué Sonderfall (motivé, tracé, visible) échappe au plancher.

## Les décisions (délégation du 22.10, 10 h 20) — toutes au concept

1. **La règle est DATÉE** : `MINDEST_PFLICHT_AB = "2026-10-22"` (le jour de
   l'ordre), même motif que `BESTAETIGUNG_PFLICHT_AB` / `ISTZEIT_PFLICHT_AB`
   et que la doctrine E2b (« le barème du JOUR de la Schicht »). Une journée
   d'avant garde la paie d'avant, et AVANT le Stichtag la règle ne laisse
   AUCUNE trace, pas même un champ à zéro — les sorties d'hier restent à
   l'octet près (banc e2b-octets, référence de campagne non réécrite).
2. **Le taux de l'Aufstockung** : le plus haut appliqué ce jour-là.
3. **La journée compte** dès qu'elle porte des minutes payées (`w.lohn`),
   Ausfall bezahlt compris ; catégories (Urlaub/Krank) et Büro n'entrent pas.
4. **Une ligne d'argent propre** (Lohnart 1006, « Mindestverguetung 8 h
   (Aufstockung) ») — jamais une falsification des minutes réelles.
5. **La Statistik (coût par Baustelle) reste au réel** : l'Aufstockung est une
   garantie personnelle par journée, pas attribuable à un chantier — noté pour
   le propriétaire si une attribution est voulue un jour. Le LNW (facturation client)
   ne bouge pas : le plancher est du salaire.

## Où le calcul vit (un seul, tous les lecteurs le lisent)

- `src/lib/lohn.js` (fin de fichier) : `MINDEST_TAG_MINUTEN`,
  `mindestAufstockung(tagZeilen)` — l'arithmétique pure, comme `vmaTagesSatz`.
- `src/modules/lohn/logic.js` (fin) : `mindestJeTag(rows)` — le regroupement
  par journée, le Stichtag, la carte des Sonderfaelle (argument, sinon drapeau
  de module `setLohnSonderfaelle`, motif n°233/`setPausenregel`).
- Lecteurs branchés : `berechneLohnMonat` (écran Lohn-Monat + legacy via
  l'adaptateur `einheit.js`), `maVerlauf` (Tag/Woche/Monat/Jahr — le mois dit
  le même Brutto, n°225), `freigabeSumme`, `datevZeilen` (ligne 1006, la somme
  des lignes reste le Brutto), `nachweisMonat` (le Stundenzettel dit l'euro de
  la paie — `mindestAusLohn`, motif `vmaAusLohn`), fiche de paie legacy
  (`printLohnabrechnung`), Verlauf hebdomadaire et détail du mois legacy.

## Le Sonderfall

- Magasin `state:lohnsonderfall`, porte `sonderfallRepository`
  (`src/modules/lohn/sonderfall.js`) : `setzen` (grund OBLIGATOIRE, mois clos
  refusé, Verlauf `lohn_sonderfall_gesetzt`, cloche au Mitarbeiter touché),
  `aufheben`, `alle` (lecture, rafraîchit le drapeau). Garde
  `torWache("lohn")` — le Bereich EXISTANT de la paie, aucun droit nouveau.
- Écran : détail du mois (LohnMonatView legacy) — badge « Sonderfall » avec le
  grund en title, bascule ⚐/⚑ par la boîte `frage()` (motif obligatoire),
  visible pour qui écrit le Bereich lohn (`darfSchreiben`, pas de 2e liste).
- Gate Sweep : 10 contrôles verts, RÜCKWEG « ohne » (même poignée) ;
  `src/diagnose/gate-sweep.json` réécrit PAR LE BANC seul.

## Rouge → vert

- `src/modules/lohn/__tests__/sim5-mindestlohn-8h-plancher.test.js` (13) :
  7 h→8 ; 8 h→8 ; 9 h 30→9 h 30 ; Sonderfall 6 h→6 ; 5 h+4 h le même jour→9 ;
  taux le plus haut ; sans taux rien ; Stichtag ; DATEV 1006 + somme=Brutto ;
  Verlauf=Lohn-Monat ; Stundenzettel=paie ; Verlauf par jour.
- `sim5-sonderfall-reglage-manuel.test.js` (4) : grund obligatoire, garde du
  Bereich (lohn écrit, fuhrpark refusé), drapeau rafraîchi sans argument,
  traces au Verlauf.
- `evidence/FEATURE-ISTZEITEN/volet4-plancher/fix/rouge.txt` puis `vert.txt`.

## Bancs voisins

Suite lohn complète : 163 fichiers / 1769 tests verts. Deux bancs mis à jour
en nommant l'ordre (jamais supprimés) : `agenten-nachspiel-sain-lohnkern-
name-der-abzuege` (le mois de la coupe est toujours devant nous, donc après le
Stichtag : 300 € → 320 €, Auszahlung 150 → 170) et `n277…buero-und-baustelle`
(7,5 h de décembre → +11,00 € côté chantier ; le Büro n'entre pas au
plancher). i18n : clés en fin de bloc (`i18n.js` nachtraege, `i18n.auto.js`
cinq langues), coverage et doublons verts. Lint à zéro, App.jsx à nombre de
lignes constant (15+/15−).
