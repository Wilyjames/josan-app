# concept:v2_faisable_1219

**Profil** : kein Bildschirm — reiner Motor (Disposition, Bauleitung, Geschäftsführung lesen ihn später über die V2-Bildschirme, die ihn rufen).

**Clé** : `read_from["concept:v2_faisable_1219"]` = "an" (AUS par défaut), client seulement.
**Empfehlung: an** (moteur pur, calcul sur copie, rien n'est écrit ; prêt à allumer après la pose du compte 1).

**Rückweg** : clé absente ou ≠ "an" → les 3 entrées de `src/modules/v2/szenario/anfrageTor.js` rendent `null` ;
aucun écran n'importe `anfrage.js` ; seul l'écran choix passe par la porte `anfrageTor.js` — `ansicht/choix/choixWelt.js`
et `ansicht/choix/Choix.jsx` (C2-ECRAN-CHOIX, concept 7.5 ; liste fermée du banc `szenario/__tests__/faisable-1219.test.js`, patch
choix-tor/01 option 1, pose #149) : clé AUS → sa carte « Wie sicher ist die Antwort? » n'est pas montrée. L'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration, aucun signal.

**Ce que fait la clé** (concept 7.1, 7.2, 7.5 ; lot C2-FAISABLE du compte 2) :
- 7.1 — une demande en six parties (engagements protégés, besoins nouveaux, période, état de référence, contraintes,
  objectif) → des plans réalisables, une incompatibilité expliquée ou une réponse incomplète ; chaque plan porte son
  domaine de validité (période, fenêtre, engagements, domaines contrôlés, sources non lues). « Lokal einsetzbar »
  reste distinct de « mit der ganzen Woche vereinbar ».
- 7.2 — les neuf étapes tracées (`schritte`), sur les moteurs existants (personal, ressourcen, gesamt, nachweis), qui ne
  changent pas : figer (empreinte), élargir la fenêtre, développer, protéger, écarter, rareté d'abord, effets associés,
  comparer (options seules et par paires, violations fermes éliminées), expliquer (ressources disputées, plus petit
  changement connu).
- 7.5 — cinq cas (prêt, conditionnel, incompatibilité démontrée, recherche interrompue, sources insuffisantes) affichés
  sur trois niveaux (« Geprüft », « Unter Bedingungen », « Kein vollständiges Verdikt »), avec ce qui manque pour monter.
  « optimal » seulement avec un objectif explicite et une recherche complète.

**Valeurs par défaut posées (eingestellt)** :
| Paramètre | Valeur | Source |
|---|---|---|
| Fenêtre élargie (7.2 ②) | ±660 min (11 Std.) | `RUHE_STANDARD` de `v2/personal/motor.js` = `ARBZG_MINUTEN.ruhe` de la maison : un voisin à moins d'un repos peut empêcher l'enchaînement |
| Borne de recherche (7.5) | 200 000 nœuds | `GRENZE_KNOTEN` de `v2/personal/motor.js` (borne déjà en service) |
| Objectif par défaut | « Abdeckung » dans l'ordre `RANGFOLGE` (8.2) | `v2/ziel/varianten.js` : feste Zusagen, puis neuer Dienst, Reserve, Kosten, Änderungen |
| Paires d'options (7.2 ⑥/⑧) | jusqu'à 6 options (21 variantes au plus) | concept 6.3 « 2 causes » : un seul changement ne suffit pas toujours ; au-delà, options seules, dit dans la trace |
| Coût inconnu | « nicht gemessen » (jamais 0) | règle du dépôt |

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Le moteur ne lit ni ne touche la paie, ni les projets (Aufträge,
Nachträge, Angebote) ; il n'automatise rien : il répond à une demande.
