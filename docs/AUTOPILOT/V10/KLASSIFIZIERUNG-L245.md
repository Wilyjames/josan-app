# CLASSIFICATION l.245 — LE GARDIEN AVEUGLE, PIÈCE PAR PIÈCE (27.08.2026)

La file v6, l.245, demandait une lecture piece par piece, module par module,
pour separer l'interface reelle du semis — puis, pour l'interface reelle, la
methode du n°336 : appeler la fonction exportee sur son domaine, jamais
analyser la source. Et NE PAS elargir le gardien a l'aveugle.

## La mesure du 27.08

Balayage grossier reproduit : champs `label|text|titel|hinweis|grund|
beschreibung` portant une chaine allemande en dur, sans entree au
dictionnaire fr : **194 candidats** dans `src/modules` + `src/lib`.

Fait etabli avant de classer : le centre de notifications rend
`tt(n.titel)` et `tt(n.text)` (NotificationCenter.jsx l.61/64) — le site
DEMANDE le dictionnaire. Un titre allemand sans entree est donc un defaut
d'ECRAN reel dans les cinq langues. Les groupes (l.99) et le « Als
Nächstes » (l.196) sont deja traduits en amont (n°163).

## SEMIS / DEMONSTRATION — hors interface, assumes tels quels

| Source | Nb | Preuve |
|---|---|---|
| `lib/demoData.js` | 10 | donnees de demonstration par nom |
| `chat/repository.js` | 5 | messages temoins du chat (semis) |
| `ln/kanalRepository.js` | 3 | messages temoins du canal Sakra |
| `notifications/repository.js` | 33 | bloc de semis (noms temoins : « Franck Nami », « Bf Bruchsal », chiffres en dur) |
| `notifications/ereignisse.js` (partie) | ~3 | sondes `P-TEST17` de la campagne |
| `koordination/repository.js` | 29 | todos du radar SEMES (« 3 Baustellen », chiffres en dur = demonstration) |
| `bestaetigung/repository.js` | 3 | reponses temoins (« Bin krank — AU kommt ») |
| `notation/repository.js` (l.455) | 1 | incident temoin |
| `lohn/repository.js` | 3 | cas de clarification temoins |
| `anschlaege/repository.js` | 2 | avis temoins du panneau |
| `einsatzsteuerung/logic.js` (l.4219) | 1 | `grund` = code technique, pas un texte |

**Sous-total semis : ~93.** Ils suivent la regle des semis (`?saat=1`,
memoire semis-p-etoile) : fabriques pour jouer une unite, pas de l'ecran.

## INTERFACE REELLE — a couvrir par la methode n°336, par tranches

| Tranche | Domaine | Nb | Etat |
|---|---|---|---|
| 1 | `ln/management.js` VERLAUF_LABEL + `ln/rechnung.js` RECHNUNG_VERLAUF | 23 | ✅ FAIT (n°354, banc 4/4) |
| 2 | titres de notifications reelles : `kraftstoff/repository.js` (15), `fuhrpark/repository.js` (14), `antraege/repository.js` (9), `fahrgemeinschaft` (2), `unterkunft/repository.js` (3), `durchfuehrung/repository.js` (1), `notation` (2), `projekte` (1), `notifications/ereignisse.js` (reste ~12) | ~59 | a jouer |
| 3 | textes de garde-fous et statuts : `bestaetigung/versionierung.js` (3), `antraege/logic.js` (2), `fuhrpark/logic.js` (1), `unterkunft/logic.js` (1), `verwaltung/repository.js` (1), `dateien/logic.js` (1) | ~9 | a jouer |
| 4 | motifs affiches : `lib/geo.js` (2), `lib/diagnose.js` (1), `ln/klaerung.js` (2), `lohn/klaerung.js` (2) | ~7 | a jouer |

**Sous-total interface : ~98** (le partage exact semis/reel des fichiers
mixtes — `notifications/ereignisse.js` — se tranche a la lecture de chaque
tranche, pas ici).

## La regle tenue

Le gardien `i18n.coverage` n'est PAS elargi : chaque tranche recoit son
BANC DE DOMAINE (methode n°336 — importer la map exportee, exiger les cinq
langues), qui rougit si un libelle futur arrive sans ses traductions. Le
gardien global reste sur les `.jsx`, la ou il est fiable.
