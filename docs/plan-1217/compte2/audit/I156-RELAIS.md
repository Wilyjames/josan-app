# I156 — relais (RECYCLE, 19.12.2026 ~05:35Z) : où reprendre

Branche fondue, propriété I156 : `reprise/c2-seul-sicht-ma-nur-ich-tete-1219`, sur l'essai b7a693340f.
Décision C1 (05:18Z et 05:34Z, bus REPONSES) : **une seule clé**, `ma:sicht_nur_ich_1219`, et **une seule fonction**,
`src/modules/maHeute/nurIch1219.js`. `fix:ma_nur_id_1219` (I157) est abandonnée.

## Fait sur cette branche (vérifié)
- `nurIch1219.js` : `fremdeId`, `fremderEinsatz`, `ficheDesEinsatzes`, `eigeneEinsaetze`, `eigeneUnterkuenfte`,
  `eigeneFahrgemeinschaften`.
- Branchements :
  - `raccord7/MaZwilling.jsx` l. 162 ;
  - `zwillingMa/quellen.js` l. 161 (`best.faellige` / `geaenderte` / `abgelehnte`) ;
  - `maHeute/components/DeinStand.jsx` : Schicht, FG, Unterkunft ;
  - **Tank** : `kraftstoff/hooks.js#useMeineSchichten(name, sd, meId)` et `KraftstoffAnfrage.jsx` l. 296 (`me && me.id`) ;
  - `kraftstoff/verbrauchSchaetzung.js#planFahrten`, via `ficheDesEinsatzes`.
- Fiche `docs/schalter/ma-sicht-nur-ich-1219.md` au format c2 : `ficheMaengel` = []. fichenIndex et manifeste refaits par leur script, sans diff.
- `src/modules/v2/__tests__/c2-cles-2bis-1219.test.js` : LECTEUR `"ma:sicht_nur_ich_1219": "../maHeute/nurIch1219.js"`, compte 62.
  **Non joué.** Le gardien a écrit le patch besoins/I145c/03 (forme « src: ») : comparer les deux et n'en garder qu'un.
- Bancs `scripts/c2-sicht-ma-hors-v2/` :
  - chromium **24/24 en UTC** sur fa25e84b18 : chaque réglage passe clé AUS (fuites figées `LECKS_AUS`, exactement) puis clé AN (0 fuite), et ⑤ monte le vrai KraftstoffPlanHinweis (1,06 € ; homonyme AUS 45,36 €, AN rien) ;
  - **Berlin non joué** ;
  - `nur-ich` 3/3 en UTC et Berlin avant l'ajout du 4ᵉ cas : à rejouer.

## Reste à faire (ordre C1)
1. **Trous de 276 (I157, 05:24Z)** : une ligne **sans id** ne retombe plus jamais sur le nom. En vue MA, elle est exclue.
   - `nurIch1219.js` : `fremdeId` / `eigene*` gardent aujourd'hui une ligne sans id ; garder seulement id = id du compte, et sans id du compte, rien.
   - `quellen.js` l. 152 (meinAntrag), 159 (eigene), 176 (Zeiten ohneIst), 217 (Material-Verluste) : passent par `istPerson` (kette.js, zone interdite), à envelopper.
   - `DeinStand.jsx` l. 131 (`meinFahrzeug`, protocole uebernahme sans maId reconnu au nom, fuhrpark/logic.js l. 1383) et l. 137 (repli `maUnterkunftAm(…, name, …)`).
   - Monde du banc : ajouter un **homonyme sans maId** (case relue sans maId, planWirkung.js l. 53), en plus de celui avec id.
2. **Fondre le périmètre d'I157** sous `ma:sicht_nur_ich_1219` avec `nurIch1219.js`, sans 2ᵉ fonction : assistant (meine_schicht, fuerMich, meine_antraege), `maHeute/logic.js` (meineSchicht, ohneHomonymSchichten, fgDerSchicht), `homonymRestMaId` (Lage, ICS), `MaPlan.jsx` l. 206/337, avec les deltas t36. Source : `reprise/c2-seul-ma-nur-id-1219-tete` @ 7fc159a50d et `docs/plan-1217/audit/MA-NUR-ID.md`. Reprendre la logique, pas `maNurId1219.js`. Copier `ma-nur-id-1219.test.js` en l'adaptant à la clé.
3. Rouges C1 : préfixe `ma:` dans le lecteur de `c2-recette-an-1219-chromium` (la suite plantait au chargement), sans rien assouplir.
4. Bancs, chacun seul, en UTC et en Berlin : nur-ich, inventar, chromium hors V2, ma-nur-id, t36 e1, c2-cles-2bis, c2-recette-an-chromium, pruefen (scripts/c2-fichen), keine-paie, et les bancs kraftstoff / maB3 / hotfix5 / zwillingMa qui lisent les fichiers touchés (liste : `git grep -ln "verbrauchSchaetzung\|planFahrten\|useMeineSchichten\|kraftstoff/hooks\|KraftstoffAnfrage" -- '*.test.*'`, sans pglite et sans `modules/lohn/`).
5. Build factice : toutes les `VITE_SUPABASE_*` à https://faux.supabase.co, ≤ 400 assets, 0 hôte réel.
6. Réécrire `SICHT-MA-HORS-V2.md` : 4 fuites (raccord7, quellen, Dein Stand, Tank), puis le rejeu sur I157 e9a847e3d3. Ce rejeu, en UTC et Berlin, clé AN, a montré 3 trous chez I157 : quellen l. 168, DeinStand l. 127/136.
7. Avant le push, `git log --format=%an` = COMPTE2. Ensuite, PRÊT à la coordination (session_013TyqLHrk3FbtwnUwvU93ET).

Branches caduques : `reprise/c2-seul-sicht-ma-hors-v2-korrektur-1219` @ a274156f9e est déjà dans l'essai (fusion 276).
Banc seul : `reprise/c2-seul-sicht-ma-hors-v2-1219` @ 4bfd589bbc, 13/13 en UTC et Berlin.
