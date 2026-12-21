# planspiel:v2_terrain_ort_1221 — Planspiel : l'écran Terrain V2 dans le lieu du Mitarbeiter (C3, 21.12.2026, ordre n°138, lot L9 P-V2-TERRAIN-ORT)

**Clé** : `read_from["planspiel:v2_terrain_ort_1221"] = "an"` — **livrée AUS** (absente). Lue par le client seulement : `src/modules/planspiel1215/host/terrainOrt1221.js` (`terrainOrtAn`), par le pied `host/pied1221/terrainOrt.js` (registre `host/innenPied1221.js`, lu par `host/innenMotor.jsx#oeffnen`).
**Retour** : « aus » ou absente → l'intérieur de « Der Mitarbeiter macht die Stunde » ne reçoit aucun pied, le morceau `host/TerrainOrt1221.jsx` n'est jamais chargé : Planspiel identique à l'octet. Aucune donnée écrite.

**Pourquoi** : ordre du Chef n°138. La carte `docs/plan-1217/compte3/PLANSPIEL-CARTE-CONCEPT-1221.md` classe §10.5 en MANQUE : l'écran Terrain V2 n'existait que dans l'app MA (Heute) et la Lage.

**Profil** : wer heute das Innere von « Der Mitarbeiter macht die Stunde » öffnen darf (Rechte der Stadt) ; Daten wie im Terrain-Bild selbst.

## Ce que fait la clé AN

Planspiel › Karte › clic sur « Der Mitarbeiter macht die Stunde » (prof.mitarbeiter) › l'intérieur d'hier, puis dessous la section **« Terrain und Telefon »** :
- « Heute auf den Baustellen (Büro) » : `v2/ansicht/terrain/V2TerrainLeitung.jsx` monté tel quel, en lecture (aucun geste) ; données de l'écran (réel si `concept:v2_echte_daten_1217` AN, sinon la copie marquée « Kopie » ; Wochenplan non lu → « nicht gelesen »).
- « So sieht es der Mitarbeiter auf dem Telefon » : `TerrainMaKarte` sur la COPIE inventée (`maFiktiv` : « Baustelle A / B », bandeau « Kopie »), annoncée comme exemple ; la vue réelle d'un salarié n'est lue que sur son propre téléphone → « Hier: nicht gelesen ». Jamais un nom.
- Clé de l'écran `concept:v2_ecran_terrain_1217` AUS : « Das Terrain-Bild der V2 ist ausgeschaltet, nicht gezeigt. », rien d'autre monté.

## Empfehlung

**Empfehlung: an** — avec `planspiel:innen_ansicht_1218` et `planspiel:innen_profile_1218` (sans elles, l'intérieur ne s'ouvre pas) et `concept:v2_ecran_terrain_1217`.

## Rückweg

Clé à « aus » : effet immédiat. Retrait complet : supprimer `host/terrainOrt1221.js`, `host/TerrainOrt1221.jsx`, `host/pied1221/terrainOrt.js`, la ligne de `src/modules/v2/pilot/plan.js`, cette fiche (le registre des pieds reste tant qu'un autre pied existe).

## Fichiers

`src/modules/planspiel1215/host/{terrainOrt1221.js,TerrainOrt1221.jsx,pied1221/terrainOrt.js}` ; registre commun aux lots L2, L8, L9 (identique dans les trois branches) : `host/innenPied1221.js`, lignes « PLANSPIEL 1221 » de `host/innenMotor.jsx`, prop `fuss` de `host/innenSchicht.jsx` ; `src/modules/v2/pilot/plan.js` (1 ligne) ; cette fiche. Aucun fichier épinglé touché.

## Bancs

`src/modules/planspiel1215/host/__tests__/terrain-ort-1221.test.jsx`. Captures : `scripts/planspiel-carte-1221/carte-390.mjs --lot=terrain-ort`.

## Standardwerte

Aucun seuil, aucune durée.
