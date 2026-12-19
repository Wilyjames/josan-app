# I163j — Bancs REPRISE vérifiables sous le surveillant (BESOIN C1)

**Pour qui :** C1 / REPRISE. Ces cinq bancs ne sont pas des fichiers c2, donc c2 ne les modifie pas lui-même : chacun est livré sous forme de patch.
**Base :** tête `reprise/pose-1218-n-essai` @ f6a860c6f8. Les 5 patchs passent `git apply --check` sur cette tête.

```sh
for p in docs/plan-1217/compte2/besoins/I163j/0*.patch; do git apply "$p"; done
```

## Ce que font les patchs

Tous ajoutent, juste après l'import `vitest`, les `vi.mock` par nom de la recette BUEHNE-KERN :
- `lohnKontoProfile` → `kontoProfile` / `istLohnRecht` ;
- `lohnEntscheide1111` → `lohnEntscheidAn` / `LOHN_ENTSCHEIDE_SCHALTER` / `lohnEntscheideQuelle` ;
- `modules/lohn/lohnGruppeQuelle` → `lohnGruppeQuelleSetzen`.

Les noms sont relevés chez les appelants (`rechte.js:15`, `roles.js:1`, `backendFlag.js:413`). Aucun fichier de paie n'a été ouvert.

Deux bancs demandent un ajout de plus :

| Patch | Ajout | Pourquoi |
|---|---|---|
| `03-sicht-1218.patch` | `istPaie` teste aussi `/(^|\/)lohn/i` | Le parcours de `src/` (④) testait `PAIE_NAME`, qui tient compte de la casse. Il lisait donc `LohnAusgleichHinweis.jsx`, le même défaut que `schluessel.js` (I158i). Le test sans casse se fait maintenant AVANT la lecture. |
| `05-rallumage-echt-r02-1219.patch` | `vi.mock` de `lib/woche.js` par une **attrappe** | Le chemin est `zwillingRegler/stundenKette.js:22` → `conceptReste/ampel.js:12`. `woche.js` a environ 50 noms importés par 217 appelants. Chaque nom devient une fonction qui lève à l'appel (sauf une pose `…Setzen` / `…Quelle` avec des fonctions), qui vaut `""` comme texte et une liste vide comme itérable. Le fichier n'est pas ouvert. |

## Preuve

Chaque patch a été appliqué dans le worktree de c2, puis retiré. Chaque fichier est lancé seul, sous `paie-garde.wache.mjs`, avec `--maxWorkers=1` :

| Banc | UTC | Europe/Berlin |
|---|---|---|
| vertretung-porte-1219 | 9/9 · `[wache] 350 lectures, 0 paie` | 9/9 · idem |
| lot6-konvergenz-1218 | 10/10 · `[wache] 381 lectures, 0 paie` | 10/10 · idem |
| sicht-1218 | 18/18 · `[wache] 418 lectures, 0 paie` | 18/18 · idem |
| zielvier-echt-1219 | 12/12 · `[wache] 507 lectures, 0 paie` | 12/12 · idem |
| rallumage-echt-r02-1219 | 49/49 · `[wache] 635 lectures, 0 paie` | 49/49 · idem |

Ces bancs n'ont **jamais** été lancés hors du surveillant. Les comptes « avant » (sans wache) ne sont donc pas re-mesurés ici. Les comptes ci-dessus sont ceux de la tête avec le patch.

## Rückweg

`git apply -R` sur le patch voulu. Les patchs ne touchent que des bancs, aucune ligne d'app.
