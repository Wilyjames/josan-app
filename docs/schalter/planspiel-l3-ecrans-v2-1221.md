# fix:planspiel_l3_ecrans_v2_1221 — Planspiel · Zeit-Ort (Planspiel › lieu « Zeit ») : les écrans V2 réels (HÔTES, 21.12.2026)

**Clé** : `read_from["fix:planspiel_l3_ecrans_v2_1221"] = "an"` — AUS par défaut (absente), client seulement. Aucune migration. Clé fix : pas de ligne dans
`src/modules/v2/pilot/plan.js`. Lue par `src/modules/planspiel1215/host/ZeitOrtAnsicht1221.jsx` (`ecransV2An`, littéral exact, seule la valeur « an » allume).
Effet seulement avec la clé du lot `planspiel:v2_zeit_ort_1221` AN.

**Autorisation** : le Chef, 21.12 — « J'autorise l'inscription des hôtes du Planspiel listés dans LISTE-BLOQUE-HOTES-1221.md dans
V2_HOSTS. Refaites les lots concernés pour afficher les vrais écrans. » Entrée V2_HOSTS (`src/modules/v2/zeit/__tests__/zeit.test.js`) :
`src/modules/planspiel1215/host/ZeitOrtAnsicht1221.jsx`, cibles réellement importées (import() dynamique, seulement sous la clé) :
- `src/modules/v2/ansicht/zeit/V2ZeitBand.jsx`
- `src/modules/v2/anschluss/schalter.js`
- `src/modules/v2/ansicht/prognose134/dazu.js`
- `src/modules/v2/ansicht/zeitluecken1220/dazu.js`
- `src/modules/v2/ansicht/zeit/kopie.js`

**Clé AUS** : §13.2–§13.6 disent « nicht verfügbar ». Le rendu est identique à l'octet à celui d'avant ; aucun module V2 n'est chargé (l'import() n'est jamais exécuté) ;
R33 (recette.test.js) inchangé et vert.

**Clé AN** : §13.2 §13.4 §13.5 : l'écran Zeit V2 (ZeitAnsicht) et les cartes prognoseEcht / vierDaten / wissenAm ; §13.6 : folgewocheDazu, varianteDazu. Une carte dont la lecture est AUS : « nicht gelesen · Lesung aus ».

**Rückweg** : clé absente ou ≠ "an" → le rendu d'avant, à l'octet. Rien n'est écrit, aucune migration, rien ne reste en base.
Banc : `src/modules/planspiel1215/host/__tests__/zeit-ort-1221.test.jsx`.

## Empfehlung

**Profil** : wie der Planspiel-Lot `planspiel:v2_zeit_ort_1221` (Leitung) ; keine neuen Rechte, jedes montierte Bild behält seine Schalter und Rechte.
**Empfehlung: an**, sobald `planspiel:v2_zeit_ort_1221` an ist — echte V2-Bilder statt „nicht verfügbar“.
**Standardwerte** : aucune valeur à poser (Quelle : `src/modules/planspiel1215/host/ZeitOrtAnsicht1221.jsx`, seule la clé compte).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie, les projets, Aufträge ou Nachträge.

