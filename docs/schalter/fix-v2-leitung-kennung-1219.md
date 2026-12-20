# fix:v2_leitung_kennung_1219

**Clé** : `read_from["fix:v2_leitung_kennung_1219"]` = "an" (AUS par défaut). Elle est lue dans l'app par `schalterAn`
(`src/modules/v2/ansicht/terrain/kennungNamen.js`). Aucune migration.

**Profil** : Die 15 Büro-Profile auf der V2-Leitungskarte: echter Name statt interner Kennung; ein Mitarbeiter sieht keinen fremden Namen. Rechte unverändert.

**Rückweg** : clé AUS → le crochet `useKennungNamen()` rend `null`, ne lit rien et ne charge rien. La carte Leitung reçoit
les verdicts tels quels : c'est la carte d'hier, à l'octet (banc ①).

**Le défaut** (A25, constaté par V2, recette-an-c1-1218, le 19.12.2026) : avec `concept:v2_ecran_terrain_1217` et
`concept:v2_echte_daten_1217` AN, la carte Leitung (`V2TerrainLeitung`, `leitungModell.js:43`) montre aux 15 profils
du bureau « Team besetzbar, aber noch zu bestätigen: <Kennung> ». La Kennung est l'id interne de la personne, à la
place de son nom.
- Racine : `v2/personal/motor.js:102` (`anzeige || id`) et `personenLesen.js:100`
  (`anzeige = kuerzel || personSchluessel(...)`). Sans Kürzel, la raison porte l'id.
- `grundOeffentlich` ne filtre que les motifs privés et les montants, pas les identités.

**Ce que fait la clé** : chaque Kennung connue des Stammdaten déjà lues est remplacée, en mot entier, dans les raisons
d'un verdict. Les formes reconnues sont l'id, la clé `name:…` et le Kürzel. Le remplacement passe par la règle des noms
du Planspiel (`namenRegel`, `lesen/innen/_innen.js`), la même que `fil.js` :
- profil du bureau → le vrai nom ;
- Mitarbeiter → « Du » pour lui-même, aucun autre nom (la carte Leitung n'a pas de `selbst` : aucun nom) ;
- autre profil, nom inconnu, ou règle pas encore chargée → « eine Person ». Jamais l'id.

La règle vit à côté du catalogue du Planspiel (≈ 2 Mo) : elle est chargée par `import()` seulement clé AN. Le fichier
n'a aucun lookbehind (iOS 15).

**Banc** : `src/modules/v2/ansicht/terrain/__tests__/kennung-a25-1219.test.jsx`. Horloge figée au 19.12.2026 09:00Z,
UTC et Berlin.
- AUS (5 valeurs) : la carte d'hier.
- AN : les 15 profils du bureau et le Mitarbeiter, à 390 et à 1280.
- La règle pas encore chargée.
- Les bords d'une Kennung.

**Empfehlung: an** — elle ne touche que le texte des raisons de la carte Leitung. Sans elle, `concept:v2_ecran_terrain_1217`
ne doit pas être allumée (Kennung au lieu du nom).
