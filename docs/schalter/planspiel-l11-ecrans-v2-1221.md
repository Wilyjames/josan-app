# fix:planspiel_l11_ecrans_v2_1221 — Planspiel · Pilot-Pult (Planspiel › Steuerpult › « Pilot der V2 ») : les écrans V2 réels (HÔTES, 21.12.2026)

**Clé** : `read_from["fix:planspiel_l11_ecrans_v2_1221"] = "an"` — AUS par défaut (absente), client seulement. Aucune migration. Clé fix : pas de ligne dans
`src/modules/v2/pilot/plan.js`. Lue par `src/modules/planspiel1215/host/pupitre/PilotPult.jsx` (`ecransV2An`, littéral exact, seule la valeur « an » allume).
Effet seulement avec la clé du lot `planspiel:v2_pilot_pult_1221` AN.

**Autorisation** : le Chef, 21.12 — « J'autorise l'inscription des hôtes du Planspiel listés dans LISTE-BLOQUE-HOTES-1221.md dans
V2_HOSTS. Refaites les lots concernés pour afficher les vrais écrans. » Entrée V2_HOSTS (`src/modules/v2/zeit/__tests__/zeit.test.js`) :
`src/modules/planspiel1215/host/pupitre/PilotPult.jsx`, cibles réellement importées (import() dynamique, seulement sous la clé) :
- `src/modules/v2/ansicht/pilot/V2Pilot.jsx`

**Clé AUS** : « Phasen und Ablauf » dit « nicht verfügbar ». Le rendu est identique à l'octet à celui d'avant ; aucun module V2 n'est chargé (l'import() n'est jamais exécuté) ;
R33 (recette.test.js) inchangé et vert.

**Clé AN** : §17.3 §17.4 : « Phasen und Ablauf » monte l'écran Pilot (V2Pilot) tel quel. §17.1 inchangé.

**Rückweg** : clé absente ou ≠ "an" → le rendu d'avant, à l'octet. Rien n'est écrit, aucune migration, rien ne reste en base.
Banc : `src/modules/planspiel1215/host/pupitre/__tests__/pilot-pult-1221.test.jsx`.

## Empfehlung

**Profil** : wie der Planspiel-Lot `planspiel:v2_pilot_pult_1221` (Leitung) ; keine neuen Rechte, jedes montierte Bild behält seine Schalter und Rechte.
**Empfehlung: an**, sobald `planspiel:v2_pilot_pult_1221` an ist — echte V2-Bilder statt „nicht verfügbar“.
**Standardwerte** : aucune valeur à poser (Quelle : `src/modules/planspiel1215/host/pupitre/PilotPult.jsx`, seule la clé compte).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie, les projets, Aufträge ou Nachträge.

