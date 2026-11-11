# FILE 32b ORDONNÉE — contre la base 32a @6a865cb45e (a/train-32-chaine-31d-1111)

A.file, 11.11.2026. Base : `6a865cb45e` = 31d `de7f5f5c93` + un commit d'artefacts refabriqués
par la chaîne. Prod `eadc4e6a19` est un ancêtre (682 derrière). Outils : `outils-a-file/lot.sh`,
`fondu.sh`, `file32b.py` (neuf : collisions deux à deux + contamination sur arguments), refonte
en objet détaché. Lecture seule hors de `a/file-1111`, rien poussé ailleurs.

## 0. Trois choses à savoir avant de lire la file

**a) Les deux « revert du revert » sont DÉJÀ dans la base.** `350579ace6` défait `5eb26ef303`
(c-antraege 2, l'option (a)) et `d3b99381a2` défait `bbf82f64d4` (l-woche). Sonde de contenu :
la fonte 31 de c-antraege `c2f5b6f124` et la tête l-woche `0fe9295e0b` (règle 8 : `d5cc32962^2`)
sont toutes deux FONDUES, contenu présent. **Aucun geste à refaire.**

**b) Les têtes de branche ont dépassé les hashes du bus**, et chaque fois en SURENSEMBLE
(le hash cité est ancêtre de la tête). Je prends les têtes et je donne les deux :

| wagon | hash du bus | tête de branche | de plus |
|---|---|---|---|
| c-antraege 2 | db6622ce85 (n°5) | **8f2c193b22** | 1 |
| rev-durchfuehrung | e93e08c4ca | **2d2372d33b** | 3 |
| rev-abschluss | 6f041df6c4 | **93b77b61b0** | 1 |
| s-chantier-2 | d9fcaa54ef | **f49ad52daa** | 1 |
| lot L | 1122914053 | **d593353820** | 3 |
| c-kraft | 8ff4cc6d4a | **7b205162c8** | 4 |

c-antraege n°3 `d4cfbb8663` ⊂ n°4 `5a8f506388` ⊂ n°5 `db6622ce85` ⊂ tête : **une seule chaîne,
un seul wagon**. c-kraft `f8c82aa8af` ⊂ `8ff4cc6d4a` ⊂ tête : idem. rev-durchfuehrung,
rev-abschluss et rev-ketten sont **parallèles** (même base de fusion, le train 29 `ac82d59cc9`).

**c) Ni contamination ni collision.** `file32b.py` sur les douze wagons : aucun ne porte la
migration d'un wagon sorti (règle 11), et **aucune collision de fichier deux à deux**. La file
peut se fondre dans n'importe quel ordre ; celui ci-dessous ne sert qu'à mettre le travail sûr
devant et le travail de porteur derrière.

## 1. LA FILE

| # | wagon | tête | der/dev | fonte | fich | migrations |
|---|---|---|---|---|---|---|
| 1 | cueillette P098 | 970706d356 | 2014/1 | **cherry-pick** (décidé) | 7 | — |
| 2 | rev-bestaetigung | c18ad50fc6 | 2003/4 | **PROPRE** | 8 | — |
| 3 | rev-ketten | f2fe655b45 | 2009/3 | **PROPRE** | 11 | — |
| 4 | rev-abschluss | 93b77b61b0 | 2011/5 | **PROPRE** | 13 | — |
| 5 | rev-durchfuehrung | 2d2372d33b | 2021/26 | **PROPRE** | 27 | — |
| 6 | c-antraege 2 | 8f2c193b22 | 1996/7 | **PROPRE** | 11 | — |
| 7 | l-revue-c | 53d71272f6 | 697/18 | **PROPRE** | 37 | — |
| 8 | l-woche | c59d957629 | 1507/1 | **PROPRE** (registre) | 1 | — |
| 9 | s-chantier-2 | f49ad52daa | 664/21 | **REGISTRE** | 74 | 11 |
| 10 | rev-verlauf | a1b35206fd | — sorti | **REFONTE propre** | 32 | 4 |
| 11 | lot G | e4668b7f92 | 682/26 | **CONFLIT (2 réels)** | 35 | 2 |
| 12 | lot L | d593353820 | — sorti | **CONFLIT au revert** | 56 | 17 |
| — | lot D | ae368f2b0b | — sorti | **BLOQUÉ** | 13 | 3 |
| — | c-kraft | 7b205162c8 | 682/25 | **HORS FILE** | 54 | — |

## 2. Ce qu'il faut savoir wagon par wagon

**1 · cueillette P098 `970706d356`** — propre, 7 fichiers, zéro migration. Décision acquise :
cherry-pick au 32b, codes nus pour les trois bancs `parcours-098-1111/kostenmodell-*`. Le porteur
(M1.c-stat) est prévenu qu'un cherry-pick fait un **hash neuf** : à sa tête rebasée il trouvera
son propre commit déjà appliqué, il prend le côté de l'arbre et ne réapplique pas son diff.

**2 à 7 · six wagons propres, rien à dire.** Aucun ne touche de migration, aucune collision entre
eux, aucun ne porte `src/legacy/App.jsx`. Pour c-antraege 2 : l'option (a) est déjà dans la base
(§0a), donc sa tête se fond **telle quelle** — 11 fichiers depuis sa base de fusion `c2f5b6f124`.
Sa dépendance annoncée **`lauf500.familie10:312` n'est pas un chemin du dépôt** : aucun objet de
ce nom dans l'arbre du wagon ni à la racine. C'est une référence de registre, pas de code — je ne
peux pas la trancher par git. **Au porteur ou au chef de dire ce qu'elle exige** ; je ne la tiens
pas pour un empêchement de fonte, parce que la fonte est propre.

**8 · l-woche `c59d957629`** — son unique commit neuf est un RAPPORT (21 lignes, un fichier). Son
code est déjà dans la base. À prendre pour le registre, ou à laisser : sans effet sur l'arbre.

**9 · s-chantier-2 `f49ad52daa`** — 11 migrations, un seul conflit : `manifest-abweichungen.json`,
l'artefact que la chaîne refabrique, **le train gagne**. Deux runbooks neufs
(`dispo-nachricht-grenze.md`, `sakra-schreiben-fest.md`).
**Sur `421940`, que tu m'avais signalé : §5 n'est PAS engagé, et je tranche que non.** La migration
dit elle-même « RECHTE : unverändert », « gleiche Urteile, kein Schalter » : c'est un préfiltre de
performance (873 ms → le déchiffrement de `state:antraege` / `state:personalakte` passe derrière
deux colonnes posées au build). Le point décisif est le sens du repli : `coalesce(kommt_vor_wert,
true)` — tout cas douteux (échappements, blob illisible, état d'avant 421940, id contenant `"`,
`\` ou un caractère de contrôle) rend `null`, donc `true`, **donc on lit le blob comme
aujourd'hui**. Le repli va vers PLUS de lecture, jamais moins : aucun profil ne voit moins, aucun
calcul de paie ne change. Clause du Wortlaut : §5 ne demande un interrupteur AUS qu'à ce qui
RÉDUIT ou qui CHANGE une paie. Rollback écrit, banc nommé
(`src/__tests__/m2-s-chantier/datei-ma-vorkommen-pglite.test.js`). `421950` (index FK) est
additive. **Elle passe sans interrupteur.**

**10 · rev-verlauf `a1b35206fd` — SA CAUSE DE RETRAIT EST TOMBÉE.** Le 32 l'a sorti deux fois
(`9e38f117b9`, puis `0a7e40a0e2`) au motif « 304200 appelle `verlauf_med_verdeckt`, absente sans
le lot L ». **Sur cette base, c'est faux, et je l'ai lu plutôt que deviné** : 304200 n'appelle que
la surcharge à **quatre** arguments, `verlauf_med_verdeckt(text, text, jsonb, text)` ; elle est
créée par `20261106120500_droits_fuites_b2_verwaltung_medizin.sql` **ligne 811**, cette migration
est dans l'arbre de la base, et **aucun `drop function` ne la retire** dans toute l'histoire de
32a. Le lot L ne la crée nulle part ; il n'est donc pour rien dans cette surcharge. (304100 crée
la surcharge à **trois** arguments, que la base a aussi, l.762 — un `create or replace`, pas une
réécriture de migration posée.) Zéro appel à trois arguments dans 304200.
Refonte mesurée en objet détaché : défaire `0a7e40a0e2` (propre) puis `9e38f117b9` (seul conflit :
`manifest-abweichungen.json`, pris au train), **puis la fonte est PROPRE** — 32 fichiers,
4 migrations. §5 tenu : tout est derrière `read_from["verlauf:lohnsatz_maske"] = "an"`, runbook
`docs/schalter/verlauf-lohnsatz-maske.md` présent, « Interrupteur ABSENT = AUS = comportement
d'aujourd'hui, octet pour octet ». **Je le remets dans la file.**

**11 · lot G `e4668b7f92`** — deux conflits de contenu réels, `src/lib/storage.js` et
`src/supabase.js` (plus le registre). Il est parti de la prod et la base a avancé de 682 commits.
J'ai vérifié une hypothèse et je l'écarte : le conflit **ne vient pas** du retrait du lot D (qui
touche aussi `storage.js`) — avec le lot D refondu dans l'arbre, c'est exactement les mêmes trois
marques. **Rebase par le porteur, sur 32a.** Ses deux migrations (107000, 107100) ne collisionnent
avec personne.

**12 · lot L `d593353820` — la cause du retrait est RÉPARÉE, un banc reste à mettre d'accord.**
Deux faits mesurés :
· *Le retrait.* À 12:13Z la décision était « 111000 retire un droit sans interrupteur ». À la tête
  de ce moment-là (`730ac9c265`, règle 8 : `a1b30505fb^2`), 111000 portait **déjà** son
  interrupteur `read_from.rls_namensfang_fest`, AUS par défaut, la règle d'avant mot pour mot, et
  son rollback. Le vrai trou était ailleurs, et il était réel : la politique
  `sakra_kanal_nachrichten_select` se fait en `drop policy if exists + create`, donc elle
  **écrasait** la même politique posée en prod par `20261111421000` et son interrupteur
  `sakra:empfaenger_nur`. Dans une position des interrupteurs (421000 à « an », lot L à AUS), un
  droit était bien réduit — §5 engagé, retrait justifié dans son effet.
  `23f2bab1f6` (après le retrait) ferme le trou : la politique honore **les deux** interrupteurs
  en OU, dans n'importe quel ordre de pose. Trois runbooks présents (`lot-l-sicherheit.md`,
  `lot-l-antraege-eigen-strikt.md`, `sakra-empfaenger-nur.md`). **Le motif du retrait est levé.**
· *Ce qui bloque encore.* Défaire son retrait `c17c9097a4` butte sur un conflit de CONTENU dans
  `src/__tests__/hygiene-base/c-eventlog-stand-ohne-transition-pglite.test.js`, et c'est de
  l'arithmétique, pas du code : les deux côtés écrivent **`n: 73`**. La base y est arrivée par
  `trg_17_unterkunft_monat_garde` (s-chantier 421600, revenu en `355aaf230c`) ; le lot L y arrive
  par le sien, `trg_16_dispoprofile_fremd_fest` (111500). J'ai d'abord compté cinq `create
  trigger` chez lui et je me suis relu avant de te l'écrire : **un seul est sur `app_state`** —
  les autres portent sur `nachrichten` (111100), `app_config` (111400), `notifications` (111800),
  `event_log` (111930). Donc, les deux ensemble, **le compte juste est 74**, et aucun des deux
  bancs ne le dit. **À M1.lot-l1 : rebase sur 32a, mets `n: 74` et nomme les deux déclencheurs**
  (plus `trg_98_datei_kopf`, déjà là). Je ne touche pas un banc pour le faire passer au vert.

**— lot D `ae368f2b0b` : BLOQUÉ, et ce n'est pas la fonte.** Sorti par `d1098b19e0`, contenu
absent (sonde : 10/10 fichiers ajoutés manquants). La refonte, elle, est **propre** : défaire
`d1098b19e0` (seul conflit, le registre, pris au train) puis fondre — 13 fichiers, 3 migrations,
zéro conflit. Mais le motif du retrait tient toujours : `104000` ne porte pas la classe de
`kv_feld_merge_regeln` / `_hinweise` dans `tabellen_klassen`, et **sa branche `a/lot-d-feld-merge-1111`
n'a pas bougé depuis 01:19Z**. Rien à fondre tant que le porteur n'a pas rendu. Le modèle est
`20261108221000_wache1_team_klassen.sql` (`insert into public.tabellen_klassen (tabelle, klasse,
begruendung, quelle_key, ordnung) values …`) ; c'est deux lignes.

## 3. RECOUVREMENT AVEC L'EXPRESS FLOTTE — total, et il faut sortir c-kraft de la file

Tu m'as demandé de te signaler tout recouvrement. Il n'est pas partiel.

**`c-kraft 7b205162c8` est un ANCÊTRE de `m2/express-flotte-1111 157fc74581`** — mieux : il **est**
leur base de fusion (`rev-list --left-right` : 0 / 71), et son commit de tête s'appelle
« HOTFIX-FLOTTE K-PROGNOSE : la prévision prend l'adresse du chantier de src/lib/baustellenOrt ».
53 fichiers communs, dont tout `src/modules/kraftstoff/**`, `wochenPrognose.js`,
`Wochenprognose.jsx` et les bancs `hotfix-flotte-k-prognose*`. Sur ces 53, **52 blobs sont
identiques au bit** ; le seul divergent est `scripts/v10/lauf4/kontrollen.mjs`. `merge-tree` entre
les deux : **PROPRE**.
Les hashes du bus sont dedans aussi : `f8c82aa8af` ⊂ `8ff4cc6d4a` ⊂ `7b205162c8` ⊂ express flotte.
`a/hotfix-flotte-ort-1111 f103ef37e9` est déjà dans c-kraft ; `hotfix-flotte-rechte ca89046c48` et
`hotfix-flotte-app 526acc9920` ne sont pas dans c-kraft mais sont dans l'express flotte.

**Je tranche, et voilà pourquoi** : par ta règle, « c-kraft K-PROGNOSE et c-flotte » vont à
M2.express-flotte ; or la tête de c-kraft **est** ce K-PROGNOSE. La prendre au 32b ferait entrer
deux fois le même travail par deux portes. **c-kraft sort de la file 32b.** Si l'express flotte ne
part pas, le repli est propre et sans migration : `7b205162c8`, 54 fichiers, fonte PROPRE.
`m2/s-flotte-1111 d8c5d1274d` n'a **aucun** fichier commun avec c-kraft — pas de recouvrement là.

## 4. Ce que j'attends d'autrui (rien de cela n'est de mon ressort)

· **M1.lot-l1** : rebase sur 32a + `n: 74` et les deux noms dans le banc c-eventlog → lot L entre.
· **Porteur du lot G** : rebase sur 32a (`storage.js`, `supabase.js`).
· **A.lot-d** : la classe de `kv_feld_merge_regeln` / `_hinweise` dans `tabellen_klassen`.
· **M1.c-antraege ou toi** : ce qu'exige `lauf500.familie10:312`, qui n'est pas dans le dépôt.
· Restent de la fois d'avant, hors de ma file : les deux runbooks de c-lohn1
  (`lohn-buero-freigabe-tueren`, `lohn-buero-korrektur-uhr`, §5), `P053-1`, les cinq bancs témoins
  `.rouge` manquants.

Aucun geste staging ni prod. Rien poussé hors `a/file-1111`.
