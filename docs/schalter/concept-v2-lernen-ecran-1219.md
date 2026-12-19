# `concept:v2_lernen_ecran_1219` — V2 · „Beim letzten Mal“: die Karte einer Lektion und ihre Übernahme im Dossier (compte 3, lot P1 K-LERNEN-ECRAN, 19.12.2026)

**Profil** : Büro-Profile mit der Ansicht „Plan“ sehen im Dossier einer Schicht die Karte „Beim letzten Mal“; nur Geschäftsführung und Administrator sehen „Übernehmen“ / „Ablehnen“. Ein Mitarbeiter sieht nichts.

**Clé** : `read_from["concept:v2_lernen_ecran_1219"] = "an"` — AUS par défaut (absente). Lue par `lernenEcranAn()` (`src/modules/v2/gedaechtnis/lernenEcran1219.js`).
Effet seulement avec `concept:v2_lernen_1219` AN (le moteur K-R9 et sa table `v2_lektion`) et `concept:v2_echte_daten_1217` AN.
Hôte : `src/modules/v2/anschluss/SignalMarken.jsx` (le dossier d'un signal V2 de la Schicht, Wochenplan réel, droit « plan ») ; aucun fichier épinglé, `EchtAnsicht.jsx` inchangé.

**Ce que fait la clé** (concept V2 §15.2 l.1151-1157 ; INVENTAIRE-A-PROGRAMMER l.53) :
- la FICHE de la leçon d'un cas semblable (même type de cas, mêmes conditions — règle du moteur `aehnlich`) : Frage, Art des Falls,
  Vergleichbare Bedingungen, Maßnahme (Prognose), Ausgeschlossene Fälle, Auswertbare Fälle, Ungünstige Ergebnisse, Beobachtete Wirkung
  (moyenne et dispersion min–max des écarts mesurés en Std.), Letzter Fall, Quelle, Überprüfung am, Fachlich verantwortlich ;
- ce que la table ne garde pas (date de révision, responsable métier) : « nicht gelesen » ; écart non mesuré : « nicht gemessen » ;
  un cas non clôturé ou sans donnée ne devient jamais un succès (une leçon n'existe que pour un engagement vérifié) ;
- adoption selon les niveaux : « Übernehmen » / « Ablehnen » pour Geschäftsführung et Administrator seulement (moteur `entscheiden`,
  et la base : `v2_lektion_entscheider`) ; une décision ne se reprend pas, l'ancienne valeur reste affichée ; RIEN n'est exécuté ;
- table absente, refus ou erreur : « Lektionen: nicht gelesen » ; aucune leçon semblable : « Noch keine Lektion zu einem ähnlichen Fall. »
- LIBELLÉS PAR LISTE FERMÉE (réserve K-REVUE sur `quelle.art`) : type de cas = titre du catalogue §12.1 (`propagation/ereignisse.js`),
  cas de santé → « Schicht ohne Besetzung » (aucun motif) ; source, conditions et valeurs : listes `QUELLE_WORT`, `BEDINGUNG_WORT`,
  `WERT_WORT` ; tout autre texte → « eine Quelle » / « weitere Bedingung » / « angegeben » / « ein ähnlicher Fall ». Jamais un identifiant.
  « Maßnahme (Prognose) » : jamais le texte libre de la prévision (réserve K-REVUE 19.12) ; forme fermée `prognoseWort` = la valeur
  prévue « N Std. vorhergesagt » (nombre fini, unité exactement « Std. »), sinon « nicht gelesen ».

**Migration** : aucune nouvelle. La table `v2_lektion` est celle de K-R9 (`20261219680000_v2_lektion.sql`, ÉCRITE seulement, pose par COORD2).

**Rückweg** : clé absente ou ≠ "an" → `lernenDazu` rend null : le dossier est identique à l'octet (banc : HTML égal, clé AUS, avec et sans
leçons en mémoire ; contre-épreuve : clé AN, la carte apparaît). En base : rien n'est écrit par l'écran tant qu'aucun « Übernehmen » /
« Ablehnen » n'est donné ; une décision posée reste dans `v2_lektion` (colonne `entscheidung`), rien d'autre à défaire.

## Standardwerte (valeurs par défaut)
Valeurs posées (sources) : « semblable » = règle `aehnlich` de lernen1219.js (concept §15.2 « conditions comparables ») ; plage du cas
courant = « nacht » si la Schicht commence entre 18:00 et 06:00 heure de Berlin (`kern/zeit.js` NACHT_BEGINN / NACHT_ENDE), sinon « tag » ;
qui décide = ENTSCHEIDER de lernen1219.js (chefin, master) ; listes fermées des mots : `lernenEcran1219.js`.

**Empfehlung: an** — avec `concept:v2_lernen_1219`, après la pose de la migration 20261219680000 par COORD2 ; sans elle, la carte dit « nicht gelesen ».

Lohn/Projekte : manuell, auf Wunsch des Chefs — aucune donnée de paie ni de projet lue ou montrée ; aucun montant, aucun nom, aucune ville, aucun motif.

**Banc** : `src/modules/v2/anschluss/__tests__/lernen-ecran-1219.test.jsx` (UTC + Europe/Berlin, sous surveillant) ; `lernen-1219.test.js` ⑥ (liste fermée des importeurs).
