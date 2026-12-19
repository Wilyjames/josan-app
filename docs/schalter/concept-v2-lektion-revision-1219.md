# concept:v2_lektion_revision_1219 — V2 · Gedächtnis · un seul libellé pour le signal `lektion_revision` (compte 2, lot I155c A13-CLE)

**Profil** : Einsatzleitung und Statistik (Empfänger des Signals `lektion_revision`, `LEKTION_SIGNAL.an`); kein eigener Bildschirm, reiner Text des Signals und der fälligen Lektionen (`src/modules/v2/gedaechtnis/voreinstellung.js`). Heute zeigt kein Bildschirm der App diesen Text.

**Clé** : `read_from["concept:v2_lektion_revision_1219"] = "an"` — livrée AUS, client seulement. Lue par `src/modules/v2/gedaechtnis/lektionSchalter.js` (`v2LektionRevisionAn`), qui passe le lecteur à `voreinstellung.js` (resté pur : `lektionWort(an)`, `lektionSignalName(an)`, `lektionenFaellig(l, jetzt, an)`).
**Empfehlung: an** — après la pose, par la COORDINATION 1 : un seul mot change (« Prüfung » → « Revision »), aucun calcul, aucune écriture, aucun réseau.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne lit la paie ni n'automatise un projet, une commande, un avenant ou une offre.

## Ce qui change sous la clé
| Texte | AUS (hier, à l'octet) | an |
|---|---|---|
| `LEKTION_SIGNAL.name` (via `lektionSignalGeschaltet`) | « Lektion zur Prüfung fällig » | « Lektion zur Revision fällig » |
| `lektionenFaellig(…).text` (via `lektionenFaelligGeschaltet`) | « n Lektion(en) zur Prüfung fällig » | « n Lektion(en) zur Revision fällig » |

Pourquoi « Revision » : concept 15.2 « la date de révision et le responsable métier » ; l'id du type (`lektion_revision`), `wann`
(« Am Revisionstag ») et `propagation/signalEintraege.js` (clé `concept:v2_signal_eintraege_1219`) disent déjà « Revision ».
« In Prüfung » est un STATUT du registre (`gedaechtnis/kette.js`, compte 1), autre sens. Rapport : `docs/plan-1217/audit/403-RELANCE-N2.md` ③.

## Valeurs par défaut posées (sources)
Aucune valeur à régler : le seul choix est le mot, pris au concept 15.2 et à `propagation/signalEintraege.js` (source citée ci-dessus).

## Signaux
Aucun signal créé : `lektion_revision` existe déjà (porteur `concept:v2_gedaechtnis_1216`, garde `concept:v2_signal_eintraege_1219`) ;
seul son libellé est sous cette clé.

**Rückweg** : clé absente ou ≠ "an" → `lektionWort` rend « Prüfung » : `LEKTION_SIGNAL` est inchangé (même déclaration, même référence
rendue par `lektionSignalGeschaltet`) et `lektionenFaellig` rend le texte d'hier, identique à l'octet (banc
`gedaechtnis/__tests__/lektion-libelle-1219.test.js`, contre la source de la tête 94624ae905). Rien n'est écrit en base, aucune
donnée ni migration : il ne reste rien à défaire.
