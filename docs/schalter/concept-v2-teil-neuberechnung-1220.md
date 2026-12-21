# concept:v2_teil_neuberechnung_1220 — V2 · nur geänderte Bereiche neu rechnen (compte 3, ordre n°70, lot 2, 20.12.2026)

**Clé** : `read_from["concept:v2_teil_neuberechnung_1220"] = "an"` (`schalterAn`, `src/lib/schalterKarte.js`) — **livrée AUS** (absente).
Clé client, sans lecture serveur, sans migration, sans écriture. Lue par `src/modules/v2/anschluss/teilRechnen1220.js` (`teilNeuberechnungAn()`).

**Profil** : kein Bildschirm — reiner Motor. Die Clé ändert nur, WIE der gemeinsame Rechenlauf (`anschluss/echt.js` `lauf`) rechnet,
nicht was ein Profil sieht: das Ergebnis ist byte-gleich mit der vollen Rechnung.

**Retour** : `audit/RESTE-CONCEPT-1220.tsv`, partie B §16, l. 1244 (16-23) — « pas codé » : le recalcul partiel était absent,
`aenderungenErkennen` ne servait qu'à l'affichage (`seitSimulation`).

## Pourquoi (concept 16.4, l. 1244)

« Ne recalculer que les objets potentiellement modifiés et réutiliser les calculs stables pour une même version des données. »
Et l. 1245 : « Élargir la recherche aux autres sites qui consomment une ressource commune. »

## Ce que fait la clé AN

- `lauf` appelle `gesamtPruefen(welt, { teil })`. Chaque moteur de domaine passe par `teilRechner()` :
  Personal (`personalPruefen`), Fahrzeug (`fahrzeugePruefen`), Betten (`bettenPruefen`), Material (`materialPruefen`).
- Si l'ENTRÉE EXACTE d'un moteur est la même qu'au calcul précédent, et la carte des clés le MÊME objet gelé, son résultat est repris.
  Sinon le moteur tourne.
  - La comparaison porte sur toute l'entrée, valeur par valeur (`genau`) : fonctions par identité, `undefined` distinct d'absent,
    NaN, -0, Date, Map, Set. Aucun hachage, donc aucune collision.
  - Une entrée illisible (cycle, objet d'un type inconnu) : le moteur tourne, rien n'est gardé.
  - La carte des clés est comparée par IDENTITÉ, sans lire aucune clé : l'app la fournit gelée (backendFlag.js `karteKopie`, une copie
    `Object.freeze` remplacée à chaque rechargement). Carte rechargée → tout est recalculé. Carte non gelée (qui pourrait changer sur place)
    → rien n'est repris, tout est recalculé comme avant.
  - Correction du 20.12 (banc allumage-21-1219 ⑥) : la 1re version lisait toutes les clés de la carte pour la comparer ; un écran qui ne
    doit pas lire certaines clés les lisait alors. La comparaison par identité ne lit plus rien.
- Le découpage est le DOMAINE, jamais la Schicht : l'affectation du personnel est un calcul commun (une ressource partagée entre sites),
  la couper par Schicht changerait le résultat. Fahrzeug et Betten dépendent des équipes : un changement de personnel les refait aussi.
- L'assemblage (`jeEngagement`, sommes) est toujours refait : il est léger.
- Le résultat est le même objet de sortie, à l'octet, que le recalcul complet sur les mêmes données (banc ①, 7 cas).
- Exemples mesurés par le banc : un véhicule en atelier → seul Fahrzeug est refait ; un logement changé → seul Betten ;
  une disponibilité changée → Personal et Fahrzeug ; un état copié sans changement → rien n'est refait.
- La décision ne s'appuie PAS sur `aenderungenErkennen` (ses classes 16.8 servent à l'affichage) : comparer l'entrée exacte du moteur
  est plus strict et garantit l'identité.
- Hors périmètre : le calcul en Worker (`perf:lauf_worker_1218`, `laufHintergrund.js`) reste un calcul complet.

**Empfehlung: an** — le résultat est identique, seul le temps de calcul baisse. Lohn/Projekte : manuell, auf Wunsch des Chefs (ce lot n'y touche pas).

## Rückweg

Remettre la clé à « aus » (ou la retirer), avec effet immédiat : `teilOption()` rend `{}`, `gesamtPruefen` fait l'appel d'avant
(chaque moteur tourne) et rien n'est gardé (banc ②). Retrait complet : supprimer `anschluss/teilRechnen1220.js` et cette fiche, retirer
la ligne de `pilot/plan.js`, rendre à `gesamtPruefen` ses 4 appels directs et à `echt.js` ses 2 appels sans option.

## À allumer avec

`concept:v2_echte_daten_1217` (le calcul réel). Indépendante des écrans.

## Fichiers

- `src/modules/v2/anschluss/teilRechnen1220.js` (neuf, pur) : la clé, `genau`, `teilRechner`, `teilStand`, `teilOption`, `_teilLeeren`.
- `src/modules/v2/szenario/gesamt.js` : option `{ teil }` ; les 4 moteurs passent par `T(domaine, entrée, moteur)` (AUS : `f(x)`).
- `src/modules/v2/anschluss/echt.js` : import ; `lauf` passe `teilOption()` (2 appels) ; `_laufLeeren` vide aussi la mémoire du lot.
- `src/modules/v2/pilot/plan.js` : 1 ligne.
- Non touchés : fichiers épinglés, styles.js, `seitSimulation.js`. fichenIndex et schalterManifest sont à régénérer au train (scripts C).

## Bancs

`src/modules/v2/anschluss/__tests__/teil-neuberechnung-1220.test.js` :
- ① AN : premier calcul = complet ; A → B dans 7 cas (rien, Fahrzeug, Material, stock sans effet, Betten, Personal, nouveaux domaines) :
  lauf, v2Lage, Wochenplan, Vergleich, Krise IDENTIQUES au recalcul complet de B, à l'octet ; ce qui est refait et repris, cas par cas ;
  carte des clés changée → tout refait ; carte non gelée → rien repris ; aucune clé lue pour décider ; entrée illisible → le moteur tourne ;
  aucune écriture dans l'état lu ;
- ② AUS (« aus », « AN », « », lecteur qui lève) = la référence (clé ABSENTE, même processus, aucun git ni fichier) à l'octet ;
  rien gardé, même nombre de calculs ; `gesamtPruefen` sans option = `{}` = `{ teil: null }` ; contre-épreuves.

## Standardwerte

- Aucun texte à l'écran. Aucune valeur figée : tout vient du calcul.
