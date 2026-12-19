# BANC-CROISE · le simulateur direct et le jumeau inversé sur le même état de départ (concept §8.1)

Fenêtre C2-BANC-CROISE (compte 2, lot I37), 19.12.2026. Branche `reprise/c2-banc-croise-1219`, créée depuis
`origin/reprise/c2-integration-1219` (f9d48721f7). Origine : AUDIT-08, ligne 17 (MANQUE §8.1) et « Lot proposé 3 ».

Concept §8.1 : « les deux (simulateur direct et jumeau inversé) utilisent les mêmes règles et le même état de départ ».

## Déjà là (non refait)

| Quoi | Où | Ce que ça prouvait |
|---|---|---|
| Solveur commun | `ziel/loeser.js` (direct via `personal/motor.js`, inversé via `ziel/suche.js`) | même parcours |
| Banc croisé « oui/non » | `ziel/__tests__/kreuz-8-1-1219.test.js` + `_kreuzWelt.js` `alsWelt` (C2-FRISTEN-FRAGIL) | 400 mondes au format ziel, traduits dans UN sens : toute variante inversée est possible pour le direct, et l'inverse ; personnes au format liste, aucun véhicule à l'atelier, aucun permis, aucune heure d'été/hiver |
| Repos par défaut 0 contre 11 Std. | `ziel/hausregeln.js` (clé `concept:v2_fristen_fragil_1219`), appelants `concept:v2_ziel_haus_1219` | écart déjà trouvé et corrigé |

Ce banc ne relance pas ces preuves ; il ajoute ce qui manquait : un adaptateur réel dans les DEUX sens, des personnes R-B et un
Fuhrpark R-C complets (atelier, permis, véhicule pris ailleurs, disponibilité non lue), la comparaison des TROUS et des
MINUTES (pas seulement oui/non), la solution du direct IMPOSÉE à l'inversé, et les nuits du 25.10 et du 29.03.

## Ajouté

| Fichier | Rôle |
|---|---|
| `src/modules/v2/ziel/weltBruecke.js` | adaptateur pur Welt ⇄ zustand, sans perte (aucun import) |
| `src/modules/v2/szenario/kreuzRichter.js` | `kreuzZustand` / `zielSucheKreuz` : l'inversé jugé par R-B (personnes), R-C (véhicules, conducteur), repos 11 Std. |
| `src/modules/v2/ziel/suche.js` (+11 lignes) | `fahrerDa` + 1 ligne dans `blatt`, seulement si `opt.fahrerRegel` |
| `src/modules/v2/ziel/varianten.js` (1 ligne modifiée) | passe `regeln.fahrerRegel` à la recherche (absent = identique) |
| `src/modules/v2/ziel/__tests__/_kreuzTirage.js` | tirages à graine fixe (Welt R-B/R-C) sur 3 calendriers + 3 états réalistes |
| `src/modules/v2/ziel/__tests__/banc-croise-8-1-1219.test.js` | le banc (19 cas : 15 verts, 4 it.fails = écarts d'aujourd'hui) |
| `docs/schalter/concept-v2-banc-croise-1219.md` | fiche de la clé `concept:v2_banc_croise_1219` (AUS, Empfehlung: an) |

## Ce que le banc prouve

États joués : l'Übungswelt du ch. 09 (`ansicht/kriseWelt.js`), 3 états réalistes (semaine de décembre 3 Baustellen × 3 nuits
avec postes tenus, absence, titre qui expire, atelier, location ; nuit de 9 Std. du 24./25.10 avec service de jour et repos ;
nuit de 7 Std. du 28./29.03 avec renfort fictif et registre non lu), et **600 tirages** à graine fixe (200 décembre, 200 heure
d'hiver, 200 heure d'été). Chaque fichier lancé seul, `--maxWorkers=1`, sous **TZ=UTC et TZ=Europe/Berlin** : mêmes résultats.

1. **Aller-retour sans perte** : `weltAusZustand(zustandAusWelt(w)) = w` sur les 604 mondes directs ; `zustandAusWelt(weltAusZustand(z)) = z`
   sur les Übungswelten 8.2 et 8.5, les 400 mondes ziel du banc kreuz et les 604 zustand nés d'une Welt. Même `gesamtPruefen`,
   même `zielSuche` avant et après. L'entrée n'est jamais modifiée.
2. **Direct → inversé** : la solution du direct, imposée à l'inversé et jugée par ses règles, donne les **mêmes trous**
   (personnel par fonction, véhicule) engagement par engagement, donc la même couverture, et le même verdict sur le conducteur.
3. **Inversé → direct** : chaque variante non vide (la moitié des mondes au moins), rejouée dans le direct sur ses seules
   ressources, est couverte (véhicule et conducteur compris) et compte **les minutes annoncées**.
4. **Clé AUS = sortie identique** : empreinte de la sortie de `zielSuche` (600 tirages + ch. 09 + 8.2) `f826907b256c5925`, relevée
   sur `suche.js`/`varianten.js` d'avant ce lot, identique après. Aucun écran ni moteur n'importe `weltBruecke.js` ni `kreuzRichter.js`.  (I37b : `kreuzRichter.js` est désormais lu par l'aiguillage `hausSchalter.js`, seulement clé « an ».)

## Écarts réels

| N° | Écart | Mesure (600 tirages + 4 mondes) | Cause | Correctif | Banc |
|---|---|---|---|---|---|
| 1 | Le direct refuse une équipe sans permis valide ; l'inversé l'ignore | sens ② : 30 engagements dans 28 mondes ; sens ③ : 14 variantes dans 14 mondes partent sans conducteur | R-C (`fahrerStand`) exige un permis « gültig » ou « unbekannt » dans l'équipe ; `ziel/suche.js` n'a aucune règle entre postes | **corrigé, clé AUS** : `fahrerDa` (suche.js), allumé par `regeln.fahrerRegel` (kreuzRichter) | it.fails « ÉCART 1 » ×2 ; verts « corrigé » |
| 2 | L'inversé propose des véhicules que le direct refuse, et refuse ceux que le direct admet « zu bestätigen » | sens ③ : 78 variantes dans 65 mondes (atelier `FZ_PANNE` 78, pris ailleurs `FZ_BELEGT` 3) — dont **les 3 états réalistes** (semaine : C-14/15/16 ; heure d'hiver : B-N1) ; sens ② : 103 affectations dans 76 mondes (disponibilité non lue) | l'inversé ne juge un véhicule que par Zulassung, places et `verfuegbar` ; ni statut, ni `belegt`, et « non lu » = refus au lieu de « à confirmer » | **corrigé, clé AUS** : juge `fahrzeug` = R-C `fahrzeugEignung` dans `kreuzRichter.js` ; disponibilité non lue → « toujours » sur la copie, R-C la rend « unsicher » | it.fails « ÉCART 2 » ×2 ; verts « corrigé » |
| — | Lits | non comparés | le direct ne rend jamais « nicht möglich » pour un lit (recherche « zu bestätigen », CONTRAT §0) ; l'inversé exige un levier | écart de MODÈLE déjà documenté (`_kreuzWelt.js`), pas un écart de règle : le banc exclut le domaine `bett` | — |

Écarts corrigés : 2 sur 2. Aucun patch hors c2 nécessaire.

## Contrôles

- Bancs (chacun seul, `--maxWorkers=1`, UTC + Berlin) : `banc-croise-8-1-1219` (15 verts + 4 it.fails attendus), et les bancs
  dont la cible a changé (`suche.js`, `varianten.js`, nouveaux fichiers dans `ziel/` et `szenario/`) : `ziel/__tests__/*`
  (abwaegung, abwaegung-rang, kreuz, loeser, rahmen-audit08, reinheit, relecture-abwaegung, vague2, ziel) et
  `szenario/__tests__/reinheit` — tous verts, `grep -E 'failed|skipped|:: *$'` vide.
- `v2/__tests__/keine-paie` vert. Aucun fichier de paie ouvert, aucune ligne dans un fichier épinglé, aucune zone §3 touchée,
  aucun moteur aktiviert modifié (ziel et szenario ne sont pas aktiviert ; `ressourcen/fahrzeug.js` est seulement importé).
- Build factice (VITE_SUPABASE_* = https://faux.supabase.co) : voir le PRÊT.

## Lot I37b · l'aiguillage de la clé

- `ansicht/haus/hausSchalter.js` : `V2_BANC_CROISE`, `kreuzAn()` ; `sucheFuer(an = zielHausAn(), kreuz = kreuzAn())` rend
  `zielSucheKreuz` si la clé est « an », sinon exactement comme avant (`zielSucheHaus` si seule la clé maison est « an »,
  sinon `zielSuche` lui-même). Les écrans choix (8.2), stratégie (8.5) et réel suivent sans ligne ajoutée chez eux.
- `szenario/kreuzRichter.js` appelle `zielSucheHaus` (plus `zielSuche(` en direct : la garde de `ziel-haus-1219` reste vraie).
- Banc `ansicht/haus/__tests__/banc-croise-an-1219.test.js` (13 cas) : clé AUS sous 5 valeurs de carte + carte illisible =
  `zielSuche` lui-même, écrans au même JSON ; clé AN : une équipe sans permis valide n'est plus proposée, un véhicule à
  l'atelier non plus, le bon véhicule est choisi quand il existe — et le calcul direct, sur le même état traduit, dit pareil.
- **Correction d'un oubli du premier PRÊT** : `kreuz-8-1-1219` (« seul hausSchalter.js importe hausregeln.js ») échouait depuis
  0e63348f06, car `kreuzRichter.js` importe `hausregeln.js` ; je ne l'avais vu qu'avant le commit (fichier non suivi, invisible
  pour `git grep`). La liste attendue nomme maintenant `szenario/kreuzRichter.js` (derrière la clé AUS) ; banc vert UTC + Berlin.

## BESOIN COMPTE 1

- Après la pose : allumer `concept:v2_banc_croise_1219` (avec ou sans `concept:v2_ziel_haus_1219`, ordre libre) ; l'aiguillage
  est livré (I37b). Le lecteur réel `ziel/lesen/realZustand.js` lit les véhicules
  « nicht gelesen » : rien à changer côté données tant que le Fuhrpark n'y est pas branché.
- Registre : 8.1 reste « codiert » jusqu'à la pose ; ce banc est la preuve « getestet » de la phrase « mêmes règles et même état
  de départ ».
