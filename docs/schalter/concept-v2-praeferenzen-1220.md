# concept:v2_praeferenzen_1220 — Szenarien: vom Büro erfasste Vorlieben nur bei Gleichstand (Konzept §7.3)

**Clé** : `read_from["concept:v2_praeferenzen_1220"] = "an"` — AUS par défaut (absente). Client seulement.
L'écran hôte (jumeau inversé sur la semaine réelle, `ansicht/inverse/reelWelt.js zielEcht`, Szenarien) reste OFF par décision
(n°67) : la clé ne montre rien tant que son hôte est éteint ; elle prépare le moteur.

**Décision du Chef (20.12.2026, 21:22Z, MESSAGES-C3.md, bloc « C3 21:23Z ») :** « §7.3 : OUI, mais les préférences (véhicule,
matériel, projet, bureau) servent SEULEMENT de critère de départage, jamais de contrainte dure. Sans saisie, aucun effet : le
classement est identique à l'octet. »

**Retour** : sous la clé, quand le bureau a saisi des préférences, le solveur commun (`ziel/varianten.js`) départage les solutions
ÉQUIVALENTES (mêmes engagements couverts, même volume, même réserve, mêmes coûts, mêmes changements et dépendances — tout l'ordre
8.2 et les préférences F4 d'abord) par le nombre de préférences saisies qu'elles tiennent, au lieu de l'ordre alphabétique.
Exemple : deux véhicules libres équivalents ; le bureau préfère « V2 » pour la Baustelle B1 → la variante montrée prend V2.

**Profil** : Geschäftsführung, Administrator (Leitung, Szenarien), avec l'écran hôte. Ein Mitarbeiter: nichts.

**Rückweg** : clé ≠ "an" → `praeferenzenFuer` ne lit rien et rend null, `mandatMitPraeferenzen` rend le MÊME objet mandat,
`zielSuche` est appelé comme hier (banc : sortie identique à l'octet au témoin figé `ziel/__tests__/alt/varianten-alt.js` sur 200
mondes tirés). Aucune donnée écrite par le client : retirer la clé suffit.

## Pourquoi
Concept §7.3, tableau « Contraintes et préférences » : Véhicule « retour pratique, faible immobilisation, véhicule de secours
libre » ; Matériel « moins de transferts, préservation de la réserve » ; Projet « utilisation régulière des quantités » ; Bureau
« répartir la file, éviter les transferts inutiles » ; « Aucune préférence ne lève une contrainte obligatoire ». Avant : ces quatre
préférences n'existaient nulle part (auditreste/reste.js : « nicht gelesen, zählt zuletzt »).

## Ce que fait la clé AN
- Moteur pur `src/modules/v2/ziel/praeferenzenSaisie1220.js` (aucun import) : une préférence = sorte + ressource (véhicule,
  article ou personne) + portée facultative (un Einsatz OU une Baustelle). Index en `Map` ressource → préférences.
  Le comparateur garde le comparateur en place pour tout ce qu'il départage et ne remplace que le dernier départage (`voll`).
  Aucune solution n'est créée ni retirée : une préférence n'est JAMAIS une contrainte (banc : un véhicule préféré trop petit,
  indisponible ou plus cher n'est jamais pris).
- GARDE (trouvée par le banc, mondes 2529 et 3178) : le solveur départage composante par composante ; une égalité locale peut
  coûter une unité de réserve une fois les composantes réunies. `szenario/praeferenzen1220.js sucheMitPraeferenzen` calcule donc
  aussi la recherche SANS préférences et ne garde le résultat « avec » que si tous les critères 8.2 (couverture, volume, coûts,
  réserve, changements, dépendances, état) sont identiques ; sinon le résultat d'hier, tel quel. Coût : deux recherches, SEULEMENT
  clé AN et saisie non vide ; clé AUS ou sans saisie : un seul appel, celui d'hier.
- Projet : la saisie est gardée et dite « Projekt: ohne Wirkung (keine Zuteilung trägt ein Los; Projekte manuell) » — aucune
  affectation du solveur ne porte de lot, et Projekte reste manuel : rien n'est lu ni écrit côté projets.
- Bureau : dans ce solveur, les postes de personnes seulement. Le plan de suppléance (Vertretungsplan) n'est pas touché.
- Porte `src/modules/v2/szenario/praeferenzen1220.js` : lecture par la RPC `v2_praeferenzen_lesen` au calcul de l'écran seulement
  (au plus une fois par 5 min), jamais au démarrage de l'app ni dans le relais appStand ; sans RPC ou en erreur : null → aucun effet.

## Ce qui manque (dit tel quel) — BESOIN COORD2
- La donnée « préférences saisies » n'existe pas. SQL écrit seulement (jamais appliqué), avec son inverse :
  `docs/plan-1217/compte3/besoins/concept_v2_praeferenzen_1220.sql` — table `public.v2_praeferenzen` (sorte fermée, ressource,
  Einsatz OU Baustelle, auteur et date posés par le serveur), RLS sans politique ; `v2_praeferenzen_lesen()` (droit `ansicht.plan`),
  `v2_praeferenz_setzen(...)` et `v2_praeferenz_loeschen(id)` (droit `schreiben.plan`), derrière la clé (55000 si AUS).
- Saisie : aucun écran codé ici. Écran existant qui pourrait l'accueillir : la fiche d'une ressource dans Fuhrpark (véhicule),
  Material (article) ou la carte Szenarien « Was brauchen wir, um ein Ziel zu erreichen? » (`ansicht/inverse/InverseEcht.jsx`),
  un bouton « Als Vorliebe merken (nur bei Gleichstand) ». Hors des fichiers de ce lot : non codé.

## À allumer avec
`concept:v2_echte_daten_1217` et l'écran hôte Szenarien (OFF par décision n°67). Sans saisie, la clé AN ne change rien (banc).

**Empfehlung: an** — client seul, AUS = octet, sans saisie = octet, lecture à la demande, aucune écriture. **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

## Fichiers
`src/modules/v2/ziel/praeferenzenSaisie1220.js` (nouveau, pur), `src/modules/v2/szenario/praeferenzen1220.js` (nouveau, pur : clé, cache,
mandat, garde), `src/modules/v2/ansicht/inverse/praeferenzenTor1220.js` (nouveau : la seule lecture RPC, importée par reelWelt.js ;
`szenario/` reste pur, banc `szenario/__tests__/reinheit.test.js`), `src/modules/v2/ziel/varianten.js` (1 ligne complétée + import sur une ligne existante), `src/modules/v2/ansicht/inverse/reelWelt.js`
(1 ligne complétée : `sucheMitPraeferenzen` ; import sur une ligne existante) ; ligne dans `src/modules/v2/pilot/plan.js`.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/ziel/__tests__/praeferenzen-1220.test.js` : sans saisie / saisie vide / illisible / clé AUS = témoin figé à l'octet
(200 mondes) ; avec saisie, aucun critère 8.2 ne change (200 mondes) et la saisie départage dans une partie d'entre eux ; cas chiffrés
véhicule, matériel, bureau, projet sans effet, mauvaise portée, jamais une contrainte ; porte AUS/AN ; banc SQL statique ; pureté.

## Standardwerte
Aucune valeur à régler. Préférences non pondérées (chaque préférence tenue compte 1) ; lecture au plus toutes les 5 min.

## Dans la page du Planspiel aussi (L12, 23.12.2026)
Avec `fix:planspiel_l14_ecrans_v2_1221`, la même clé allume `src/modules/planspielFassung/vorlieben/VorliebenEmpfang.jsx`. Dans la page : « Simulation » › « Der beste Plan » ›
« Vorlieben (nur bei Gleichstand) ». Une préférence (véhicule ou personne, partout ou pour une Baustelle) s'essaie d'abord dans la Probe, sans rien écrire. « In der App speichern » et
« In der App löschen » (demandé deux fois) appellent `v2_praeferenz_setzen` et `v2_praeferenz_loeschen` ; les préférences enregistrées s'appliquent d'elles-mêmes au calcul de la page
(`plan1222/optimum`, dernier critère seulement). Material et Projekt : comptés, sans effet. Lecture à l'ouverture de la page (`v2_praeferenzen_lesen`). Banc : `planspielFassung/vorlieben/__tests__/vorlieben-seite-1223.test.js`.
