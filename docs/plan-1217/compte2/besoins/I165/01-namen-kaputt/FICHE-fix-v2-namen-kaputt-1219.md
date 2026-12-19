# fix:v2_namen_kaputt_1219 — V2 · Namen : ein unlesbarer Stand lässt den Bildschirm nicht abstürzen (I165, compte 2 → patch C1)

**Clé** : `read_from["fix:v2_namen_kaputt_1219"] = "an"` — AUS par défaut (absente), client seulement. Lue par
`src/modules/v2/anschluss/namenSicht.js` (`namenKaputtAn`, ajoutée par le patch `01-namen-kaputt.patch`). Elle n'agit qu'avec
`fix:v2_namen_verdikt_1219` AN (en prod depuis 05:59Z). **Empfehlung: an** — dès que le patch est posé : avec
`concept:v2_echte_daten_1217` AN, une lecture en échec doit dire « nicht gelesen », jamais faire tomber l'écran.

**Profil** : alle Profile mit V2-Bildschirmen (Geschäftsführung, Disponent, Einsatzleitung, Mitarbeiter) — bei unlesbarem Stand sieht jedes Profil das Bildschirm mit „nicht gelesen“ statt eines Absturzes.

**Rückweg** : clé absente ou ≠ "an" → `leserMitNamen` relance l'erreur comme avant (même chemin, même plantage) : l'App est
identique à l'octet. Rien n'est lu ni écrit en base : aucune migration, rien à défaire.

## Ce que fait la clé
`namenTafel(stand)` (l.48 `stand.sd.mitarbeiter`, hors try) lève si l'état chargé est illisible. Elle est appelée à CHAQUE rendu
d'un écran V2 par `useLeser → sicht.aktuellerLeser → NAMEN.mit → leserMitNamen`. Clé AN : l'erreur est attrapée, la table des
noms est vide (aucun nom montré — « eine Person »), l'écran continue et dit « nicht gelesen » là où il ne lit rien.

Lohn/Projekte : manuell, auf Wunsch des Chefs — la clé ne touche ni la paie ni les projets.

## Valeurs par défaut
Aucune valeur à régler : un interrupteur.

## Preuve
`src/__tests__/c2-prod-r0-1219/prod-r0-1219.test.js` : sans le patch, Ausführung (R0+R1, état « kaputt ») = erreur de page
« Woche unlesbar », 0 nœud ; patch + clé AN (`PROD_R0_STRENG=1`) : 0 erreur, UTC et Europe/Berlin.
