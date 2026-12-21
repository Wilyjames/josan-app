# fix:planspiel_l4_ecrans_v2_1221 — Planspiel · Dossier (Planspiel › Netz der Abläufe › Dossier) : les écrans V2 réels (HÔTES, 21.12.2026)

**Clé** : `read_from["fix:planspiel_l4_ecrans_v2_1221"] = "an"` — AUS par défaut (absente), client seulement. Aucune migration. Clé fix : pas de ligne dans
`src/modules/v2/pilot/plan.js`. Lue par `src/modules/planspiel1215/host/DossierInnen1221.jsx` (`ecransV2An`, littéral exact, seule la valeur « an » allume).
Effet seulement avec la clé du lot `planspiel:v2_dossier_innen_1221` AN.

**Autorisation** : le Chef, 21.12 — « J'autorise l'inscription des hôtes du Planspiel listés dans LISTE-BLOQUE-HOTES-1221.md dans
V2_HOSTS. Refaites les lots concernés pour afficher les vrais écrans. » Entrée V2_HOSTS (`src/modules/v2/zeit/__tests__/zeit.test.js`) :
`src/modules/planspiel1215/host/DossierInnen1221.jsx`, cibles réellement importées (import() dynamique, seulement sous la clé) :
- `src/modules/v2/ansicht/V2Dossier.jsx`
- `src/modules/v2/ansicht/entscheidung/EntscheidungAnlegen.jsx`
- `src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx`
- `src/modules/v2/ansicht/V2Krise.jsx`
- `src/modules/v2/ansicht/V2Selbst.jsx`
- `src/modules/v2/anschluss/EchtAnsicht.jsx`

**Clé AUS** : chaque partie prête dit « Ansicht nicht verfügbar. ». Le rendu est identique à l'octet à celui d'avant ; aucun module V2 n'est chargé (l'import() n'est jamais exécuté) ;
R33 (recette.test.js) inchangé et vert.

**Clé AN** : §5.4 §9.5 §11.1 §12.2 §14.1 §14.2 §14.4 §14.7 §19.3 : chaque partie prête monte son écran V2 (V2Dossier, entscheidungDazu, ausfuehrungDazu, V2Krise, EchtWochenplan, V2Selbst), avec ses clés et ses droits.

**Rückweg** : clé absente ou ≠ "an" → le rendu d'avant, à l'octet. Rien n'est écrit, aucune migration, rien ne reste en base.
Banc : `src/modules/planspiel1215/host/__tests__/planspiel-v2-dossier-innen-1221.test.jsx`.

## Empfehlung

**Profil** : wie der Planspiel-Lot `planspiel:v2_dossier_innen_1221` (Leitung) ; keine neuen Rechte, jedes montierte Bild behält seine Schalter und Rechte.
**Empfehlung: an**, sobald `planspiel:v2_dossier_innen_1221` an ist — echte V2-Bilder statt „nicht verfügbar“.
**Standardwerte** : aucune valeur à poser (Quelle : `src/modules/planspiel1215/host/DossierInnen1221.jsx`, seule la clé compte).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie, les projets, Aufträge ou Nachträge.

