# concept:v2_basis_auftrag_1220 — V2 · Lage: die Basis eines Chiffres sagt „aus dem Plan abgeleitet, Auftrag nicht gelesen" (compte 3, 20.12.2026)

**Clé** : `read_from["concept:v2_basis_auftrag_1220"] = "an"` — AUS par défaut (absente). Lue par le client seulement
(`src/modules/v2/ansicht/lage/basisAuftrag1220.js`, `basisAuftragAn`), branchée dans `kennzahlen` (`src/modules/v2/ansicht/lage/modell.js`).

**Profil** : Geschäftsführung und Disposition, dans l'écran Lage (`concept:v2_ecran_lage_voll_1218`, déjà AN) ; Mitarbeiter : rien
(aucun nom, aucun montant, aucun Planspiel).

**Retour (Rückweg)** : clé absente ou ≠ "an" → `kennzahlen` rend la ligne Bedarfsdeckung avec « Basis Plan », la MÊME chaîne qu'avant
(la fonction `basisText` rend son argument tel quel). Banc `src/modules/v2/ansicht/lage/__tests__/basis-auftrag-1220.test.js` : la
référence « avant » est calculée à l'exécution (clé absente), le résultat AUS lui est profondément égal et la chaîne est la même (`toBe`).
Aucune écriture, aucune migration, aucun stockage.

## Pourquoi
Concept 19.1, l.1482 : « Référence client ou besoin explicitement confirmé, avec étiquette distincte pour toute quantité inférée du
planning ». Arbitrage A1 (`docs/v2-1216/arbitrages/ARBITRAGES-19-1.md`) : lire le statut confirmé de l'Auftrag en lecture seule, sinon
« Basis Plan ». Aujourd'hui « Basis Plan » est écrit en dur et rien ne lit un Auftrag.

## Ce que fait la clé
Sur la ligne Bedarfsdeckung de la Lage, « Basis Plan » devient **« Basis: Plan (abgeleitet) · Auftrag nicht gelesen »** : le chiffre est dit
inféré du plan, et le statut de l'Auftrag est dit non lu. Rien d'autre ne change (valeurs, autres lignes, mode expert).
**Limite honnête** : le champ qui dit « Auftrag bestätigt » (référence client, statut) n'existe que dans Projekte (zone interdite, nicht
gelesen) ; aucune source hors Projekte n'est établie. Cette clé ne lit donc AUCUN Auftrag, ne dit jamais « Auftrag » ni « fest », et
n'invente aucune référence client. Le jour où un lecteur hors Projekte est décidé par le Chef, il se branche derrière `basisText`.
Déclarer une commande « ferme » reste un geste humain : Lohn/Projekte : manuell, auf Wunsch des Chefs.

## Empfehlung
**an** (après relecture), avec `concept:v2_echte_daten_1217`. Lohn/Projekte : manuell, auf Wunsch des Chefs — rien de paie, rien de
Projekte, aucun motif d'absence.

## À allumer avec
`concept:v2_ecran_lage_voll_1218` (l'hôte, déjà AN) ; `concept:v2_echte_daten_1217` pour que les chiffres soient les vrais.

## Fichiers
`src/modules/v2/ansicht/lage/basisAuftrag1220.js` (neuf, pur), `src/modules/v2/ansicht/lage/modell.js` (1 import sur une ligne existante,
2 usages sur des lignes existantes ; 164 lignes avant et après), `src/modules/v2/pilot/plan.js` (1 ligne), cette fiche, le banc.
`V2LageVoll.jsx` : non touché. fichenIndex et schalterManifest : à régénérer au train (scripts de C).

## Bancs
`src/modules/v2/ansicht/lage/__tests__/basis-auftrag-1220.test.js` — AUS = octet (calcul pur, rendu statique de la ligne), AN = étiquette
« abgeleitet » + « Auftrag nicht gelesen », jamais « Auftrag » seul, aucune écriture appelée. `pilot-173-174` : la clé, dont le nom
contient « auftrag » sans lire de Projekte, y est exemptée par son nom exact.

## Standardwerte
| Valeur | Défaut | Source |
|---|---|---|
| Basis du chiffre Bedarfsdeckung | « Basis Plan » (AUS) / « Basis: Plan (abgeleitet) · Auftrag nicht gelesen » (AN) | aucun Auftrag lu |
| Statut d'Auftrag | « nicht gelesen » | source seulement dans Projekte (interdit) : décision du Chef attendue |
| Prix | sans objet (aucun prix) | — |
