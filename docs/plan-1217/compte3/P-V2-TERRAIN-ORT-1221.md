# L9 P-V2-TERRAIN-ORT — résultat par partie (C3, 21.12.2026, ordre n°138)

Clé : `planspiel:v2_terrain_ort_1221`, livrée AUS (fiche `docs/schalter/planspiel-v2-terrain-ort-1221.md`, 1 ligne `src/modules/v2/pilot/plan.js`).
Base : prod 173df27d63, prod c4640bbdd1 fusionnée en avant (L6 gardé). Carte : `PLANSPIEL-CARTE-CONCEPT-1221.md` (branche c3/planspiel-carte-1221 @4db629b9e0).
Montage : l'intérieur de « Der Mitarbeiter macht die Stunde » (prof.mitarbeiter) reçoit, par le registre des pieds (`host/innenPied1221.js` + `host/pied1221/terrainOrt.js`, lignes identiques à L2 et L8 dans `innenMotor.jsx` / `innenSchicht.jsx`), la section « Terrain und Telefon » (`host/TerrainOrt1221.jsx`, chargée à la demande) qui MONTE `v2/ansicht/terrain/V2TerrainLeitung.jsx` et `TerrainMaKarte`. Aucun fichier épinglé touché.

| § | Partie | Résultat | Chemin dans le Planspiel (clé AN) | Captures 390 (avant / après) |
|---|---|---|---|---|
| 10.5 | Terrain et téléphone — le jour sur les Baustellen (bureau) | **BLOQUÉ** (reprise 21.12 : V2_HOSTS gelé, n°146 — « nicht verfügbar » ; ancien chemin ci-après) | Planspiel › Karte › « Der Mitarbeiter macht die Stunde » › intérieur › « Terrain und Telefon » › « Heute auf den Baustellen (Büro) » (réel si echte_daten AN, sinon copie marquée ; Wochenplan non lu → « nicht gelesen » ; lecture seule) | avant-mitarbeiter.jpg / apres-10.5-heute.jpg |
| 10.5 | — ce que voit le téléphone d'un salarié | **BLOQUÉ** (reprise 21.12 : V2_HOSTS gelé, n°146 — « nicht verfügbar » ; ancien : FAISABLE en forme) (l'écran du téléphone monté sur la COPIE inventée, bandeau « Kopie », annoncé comme exemple, sans nom) · **BLOQUÉ pour la vue réelle d'un salarié** : l'écran ne lit que les Schichten du compte connecté sur son téléphone ; aucune lecture par salarié depuis le bureau → « Hier: nicht gelesen » | « Terrain und Telefon » › « So sieht es der Mitarbeiter auf dem Telefon » | avant-mitarbeiter.jpg / apres-10.5-telefon.jpg |

## Banc

- `src/modules/planspiel1215/host/__tests__/terrain-ort-1221.test.jsx` (11) : clé, plan, fiche, pied au registre ; AUS = aucun pied ; AN = pied de prof.mitarbeiter seulement ; écran Terrain AUS → « ausgeschaltet » ; AN → les deux vues, copie marquée, vue réelle « nicht gelesen » ; aucun ✓ ; règles d'écran.
- Captures : `node scripts/planspiel-carte-1221/carte-390.mjs --lot=terrain-ort` (Europe/Berlin, images + texte.json) et `--tz=UTC` (texte-utc.json) : 4/4 vues OK dans les deux fuseaux.
- Voisins (planspiel1215, v2/pilot, v2/__tests__, v2/ansicht/terrain, bancs des générés) en UTC et Europe/Berlin : 29 rouges, tous déjà en prod 173df27d63 (dont 3 de terrain/am-datum-1219, rouges en prod aussi) ; 0 nouveau rouge.

## Écarts déclarés

- Condition : la section ne montre les deux vues que si `concept:v2_ecran_terrain_1217` est AN. En prod elle est AN (ORDRES-C3 n°128, COORD2 20.12 20:58Z : « RALLUMÉES » ; absente de CLES-AN-PROD du 19.12 09:10Z, relevé plus ancien). Si elle repassait AUS, avec SEULEMENT `planspiel:v2_terrain_ort_1221` AN la section reste visible mais dit seulement « Das Terrain-Bild der V2 ist ausgeschaltet, nicht gezeigt. » : §10.5 n'est alors pas faisable.

- Registre des pieds, lignes de `innenMotor.jsx` / `innenSchicht.jsx` et banc de capture : IDENTIQUES aux branches L2 et L8. Conflits attendus à la fusion des lots : `HORS_V2` de `pilot-173-174.test.js` (union des fiches) et les générés fichenIndex.json / schalterManifest.json (relancer leurs scripts).
- V2TerrainLeitung garde sa règle des noms (fix:v2_leitung_kennung_1219, namenRegel du bureau) : rien n'y est changé.
- Sur l'exemple du téléphone (copie), les boutons de l'écran (« Änderung ansehen », « Schicht bestätigen ») sont ceux de l'écran existant, sans geste branché (onPlan absent) : rien n'est confirmé ni envoyé.
- Captures : clé de l'écran Terrain (concept:v2_ecran_terrain_1217) simulée AN.
- `pilot-173-174.test.js` : la fiche ajoutée à la liste EXACTE `HORS_V2` ; aucune assertion retirée.

## Reprise K-PS-REPRISE (21.12.2026) — prod ebbec784f9 fusionnée, V2_HOSTS inchangé (n°146)

- `zeit.test.js` et `recette.test.js` : identiques à la prod ebbec784f9.
- Fusion : `carte-390.mjs` = union (`--lot`/`--tz` + `--sortie`/`--vues`) ; HORS_V2 = union (L11, L1, L9) ; `plan.js` : les lignes des deux côtés ;
  fichenIndex et schalterManifest régénérés (`--pruefen` 0).
- **§10.5 le jour sur les Baustellen : BLOQUÉ** et **§10.5 le téléphone : BLOQUÉ** — cause : `v2/ansicht/terrain/V2TerrainLeitung.jsx`,
  `V2TerrainMa.jsx` (TerrainMaKarte), `maModell.js`, `fiktiv.js` lisent / rendent ; le seul hôte inscrit vers V2TerrainMa.jsx
  (ma-design/MaHeute.jsx) ne le donne pas ; le registre est gelé. Sous la clé AN : « … : nicht verfügbar ». La clé de l'écran
  (concept:v2_ecran_terrain_1217 AUS → « ausgeschaltet ») et « la vue réelle : nicht gelesen » restent.
- Banc terrain-ort-1221 : 11 tests verts UTC et Berlin (④ adapté au blocage ; + aucun fichier du lot hors v2 n'importe la V2).
- Treffer V2_HOSTS du lot : vide ; R33 vert (UTC, Berlin). Captures 390 refaites (Berlin + UTC).
