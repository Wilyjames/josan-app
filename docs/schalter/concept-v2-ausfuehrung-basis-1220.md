# concept:v2_ausfuehrung_basis_1220 — V2 · Ausführung : vor jeder Ausführung den heutigen Stand neu lesen (concept 13.1, l. 937)

**Clé** : `read_from["concept:v2_ausfuehrung_basis_1220"] = "an"` — AUS par défaut (absente), client seulement. L'écran doit déjà être allumé
(`concept:v2_ausfuehrung_1218` + `concept:v2_dossier_1218`). Lue par `src/modules/v2/ansicht/ausfuehrung/schalter.js` (`ausfuehrungBasisAn`).

**Profil** : Büro mit Zwilling-Regler (Geschäftsführung, Disposition) — „Mein Zwilling“, Karte „Ausführung der Entscheidungen“. Ein Mitarbeiter-Konto sieht nichts
(la lecture des dossiers rend une liste vide hors bureau, inchangé).

**Retour (Rückweg)** : clé absente, illisible ou ≠ "an" → `basisDienste` rend les services reçus (identité, `toBe`) et `basisZeile` rend "" : l'écran est
celui d'avant : arbre, texte et appels identiques à l'écran rendu clé absente, avant et après un geste (banc). Aucune migration, aucune écriture.

**Pourquoi** : le concept 13.1 dit : « Les actes réels retrouvent obligatoirement l'état présent avant toute exécution. » Jusqu'ici, `ausfuehrungsBasis`
(zeit/zeitachse.js) n'était appelé que par la bande de référence de genau.js, et l'écran d'exécution agissait sur l'état qu'il avait affiché, sans relire.

## Ce que fait la clé
- Avant chaque geste réel de l'écran — « Ja, ausführen », « Nein », « Einspruch », « Verwerfen », « Ja, zurücknehmen » — les dossiers sont relus
  (`dossierLesen`, lecture seule, mêmes droits que l'écran) et l'ordre visé est comparé à ce que l'écran montrait (phase du dossier, statut de l'ordre) :
  - même état → le geste part par l'exécuteur unique de la Vernetzung (inchangé) ; la ligne dit « Heutiger Stand neu gelesen: So 20.12.2026 04:10 (Berliner Zeit) » ;
  - état changé → rien n'est fait ; « Inzwischen geändert — bitte neu laden. » (texte existant) et « Heutiger Stand weicht von der Anzeige ab: nichts ausgeführt. » ;
  - état illisible (lecture en échec, ordre absent de la lecture) → rien n'est fait ; « Heutiger Stand nicht gelesen: nichts ausgeführt. ».
- Chaque ligne qui attend un geste porte la règle : « Vor jeder Ausführung wird der heutige Stand neu gelesen. » (le texte de zeitachse.js).
- La saisie d'une mesure (G3) n'est pas un acte réel sur l'exploitation : non concernée.

## Empfehlung
**an** — une lecture de plus avant un geste ; aucune donnée neuve, aucune écriture neuve.

## À allumer avec
`concept:v2_ausfuehrung_1218` + `concept:v2_dossier_1218` (déjà an en prod). Indépendante des autres clés de l'écran.

## Ce que la clé ne fait PAS
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun montant, aucun nom, aucun motif d'absence, aucun id technique, aucune ville.
- Elle ne relit pas les sources métier du dossier (Wochenplan, Fuhrpark…) : la pré-vérification des sources reste celle de « Entscheidung anlegen »
  (`concept:v2_vorpruefung_1218`). Ici, l'état présent relu est celui de l'ordre et du dossier, qui portent le geste.

## Fichiers
`src/modules/v2/ansicht/ausfuehrung/basis1220.js` (neu) · `schalter.js` (+ clé) · `src/modules/v2/zeit/genau.js` (+ `ausfuehrungsBezug`, ajout seulement) ·
`V2Ausfuehrung.jsx` (3 lignes AJOUTÉES, marquées `/*basis1220*/`, 0 ligne retirée) · `src/modules/v2/pilot/plan.js` (1 ligne).
V2MeinZwilling.jsx et MeinZwilling.jsx : 0 ligne.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/ansicht/ausfuehrung/__tests__/ausfuehrung-basis-1220.test.jsx` (10) : pur ; AUS = écran rendu clé ABSENTE dans le même processus,
identique aux variantes « aus », « AUS », « », « AN », « true », une valeur illisible et un lecteur qui lève (4 parcours) ; le texte de V2Ausfuehrung.jsx ne porte que 3 lignes marquées (lu, rien écrit) ; identité des services et de l'ordre ; AN : même état / changé / illisible,
Rückgängig, aucune écriture neuve.

## Standardwerte
Heure de la relecture : l'horloge de l'appareil au moment du geste, affichée en heure de Berlin (TT.MM.JJJJ HH:MM) ; aucune valeur figée.
