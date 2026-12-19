# concept:v2_perf_1219 — V2 · Personal schneller rechnen (Konzept 16.4 ; Konto 2, C2-PERF + F13 C2-SOLVEUR-SCHNELL)

**Clé** : `read_from["concept:v2_perf_1219"] = "an"` — AUS par défaut. Lue par `src/modules/v2/personal/perfSchalter.js` (`v2PerfAn`),
à UN endroit : `src/modules/v2/szenario/gesamt.js` → `personalPruefen({ schnell: true })`.

**Profil** : kein eigener Bildschirm — alle Profile, die V2-Verdikte sehen (Büro, Disposition, Leitung), bekommen dasselbe Ergebnis schneller.

**Empfehlung: an** (COORDINATION 1 nach der Pose). Sortie identique à l'octet, seulement moins de temps : rien à régler, aucune valeur à poser.

## Ce que la clé AN change (personal/motor.js, aucun autre moteur)
1. **La recherche** (`personal/suchenSchnell.js`) : même parcours nœud pour nœud que `suchen` (postes rares d'abord, mêmes candidats dans
   le même ordre, branche « poste vide », même borne 200 000, même arrêt), mais conflits précalculés en table (poste ouvert × poste),
   compteurs d'équipes tenus à jour au lieu d'un recomptage par nœud, candidats par indices.
2. **Le juge mis en mémoire** (F13, `urteilGedaechtnis` dans motor.js) : `kandidatPruefen` (qualification sur tout le segment —
   `enthaelt` sur gültig ∪ offen —, jours, Verfügbarkeit, plan hors demande) est calculé une fois par personne × fonction × segment
   × « Baustelle refusée oui/non », puis copié (tableaux neufs) pour chaque poste. Même motifs, même ordre.
3. **Les affectations rangées par personne** une fois (au lieu d'un filtre par candidat) pour les motifs « RESSOURCE_GETEILT »,
   « IN_LOESUNG_ANDERSWO ».

Pas d'élagage nouveau : il changerait le nombre de nœuds (`suche.knoten`) et donc la sortie. Le solveur atteint toujours la borne
de 200 000 nœuds sur une semaine réelle ; il y arrive 4 à 6 fois plus vite.

## Preuve
- Banc d'égalité `src/modules/v2/personal/__tests__/suchen-schnell-1219.test.js` : 200 mondes (120 tirés au hasard couvrant chaque
  branche du juge, 60 kriseWelt, 20 grosseWelt par le vrai chemin de lecture dont 2 de taille réelle), la moitié à petite borne
  `grenzeKnoten` (arrêt à la borne) : JSON entier identique, `knoten` et `vollstaendig` compris. Une mutation du cache est attrapée.
- Clé AUS (carte vide, illisible, « aus », « AN ») : `suchenSchnell` n'est jamais appelé, gesamtPruefen identique.
- Mesures : `docs/v2-1217/perf/MESSUNG-F13.md` (realistisch p95 1349 → 229 ms, groß 3525 → 568 ms, Node, conteneur).

## Rückweg

**Rückweg** : Clé absente ou ≠ "an" → `personalPruefen` sans `schnell` → `suchen` et `kandidatPruefen` d'avant, inchangés. Aucune donnée écrite,
aucune migration : éteindre la clé suffit.

Lohn/Projekte : manuell, auf Wunsch des Chefs — cette clé n'y touche pas (paie : rien lu). Aucun signal créé.

## Valeurs par défaut
Aucune valeur à régler : la sortie est identique à l'octet, seulement calculée plus vite (voir « Empfehlung » ci-dessus : « rien à régler, aucune valeur à poser »).
