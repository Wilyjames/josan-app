# R9 · bestaetigung:plan_tor_1121 — staging seul, 22.11.2026 (M6, sous-agent R9-1122)

**Verdict : OUI**

- Valeur avant : absente (AUS). Valeur après : `"an"` (laissée allumée).
- Version servie : début `index-BLOZHjo2.js` (11:17Z) ; fin `index-Cs82zpVv.js` (11:52Z). Staging redéployé pendant l'essai, à un moment inconnu. Les 4 clés sont dans les deux paquets.
- Compte : MA de test r9 (390 px). Kasten fictif « R9-C3 Kontingent », KW48.

## Essai
| | AUS (11:28Z, mardi) | AN (11:29Z, jeudi) |
|---|---|---|
| Toast | « Schicht bestätigt ✓ » | « Schicht bestätigt ✓ » (identique) |
| Carte après | bestätigt | bestätigt (identique) |
| Lignes conf2 du compte de test | 3 → 4 (+1, bonne clé, bon jour) | 4 → 5 (+1, bonne clé, bon jour) |
| Lignes de table (schicht_bestaetigungen) | 2 → 3 | 3 → 4 |
| Durée du geste (clic → toast + 1,5 s) | 2826 ms | 3364 ms |
| Lectures en plus | — | +1 `POST plan_woche_lesen` +1 `GET app_state` (relecture fraîche de la semaine) |
| Erreurs HTTP ≥ 400 / exceptions / console | 0 / 0 / 0 | 0 / 0 / 0 |

cmp AN/AUS : même toast, même carte, même écriture. Seule différence : la relecture.

## Recompte des empreintes (après tous les essais, toutes clés à « an »)
- 5 réponses conf2 du compte de test relues contre le plan actuel sous leur clé : **empreinte différente = 0**.
- 1 ancienne réponse du 19.11 (lundi, clé b23:t0:p2) pointe une cellule où le compte de test ne figure plus. Elle est antérieure à cet essai et n'a pas été écrite aujourd'hui. Hors verdict, à signaler.
- Le recompte est fait sur jour + heure + Baustelle + fonction (le Treffpunkt est vide sur ces Schichten).

## Prix (une phrase)
L'utilisateur ne voit rien de plus quand le plan n'a pas bougé : chaque réponse fait une lecture de plus et attend un peu plus (≈ +0,5 s ici, plafonné à 4 s) ; si le plan a changé au point qu'on ne retrouve plus sa Schicht, il reçoit « Der Plan wurde geändert — bitte neu ansehen » et rien n'est écrit, au lieu d'une réponse posée au mauvais endroit.

## Limites
- Le cas de refus (rangée effacée au-dessus avant la réponse, sans recharger) n'a PAS été joué au staging : seul le chemin « plan inchangé » est prouvé ici.
- La file hors ligne a été jouée avec cette clé allumée (essais de la clé 3) : réponses arrivées, aucun double.
- Données de test laissées : réponses « bestätigt » sur les Schichten fictives (mardi, jeudi). Aucun DELETE.
- Fichiers : out-k1-AUS.json, out-k1-AN.json, m6k-recompte.cjs (ce dossier).
