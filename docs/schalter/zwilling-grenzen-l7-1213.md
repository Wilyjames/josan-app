# zwilling:grenzen_l7_1213

**Clé** : `read_from["zwilling:grenzen_l7_1213"] = "an"` (AUS par défaut). Z1, L7 (13.12.2026) — les limites encore ouvertes
du concept (rapport de C, points 5, 6 et 7) levées **sans toucher la paie**. Clé lue côté client ET par la migration
`20261213760000_l7_frist_rejeu.sql` (migration neuve, pose 3 : 731200 est posée avec la pose 2 dans sa version d'avant L7 ;
les deux fonctions y sont redéfinies à l'identique de L7) → entrée dans `ETAT-CIBLE.json`.

**AUS** (absente, ≠ « an », carte illisible) : comportement d'hier, identique (prouvé par les bancs `l7-grenzen-1213*`,
`q2-frist-rejeu-1213*`, `was-waere-ueberall-1213`).

**AN** :

| Limite (rapport de C) | Ce qui change | Où |
|---|---|---|
| Point 7 : « Was wäre » absent sur Notation, Verlauf, Papierkorb | La bande joue le simulateur commun (`leitstand/simulator.js`, aucun autre) : Notation → « Büro fehlt » (qui reprend les décisions de Notation) ; Verlauf → « Funktion im Ablauf fehlt » et « Büro fehlt » ; Papierkorb → « Büro fehlt » (Verwaltung). Aucune Annahme ne touche un point, une entrée du Verlauf ou un objet du Papierkorb. | `etape5/wasWaereJeAnsicht.js` (`WAS_WAERE_L7`), `ZwillingModulBand.jsx`, `WasWaerePanel.jsx` |
| **Garde de paie** | Les 4 écrans Lohn (`lohn`, `lohnauto`, `lohnmonat`, `loehne`) restent **SANS** « Was wäre », clé allumée ou non : une simulation y calculerait des heures par personne, donc des bases de paie. | `L7_LOHN_OHNE` |
| Point 5 : « Veraltet nach » rejoué sur aujourd'hui | Rejeu sur les **4 dernières semaines réelles** (tage = 28) : un fait n'a pas été remesuré entre `letzte_am` et sa clôture — de `letzte_am + valeur` à la clôture il était veraltet, c'est un fait. Chiffre = **minimum** (les trous avant la dernière mesure ne sont pas connus) ; l'écran le dit (« mindestens »). | `zwilling_frist_rejeu_zaehlen`, `q2/FristRejeu.jsx` |
| Point 5 : `vorschuss_2t` sans fait daté | Faits datés existants de `state:sonstige_antraege` : date de la demande (`createdAt`) et date de la décision (`entschiedenAm`, posée à l'accord ; pour un refus `updatedAt`). Jamais le montant, jamais la personne, jamais une retenue : des nombres. Droit : Träger de `chefin` ou `lohn` (sinon « nur_traeger ») ; MESURE éteinte : « messung_aus ». Décidé sans date : compté à part (« ohne_datum »), jamais deviné. | `zwilling_frist_rejeu`, `q2/FristRejeu.jsx` |
| Point 6 : listes sans heures exactes non triées | Tri secondaire **entre les lignes sans heures** seulement : échéance la plus proche, puis la plus ancienne, puis l'ordre d'avant. Aucune heure estimée ; une ligne sans heures reste après toutes les lignes chiffrées. Marque « ohne Stundenwert » dans la bande (classique et premium). Bande de paie : non concernée. | `conceptReste/effekt.js` (`ohneStundenOrdnung`), `grenzenL7/ohneStundenwert.js` |

**Non fait (garde, par ordre)** : aperçu d'impact de « Präsenz feststellen » et « Einsatz freigeben » (gestes de paie) ;
date du Monatsabschluss (paie) ; le « Ja » de Josan (humain, décision) ; l'exemple de santé (interdit).

**Paie** : aucun calcul modifié, aucune donnée de paie individuelle lue (`lohn.js`, `lohnsaetze.js`, `src/lib/lohn*`,
`src/modules/lohn/**`, `AbwesenheitenView.jsx` intouchés). Le Vorschuss est lu côté serveur pour ses DATES et son STATUT
seulement, comme MESURE (630900) et Q6 (640600) le font déjà.

**Matrice des capacités** (`verhalten/faehigkeiten.js`, pure, sans clé) : décrit l'état AUS (56/63) ; clé AN, la bande joue
« Was wäre » sur 59/63 écrans (les 4 Lohn restent hors, par garde).

**Rollback** : clé AUS. Serveur : `supabase/rollback/20261213760000_l7_frist_rejeu_inverse.sql` (remet les deux fonctions
dans leur corps de 731200, n'efface aucune donnée).
