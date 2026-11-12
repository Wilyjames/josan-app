# L15 — gardes, droits serveur, registres et instruments

**Perimetre de fichiers (strict) :**
- `src/lib/torwache.js`
- `supabase/**` (fonctions edge et migrations, y compris une migration RLS neuve)
- `scripts/v10/gardes/gate-sweep.mjs`
- `scripts/v10/**/register-spalten.mjs`
- `src/__tests__/seiten-abdeckung*.test.js` et les tests nommes dans l'annexe B
  (`lauf500.familie18`, `i2-das-kabel...`, `n398`, `_orakel-ableiten`,
  `banc-jourjeu`, `banc-ankertabelle`, `szenario.27b-P15` H5 et H7)
- `src/diagnose/*.json` **en lecture seule** : un registre ne se repeint pas a la main,
  il se regenere par son outil.

**Le defaut le plus grave de toute la campagne est a toi : JOSAN-V2-001 (P1).**
Les droits d'ecriture de `app_state` ne sont appliques que cote client
(`torwache.js:78`) ; la RLS de la migration `20261007050000` lignes 55 a 63 ne
restreint que lohn et verwaltung. Tout le reste passe. Il faut une migration qui
applique la matrice cote serveur. **Tu ecris la migration, tu ne l'appliques pas**
a la base : le propriétaire la joue lui-meme.

**5 bugs de la partie D** (MEDIUM 3, LOW 2) **+ 22 constats de la partie B** en annexe.

C-SUR = partie C du rapport (les plus sures, deja prouvees par un test node). HIGH / MEDIUM / LOW = partie D.
Les numeros de ligne sont ceux du commit 76b259d1c. Localise toujours par le TEXTE, jamais par le numero.

## Fichiers de ce lot, par nombre de bugs

- `supabase/functions/admin-accounts/index.ts` : 2
- `supabase/functions/backfill/index.ts` : 2
- `src/lib/torwache.js` : 1

## MEDIUM

| Id | Ou | Probleme | Correction | Preuve |
|---|---|---|---|---|
| S207-3 | `supabase/functions/admin-accounts/index.ts` L243-245,108-110 | listUsers reads only page 1 (perPage 200). With more than 200 accounts, reinvite wrongly answers 'kein Konto' and the list loses the invited/active status of later users. | Loop over pages until a page returns fewer than perPage users, or look the user up by email. | lecture |
| S207-4 | `supabase/functions/admin-accounts/index.ts` L333-336 | The errors from profiles.delete and deleteUser are never checked, and it always returns ok:true. A failed delete is reported as a success. | Destructure { error } from each call and return json({error:error.message},400) if it is set. | lecture |
| S207-6 | `supabase/functions/backfill/index.ts` L266-286 | The delete error is ignored, and a failed insert after a successful delete is skipped silently. The shift's assignments are lost and no error is reported. | Check the delete error, and throw new Error('zuweisungen: '+zErr.message) when the insert fails. | lecture |

## LOW

| Id | Ou | Probleme | Correction | Preuve |
|---|---|---|---|---|
| S086-3 | `src/lib/torwache.js` L387-393 | torwache.js:106 decides 'async' with `constructor.name === 'AsyncFunction'`. A plain function that returns a promise gets a synchronous throw on refusal, so a `.catch` on its result never sees the error. It only matters for repo methods written that way. | In the refusal path, call the original method inside a try. If its result is a thenable, return Promise.reject(e); otherwise throw. Simpler option: write repo methods as `async`. | lecture |
| S207-5 | `supabase/functions/backfill/index.ts` L161 | The update result is not checked, so profileLinks is counted even when the update failed. Only the backfill stats are wrong; the next run tries again. | const {error}=await ...update(...); if (!error) stats.profileLinks++ (or throw on error). | lecture |


## Annexe : partie B du rapport (audit des registres et des gardes)

Ces constats viennent de la partie B, qui porte sur les portes, les registres et les bancs. Ils touchent des fichiers de TON perimetre, donc ils sont a toi.

| Gravite ou id | Id ou prio | Constat | Correction | Preuve |
|---|---|---|---|---|
| 001 | P1 | Droits d'écriture app_state non appliqués côté serveur hors lohn/verwaltung | torwache.js:78, migr. 20261007050000:55-63 | code |
| 003 | P2 | Sweep aveugle aux .jsx | gate-sweep.mjs:250-259 | code |
| 005 | P2 | 90,9 % fondé sur l'historique (474 PASS sans LAUF-4) | seiten-abdeckung.test.js:487 | node-run |
| 007 | P3 | RÜCKWEG vert sur le nom seul, appariements non inverses | gate-sweep.mjs:1271-1318 | code |
| 010 | P3 | Registre seiten-abdeckung périmé (34 commits) | seiten-abdeckung.json:2 | code/git |
| 011 | P3 | Preuves banc sans commit | BEWEIS-BANC-*.jsonl | code |
| 012 | P3 | Attribution de profil erronée | register-spalten.mjs:1448-1479 | node-run |
| 013 | P3 | Ancre auto-déclarée sans oracle | seiten-abdeckung.test.js:299-313 | code |
| 015 | P3 | Façades nurLesen exclues | g8:509-510 | code |
| 016 | P3 | Modules au nommage différent invisibles | gate-sweep.mjs:1536 | code |
| 017 | P3 | Test H7 toujours vert | szenario.27b-P15:600 | code |
| 018 | P3 | Test H5 ne peut échouer | szenario.27b-P15:592 | code |
| LOW | R1-1 | lauf500.familie18.test.js:238: the check expect(len).toBeGreaterThanOrEqual(0) always passes. | Assert the exact number of DATEV rows expected. | lecture |
| LOW | R1-2 | i2-das-kabel...test.js:305 only does expect(true).toBe(true), a placeholder. | Remove it or replace it with a real UI check. | lecture |
| LOW | R1-3 | n398 is it.skip outside win32; _orakel-ableiten (x2), banc-jourjeu and banc-ankertabelle use skipIf on env vars, so they are silently skipped in CI. | Report skips as failures in CI, or set the env vars there. | lecture |
| LOW | R2-60 | seiten-abdeckung.json has exactly 33 occurrences of profile "gf". Numbered past 54 under my splitting, so outside my quarter; given for context only. | Map 'gf' to an existing profile or drop those rows. | lecture |
| LOW | R3-55 | Numbering by ';' in RAPPORT §8 gives only 60 items because the list is cut short. #55 = seitenabdeckung: the word-based fallback is still active. The agent's sa-chain detail agrees, but I did not run it. | Remove the word fallback and require an exact anchor match. | lecture |
| LOW | R3-56 | seiten-abdeckung-ausgelassen.json has 11 skipped entries, and all 11 mention master. Each has only a motif, with no proof the screen really can't do it. | Have the bench check, for each skipped entry, that it really can't be done. | test |
| LOW | R3-57 | The suite columns come from a regex run over the document, not from the code (sa-chain chain.mjs). Not run. | Build the columns from the gates' code instead. | lecture |
| LOW | R3-58 | sa-chain/reach.txt lists screen×profile pairs whose view is not in DISPO_ALLOW, e.g. bericht-eingang has sichten=gf but there is no 'gf' view. I did not recount the 10. | Fix the view names, or drop rows that can't be reached. | lecture |
| LOW | R3-59 | seiten-abdeckung.json has 33 rows with profil 'gf'. ROLLEN_DEF, DROLE_ORDER and DROLE_LABEL in src/lib/roles.js have no 'gf' profile; the GF role is 'chefin'. | Map profil 'gf' to 'chefin' in the registry. | test |
| LOW | R3-54 | Boundary item: /tmp/hunt/v2/sa-mech/pass-vorbestehend.txt lists exactly 68 PASS rows marked 'state already present'. | Require the recipe's own on-screen action to set the state before it counts as PASS. | test |
