# fix:v2_glossar_leer_1219 — V2 · Glossar: „Begriffe: nicht gelesen“ statt eines leeren Abschnitts (RACCORD I158c, §19.2)

**Clé** : `read_from["fix:v2_glossar_leer_1219"] = "an"` — AUS par défaut (absente), client seulement. Aucune migration.
Lue par `src/modules/v2/ansicht/glossar/leer1219.jsx` (`glossarLeerAn`, `leerZeile`). Effet seulement avec le glossaire
(`concept:v2_glossar_1219`).

**Constat (I158c, compte 2)** : une liste de termes vide laissait le volet « Begriffe » muet — aucune mention « nicht gelesen ».
Le glossaire reste une constante du code (`src/modules/v2/zeit/glossar.js`) : aucune source n'est lue, la clé ne change que le
cas « liste vide ».

**Clé AN** : liste vide → une ligne « Begriffe: nicht gelesen ». Liste non vide → inchangée.

**Rückweg** : clé absente ou ≠ "an" → `leerZeile()` rend `null` : V2Glossar rend exactement ce qu'il rendait. Hôte `V2Glossar.jsx` :
0 ligne ajoutée (import replié).
Banc : `src/modules/v2/ansicht/ausfuehrung/__tests__/i158c-anzeige-1219.test.jsx`. L'app est identique à l'octet ; rien n'est écrit, aucune migration, rien ne reste en base.

## Pose N — Empfehlung (V2-RACCORD, 19.12.2026, ordre COORD 08:46Z)

**Profil** : jedes Profil, das das V2-Glossar sieht; nur der Fall „leere Liste“ ändert sich, keine neuen Rechte.
**Empfehlung: an** — une liste vide dit « Begriffe: nicht gelesen » au lieu d'un volet muet ; rien d'autre ne change.
**À allumer avec** : `concept:v2_glossar_1219`.
**Standardwerte** : aucune valeur à poser (Quelle : `src/modules/v2/ansicht/glossar/leer1219.jsx`, seule la clé compte).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie, les projets, Aufträge ou Nachträge.
