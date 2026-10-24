# RENDU · S4 RE-MESURE 24.10 — fuhrpark, material

> **⚠ Repartage reçu après ce rendu (d2, 17h51 UTC) : mon compte n'est plus
> que `p-rolle-fuhrpark`.** `p-rolle-material` est repris par une nouvelle
> ligne **S4B**, qui porte désormais le chapitre 14, ses DEP et ses oracles
> de stock à partir de maintenant. Le relevé Material ci-dessous (3 oracles,
> X04 Material, clause 555, DEP-material) a été mesuré et poussé AVANT ce
> message : il reste valable comme état constaté au 24.10 ~17h41-17h47 UTC et
> peut servir de point de départ à S4B, qui est libre de le rejouer. Mon
> compte `p-rolle-material` a été correctement fermé (`fermerCompte`, aucun
> contexte resté ouvert) avant la réception de l'ordre.

**Tête** : branche `sim5-remesure-s4`, base `origin/sim5/kampagne` (8f96401ec,
23.10). Mesuré le 24.10.2026 ~17h41-17h55 UTC (19h41-19h55 Berlin), staging en
ligne, build servi **`index-Cj1OXjO1.js`**, comptes `p-rolle-fuhrpark` et
`p-rolle-material` seuls. Aucun objet de jeu semé par cette passe (déjà semé
par les lignes précédentes). Une seule écriture volontaire : le test X04
(refusée, rien n'a persisté).

Chiffre nu des bancs (pas de banc vitest pour cette ligne — mesure d'écran
seule) : **0 correctif**, cette ligne mesure, ne corrige rien.

Relevé détaillé et sanitisé : `IST-24-10.json` (même dossier). Captures :
`evidence/REMESURE-24-10-S4/` (aucune capture ne montre une personne hors des
cinq salariés du jeu ; les écrans qui exposaient la fiche réelle du staging
partagé — Führerschein-Datenbank, Fahrten je Fahrzeug, Übergabe-Protokolle
détaillées, Fahrzeugliste pleine — n'ont été ni poussés en JSON brut, ni en
capture : seuls les faits concernant Alice/Benoit/Cem/Daria Muster et Elena
Beispiel sont extraits ci-dessous).

## ÉCARTS

| id | quoi | soll | ist | preuve |
|---|---|---|---|---|
| ABW-FUHRPARK-03 (reconfirmé) | DEP-fuhrpark-M01 : Alice Muster a signé une Übernahme de SIM5-VA (×2, 21.10.26, 100 km, « Schäden/Strafen übernommen ») | Fahrzeugliste doit montrer SIM5-VA assigné à Alice Muster | Fahrzeugliste affiche **« niemand zugeordnet »** pour SIM5-VA, le 24.10, après les correctifs posés | `IST-24-10.json#dep_fuhrpark[0]`, `evidence/REMESURE-24-10-S4/datencenter-depuis-fuhrpark.png` (Übernahme · SIM5-VA · 100 km · Alice Muster · 21.10.26, ×2) |

Un seul écart confirmé et chiffre à chiffre dans mon périmètre ce jour — il
**n'est pas nouveau** (nommé par S1-ma/coordination le 22.10), mais il
**persiste** après les correctifs de cette semaine : à corriger (train
Fuhrpark/App.jsx ou src/modules/fuhrpark, selon où l'assignation réelle se
perd entre l'Übernahme et l'affichage « zugeordnet »).

## BLANCS

| id | quoi | cause | ferme quand |
|---|---|---|---|
| BLANC-S4-REMESURE-01 | 3 oracles MATERIAL-STOCK (ISSUED=3, PARTIAL=5, RETURNED=10, pièces) | MAT-DUR-01 est un objet unique et partagé, ré-exercé par plusieurs lignes sur plusieurs jours (21-23.10) ; l'IST du 24.10 (Gesamt=10, Draußen=10, Verfügbar=0, NACHBESTELLEN) ne correspond à AUCUN des 3 checkpoints SOLL. Conservation globale respectée (10=10+0+0), donc pas un défaut de conservation — une dérive de méthode de mesure, **pas imputable aux correctifs Weg-Toleranz/Kraftstoff** (aucun des deux ne touche ce chemin de code) | une ligne rejoue la séquence complète sur un article neuf et isolé |
| BLANC-S4-REMESURE-02 | X04 Material (mois 2026-09 fermé) | aucune action du domaine Material n'est gardée par `monatsWache` (grep confirmé : absent de `material/logic.js` et du chemin Material de `verwaltung/repository.js`) — rien à tester à l'écran dans mon périmètre | à vérifier par la ligne qui tranche les règles de mois/argent : voulu, ou manque réel |
| BLANC-S4-REMESURE-03 | X17 export réel | aucune commande d'export identifiée, exhaustif (texte+titre+aria-label+data-anker) sur 7 écrans / 300+ commandes inventoriées sous mes 2 comptes, build `index-Cj1OXjO1.js` | une ligne identifie l'écran d'export réel (si un existe) ou le classe non-implémentation |
| BLANC-S4-REMESURE-04 | X19 origine économique | hors de mes 2 comptes : l'acteur du contrat est Verwaltung (compte S1) | S1 le relit à l'écran sur son compte |
| BLANC-S4-REMESURE-05 | DEP-fuhrpark-M02 (Benoit) | permis non saisi (FÜHRERSCHEIN FEHLT), aucune Übernahme tentée en son nom sur SIM5-VA — état attendu, pas un écart | une Übernahme est tentée à son nom |
| BLANC-S4-REMESURE-06 | DEP-fuhrpark-M03/M04 (Cem, Daria) | SIM5-VB « niemand zugeordnet » MAIS **aucune Übernahme n'a jamais été tentée** pour VB (Datencenter : un seul document photo, pas de protocole) — contrairement à M01, ce n'est pas un écart, c'est le prérequis qui manque | une Übernahme VB est tentée (puis re-contrôler, risque ABW-FUHRPARK-03 identique) |
| BLANC-S4-REMESURE-07 | DEP-material (5 contrôles) | pas de ventilation par Mitarbeiter sur l'écran Bestand & Radar (totaux agrégés seulement) ; onglets Verlauf/QR-Verfolgung/Lage & Analyse non résolus (ancres `data-anker` non identifiées ce jour) | ancre réelle trouvée, relevé refait |

## Observation secondaire, non tranchée

DEP-fuhrpark-M05 (Elena Beispiel) : Fahrzeugliste montre bien SIM5-VC assigné
(cohérent avec son Übernahme signée) — **PASS**. Mais la colonne « AUTO » de
la Führerschein-Datenbank (Auto↔Mitarbeiter) affiche « — » pour elle aussi,
alors que son cas est pourtant correct côté Fahrzeugliste : deux écrans du
même module ne disent pas la même chose. Pas confondu avec ABW-FUHRPARK-03
(qui porte sur l'assignation elle-même, pas sur cette colonne) — nommé pour
qu'une ligne de correction le reprenne si elle juge que ça compte.

## Pas un écart (correctif vérifié tenir)

Clause 555 « Lager et unités », 7ᵉ onglet « ⚖️ Lager-Abgleich » :
opérationnel à l'écran sous `p-rolle-material`. Règle Vorhaltung (le plus
gros jour, pas la somme) vérifiée sur FA Normal (planifié 4+6 sur A, agrège
correctement 8 avec B plutôt que 10+2) ; rattachement à sens unique confirmé
(« ATWS Zollner Tandem » reste séparé de « ATWS Zollner ») ; règle « un seul
article ou rien » confirmée (« FA » ambigu reste seul, non rattaché).

X04 Fuhrpark : **PASS**. Écran `/fzkosten`, tentative d'écriture datée
15.09.2026 (mois fixture fermé) refusée avec le motif exact « Monat 2026-09
ist geschlossen — Kfz-Kosten erfassen nicht mehr moeglich. Erst den
Monatsabschluss oeffnen. », formulaire resté ouvert, rien écrit (25 lignes
avant et après).
