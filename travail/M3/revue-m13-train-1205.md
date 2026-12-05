# Revue indépendante M40-RV — m13/train-1205 @3d2914e44b (05.12, 11:02Z)

Relectrice : M40-RV. Je n'ai écrit aucun de ces lots. Je n'ai rien posé et n'ai touché ni main ni la prod. Je n'ai lu aucune donnée de paie.
Tête relue : **3d2914e44b**, c'est-à-dire d0eda0d6e7 plus le réépinglage. Je l'ai relue sur ordre de M3 à 10:39Z. L'assistent-train n'est pas relu ici.
Base : prod du journal **9e6fed5808** (train19, CMP-PAIE-1122, entrée de 09:59:10Z).

## VERDICT : **GO** (code et bancs), avec 3 remarques pour M3 (R1 à arbitrer, R2 à confirmer, R3 sans effet)

## 1. Preuve 137 — GO
- **A.** 9e6fed5808 est un ancêtre de 3d2914e44b (merge d0eda0d6e7). Il n'y a aucun rebase : l'historique ne contient que des merges, plus 83a786730e (revert) et 3d2914e44b.
  Le merge d'assistent-format (61c3687689) est annulé à l'octet : l'arbre de 83a786730e est identique à celui de d1e9e149c1 (diff vide).
- **B.** Recouvrement entre le delta de la prod (afd5b1e51c..9e6fed5808, 15 fichiers) et le lot (9e6fed5808..3d2914e44b, 31 fichiers) :
  - un seul fichier commun, `tagesbericht/__tests__/vertretung-pglite.test.js` : la liste NACH est fusionnée par union triée (+20261205100000), sans aucune assertion touchée ;
  - aucune fonction SQL commune, aucune clé neuve.
- **C.** Le lot apporte les fichiers SQL des lots 29 et 32 (20261205100700 et 100800, avec leurs inverses), déjà posés en base prod. Ils sont identiques à l'octet à ceux de 0c3bbd76e0 (diff vide). md5 des corps tirés des fichiers :
  - `netz_steuerung_anwenden` : base (inverse) **156496a084a7d27457c32b07634454af**, nouveau **042bce05144b4039ddcd5b84a20ae7e3**. Ce sont les valeurs du journal de 09:10:38Z ;
  - `netz_steuerung_zurueck` : base (inverse) **a12202a243be2852f22760a6cb57582b**, égale au corps de 20261202000520. Nouveau corps : 3d2796cfe43f703b0286ec0d2a165a5c ;
  - `netz_zurueck_garde_an` est neuve (cdaef8be…). Elle est acceptée au manifeste : +2 entrées sous 20261205100700, du lot 29.
  - Le lot n'ajoute aucune autre fonction SQL. Aucune migration nouvelle n'est à poser.

## 2. Intouchables — GO (voir R1)
- **App.jsx**, diff 9e6fed5808..3d2914e44b : seules les lignes 115, 5218 et 5683 changent, une ligne chacune (-1/+1).
  - l.115 : `import { vorwarnQuellen }`, sur la même ligne ;
  - l.5218 : `...vorwarnQuellen({drole})` en 3ᵉ argument de `bandMitVorwarnen` ;
  - l.5683 : `...vorwarnQuellen({drole})` dans `vorwarnZeilen`. Rien d'autre.
- `vorwarnQuellen.js` : si `josan.vorwarnen` est AUS, ou si le profil n'est pas visé (Rückstand : qm / chefin / verwaltung), il ne lit rien, ne demande rien, et rend `{kennzahlenQuellen:null, anomalie:null, wachen:null}`. AUS ne change donc rien à l'écran.
  - Sous AN, il fait une seule lecture du registre NK (même lecture que l'écran Abweichungen), sans aucune écriture et sans aucune donnée de paie.
- Fichiers non touchés : styles.js, roles.js, AuthGate.jsx, src/lib/lohn.js. Aucun calcul de paie touché.
- **R1 (à arbitrer par M3)** : `src/styles/qualitaet.js` (l'agrégateur du CSS) est touché par ea13800001 (TODO V1–V4), sur 2 lignes : l'import et la concaténation de `TODO_MODUL_CSS`.
  - Les règles neuves (`styles/todoModul.js`) sont limitées à `.kf-lt[data-anker="todos"]`. Elles n'utilisent que des jetons (aucun hex, aucun !important).
  - C'est le même branchement que celui du format Projekte de M11 (cf65dcc511, déjà en prod). Aucune règle commune existante n'est changée.
  - Le rapport de M13 ne le mentionne pas. Je le classe comme non bloquant, mais c'est ton périmètre.

## 3. Réépinglage _patchStand.js — GO (voir R3)
- 3d2914e44b ne change qu'une ligne, `app.basisSha256` : 2fe01e07… → **ca1f37a2c4104b29c54564e4613c32f943b163da7676c330f503b464525fbb2f**. `nr` reste 22520 ; entete et gate ne sont pas touchés.
- J'ai reconstruit la base d'hier avec `patchStand()` sur les deux arbres :
  - sur la prod 9e6fed5808 : état « gesetzt », 0 fehler, 22520 lignes, sha 2fe01e07… ;
  - sur la tête 3d2914e44b : état « gesetzt », 0 fehler, 22520 lignes, sha ca1f37a2… ;
  - `diff` ne montre que **115c115, 5218c5218, 5683c5683**.
- `tb-ersatz-bericht-tag` seul : **28/28 en UTC et 28/28 à Berlin**.
- **R3 (sans effet)** : la ligne réépinglée porte en plus un commentaire de fin, `// josan-vorwarnen (05.12, GO M3) : l.115, 5218, 5683`. Les précédents (par exemple 151c3a7ac7) n'en ajoutaient pas. Aucune valeur d'autre champ ne change.

## 4. Bancs rejoués par moi sur 3d2914e44b (un fichier à la fois, --maxWorkers=1, UTC puis TZ=Europe/Berlin) — GO

| banc | UTC | Berlin |
|---|---|---|
| m13-audit-ln-1205/ln-rechnungen-titel-browser | 3/3 | 3/3 |
| m13-audit-ln-1205/todo-format-browser | 3/3 | 3/3 |
| m13-josan-vorwarnen-1205/vorwarnQuellen | 5/5 | 5/5 |
| m13-josan-vorwarnen-1205/vorwarnen-lage-browser | 2/2 | 2/2 |
| zwilling/netz-anwenden-zu-1205-pglite | 11/11 | 11/11 |
| zwilling/netz-echt-alles-1202-pglite | 38/38 | 38/38 |
| zwilling/netz-zurueck-garde-1205-pglite | 14/14 | 14/14 |
| assistent/sm04-band-mit-vorwarnen | 6/6 | 6/6 |
| tagesbericht/vertretung-pglite | 24/24 | 24/24 |
| todo/mod-todo-1111 | 42/42 | 42/42 |
| todo/tb-ersatz-bericht-tag | 28/28 | 28/28 |
| refonte/hint-rot-latent-chromium (seul) | 115/115 | 115/115 |
| lauf4/banc-befunde | garde Berlin seule | 6/6 |
| lauf4/banc-doublon | 3 + garde Berlin | 6/6 |
| lauf4/banc-last | garde Berlin seule | 5/5 |
| lauf4/banc-spielen | garde Berlin seule (165 skip) | 165/165 |
| rappels-1114/p72-d1-20 | garde Berlin seule | 5/5 |

- En UTC, les seuls rouges sont « TZ=Europe/Berlin attendu (décalage mesuré 0 min) ». Ce sont les 5 gardes Berlin, toutes vertes à Berlin.
- `kontrollen.mjs --pruefen` : rc=0 en UTC et à Berlin.
- `db-manifest.mjs vergleich` : rc=0, **0 écart** de schéma ou de droits, en UTC et à Berlin.
- Build avec les VITE_SUPABASE_* de prod et de staging à des valeurs factices (URL/KEY), URL/KEY nues retirées :
  - rc=0, **140 assets** ;
  - `distPruefen` : 0 occurrence ;
  - hôtes réels du conteneur dans dist/ : 0 fichier. Les seules occurrences de « supabase.co » sont des motifs génériques (`*.supabase.co` de la CSP, liste de garde).
  - dist/ n'est pas commité (arbre propre).

## 5. Captures — GO (voir R2)
- Le lot change des écrans **dès la pose**, sans nouvelle clé :
  - Lage : la ligne « Rückgaben, Pflichten und Kontrollen in Verzug » apparaît, parce que `josan.vorwarnen` est déjà AN en prod ;
  - TODO « Meine Aufgaben » : icônes au trait, plus de capitales ni d'italique, ligne du Vorschlag à 390 ;
  - LN Rechnungen : « A‑Nummer » insécable dans le titre.
- Captures de M13 : `travail/M13/audit-ln-1205/captures/`, avant (afd5b1e51c) et après, pour f3-lage, todo-1-aufgaben et ln-4-rechnungen, en 390 et 1280, clair et sombre.
  - Relues par moi (Lage 390 clair avant/après, TODO 390 sombre après) : le changement est conforme à l'annonce, sans ModulKopf héros et sans débordement (`nachher-befunde.json`).
  - Les captures josan-2-assistent appartiennent au lot retiré par le revert. Elles sont hors sujet.
- **R2 (à confirmer par M3)** : les captures sont prises sous la carte exacte de 08:01Z (`carte-prod-afd5b1e51c-0801`, 1370 clés, md5 ef46ff04285f). Le journal du train19 (09:59Z) note « 1371 clés, 22f8e8bba995 ».
  - Ce sont peut-être deux empreintes calculées différemment. Une 1371ᵉ clé n'est pas exclue.
  - Si la carte a changé pour une clé qui touche Lage, TODO ou LN, il faut refaire les captures.

## SHA
tête 3d2914e44b · d0eda0d6e7 · base prod 9e6fed5808 · audit-ln 2b64784596 (TODO ea13800001) · josan-vorwarnen 990819601f · revert 83a786730e · lots 29/32 déjà posés en base 0c3bbd76e0

---

## ADDENDUM — fusion de train20 : m13/train-1205 @a94fd1d638 (M40-RV)

Parents : 3d2914e44b (relu GO ci-dessus) et c64e02ad4e (prod train20). Merge seulement.

### VERDICT : **GO**

- **A.** a94fd1d638 contient c64e02ad4e et 3d2914e44b. Il n'y a aucun rebase.
- **B. Recouvrement** entre le delta 9e6fed5808..c64e02ad4e (58 fichiers) et le lot : 13 fichiers.
  - 10 d'entre eux sont les fichiers des lots 29 et 32 (0c3bbd76e0, présent dans les deux branches), identiques des deux côtés.
  - Les 3 autres diffèrent vraiment :
    - `docs/schalter/ETAT-CIBLE.{json,md}` : les ajouts de train20 sont gardés ;
    - `vertretung-pglite.test.js` : c'est le seul fichier où la fusion diffère de ses deux parents. La liste NACH est l'union triée exacte, soit 168 entrées, identiques à celles de train20. Seuls des commentaires ont été ajoutés ; aucune assertion n'est touchée.
- **Contenu propre au lot** : pour chacun des 18 fichiers du lot, le diff c64e02ad4e..a94fd1d638 est identique ligne à ligne au diff 9e6fed5808..3d2914e44b.
- **Intouchables** : App.jsx, `_patchStand.js`, styles.js, roles.js, AuthGate.jsx et lohn.js sont identiques à 3d2914e44b. train20 ne touche pas App.jsx.
  - La base reconstruite reste « gesetzt », avec 0 fehler, 22520 lignes et le sha ca1f37a2….
- **C.** La fusion n'ajoute aucune fonction SQL au lot. Les migrations de train20 (fuhrpark, material, glocke lot 2) sont déjà en prod et hors du lot.
- **Bancs rejoués par moi sur a94fd1d638** (un fichier à la fois, --maxWorkers=1, UTC puis Berlin) : les mêmes 17 fichiers que ci-dessus, avec les mêmes résultats.
  - Ils sont tous verts, dont vertretung-pglite 24/24, tb-ersatz 28/28 et hint-rot seul 115/115.
  - Les 5 gardes Berlin sont rouges seulement en UTC, et vertes à Berlin.
  - `kontrollen --pruefen` sort à 0. Le manifeste a **0 écart**.
  - Build factice : 140 assets, distPruefen 0, aucun hôte réel dans dist/. dist/ n'est pas commité.
- **Captures** : la fusion ne change aucun écran du lot. Les arbitrages R1, R2 et R3 de M3 (11:27Z) restent acquis.
- **LIENS (11:50Z)** : à a94fd1d638, les fichiers LIENS sont identiques à ceux de c64e02ad4e, et `liens.mjs --plan --controle` répond « rien à relancer ».
  - J'ai rejoué la chaîne complète (liens.mjs, --plan, leser-anker-poser) dans un worktree jetable, puis je l'ai supprimé. Elle change 3 fichiers :
    - LIENS-LAUF-4 : nouveau lecteur `assistent/vorwarnQuellen`, assistent passe de 52 à 66, renumérotation ;
    - LIENS-PLAN et ANKER-APP-A-POSER : les dates seulement.
  - Le registre n'a donc pas été régénéré depuis le lot. C'est non bloquant si M3 le régénère à la pose, comme pour train19 et train20.
