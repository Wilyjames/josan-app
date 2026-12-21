# concept:v2_gedaechtnis_1216 — V2 · Gedächtnis: Ergebnisgedächtnis, Lektion, Josan liest das Modell (concept 15.1, 15.2, 15.3)

**Clé** : `read_from["concept:v2_gedaechtnis_1216"] = "an"` — AUS par défaut (absente).
**Empfehlung: an** (compte 2, fenêtre C2-LERNEN, 18.12.2026) : tous les réglages ont une valeur par défaut réelle (tableau ci-dessous).

**Profil** : Einsatzleiter (verantwortlich für Lektionen), Statistiker (Mitleser); andere Büro-Profile lesen nur ihr eigenes Gedächtnis („Was du entschieden hast und was daraus wurde“).

**Rückweg** : clé absente ou ≠ "an" → aucun fichier de l'app n'importe `src/modules/v2/gedaechtnis/voreinstellung.js` ;
l'app est identique à l'octet (banc `gedaechtnis/__tests__/voreinstellung-1219.test.js`). Ce qui reste en base : rien — le moteur est pur,
il n'écrit aucune donnée, aucun stockage, aucune migration.

Lohn/Projekte : manuell, auf Wunsch des Chefs. Aucun réglage de ce moteur ne lit ni ne règle la paie, les Projekte, Aufträge, Nachträge ou Angebote.

## Moteur
- `src/modules/v2/gedaechtnis/` (T-D, vague 2 ; V2 R9.1, R9.3) : six niveaux de preuve (15.1), alignement Q6 par lundi ISO + périmètre (15.1),
  fiche d'une leçon (15.2), contrôle de charge et « pas de groupe de comparaison artificiel » (15.2), logique de l'Assistent (15.3).
- `voreinstellung.js` (C2-LERNEN) : valeurs par défaut + enveloppes `lastKontrolleEingestellt`, `lektionAnlegenEingestellt`,
  `nachtAbfahrtLektionEingestellt`, `reihenBegrenzen`, `revisionVon`, `lektionenFaellig`. Une valeur donnée par l'appelant garde l'ancien résultat exact.

## Valeurs par défaut posées (source)
| Réglage | Valeur | Source |
|---|---|---|
| Paires alignées minimum | 4 | `zwillingRegler/q6/wirkung.js:9` MIN_WOCHEN ; concept 15.1 point 3 |
| Seuil d'association | 0,5 | `zwillingRegler/q6/wirkung.js:10` ; concept 15.1 point 3 |
| Historique | 12 semaines | `zwillingRegler/q6/wirkung.js:26` slice(-12) ; concept 15.1 point 3 |
| Décalage testé | 1 semaine | concept 15.1 point 5 (hypothèse distincte, annoncée avant calcul) |
| « früh bestätigt » | 24 Std. | `bestaetigung/rueck.js:27` BESTAETIGUNG_FRIST_H |
| Tolérance de charge | 5 % | `zwillingRegler/q1Konzept/q1Konzept.js:290` BILANZ_TOLERANZ |
| Révision d'une leçon | +12 semaines, 00:00 Europe/Berlin | = historique Q6 |
| Responsable | einsatzleiter | `gedaechtnis/lesen/register.js:22` STANDARD_PROFIL |

## Signal
`lektion_revision` « Lektion zur Revision fällig » → einsatzleiter, statistiker ; digest ; Frist 5 Werktage (`signalPlan.js:368`, dernière marche).
Entrée à ajouter dans `src/modules/signale1216/signalPlan.js` par le compte 1 (forme : `LEKTION_SIGNAL` de `voreinstellung.js`).
