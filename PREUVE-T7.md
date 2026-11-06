# Relecture adverse ma-erreichbarkeit — tour 7 (cb83d208b)

| tête | verdict |
|---|---|
| **cb83d208b** (tour 7, au-dessus de 37575e946) | **REJETÉ** : un Majeur (MJ1', reste de MJ1), 7 Mineurs |

Cadre :
- Lot `origin/coord/ma-erreichbarkeit`.
- Worktree jetable, pglite seulement, données inventées.
- Ni prod ni staging. Aucune branche de lot modifiée.

## Identité
- cb83d208b est en avance rapide sur 37575e946 (`merge-base --is-ancestor`).
- `git diff-tree -p 37575e946 cb83d208b | git patch-id --stable` donne `ede226a6514492612ae9010740b3038c3e891158`, **conforme** à l'annonce (`ede226a651449261…`).
- `git merge-tree --write-tree 78c7a3e0d origin/coord/ma-erreichbarkeit` donne `79456f7c909cc6dfef76e1d7c1e9a049791898b6` avec exit 0, **sans conflit**.

---

## Ce qui tient

- **MJ1, scénario annoncé** (sonde A, semaine normale et semaine à cheval) :
  - envois `[["John Doe"],[],[]]` ;
  - clés `john doe` et `jon doe` ;
  - `zuSenden=[]` ;
  - l'orpheline est marquée `ohneAkte` dans la grille ;
  - `waPersonGesendet("Jon Doe")` vaut false, et la ligne WhatsApp affiche « nicht zustellbar (ohne Akte) ».
  - Sur 37575e946, la sonde rend toujours `[["John Doe"],["John Doe"],["John Doe"]]`.
- **Une cellule sans maId mais avec une fiche à son nom bloque toujours.** C'est le banc du lot, et le mutant N2 est tué.
- **Aucune cellule « ohne Akte » à tort par la normalisation** (sonde E). On compare `zelleHatEmpfaenger` à `planSendenLage().mitFiche` sur des cellules sans maId :
  - `José Díaz` / fiche `José Díaz` : avec destinataire des deux côtés ;
  - `José Díaz` / `Jose Diaz` : orpheline des deux côtés, car les accents sont discriminants partout ;
  - `Jon Doe`, `jon doe`, `" Jon  Doe "` / `Jon Doe` : avec destinataire des deux côtés ;
  - `Jon​Doe` : orpheline des deux côtés.
  - Une fiche désactivée est vue de la même façon par `maByName` et `ficheFuer`, qui ne lisent que `sd.mitarbeiter`.
- **Fuzz B1'/MJ1** (sonde F, 1999 mondes, 7767 destinataires, maId aléatoires dont `ma-alt` sans fiche, fiches tirées au hasard, vivier de noms piège avec NBSP).
  - **Oracle indépendant** : une cellule est *livrable* si un nom de `mitFiche` porte le même nom qu'elle.
  - Faux positif réel, c'est-à-dire une clé écrite alors qu'une cellule livrable de ce nom est hors du texte : **0 en wa.me** (7690 clés), **0 en in-app** (7113 clés, 3 clics).
  - Avec la mesure brute du T6 (toute cellule), on compte 0 en wa.me et 250 en in-app. Ce sont les orphelines, par dessein.
- **e) Équivalence SQL / deckung.js** (sonde SQL, 56 cas) :
  - les **35 cas du T6 sont tous identiques**, y compris les 3 divergences d'alors (`bis 2026-11-31`, `von 2026-02-30`, NBSP) ;
  - sur les 21 cas nouveaux, 19 sont identiques (NBSP seul, en tête, U+202F, U+FEFF, tabulation dans le nom, U+200B, `2026-13-01`, `2026/11/09`, `2026-11-9`, `kaputt`, `bis 0`/`false`, freigabe `1`/`[]`, id `"0"`, maId numérique) ;
  - les 2 restants divergent, voir m3 ;
  - une lecture n'écrit rien dans event_log (`{"vor":0,"nach":0}`).
- **f) `namens_schluessel` est inchangé.** Le banc du lot le vérifie, et la sonde SQL voit `bestaetigung_name_norm` non exécutable par anon ni par authenticated.
- **b) sitzung-tot.js : le comportement est inchangé pour les autres appelants.**
  - Le seul ajout est `meldungen += 1`, avant le `return` anticipé.
  - Séquence (sonde G2) : rendus `[true,false,true,false]`, 2 refresh, `sitzungErzwungen` vrai. C'est identique à 37575e946.
  - `sitzungTotMeldungen` n'a qu'un lecteur : `urlaubFreigabenLesen.js`. Les appelants de `sitzungTotMelden` (storage.js:491/539/864/1499/1500/1556/2817, AuthGate.jsx:607, backendFlag.js:68) ne lisent pas le compteur.
  - Le compteur est global. Un 401 d'une autre requête pendant la lecture la rend « fehler » (sonde G3). C'est conservateur et acceptable.
  - **Un 401 pendant la grâce rend « fehler »** et l'inscrit au registre (sonde G1, ancienne F2 du T6 : `{"stand":"fehler","garde":false,"registre":true}`).
- **g) `erinnerungFuer`** rattache par la fiche au nom (banc du lot ; le mutant N11 est tué).
- **audit-schirm-rendu ⑨ : la déclaration est légitime.**
  - `ErinnerungVermerk` rend `null` quand `erinnerungText(eintrag)` est vide, c'est-à-dire sans cloche lue. Il peint quand on le nourrit (`lot-letzte-erinnerung-anzeige`).
  - **⑨ était déjà ROUGE sur 37575e946.** Diff du rendu attendu : `+ "bestaetigung/ErinnerungVermerk"`, 58 écrans contre 57.
  - PREUVE-T6 l'a manqué, faute de jouer cette suite : c'est à mettre au compte du relecteur.
  - Sur cb83d208b, la suite fait 254/254. C'est une réparation, pas un affaiblissement : une entrée et sa raison, posées sur la ligne d'une voisine.
- **App.jsx : 22520 lignes.** Contre 37575e946 : 6+/6−, six remplacements purs d'une ligne en **74, 12874, 12973, 13024, 13083 et 13087**.
  - Les lignes 12874, 12973 et 13083 ne sont « nouvelles » que par rapport à la liste du RENDU 10. Elles étaient **déjà tenues par le lot** depuis le tour 5 (458f3af59), et le tour 7 les remplace à nouveau.
  - Contre la base d61b5c158, l'ensemble des hunks est **identique** à celui de 37575e946 : 26 hunks, 28+/28−, aucune ligne nouvelle touchée.
  - La ligne 12830 n'est pas touchée par ce tour. `curSent` perd `!!cur&&`, mais `waPersonGesendet` rend `!!name && …` : c'est équivalent.
- **Invariants.**
  - `src/lib/roles.js` fait 1901 lignes et `src/styles.js` 21440.
  - `git diff 37575e946 cb83d208b -- src/diagnose src/lib/roles.js src/styles.js docs/AUTOPILOT/V10/VT2609-RZ-master-gate-sweep.json` est vide. `git diff d61b5c158 cb83d208b -- src/diagnose docs/AUTOPILOT/V10` est vide aussi.
  - La migration 20261106150200 est corrigée sur place. Elle n'est citée que par le tableau, les bancs et `erinnerungenWoche.js` : aucun artefact « posé ».

---

## Majeur

**MJ1' : une cellule « ohne Akte » dont le maId pointe une fiche absente bloque encore la clé. Le clic renvoie le plan à la même personne à chaque fois.**

Fichiers :
- `src/modules/einsatzsteuerung/planSenden.js:308-312` (`zelleHatEmpfaenger`, ligne 310 : `if (e.maId && String(e.maId).trim()) return true;`) ;
- son usage en `planSenden.js:320` ;
- effets en `planSenden.js:207-208`, où la cellule n'est ni « ohneAkte » ni marquée.

Scénario (sonde B, rejouée sur les deux semaines) :
- ma-7 a pour fiche « John Doe ». Il a « Jon Doe » le lundi et « John Doe » le mardi.
- Le mercredi, une cellule « Jon Doe » porte le maId `ma-alt`. Cette fiche n'est plus dans `stammdaten.mitarbeiter` : personne partie ou fiche supprimée. Le S15 de `lib/lohn.js` rappelle que les partis restent dans les Einsätze.
- La Lage elle-même la classe « ohne Akte » (`ohneAkte:["Jon Doe"]`).
- 3 clics donnent `envois=[["John Doe"],["John Doe"],["John Doe"]]`. Les clés se limitent à `john doe`, et `zuSenden=["John Doe"]` ne se solde jamais.
- La grille marque le lundi de John Doe **et** la cellule orpheline « neu », jamais « ohneAkte ».
- Le wa.me vers John Doe n'écrit que `john doe`, et la ligne dit `inApp`, à tort, car l'in-app ne solde pas non plus.

Mesure (fuzz F, 1999 mondes) :

| tête | mondes qui renvoient aux clics 2 **et** 3 | dont mondes avec un maId sans fiche |
|---|---|---|
| 37575e946 | 551 | 511 |
| cb83d208b | **358** | **358** (100 %) |
| cb83d208b, variante sans maId orphelin (1998 mondes) | 0 | — |
| 37575e946, variante sans maId orphelin | 357 | — |

Le tour 7 corrige donc le sous-cas « sans maId » et lui seul. La classe MJ1 (« une cellule qui ne peut partir vers personne bloque une clé partagée ») reste ouverte pour un maId qui ne résout aucune fiche. L'annonce « une cellule ohne Akte ne bloque plus la clé » est fausse pour une cellule que l'écran appelle lui-même « ohne Akte ».

Piste : `zelleHatEmpfaenger` doit suivre la même résolution que `ficheFuer`, qui passe par le maId *résolu dans stammdaten*, puis par le nom. La seule présence d'un maId ne suffit pas.

---

## Mineurs

- **m1 : l'orpheline qui reçoit une Akte entre deux clics passe pour « gesendet » sans avoir rien reçu** (sonde C).
  - Le clic 1 envoie à John Doe et écrit `jon doe` : l'orpheline ne bloque plus.
  - On crée ensuite la fiche ma-9 « Jon Doe ». Résultat : `mitFiche=["John Doe","Jon Doe"]`, `zuSenden=[]`, clic 2 → `[]`, aucune marque dans la grille, `waPersonGesendet("Jon Doe")=true`, `schichtFreigegeben(ma-9)=true`.
  - ma-9 ne reçoit jamais son plan, et l'écran dit que tout est parti.
  - C'est le prix direct de la décision MJ1 : la clé partagée est écrite pendant que la cellule n'a pas de destinataire. Ce prix n'est déclaré ni dans le code ni à l'écran.
  - Il faut le déclarer, ou invalider la clé quand une cellule « ohne Akte » obtient un destinataire.
  - Il faut une collision de noms (le nom de cellule d'une autre personne), comme pour MJ1.
- **m2 : « nicht zustellbar (ohne Akte) » sur une cellule livrée** (sonde D ; fuzz : 602 cellules, 656 dans la variante).
  - Scénario : ma-7 a pour fiche « John Doe » et une seule cellule « Jon Doe » + ma-7, sans canon. Une autre cellule « Jon Doe » n'a pas de maId.
  - `ficheFuer("Jon Doe")` trouve ma-7 par le maId de la cellule sœur. Le texte de « Jon Doe » porte donc les 2 cellules : `imText=2`, et l'envoi part.
  - `zelleHatEmpfaenger` ne connaît pas ce chemin. La grille (`planSenden.js:207`) peint pourtant la puce rouge « 📵 nicht zustellbar (ohne Akte) » sur une Schicht livrée.
  - Même racine que MJ1' : l'oracle local diverge de `ficheFuer`.
- **m3 : SQL / deckung.js, deux divergences de bord et une collation non tenue.**
  - `mitarbeiterId: "\tm7"` donne `sql:[]` et `js:[lundi, mardi]`. `von: " 2026-11-09"` donne le même écart.
  - Cause : `btrim` (espaces ASCII) à la migration l.87, l.102 et l.179, contre `String.trim()` (tout blanc Unicode) dans `deckung.js:29`.
  - Par ailleurs, `o.iso between a.von and a.bis` (l.185-186) compare du texte **sans `collate "C"`**.
  - L'équivalence n'est prouvée que sous la collation de pglite (`datcollate=C`, mesurée par la sonde). JS compare par unités de code.
  - La maison pose déjà `collate "C"` pour cette raison (20261105050000, `objekt.js#vgl`). Sous une collation de prod autre que C, des dates non ISO (`2026/11/09`…) peuvent se classer autrement.
- **m4 : mutants que les bancs du lot laissent vivre.**
  - **N9** : `abwesenheitsLeser` sans `sitzungsLesung` survit (138/138).
  - **N10** : `abgelehntLeser` sans `sitzungsLesung` survit (138/138).
  - Le banc m3 éprouve `sitzungsLesung` isolément, pas son branchement à `planSenden.js:489` et `:502`. Le câblage est présent à la lecture du code, mais rien ne le fige.
  - **S9** : `bestaetigung_name_norm` ôté côté **cellule** (`zk`, l.181) survit au banc du lot et à la sonde. Aucun cas ne porte de NBSP dans le nom de cellule.
  - MU1, MU3 et S5 sont **bien tués**, ce qui confirme d) (détail ci-dessous).
- **m5 : banc de coût instable.** `lot-d4-abwesenheit-letzte-pglite.test.js:272` (`< 300 ms`) a rougi une fois sur la suite complète en parallèle (18 fichiers, 1 ✗ sur 449). Isolé, il est vert 2 fois sur 2.
- **m6 : ESLint.** « h) ESLint 0 » ne vaut qu'en excluant App.jsx. Sur les fichiers touchés, il reste 1 erreur : `curKey` non utilisé, `App.jsx:12873`. Elle est **préexistante** (d61b5c158), donc pas imputable au lot. Les `process` no-undef sont réglés par `/* global process */`.
- **m7 : PREUVE-T6 a manqué que ⑨ était rouge sur 37575e946.** Le tour 7 le répare légitimement (voir plus haut).

---

## Bancs, portes, build (cb83d208b, code nu, sondes retirées)
```
vitest src/__tests__/ma-erreichbarkeit + audit-schirm-rendu : 18 fichiers, 448/449 (1 ✗ = coût < 300 ms sous charge, vert isolé 2/2)
audit-schirm-rendu.test.js                    : 254/254 (sur 37575e946 : ⑨ ✗)
bancs tour 7 sur le code de 37575e946          : tour7 17 ✗ / 23, lot-d4 5 ✗ / 30  → 22 ✗ (annoncé 22)
node scripts/v10/lauf4/liens.mjs --plan --controle ; echo $?   : 0 (7487 gestes, 4679 liens, « Rien à relancer »)
node scripts/v10/lauf4/refus-motif-leer.mjs ; echo $?          : 0 (0 violation sur 7487 gestes)
npm run build                                  : 0
eslint (fichiers .js/.jsx touchés)             : 1 erreur = curKey App.jsx:12873 (préexistante)
git merge-tree --write-tree 78c7a3e0d origin/coord/ma-erreichbarkeit : 79456f7c9…, exit 0
```

## Mutants (cb83d208b)

| mutant | cible | banc du lot (JS 138 / lot-d4 30) | sonde T7 |
|---|---|---|---|
| MU1 | `draussen` sur `e.name` | tué (4) | tué (1) |
| MU3 | garde lu avant la lecture | tué (1) | survit |
| N1 | saut `zelleHatEmpfaenger` ôté (MJ1 revient) | tué (6) | tué (2) |
| N2 | `zelleHatEmpfaenger` toujours faux sans maId | tué (4) | tué (2) |
| N3 | maId ignoré dans `zelleHatEmpfaenger` | tué (9) | survit |
| N4 | in-app sans stammdaten (pas de saut) | tué (4) | tué (2) |
| N5 | `waPersonGesendet` sans `personHatEmpfaenger` | tué (2) | survit |
| N6 | grille sans marque `ohneAkte` | tué (2) | survit |
| N7 | compteur `meldungen` ôté | tué (2) | tué (1) |
| N8 | compteur non lu dans `lesungMitStand` | tué (1) | tué (1) |
| N9 | `state:antraege` sans `sitzungsLesung` | **survit** | survit |
| N10 | `state:conf2` sans `sitzungsLesung` | **survit** | survit |
| N11 | `erinnerungFuer` sans le nom | tué (1) | survit |
| N12 | `waSendeHinweis` sans `inApp` | tué (2) | survit |
| S5 | nom même avec `mitarbeiterId` | tué (1) | tué (5 divergences) |
| S7 | `where a.gueltig` remis | tué (3) | tué (6) |
| S8 | `bestaetigung_name_norm` ôté côté antrag | tué (2) | tué (7) |
| S9 | `bestaetigung_name_norm` ôté côté cellule | **survit** | survit (2 = celles de m3) |

Le banc du lot tue **15 mutants sur 18**.

## Sorties brutes (extraits)
```
PROBE7 A {"envois":[["John Doe"],[],[]],"keys":["…_john doe","…_jon doe"],"zuSenden":[],"marke":[["…_0_2_1","ohneAkte"]]}
   (37575e946) {"envois":[["John Doe"],["John Doe"],["John Doe"]],"keys":["…_john doe"],"zuSenden":["John Doe"]}
PROBE7 B {"envois":[["John Doe"],["John Doe"],["John Doe"]],"keys":["…_john doe"],"zuSenden":["John Doe"],"ohneAkte":["Jon Doe"],
          "marke":[["…_0_0_0","neu"],["…_0_2_1","neu"]],"hinweisJon":"inApp","waJohn":["…_john doe"]}
PROBE7 C {"clic1":["John Doe"],"keys1":["…_john doe","…_jon doe"],"mitFiche2":["John Doe","Jon Doe"],"zuSenden2":[],"clic2":[],"marke2":[],
          "waJonGesendet":true,"freigegebenMa9":true}
PROBE7 D {"envoyes":["Jon Doe"],"imText":2,"marke":[["…_0_2_1","ohneAkte"]]}
PROBE7 F {"welten":1999,"nNames":7767,"keysWa":7690,"keysApp":7113,"fpWaT6":0,"fpWaReel":0,"fpAppT6":250,"fpAppReel":0,
          "mj1":358,"mj1Clic3":358,"mj1Dangling":358,"labelFaux":602,"orphNonDites":1459}
   (DANGLING=0) {"welten":1998,…,"fpWaReel":0,"fpAppReel":0,"mj1":0,"labelFaux":656,"orphNonDites":0}
   (37575e946)  {"welten":1999,…,"mj1":551,"mj1Dangling":511} ; (37575e946, DANGLING=0) {"mj1":357}
PROBE7 G1 {"stand":"fehler","garde":false,"registre":true,"zaehler":[1,2]}
PROBE7 G2 {"seq":[true,false,true,false],"refresh":2,"erzwungen":true}
PROBE7 G3 {"stand":"fehler","freigaben":null}
PROBE7SQL divergences [{"name":"T7 maId tabulation","sql":[],"js":["2026-11-09|Jon Doe","2026-11-10|John Doe"]},
                       {"name":"T7 von NBSP","sql":[],"js":["2026-11-09|Jon Doe","2026-11-10|John Doe"]}]
PROBE7SQL collation [{"datcollate":"C","datctype":"C.UTF-8"}]
```

Fichiers sous `sondes/` :
- les sondes `zz-probe-t7.test.jsx` (variables d'environnement : `WELTEN` pour le nombre de mondes, `DANGLING=0` pour la variante sans maId orphelin) et `zz-probe-t7-sql-pglite.test.js` (les 35 cas du T6 et 21 cas T7) ;
- les mutants `mut7.py`, à appliquer avec `python3 sondes/mut7.py <worktree> <id>` ;
- le script `run-mut.sh`.

Chaque sonde se place dans `src/__tests__/ma-erreichbarkeit/`.
