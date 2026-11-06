# PREUVE T2 — relecture adverse du lot « anrufen », tour 2

Tête relue : `a569f7168` (origin/claude/kind-franklin-29ztsw). Elle est comparée à `64eecaaca` (tour 1) et à `origin/coord/prod-hotfix-3e23` = `c8c924263`.
Patch-id `git diff 64eecaaca a569f7168 | git patch-id --stable` = `b40c04c92eaad54f…`. C'est celui annoncé.
Worktree jetable, node_modules en lien symbolique, aucune base réelle, aucune app ouverte.

## VERDICT : ACCEPTÉ

B1, M1, M2 et M3 du tour 1 sont fermés. Mon mutant X3 est tué. App.jsx ne touche que les lignes 408 et 13808. Les trois appels `maMeldungSenden` ont repris le texte de prod-hotfix. Les bancs, les deux portes et le build passent.
Il reste trois mineurs, qui ne bloquent pas (voir plus bas).

## Les vérifications demandées

### 1. B1 et M3 sont fermés
- `maMeldung.js`, `notfallSakra.js` et `repository.js` sont identiques à la base notfall-sakra `26e4d78de` (diff vide). `anrufenFuer`, `anrufenErlaubt` et `melder` ont disparu.
- `NotificationCenter.jsx` : `AnrufKnoepfe` est retiré. `KontaktOeffnen` (l.157) ne lit que `n.id` (préfixe `ma-meldung:`) et appelle `onOeffnen(n)`, c'est-à-dire `ziel {view:"msgs"}`, la liste des fils. Il ne lit aucun champ du payload, et le fichier ne contient plus ni `anrufHref` ni `n.anrufen`.
- **Sonde S1, à moi.** Le vrai repository en backend KV, avec `sGet` et `sSet` capturés. Les trois arts sont envoyés avec un `melder {name, tel:"0171 9876543"}`, un `anrufen` et un `tel` forgés, et un Sakra trouvé avec `tel:"0160 5554443"`.
  - Résultat : 4 écritures de `state:notifv2`, contenant les ids `dispo:chefin/einsatzleiter/master` et `ma:sak1`.
  - `anrufen` est absent, `9876543` absent, `5554443` absent, la clé `"tel"` absente.
- **Sonde S2.** Une glocke forgée `ma-meldung:forge:dispo:einsatzleiter` part par `sendeAlle` avec `anrufen:[{Chef Müller, 0900 123456}]`, `tel` et `daten.anrufen`.
  - Le repository la stocke telle quelle. C'est attendu : il ne filtre pas les clés inconnues.
  - La cloche entière (`NotificationCenter`) rend « Kontakt öffnen », et ni `tel:`, ni `0900`, ni `Müller`. Le payload forgé n'a aucun effet.

### 2. M2 et le mutant X3
`kontakt.js:39-52` suit la règle stricte : jeu de caractères `[0-9 \s + ( ) / . -]`, un « + » seulement en tête, début par `+`, `00`, `0` ou `^49[1-9]\d{6,12}$`, de 7 à 15 chiffres.

Résultats sur 34 formes (mes 26, plus les 4 demandées, plus 4 autres) :
```
"0171 1234567"         → tel:+491711234567
"+49 (0)171 1234567"   → tel:+491711234567
"0049 171 1234567"     → tel:+491711234567
"00 49 171 1234567"    → tel:+491711234567
"0171 1234567-12"      → tel:+49171123456712   (conforme à la règle : « - » est un séparateur, 14 chiffres ≤ 15 ; voir mineur n1)
"0171 ABC 1234567"     → ""
"0800-FLOWERS"         → ""
"" / null / undefined  → ""
"+33 6 12 34 56 78"    → tel:+33612345678
"123456"               → ""
"1234567"              → ""                    (au tour 1 : tel:+1234567)
"tel:+491711234567"    → ""
"0171␣nbsp␣1234567"    → tel:+491711234567
"+49 nnbsp 171 nbsp …" → tel:+491711234567
" +49/171-1234567 "    → tel:+491711234567
"++49 171 1234567"     → ""
"+1 212 555 0123"      → tel:+12125550123
"01711234567;ext=9"    → ""
"javascript:alert(1)"  → ""
"0" / "00000000" / "+49 0 0 0 0 0 0 0" / "112" → ""
"0900 123456"          → tel:+49900123456
"4917112345678"        → tel:+4917112345678
"49012345"             → ""
"(0171) 1234567"       → ""                    (la règle ne prévoit pas « ( » en tête ; voir n2)
"0171 1234567\n0160 1" → ""
"+"                    → ""
"0171.123.4567"        → tel:+491711234567
"+49 171 1234567 8901" → ""                    (16 chiffres)
"+4917112345678901"    → ""
```

Mutants, joués sur anrufen-knoepfe et qcm-n1-notfall-sakra (79 tests) :

| Mutant | Résultat |
|---|---|
| X3 : le nettoyage garde les lettres (jeu `[0-9A-Za-z:…]`, `z` garde les lettres) | **TUÉ** (2 rouges : `0171 ABC 1234567`, `0800-FLOWERS`) |
| X2 : garde « vide », `[1-9]` et 7–15 chiffres retirée | TUÉ (4 rouges) |
| X1 : `anrufen:[melder]` remis sur TOUTES les glocken (`ma:` compris), avec `melder` réacheminé | TUÉ (2 rouges, dont la valeur `state:notifv2`) |

### 3. App.jsx
- `git diff -U0 prod-hotfix a569f7168 -- src/legacy/App.jsx` donne deux hunks, `@@ -408 +408` (l'import `anrufHref`) et `@@ -13808 +13808`. Numstat `2 2`, et le fichier fait 22520 lignes.
- Les lignes 20742, 21120 et 21186 sont identiques octet pour octet à prod-hotfix (`diff` de la ligne seule). Elles contiennent `{msgId:m.id,text:m.text}`, sans `melder`.
- L.13808 : `anrufHref(selMa.tel)` remplace la règle recopiée du tour 1. Le mineur m1 du tour 1 est fermé.

### 4. r34, portes, build, bancs
- `8525fc9eb` a le même patch-id que `dcc80966e` (`1c20eab30c3a…`). C'est bien le cherry-pick.

| Composition (TZ=Europe/Berlin) | Code | Résultat |
|---|---|---|
| anrufen + qcm-n1-notfall-sakra + src/modules/notifications + push-kette-notify-tor + push-kette-uhr-pglite @a569f7168 | 0 | 68 fichiers, 728 tests, 0 rouge (r34 vert) |
| même liste + qcm-los-n2/notfall-sakra-* + src/modules/{ln,unterkunft,einsatzsteuerung,chat,material,dateien} | 0 | 633 fichiers, 6758 tests, 0 rouge |
| anrufen + qcm-n1-notfall-sakra, sources de prod-hotfix (tests de a569f7168) | 1 | 1 fichier rouge, 49 rouges / 30 verts (79) |

Tout a été remis (`git checkout a569f7168 -- src`, status vide). Les sondes S1 à S3 étaient un fichier temporaire, retiré avant les bancs.

- `node scripts/v10/lauf4/liens.mjs --plan --controle` → 0 (7487 gestes, 4681 liens ouverts)
- `node scripts/v10/lauf4/refus-motif-leer.mjs` → 0 (0 violation)
- `npm run build` → 0, l'arbre reste propre.
- Invariants : roles.js 1901, styles.js 21440. Aucun artefact (drehbuch, BEWEIS, JOURS-BANC, JOUBAR, ORAKEL, WELT-DUMP, gate-sweep.json, *.kontrolle.json, LIENS-*.json) ne diffère de prod-hotfix. Rien sous `supabase/`.

## Constats restants

### Bloquant : aucun. Majeur : aucun.

### MINEUR
- **n1. Une extension passe encore.** `kontakt.js:39-52` : `"0171 1234567-12"` donne `tel:+49171123456712`. La règle M2 est respectée (« - » est un séparateur, 14 chiffres ≤ 15), mais on compose un autre numéro. Un plafond national `+49` à 13 chiffres le fermerait.
- **n2. Une forme courante est refusée.** `"(0171) 1234567"` donne `""`. C'est conforme à la règle (début `+`, `00`, `0`), mais c'est une forme fréquente : le numéro reste affiché, sans bouton.
- **n3. Les commentaires sont périmés.** `ContactActions.jsx:33` dit encore « anrufHref (normTel + « + ») ». Cosmétique.
- Note. `repository.sendeAlle` stocke toujours les clés inconnues d'un payload forgé (S2). Ce n'est plus un risque : aucun écran ne les lit. C'est en dehors du périmètre du lot.
