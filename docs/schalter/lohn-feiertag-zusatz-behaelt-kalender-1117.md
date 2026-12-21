# Interrupteur `lohn:feiertag_zusatz_behaelt_kalender_1117` — A1 côté lecture, vérification Lohn (17.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:feiertag_zusatz_behaelt_kalender_1117"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `feiertageFuerJahr` (src/lib/lohn.js) — la porte unique des fériés : FZ (`zuschlaegeFuer`), Nachweis, absences, liste « Feiertage » du Lohn. Interrupteur client seulement, sans migration.
**Seul M6 allume.** Ordre : staging d'abord (essai réel R9 paie), puis prod.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Dès que la liste de la maison porte UNE date d'une année, cette année ne lit plus que la liste. L'ancien éditeur (Stammdaten › Zuschläge, « + Feiertag ») ajoute une date seule, sans écrire d'abord le calendrier de l'année : tous les fériés du calendrier de cette année s'éteignent (FZ = 0 à Neujahr, Karfreitag, Weihnachten…). | Une année dont AUCUNE date de la liste n'est un férié du calendrier est lue comme « le calendrier + ces jours en plus ». Une année que la maison a vraiment écrite (calendrier posé par la porte neuve, jours retirés ou ajoutés) reste lue telle quelle. | calcul de paie (FZ, Feiertag payé) — seulement pour une année touchée par l'ancien éditeur | `src/__tests__/lohn-1117/a1-feiertag-zusatz-behaelt-kalender.test.js` |

Limite connue : une maison qui voudrait une année avec UNIQUEMENT des jours hors calendrier ne peut plus l'obtenir sous cette clé (cas jugé irréel ; la porte neuve interdit déjà de vider une année).
Réserve (M5, 17.11.2026) : une année où TOUS les fériés du calendrier ont été retirés exprès, et où il ne reste que des jours ajoutés, se lit « calendrier + ajouts » sous clé — les fériés retirés reviennent. Avant d'allumer, vérifier en lecture seule qu'aucune année enregistrée n'est dans ce cas (au 17.11.2026 : aucune).
Le correctif de fond reste l'ancien éditeur lui-même (legacy/App.jsx, gelé — jeton M6) : qu'il passe par `feiertagHinzufuegen`.
Retour en arrière : supprimer l'entrée.
