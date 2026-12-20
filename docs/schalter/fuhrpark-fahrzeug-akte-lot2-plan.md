# HF-FUHRPARK-ÜBERGABE · lot 2 — le véhicule relié au reste de l'app (plan)

Base `f89a34820a` · branche `m6/hf-fuhrpark-uebergabe-1118` · 18.11.2026.
Tout ce qui est marqué **FAIT** vit sous `fuhrpark:fahrzeug_akte` (AUS), sans migration.

## Ce qui existe déjà (mesuré dans la source)

| Brique | Où | Ce qu'elle sait |
|---|---|---|
| Zuordnung par période | `logic.js#mitarbeiterFuerFahrzeugAm`, `zuordnungen[]` | qui le dossier attribue, de quel jour à quel jour |
| Wochenplan « Auto » | `allEinsaetze(data)` + `e.auto` ; `planBedarf.js` | qui doit rouler, quel jour, sur quel chantier |
| Fahrten je Fahrzeug | `logic.js#fahrtenJeFahrzeug` | les Einsätze « mit Auto » rattachés au véhicule par la Zuordnung du jour, et les Kraftstoff-Anfragen genehmigt avec `fahrzeugId` |
| Kosten au chantier | `kostenAnteil.js` | coûts du véhicule répartis par jours planifiés |
| Montants masqués | `kfGeld.js` | `•••` pour les profils sans vue des montants |
| Équipe et véhicules | `teamFahrzeuge.js` / `teamFahrzeugeLesen.js` | le véhicule tenu par chaque homme de l'équipe, TÜV, permis |
| Journal d'audit | `lib/verlauf.js#logEreignis` → `event_log` (P15 : append-only, auteur posé par le serveur, idempotent) | `fahrzeug_uebernommen`, `fahrzeug_zurueckgegeben`, `fahrzeug_protokoll_widerrufen`, `fahrzeug_dokument_angelegt`, `zuordnung_*`, `zuordnung_nach_protokoll_offen` — horodatés, avec avant → après |
| Carburant au protocole | `protokolle[].tank` (voll, 3/4, 1/2, 1/4, leer) | niveau à chaque Übernahme / Rückgabe |

## FAIT dans ce hotfix

1. **Wochenplan ↔ véhicule** : l'Akte compare, jour par jour, le MA que le plan fait rouler avec ce véhicule et le détenteur au protocole (« geplant X, Fahrzeug bei Y », « ohne Übergabe-Protokoll »).
2. **Tank ↔ détenteur** : chaque Kraftstoff-Anfrage genehmigt sur le véhicule est confrontée au détenteur du moment (même liste d'écarts, `quelle: "anfrage"`).
3. **Chronique** : Übergabe, Papier, Ereignisse/Pannen, Zuordnung, Wochenplan, Tank, en une liste triée et filtrable.
4. **Journal d'audit** : il existe et il est complet pour les gestes du véhicule ; l'Akte reconstruit les mouvements depuis les pièces signées (qui ne se réécrivent pas).

## À DÉCIDER / lot suivant (non codé ici)

24.11.2026 — M8 tranche (délégation du propriétaire) : trois sujets **CODÉS** au lot n°1065f
(branche `m8/lot-1124-fuhrpark-lot2`, base `95d7347405`), chacun sous SA clé neuve, AUS, sans migration.
Les trois autres restent comme écrits.
Ajout du même lot : correctif du lot 1 — l'Akte passait `mitarbeiter: []` à `fahrtenJeFahrzeug`, donc aucune
ligne du Wochenplan n'y arrivait ; corrigé sous `fuhrpark:akte_wochenplan_1124` (clé neuve, `fuhrpark:fahrzeug_akte`
étant déjà AN en prod) — fiche `fuhrpark-akte-wochenplan-1124.md`. La cloche « ohne Übergabe » ne sonne que pour
`ohne_protokoll` et le plan du jour (`frei_laut_protokoll` écarté, décision M8 24.11).

| Sujet | Pourquoi pas maintenant | Proposition | État |
|---|---|---|---|
| Journal d'audit DANS l'Akte | lire `event_log` est une **lecture nouvelle**, soumise à `ansicht.verlauf` et à la Lesematrix | onglet « Journal » de l'Akte via `verlaufListe("fuhrpark")` filtré par `details.fahrzeugId`, seulement pour les profils qui lisent déjà le Verlauf ; à valider par CTRL (droits) | **CODÉ** n°1065f sous `fuhrpark:akte_journal_1124` (vue `verlauf` au menu, aucun droit neuf) — fiche `fuhrpark-akte-journal-1124.md` |
| Unterkunft | aucun lien véhicule ↔ Unterkunft dans les données (mesuré : `unterkunft/*.js` ne nomme aucun véhicule) | afficher dans l'Akte l'Unterkunft du détenteur à la date (`maUnterkunftAm`) : lecture de `state:unterkunft`, droits à valider | **CODÉ** n°1065f sous `fuhrpark:akte_unterkunft_1124` (vue `unterkunft` au menu, chemin client existant, sans montant) — fiche `fuhrpark-akte-unterkunft-1124.md` |
| Montants Tank dans l'Akte | les montants obéissent à `kfGeld.js` | n'afficher que les km tant que le masque n'est pas branché ici | non codé (hors lot n°1065f) |
| Carburant au protocole en valeur | `tank` est un texte (5 crans) | suffisant pour l'audit ; un chiffre exact demanderait un champ neuf | non codé (hors lot n°1065f) |
| « Véhicule sorti sans Übergabe » en cloche | aujourd'hui un écart affiché | cloche quotidienne au Fuhrpark (`dispo:fuhrpark`, id stable par véhicule et jour), sous clé neuve | **CODÉ** n°1065f sous `fuhrpark:glocke_ohne_uebergabe_1124` (`fp-ohne-uebergabe:<fzId>:<jour>`, `dispo:fuhrpark` seul) — fiche `fuhrpark-glocke-ohne-uebergabe-1124.md` |
| Correction de l'écart dossier ↔ protocole | interdit dans ce hotfix (« signaler, ne pas corriger ») | geste explicite du Fuhrpark, avec motif, par la porte `zuordnen` | non codé (hors lot n°1065f) |

## Recommandations

- Allumer `fuhrpark:fahrzeug_akte` d'abord sur un profil Fuhrpark ; lire la liste « Fahrer laut Fuhrpark ≠ letztes Protokoll » : c'est l'inventaire réel des voitures sorties sans protocole.
- Rendre l'Übergabe-Protokoll obligatoire avant toute Zuordnung « mit Auto » du Wochenplan (aujourd'hui, `zuordnen` attribue sans pièce) : décision du propriétaire.
- Garder une seule source de vérité : la colonne `aktueller_mitarbeiter_id` (miroir serveur E3) pour l'état courant, les protocoles pour l'historique ; l'écart entre les deux reste visible tant qu'il existe.
