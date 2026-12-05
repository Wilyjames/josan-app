# Relecture C-bis — M40-RCB (05.12.2026, ~03:00–04:10Z)

Objet : `m10/c-integration-1204`, delta **a7d700c21f → dc82df61bc** (4 commits M40-CB : 425fe329f4 merge prod 36f731e830, fe96c9bc60 R1,
11015c80da R2, dc82df61bc empreintes AUS). Relectrice indépendante : n'a écrit ni C, ni sa relecture, ni C-bis. Rien corrigé, rien posé.
Textes lus : MISSION-RCB, MISSION-CB (mission 16), décisions M10 92–94, 106, 109, C/relecture-c.md (R1, R2), section « C-bis » de
C/integration.md, POSE-DEUX-COMPTES-1204.md §5, sonde travail/M40/CB/.

## Verdict : **CODE GO** sur dc82df61bc (remarques RCB-1 à RCB-5, aucune bloquante) — **verdict final : CODE GO sur e723c40373** (addendum en fin de fichier)

Le commit de la décision 119 (D-C2-3 ④ `it.fails` → `it`, par M40-R17) n'était pas sur la branche à la fin de la relecture
(ls-remote : dc82df61bc). Il sera relu en addendum ci-dessous dès que M40 transmet la nouvelle tête (RCB-5).

## 1. Fusion 425fe329f4 — conforme
- Vrai merge (parents a7d700c21f, 36f731e830), base de fusion 24e94a47d2.
- Seul fichier touché des deux côtés et en conflit : `LnVersandSchirm.jsx` (Verlauf, l. 332) ; `lnVersandDaten.js` fusionné automatiquement.
  Ligne d'erreur = version M12 (`lnv-meldung` / `lnv-meldung-t`) ; hint M12 `pa2-hinweis` gardé ; `<label>` « Text für diesen Versand » de C
  gardé, sous `textAn` (`ln:versand_text_1204`), inchangé.
- Preuve mécanique : les lignes +/− de `git diff 36f731e830 425fe329f4` sur ces 2 fichiers sont **identiques** à celles de
  `git diff 24e94a47d2 a7d700c21f` (C n'apporte que ses lignes, M12 ne perd rien).
- Les 35 autres fichiers du train 18 (M11, M12, M13, lnb-projekte) : **tête = prod à l'octet** (0 écart). Les fichiers C seuls : le merge ne les
  altère pas (0 écart avec a7d700c21f).
- Intouchables = prod à l'octet : `src/lib/roles.js`, `src/styles.js`, `src/legacy/App.jsx`, `src/AuthGate.jsx` ; aucun .css ni Istzeit dans le
  delta. Les 3 commits suivants ne touchent que des fichiers C ou neufs (docs/schalter, edge ln-mail, `lnMailRegeln1204.js`, bancs C).

## 2. R1 fe96c9bc60 — conforme
`ln:mail_verlauf_1204` et `ln:nummer_geburt_rolle_1204` sont dans ETAT-CIBLE.json (prod/staging null, valeur_ein « an », fiche, migration) et
dans ETAT-CIBLE.md. **t12-etat-cible 6/6 en UTC et en Berlin.**

## 3. R2 11015c80da — conforme
- Les 5 défauts sont sous `r1204.mailRegeln` (seul « an » allume) : D-C3-1 (`kern.js` : `g = mailRegeln ? global : {}`), D-C3-2 (bloc cloche/retrait),
  D-C3-3 (cloche jeton), D-C3-4 (lecture + `continue`), D-C3-7 (`!mailRegeln || …`). Lecture ligne à ligne contre 36f731e830 : sous AUS, chaque
  chemin = la prod (D-C3-1 : `einst.x || undefined` ≡ `einst.x` pour `absenderWaehlen`, qui passe par `txt()` ; D-C3-7 : appel RPC inconditionnel
  comme la prod).
- Formes d'AUS : absente, « aus », invalide (« true », "") jouées par le banc ; erreur de lecture : voir RCB-2 (équivalente par construction).
- Banc neuf `offenbach-mail-1204-regeln-aus-pglite` : il charge réellement l'edge de la prod nue (`git show 36f731e830:` index.ts + kern.js,
  vérifie l'absence de `regeln1204` et l'égalité à l'octet des 3 modules partagés), sur le même PGlite, avec **toutes les autres clés de C à AUS**
  dans le décor ; trace comparée (réponses, Graph, cloches, journal, adresses, RPC) ; contre-épreuve « an ». 7/7 UTC et Berlin.
- **Ma mutation** (indépendante de celle de M40-CB, qui visait D-C3-7) : garde D-C3-1 retirée dans `kern.js` + garde D-C3-4 forcée dans `index.ts`,
  dans un worktree jetable → **exactement ces 2 cas rougissent** (2 échecs / 7, UTC et Berlin).
- Bancs C3 sous AN : les 6 cas D-C3-1/2/3/4/7 ne gagnent qu'une ligne `await regelnAn()` (aucune assertion retirée ni changée) et passent ;
  restent rouges les seuls rouges voulus D-C3-5, -6, -10.
- Pas de ligne .json : confirmé, t12 ② exige `ETAT-CIBLE.json` **égal** à l'inventaire des gardes lues par une migration (`toEqual(inventar())`) ;
  une clé lue par l'edge seule le rougirait. Fiche `docs/schalter/ln-mail-regeln-1204.md` présente (AUS, AN, contrôle, Rückweg).

## 4. Empreintes AUS dc82df61bc — preuve D15 reproduite
Sonde `travail/M40/CB/sonde-d15.test.jsx` (décor identique aux bancs, vérifié ligne à ligne) jouée par moi dans un worktree de la **prod nue
36f731e830** et de la tête, en UTC et en Berlin : 4 sorties **identiques à l'octet** (même md5 de fichier), 24 rendus (2 bancs × 4 formes × 3 cas),
**prod = tête**, et chaque md5 = la nouvelle empreinte du fixture (les 6 md5 et tailles du rapport C-bis confirmés). Aucune empreinte recopiée
sans preuve. Les bancs ne changent qu'en commentaire. Empreintes spur/text 14/14 UTC et Berlin.

## 5. Le rouge non voulu D-C2-3 ④ — cause = la prod, confirmée (précision : RCB-1)
Chromium C2 sur la tête : 40/42, seul D-C2-3 ④ « Expect test to fail », à 1280 et à 390, UTC = Berlin. Contre-épreuves sur la tête (worktree jetable, UTC) :
| variante | C2 |
|---|---|
| tête telle quelle | 40/42, D-C2-3 ④ rouge ×2 |
| `src/lib/roles.js` d'avant le train 18 seul | 40/42 (inchangé) |
| roles.js d'avant + migration 20261204400000 retirée | 42/42 (D-C2-3 ④ redevient échec attendu) |
| migration 20261204400000 retirée seule (roles.js = prod) | **42/42** |
→ C-bis n'y est pour rien (ses commits ne touchent ni roles.js ni la migration). Je n'ai rien changé.

## 6. Contrôles généraux — conformes
- Delta hors merge : aucun `it.fails` / `skip` / borne touché ; les seules lignes retirées dans des bancs sont les anciens md5 et le bloc déplacé dans
  `edgeQuelle()` (même contrôle des 3 imports, comportement par défaut inchangé). 0 lookbehind ajouté. 0 secret, 0 nom de personne,
  0 donnée de paie (adresses @example.com).
- Build (`vite build`) sortie 0, **140 assets**. Manifeste `db-manifest vergleich` : **0 écart** (2 551 acceptés). eslint : 0 sur les fichiers de C-bis
  (voir RCB-3).

## Bancs rejoués (tête dc82df61bc, `--maxWorkers=1`, un lourd à la fois sous `flock /tmp/banc.lock`)
| banc | UTC | Europe/Berlin |
|---|---|---|
| `src/modules/projekte` entier (155 fichiers) | 1 280 verts + **10 rouges voulus** | idem, **mêmes noms** |
| (dont) banc neuf R2 | 7/7 | 7/7 |
| (dont) empreintes ln-versand-spur/text AUS | 14/14 | 14/14 |
| Offenbach hors projekte (24 fichiers) | 245/245 | 245/245 |
| `src/lib/dokument` | 587/587 | 587/587 |
| t12-etat-cible | 6/6 | 6/6 |
| Chromium C2 | 40/42 (D-C2-3 ④ ×2, §5) | 40/42, idem |
Les 10 rouges voulus : C4 D1, D2b, D5, D6a, D6b ; C3 D-C3-5, D-C3-6, D-C3-8 ×2, D-C3-10.

## Remarques
- **RCB-1 (précision, pour M10/M3 et le commentaire de la décision 119)** : D-C2-3 ④ passe à cause de la **migration 20261204400000**
  (`ansicht.projekte` pour ln_manager) ; elle suffit à elle seule, et roles.js seul ne change rien dans ce banc. Le rapport C-bis dit « migration + roles.js » :
  c'est vrai pour lnb-projekte, mais c'est la migration qui décide. Citer b00df8f9fd reste juste (il la contient).
- **RCB-2 (non bloquante)** : la 4e forme jouée est "" ; « erreur de lecture » n'est pas jouée. Équivalente par construction : `schalterLesen` ignore
  l'erreur et rend `{}` → `ln:mail_ms_1203` ≠ « an » → réponse « aus » avant toute règle, comme `schalterAn` de la prod. Elle pourrait être ajoutée
  au banc plus tard, sans urgence.
- **RCB-3 (hors C, pour M3)** : `eslint` sur tout le delta a7d700c21f → tête donne 2 erreurs, dans deux fichiers de la **prod** arrivés par la fusion,
  identiques à 36f731e830 : `src/__tests__/m13-ln-format-1204/ln-format-browser.test.js:272` (no-misleading-character-class) et
  `src/__tests__/sim5-teamleiter-nur-lesen.test.js:51` (no-unused-vars). Ce ne sont pas des défauts de C-bis.
- **RCB-4 (info)** : `kontext()` lit `zustaendig` et `vertretung` de « Standard » sans clé. C'est sans effet sous AUS (le noyau ignore `global` pour l'Absender),
  et c'est couvert par le banc AUS = prod (D-C3-1).
- **RCB-5 (suite)** : le commit de la décision 119 sera relu en addendum (seul D-C2-3 ④ change, les 6 autres restent `it.fails`).

## Addendum décision 119 (RCB-5) — tête e723c40373 : **CODE GO**
- ls-remote : `m10/c-integration-1204` = e723c40373. Un seul commit sur dc82df61bc, auteur `M40-R17 <m40@bus>`, sans attribution ; 1 fichier,
  `offenbach-circuit-1204-browser.test.js`, +4/−1.
- La seule ligne changée : `defaut("DEFAUT D-C2-3 · ④ …"` → `it(…)`, dans la boucle `BREITEN` (donc 390 ET 1280). Le corps et les 2 assertions sont inchangés.
  Le commentaire cite la décision 119, b00df8f9fd, 20261204400000 + roles.js et la précision de RCB-1 (la migration seule le fait passer).
- `const defaut = C2_ROUGE ? it : it.fails` est inchangé ; il reste **6** `defaut("DEFAUT …")` (D-C2-4, -1, -5, -6, -7, -2), donc 12 échecs attendus.
- Code de l'app et edge : 0 écart avec dc82df61bc (seul ce banc change), donc les autres bancs de la relecture restent valables pour cette tête.
- Chromium C2 sur e723c40373 (`--maxWorkers=1`, flock) : **42/42 en UTC ET en Europe/Berlin** = 30 `it` verts + 12 `it.fails` attendus, 0 rouge.
  Le rouge non voulu D-C2-3 ④ a disparu.
- Durcissement, aucune assertion affaiblie, aucun autre `it.fails` touché. RCB-5 est fermée.
