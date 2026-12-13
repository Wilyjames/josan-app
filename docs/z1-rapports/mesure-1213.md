# MESURE (Z1, 13.12.2026) — tout objectif du concept est mesuré

Branche `z1/mesure-1213` (base : fusion `z1/zwilling-fusion-1213` @ 095a96c556). Clé neuve **`zwilling:messung_alles_1213`**
(AUS = rendu d'hier à l'octet ; serveur : `read_from ->> 'zwilling:messung_alles_1213' = 'an'`).
Entrée : liste de C (tableau ab94505b2b sur `z1/c-reste-1213`, `TABLEAU-FINAL-CONCEPT-1213.md`, audit B ch. 11) : les 10 lignes
« MESURE en cours », les parts partielles Arbeitsunfall (276, 300, 324) et Vorschuss (241), l'AU (268).

Principe : une seule lecture serveur `zwilling_messung_lesen()` (SECURITY DEFINER, compte du bureau, **profil principal
seulement** : chaque compte ne reçoit que les mesures de son profil principal, `zwilling_hp_hauptprofil`). Une fonction par
objectif (`zwilling_messung_q_<objectif>`), appelée par la lecture seule, chacune revérifie le droit. Agrégats seulement : ni
nom, ni montant, ni contenu médical. Le Leitstand (« Mein Regelkreis », `ProfilZieleVoll`) affiche la mesure avec sa
**source nommée** ; donnée vide → « Noch keine Messung seit <Datum> » (jamais « erreicht ») ; `seit` = premier jour où la clé
a lu cette source (`zwilling_messung_beginn`).

| Ligne | Profil · objectif (`ziele.js`) | Source choisie | Type | État |
|---|---|---|---|---|
| 254 | Admin · `master:diagnose` « Keine wiederholten Fehler im Diagnose » | `client_fehler_zaehler` (jour, cible, sqlstate, n) des 7 derniers jours : même (cible, sqlstate) ≥ 2 fois → un cas ; aucun message lu | 1 (existe, non lu) | à coder |
| 255 | Admin · `master:schalter_fiche` « Jeder Schalter mit Fiche und Rückweg » | manifeste généré au build (`scripts/messung-schalter-manifest.mjs` → `src/modules/zwillingRegler/messung/schalterManifest.json`) : clés lues par le code (`schalterAn("…")`, `read_from ->> '…'`) × fiche `docs/schalter/<clé>.md` × retour (AUS/inverse nommé dans la fiche) ; lu par l'écran Admin | 1 (dépôt → donnée de l'app) | à coder |
| 268 | Lohn · `lohn:au_3t` « Keine fehlende AU nach 3 Tagen » | `state:antraege` lu côté serveur : Krankmeldungen accordées, sans AU (`fileId` vide et `auVorhanden` ≠ true), commencées depuis ≥ 3 jours calendaires (même règle que `_au_fehlt_soll`) → compte ; + faits d'absence agrégés : jours d'arrêt et nombre d'absences des 28 derniers jours. Ni nom, ni motif, ni pièce ; `AbwesenheitenView.jsx` non touché ; aucune clé santé | 1 | à coder |
| 287 | PM · `projektmanager:ausser_lv` « Keine Stunde außerhalb des LV ohne Nachtrag » | même règle que N3 (`business:stunden_ohne_lv_position_1213`) : `nachtragKandidaten` de type `funktion_fremd` sur Wochenplan × LV-Soll × Nachträge (déjà lus par le Leitstand du PM) ; un cas par (projet, fonction), avec ses heures | 1 (calcul existant, lu au client du PM, agrégé) | à coder |
| 299 | Fuhrpark · `fuhrpark:schaden` « Jeder Schaden und jeder Arbeitsunfall bearbeitet » | Schaden : `state:fuhrpark.ereignisse` (Schaden/Panne, `panneStatus` ≠ erledigt) ; Arbeitsunfall : `arbeitsunfaelle.bearbeitet_am` (colonne existante, geste « bearbeitet » du Verbandbuch) — compte seul, aucun champ médical | 1 (le statut existe déjà) | à coder |
| 276 | Verwaltung · Ist « Arbeitsunfall » | `arbeitsunfaelle` non archivées sans `bearbeitet_am` → objectif mesuré « Jeder Arbeitsunfall im Verbandbuch bearbeitet » | 1 | à coder |
| 300 | Fuhrpark · Ist « Arbeitsunfall » | compris dans 299 (même lecture) | 1 | à coder |
| 324 | QM · Ist « Arbeitsunfall (Ursache) » | `state:nichtkonformitaeten` : dossiers `herkunft.ref = arbeitsunfall:<id>` sans `bewertung` ni `abschluss` → « Ursache jedes Arbeitsunfalls bewertet » | 1 | à coder |
| 305 | Material · `material:miete` « Kein Mietmaterial verspätet zurückgegeben » | `state:material.miete` : `rueckgabeGeplant` (déjà obligatoire à la saisie) < aujourd'hui sans `rueckgabeIst`, non archivé | 1 (la date existe déjà) | à coder |
| 310 | Unterkunft · `unterkunft:anpassung` « Buchungen nach jeder Planänderung angepasst » | faits `zwilling_fakten` herkunft `planaenderung` (envoi du plan) × geste neuf **« Belegung angepasst »** (un bouton sur la Planänderung, dans Mein Regelkreis de l'Unterkunft) ; Frist 2 Werktage (réglable) | 2 (un geste) | à coder |
| 311 | Unterkunft · `unterkunft:leer` « Keine bezahlte Unterkunft ohne Belegung » | `state:unterkunft_vertraege` (contrat actif) × `state:unterkunft` (Belegungen) : nuits sous contrat sans aucun occupant, 28 dernières nuits, un cas par maison et semaine (compte de nuits, sans montant) | 1 | à coder |
| 315 | Fahrgemeinschaft · `fahrgemeinschaft:fahrt_person` « Jede geplante Person mit bestätigter Fahrt » | `state:fahrgemeinschaften` : chaque Mitfahrer d'une Fahrgemeinschaft d'aujourd'hui ou de demain sans « Ich komme » (`empfangen`) ou avec « Kann nicht mitfahren » (`absagen`) → un cas (sans nom) ; base = personnes eingeteilt | 1 | à coder |
| 327 | Statistiker · `statistiker:wirtschaft` « Wirtschaftlichkeit jeder aktiven Baustelle aktuell » | projets actifs (`state:projekte`) × geste neuf **« Wirtschaftlichkeit geprüft »** par chantier (un bouton, dans Mein Regelkreis du Statistiker) ; Frist 7 Tage (réglable) | 2 (un geste) | à coder |
| 241 | GF · `chefin:entscheidung_2t` (part Vorschuss) + Lohn · `lohn:vorschuss_2t` | `state:sonstige_antraege` lu côté serveur : demandes `typ = vorschuss` en attente, statut et date seuls (jamais le montant) — remplace la lecture navigateur sous la clé | 1 | à coder |

Hors liste (dit, non mesuré ici) : 338 « canal d'alarme direct Arbeitsunfall → GF » reste une décision de routage, pas une mesure ;
« Schichten touchées / couvertes » de l'AU : demande le croisement Wochenplan × absence côté serveur — fait seulement si le
temps le permet, sinon reste nommé ici.

Règles tenues : migrations additives `2026121363xxxx`, RLS sur chaque table neuve avec sa ligne `tabellen_klassen` dans la
même migration, inverse dans `supabase/rollback/` sans rien effacer, chaque migration ajoutée à
`vertretung-pglite.test.js` ; aucune ligne dans `App.jsx` ni `AssistentFrage.jsx` ; rien sous `src/modules/lohn/**`,
`src/lib/lohn*.js`, `lohn.js`, `lohnsaetze.js`, `AbwesenheitenView.jsx` ; aucune clé interdite.

## Avancement

(rempli au fil des commits)
