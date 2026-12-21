# fix:planspiel_l6_ecrans_v2_1221 — Planspiel · Gedächtnis (Planspiel › lieu « Gedächtnis ») : les écrans V2 réels (HÔTES, 21.12.2026)

**Clé** : `read_from["fix:planspiel_l6_ecrans_v2_1221"] = "an"` — AUS par défaut (absente), client seulement. Aucune migration. Clé fix : pas de ligne dans
`src/modules/v2/pilot/plan.js`. Lue par `src/modules/planspiel1215/host/gedaechtnisOrtAnsicht1221.jsx` (`ecransV2An`, littéral exact, seule la valeur « an » allume).
Effet seulement avec la clé du lot `planspiel:v2_gedaechtnis_ort_1221` AN.

**Autorisation** : le Chef, 21.12 — « J'autorise l'inscription des hôtes du Planspiel listés dans LISTE-BLOQUE-HOTES-1221.md dans
V2_HOSTS. Refaites les lots concernés pour afficher les vrais écrans. » Entrée V2_HOSTS (`src/modules/v2/zeit/__tests__/zeit.test.js`) :
`src/modules/planspiel1215/host/gedaechtnisOrtAnsicht1221.jsx`, cibles réellement importées (import() dynamique, seulement sous la clé) :
- `src/modules/v2/ansicht/zwilling/V2Zwilling.jsx`
- `src/modules/v2/ansicht/zwilling/schalter.js`
- `src/modules/v2/ansicht/zwilling/steuerungEcht.jsx`
- `src/modules/v2/ansicht/nutzen/V2Nutzen.jsx`
- `src/modules/v2/ansicht/nutzen/schalter.js`

**Clé AUS** : Ergebnis et Nutzen disent « Hier nicht verfügbar. ». Le rendu est identique à l'octet à celui d'avant ; aucun module V2 n'est chargé (l'import() n'est jamais exécuté) ;
R33 (recette.test.js) inchangé et vert.

**Clé AN** : §1.3 §15.1 §15.2 : la Zwilling-Steuerung (V2Steuerung, Ergebniskontrolle) ; §18.6 : nutzenDazu. Une clé aus : la ligne dit quel Schalter.

**Rückweg** : clé absente ou ≠ "an" → le rendu d'avant, à l'octet. Rien n'est écrit, aucune migration, rien ne reste en base.
Banc : `src/modules/planspiel1215/host/__tests__/gedaechtnis-ort-1221.test.jsx`.

## Empfehlung

**Profil** : wie der Planspiel-Lot `planspiel:v2_gedaechtnis_ort_1221` (Leitung) ; keine neuen Rechte, jedes montierte Bild behält seine Schalter und Rechte.
**Empfehlung: an**, sobald `planspiel:v2_gedaechtnis_ort_1221` an ist — echte V2-Bilder statt „nicht verfügbar“.
**Standardwerte** : aucune valeur à poser (Quelle : `src/modules/planspiel1215/host/gedaechtnisOrtAnsicht1221.jsx`, seule la clé compte).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie, les projets, Aufträge ou Nachträge.

