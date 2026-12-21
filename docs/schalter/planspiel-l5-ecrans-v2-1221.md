# fix:planspiel_l5_ecrans_v2_1221 — Planspiel · Wenn R3 (Planspiel › lieu « Probe ») : les écrans V2 réels (HÔTES, 21.12.2026)

**Clé** : `read_from["fix:planspiel_l5_ecrans_v2_1221"] = "an"` — AUS par défaut (absente), client seulement. Aucune migration. Clé fix : pas de ligne dans
`src/modules/v2/pilot/plan.js`. Lue par `src/modules/planspiel1215/host/WennR3Ansicht1221.jsx` (`ecransV2An`, littéral exact, seule la valeur « an » allume).
Effet seulement avec la clé du lot `planspiel:v2_wenn_r3_1221` AN.

**Autorisation** : le Chef, 21.12 — « J'autorise l'inscription des hôtes du Planspiel listés dans LISTE-BLOQUE-HOTES-1221.md dans
V2_HOSTS. Refaites les lots concernés pour afficher les vrais écrans. » Entrée V2_HOSTS (`src/modules/v2/zeit/__tests__/zeit.test.js`) :
`src/modules/planspiel1215/host/WennR3Ansicht1221.jsx`, cibles réellement importées (import() dynamique, seulement sous la clé) :
- `src/modules/v2/ansicht/zwilling/V2Zwilling.jsx`

**Clé AUS** : §10.3/§10.7 disent la cause (« Hier noch nicht zu sehen … »). Le rendu est identique à l'octet à celui d'avant ; aucun module V2 n'est chargé (l'import() n'est jamais exécuté) ;
R33 (recette.test.js) inchangé et vert.

**Clé AN** : §10.3 §10.7 : « Digitaler Zwilling » monte V2Modi (concept:v2_ecran_modi_1218 AUS → « ausgeschaltet »). §8.4 inchangé (clé de la liste « restent OFF »).

**Rückweg** : clé absente ou ≠ "an" → le rendu d'avant, à l'octet. Rien n'est écrit, aucune migration, rien ne reste en base.
Banc : `src/modules/planspiel1215/host/__tests__/wenn-r3-1221.test.jsx`.

## Empfehlung

**Profil** : wie der Planspiel-Lot `planspiel:v2_wenn_r3_1221` (Leitung) ; keine neuen Rechte, jedes montierte Bild behält seine Schalter und Rechte.
**Empfehlung: an**, sobald `planspiel:v2_wenn_r3_1221` an ist — echte V2-Bilder statt „nicht verfügbar“.
**Standardwerte** : aucune valeur à poser (Quelle : `src/modules/planspiel1215/host/WennR3Ansicht1221.jsx`, seule la clé compte).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie, les projets, Aufträge ou Nachträge.

