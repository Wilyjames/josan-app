# PREUVE — relecture adverse du lot « anrufen »

Tête relue : `64eecaaca` (origin/claude/kind-franklin-29ztsw), comparée à `origin/coord/prod-hotfix-3e23` = `c8c924263`.
Worktree jetable, node_modules en lien symbolique, aucune base réelle, aucune app ouverte.

## VERDICT : REJETÉ

Raison : la règle (2) n'est pas tenue. Le champ `anrufen` (nom + numéro du Melder) est écrit tel quel dans
`state:notifv2`, la copie KV que toute session MA lit en entier tant que la porte `e16` est fermée (c'est l'état par défaut).
Un bloquant, plus un banc voisin rouge, une garde « numéro invalide » trop large, et un mutant qui survit.

## Constats

### BLOQUANT

**B1. Le numéro du Melder arrive dans les navigateurs des MA par `state:notifv2`.**
- `src/modules/notifications/maMeldung.js:90` et `:142` : `anrufen` est posé sur les glocken `dispo:*`. C'est juste au niveau de l'adresse.
- `src/modules/notifications/repository.js:962` : `kv.sendeAlle` écrit `{...n}`, donc avec `anrufen`, dans `state:notifv2`, la liste unique de toute l'entreprise.
  Cette copie est écrite en backend `kv`, et AUSSI en backend `tables` (`repository.js:2114`, `kv.sendeAlle(offen)`), sauf si `kvAus("notifications")` est vrai.
- `repository.js:448/456` : la cloche MA lit `state:notifv2` en entier, puis filtre côté client (« MA : seulement le sidecar v2 »).
- `supabase/migrations/20261031160100_c15_e16_ma_lesung_dispo_interna.sql:75` : la porte `e16`, qui retire `state:notifv2` à la session MA, est « Standard AUS ». L'en-tête de la migration (l.23-27) dit qu'on ne peut l'ouvrir qu'après la bascule de la cloche vers la table.
- Scénario : Max (MA) envoie une Absage. La glocke `dispo:einsatzleiter` porte `anrufen:[{name:"Max",tel:"0171…"}]`, et elle est recopiée dans `state:notifv2`. Le MA Paul ouvre l'app : sa session lit `state:notifv2` en entier (RLS et `app_state_ma_lese_urteil` → NULL, donc autorisé). Le numéro de Max et le fait qu'il a annulé sont alors dans le navigateur de Paul (réseau, devtools).
- Ce qui atténue : la colonne `mitarbeiter.tel` est déjà accordée à `authenticated` (`20260718400000_p5…sql:662`), et le chemin Notfall lit les numéros depuis une session MA (`stammdatenTabellen.js`, `NOTFALL_MA_SPALTEN`). La donnée n'est donc pas nouvelle pour un MA. Mais la règle (2) dit « jamais vers un konto de MA », et le lot affirme l'avoir tenue (commentaire maMeldung.js:58-60). Il ne l'a pas tenue.
- Correctifs possibles : retirer `anrufen` de la copie KV (`ohneKvMeldung` / avant `kv.sendeAlle`), ou ne poser `anrufen` que quand `kvAus("notifications")` est vrai. Un banc doit tenir « aucune entrée de `state:notifv2` ne porte `anrufen` ».

### MAJEUR

**M1. Banc voisin rouge (il vient de la fusion de notfall-sakra, pas d'anrufen).**
- `src/modules/notifications/__tests__/r34-glocke-ohne-geste.test.js:48` attend `await serverHatSchon(offen)`. `repository.js:2100` porte `serverHatSchon(offen, vorab)` (tour 3 notfall-sakra).
- Le banc est vert sur prod-hotfix (2/2) et rouge sur 64eecaaca. Il était déjà rouge sur la base 26e4d78de. Le lot arrive donc rouge sur la prod.

**M2. Un numéro invalide donne quand même un bouton (règle 3).** `src/lib/kontakt.js:34-37` (`anrufHref`, via `normTel`) :
- `"0171 1234567-12"` (extension) donne `tel:+49171123456712` : 14 chiffres, on compose un autre numéro.
- `"01711234567;ext=9"` donne `tel:+4917112345679`.
- `"0171 ABC 1234567"` : les lettres sont jetées sans rien dire, et le bouton apparaît.
- `"1234567"` (numéro local sans indicatif) donne `tel:+1234567` : la zone +1, le mauvais pays.
- Il n'y a pas de borne haute (E.164 ≤ 15 chiffres) et rien ne refuse les lettres.

**M3. Le numéro envoyé n'est garanti que par le client, qui peut le forger.**
- `App.jsx:20742/21120/21186` envoie `me?.tel`, et c'est bien le numéro du Melder. Mais `glocke_senden` (`20261031123600…sql:173`) laisse une session MA écrire n'importe quelle glocke vers `dispo:*`. Tout ce qui n'est pas une colonne part dans `daten` (l.200), sans contrôle.
- Scénario : un MA appelle le RPC avec `an:"dispo:einsatzleiter"` et `anrufen:[{name:"Chef Müller",tel:"0900 123456"}]`. L'Einsatzleitung voit « 📞 Chef Müller anrufen » et compose un numéro surtaxé.
- Même chose vers un autre MA, par l'exception `ma_notfall` → `ma:<id>` (l.175) : `AnrufKnoepfe` (`NotificationCenter.jsx:152`) rend le bouton chez lui.
- Avant ce lot, un MA pouvait déjà mettre un numéro dans le texte. Ce qui est nouveau, c'est un bouton d'un geste, avec un nom choisi.
- Correctif : le serveur recalcule `anrufen` à partir du compte qui envoie (`mitarbeiter.tel` de `eigene_mitarbeiter_id()`), ou le client ne montre le bouton que si `tel` est celui du Melder dans les Stammdaten.

### MINEUR

- **m1.** `App.jsx:13808` recopie la règle (`normTel(...).length>=7`, `"tel:+"+…`) au lieu d'appeler `anrufHref`. Si la règle change, les deux copies divergent. Elle hérite aussi de M2 : `"1234567"` y donne `tel:+1234567`.
- **m2.** `anrufenErlaubt` (`maMeldung.js:67`) vérifie seulement le préfixe `dispo:`. Il ne vérifie pas que le profil voit déjà le numéro. Si on surcharge `rechte.plan` vers un profil sans Stammdaten (material, lohn, statistiker…), ce profil reçoit le numéro.
- **m3.** `ContactActions call=true` par défaut touche aussi `BaustellenPostfach.jsx:1291/1574`, qui n'est pas annoncé dans le lot. Et `LnManagementView.jsx:582/591/887/893` n'a pas de `name`, alors que l'en-tête de `ContactActions` promet « jamais d'appel anonyme ».
- **m4.** En mode `dualSchreiben`, `notifyKoerper` (`notifyForm.js:37`) retire `anrufen`. Les lignes de table écrites par `notify` n'ont donc pas de bouton. C'est sans danger pour la vie privée, mais la fonction n'est pas la même selon le mode.

### Routes vérifiées et sûres
- `notify` (`ma:`, `an:`, `ma:*`) : le corps passe par `notifyKoerper`, qui ne garde que an/typ/prioritaet/titel/text/ziel/id. `anrufen` n'y passe pas.
- Push (`push-dispatch/index.ts:275`) : le payload ne porte que titel/text/prioritaet/id. Il ne porte pas `daten`.
- Verlauf (`spure`, `repository.js:981-986`) : ids, typen, an seulement.
- Chat MA : l'objet `m` ajouté à `msgs` ne porte pas `melder`.
- Glocke du Sakra (`ma:<id>`) : elle n'a pas `anrufen` (maMeldung.js:90, banc ⑤).
- Table `notifications` : `daten` n'est lisible que par `empfaenger_id = auth.uid()` ou par un compte dont le canal est `an` (`20261103120400_perf_notifications_policy.sql:44-52`). Un MA ne lit pas la ligne d'un autre.

## Chiffres

### Diff
- `git diff --numstat prod-hotfix 64eecaaca -- src/legacy/App.jsx` → `4 4`. Les hunks sont aux lignes 13808, 20742, 21120, 21186, ce sont des remplacements purs. `wc -l` donne 22520.
- `src/lib/roles.js` 1901, `src/styles.js` 21440.
- Artefacts (drehbuch, BEWEIS, JOURS-BANC, JOUBAR, ORAKEL, WELT-DUMP, gate-sweep.json, *.kontrolle.json, LIENS-*.json) : `git diff --name-status prod-hotfix 64eecaaca | grep` ne trouve rien. Ils sont identiques à prod-hotfix.
- Rien sous `supabase/` dans le diff. Le diff porte aussi tout le lot notfall-sakra (base 26e4d78de, qui n'est pas dans la prod).

### Bancs (TZ=Europe/Berlin)
| Composition | Code | Résultat |
|---|---|---|
| anrufen + qcm-n1-notfall-sakra + src/modules/notifications + push-kette-notify-tor + push-kette-uhr-pglite @64eecaaca | 1 | 68 fichiers, 703 tests, 1 rouge (r34 ⑤) |
| même liste + qcm-los-n2/notfall-sakra-* @64eecaaca | 1 | 73 fichiers, 763 tests, 1 rouge (r34 ⑤) |
| anrufen + qcm-n1-notfall-sakra, sources de prod-hotfix | 1 | 2 fichiers rouges, 27 rouges / 27 verts (54) |
| r34-glocke-ohne-geste, repository.js de prod-hotfix | 0 | 2/2 |

Tout a été remis (`git checkout 64eecaaca -- src`, status vide).

### anrufHref : 26 formes
```
"0171 1234567"         → tel:+491711234567
"+49 (0)171 1234567"   → tel:+491711234567
"0049 171 1234567"     → tel:+491711234567
"00 49 171 1234567"    → tel:+491711234567
"0171 1234567-12"      → tel:+49171123456712   ✗ extension collée
"0171 ABC 1234567"     → tel:+491711234567     ✗ lettres jetées sans rien dire
"0800-FLOWERS"         → ""
""  / null / undefined → ""
"+33 6 12 34 56 78"    → tel:+33612345678
"123456"               → ""
"1234567"              → tel:+1234567          ✗ zone +1
"tel:+491711234567"    → tel:+491711234567
"0171␣(nbsp)1234567"   → tel:+491711234567
"+49␣171␣123␣4567" (nnbsp/nbsp) → tel:+491711234567
" +49/171-1234567 "    → tel:+491711234567
"++49 171 1234567"     → tel:+491711234567
"+1 212 555 0123"      → tel:+12125550123
"01711234567;ext=9"    → tel:+4917112345679    ✗
"javascript:alert(1)"  → ""
"0" / "00000000" / "+49 0 0 0 0 0 0 0" / "112" → ""
"0900 123456"          → tel:+49900123456
```

### Mutants (anrufen-knoepfe + qcm-n1-notfall-sakra)
| Mutant | Résultat |
|---|---|
| X1 `anrufenErlaubt` laisse passer `ma:` (ma:* / ma:<id> reçoit le numéro) | TUÉ (2 rouges) |
| X2 garde « numéro vide/court » retirée (`return "tel:+"+d`) | TUÉ (8 rouges) |
| X3 nettoyage qui garde les lettres (`[^0-9A-Za-z]`) : `0800-FLOWERS` → `tel:+49800FLOWERS`, `javascript:alert(1)` → `tel:+javascriptalert1` | SURVIT (54/54 verts) |

Aucun mutant ne touche la copie KV (B1) : le banc ne la regarde pas.

### Portes et build
- `node scripts/v10/lauf4/liens.mjs --plan --controle` → 0 (7487 gestes, 4681 liens ouverts)
- `node scripts/v10/lauf4/refus-motif-leer.mjs` → 0 (0 violation)
- `npm run build` → 0, l'arbre reste propre après.
