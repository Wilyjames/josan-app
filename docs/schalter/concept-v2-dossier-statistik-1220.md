# concept:v2_dossier_statistik_1220 — V2 · Entscheidung → Ausführung → Menge → wirtschaftlicher Nachweis (compte 3, lot 12, 20.12.2026)

**Clé** : `read_from["concept:v2_dossier_statistik_1220"] = "an"` — AUS par défaut (absente). Lue par le client
(`src/modules/v2/dossier/speicher.js`, `statistikAn`, qui exige aussi `concept:v2_dossier_1218`) ; montée dans l'écran
« Entscheidung anlegen » (`src/modules/v2/ansicht/entscheidung/EntscheidungAnlegen.jsx`, hôte `concept:v2_entscheidung_anlegen_1219`,
AN en prod). Côté serveur (migration BESOIN COORD2, non posée) : `v2_dossier_statistik_an()` lit la même clé.

**Profil** : Leitung (Geschäftsführung, Administrator) — comme l'hôte ; la lecture serveur est gardée par `zwilling_regler_garde`.

**Retour (Rückweg)** : clé absente ou ≠ "an" → aucune lecture de plus (`zwilling_entscheidungen_lesen` seul, comme hier), aucune
section, l'écran à l'octet. Banc `src/modules/v2/dossier/__tests__/dossier-statistik-1220.test.js` ③ (arbre rendu et appels
identiques). Migration : inverse `docs/plan-1217/compte3/besoins/concept-v2-dossier-statistik-1220-inverse.sql` (retire les
fonctions ; la table reste, sans accès — nie löschen).

## Pourquoi — concept §16.2 (dernière ligne du tableau)
« Résultat opérationnel et économique — Verlauf, Entscheidungscenter, Statistik, LN — Références entre décision, opération
réalisée, quantité et preuve économique. » Aucun lien n'existait : un dossier V2 ne connaît ni la ligne Statistik ni le LN.

## Ce que fait la clé
- Sous « Offene Dossiers », une section **« Entschieden: Wirkungskette »** : pour les 20 derniers dossiers décidés (déjà lus par
  l'écran), la chaîne `gedaechtnis/wirtschaft.js entscheidungKette` : **Entschieden am** (TT.MM.JJJJ HH:MM, Berlin) →
  **Ausführung** (état de l'ordre de la Vernetzung) → **Menge** (quantité + unité ; une unité monétaire est refusée) →
  **wirtschaftlicher Nachweis** (ligne Statistik : statut et « Ergebnis erfasst / nicht erfasst » ; LN : statut). AUCUN montant.
- Lecture : UNE au montage de l'écran (et après un geste), `bezuegeLesen` → `zwilling_entscheidung_bezuege_lesen`, indexée par
  dossier. Tant que la migration n'est pas posée (42883 / PGRST202) : « Bezüge nicht gespeichert (Speicher fehlt noch) », et
  Menge / Nachweis « nicht gelesen » — jamais 0, rien d'inventé.

## BESOIN COORD2 (migration)
`docs/plan-1217/compte3/besoins/concept-v2-dossier-statistik-1220.sql` (+ `-inverse.sql`) : table append-only
`zwilling_entscheidung_bezuege` (dossier → Menge | ligne Statistik | LN), `zwilling_entscheidung_bezug_setzen` (dossier décidé
seulement ; ligne Statistik de paie refusée) et `zwilling_entscheidung_bezuege_lesen` (états seulement, paie écartée). Porte :
la clé (sinon 55000), garde du bureau (42501). Rien n'est créé dans `supabase/`.
Preuve PGlite : l'ordre n°46 refuse PGlite dans les bancs (migrations de paie) ; la migration a été prouvée par un script
AUTONOME hors dépôt sur un schéma minimal bouchonné (aucune migration du dépôt) : 15/15 vert (AUS 55000, écritures, refus non
décidé / paie / quantité absente, hors bureau 42501, lecture sans montant, table sans accès direct, inverse, rejouable). À rejouer
sur la vraie chaîne de migrations par COORD2 avant la pose.

## Empfehlung
**aus** tant que la migration n'est pas posée (allumée avant : la chaîne dit « Speicher fehlt noch »). Après la pose : **an**
avec `concept:v2_dossier_1218` et `concept:v2_entscheidung_anlegen_1219`. Lohn/Projekte : manuell, auf Wunsch des Chefs.

## À allumer avec
`concept:v2_dossier_1218`, `concept:v2_entscheidung_anlegen_1219` (hôte).

## Écarts
- Aucune saisie des références à l'écran (qui relie une décision à une ligne Statistik ou un LN, et quand ? décision COORD) :
  le serveur écrit (`zwilling_entscheidung_bezug_setzen`), le client ne fait que lire.
- Fichiers hors liste du lot touchés : `EntscheidungAnlegen.jsx` (+4 lignes : import, état, lecture, section) et le composant
  voisin `StatistikKette1220.jsx` (l'hôte de la fiche du lot).
- Nom du fichier de besoin : `concept-v2-dossier-statistik-1220.sql` (forme des fiches) plutôt que `<clé>.sql` (deux-points
  dans un nom de fichier).
- Le titre de chaque ligne est l'« Objekt » du dossier, comme la liste « Offene Dossiers » de l'hôte le montre déjà.

## Fichiers
`src/modules/v2/gedaechtnis/wirtschaft.js` (ajout en fin, sans import), `src/modules/v2/dossier/speicher.js` (ajout en fin),
`src/modules/v2/ansicht/entscheidung/StatistikKette1220.jsx` (neuf), `src/modules/v2/ansicht/entscheidung/EntscheidungAnlegen.jsx`,
`src/modules/v2/pilot/plan.js` (1 ligne), la migration écrite et son inverse (docs), cette fiche, le banc. fichenIndex et
schalterManifest : régénérés par leur script, commit séparé.

## Bancs
`src/modules/v2/dossier/__tests__/dossier-statistik-1220.test.js` — UTC et Europe/Berlin.
