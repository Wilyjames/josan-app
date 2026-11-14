# REPRISE — fenêtre DIAG (couloir diagnose / v10 / FAKTEN)

Écrit le 14.11.2026 à 17:25Z, sur ordre de transfert du propriétaire (couloir DIAG → nouveau compte, coordinateur M6).
Base de cette page : **la tête 41 au moment de l'écriture, `de9ab99c9b`** (t41 recascade · ASM-41-42, 164 commits depuis le gel 40 `ea65521fc4`).

Tout ce qui suit est **mesuré sur l'arbre**, item par item, pas récité : pour chaque livraison, l'état « au 41 » est
l'égalité d'**objet git du fichier** entre la tête et mon sha (`git rev-parse <sha>:<fichier>`), pas la présence du sha
dans l'historique. Les cerises recopient le contenu sans garder le sha : **le sha ne prouve rien, le contenu prouve.**
Heures en UTC (les horodatages git du dépôt sont en +0100 : y lire une heure de moins).

---

## 1. Les lignes du registre de ce couloir

| item | train | état @sha | prochaine étape | rouges connus |
|---|---|---|---|---|
| **B12** — les acteurs désignés par leur **rôle**, plus par leur nom (FAKTEN, NAMEN, Drehbuch, gestes relevés) | 41 | **AU 41** · `f8fece3bef` (1/2) + `13f4fec212` (2/2), posés par `72db9cb3be` et `dff8750d38` · `scripts/v10/lauf4/namen-rollen.mjs` présent à la tête | rien de ma main : la **purge des noms dans 283 fichiers** est un **lot à part**, à M4 (script essayé à blanc en `557ef4cfa8`, **PAS JOUÉ**) | conséquence déclarée hors périmètre : les bancs à noms **durs**. Les deux que le registre a vus (`gs0-d2 ③`, `q1-kraftstoff-erinnern ②`) sont fermés (`a7babc69ad`, `080cbdbc7b`) |
| **H8** — les 26 épingles du banc de la projection recalées sur CET arbre | 41 | **AU 41** · `6069ba160d`, posé par `505a658c8a` (feu M4 14:50Z) · fichier identique à la tête | — | aucune assertion retirée ; c'est la condition qui a été vérifiée avant la pose |
| **5C-R4** — « rien à faire » se mesure sur les **octets**, pas sur un compte de caractères | 41 | **AU 41** · `2f7b0a55c2`, posé par `ef7531a740` (3 voies sans conflit par-dessus B12) · `scripts/lib/css-kommentare.mjs` identique à la tête | — | — |
| **r355 / P18** — filtre du plugin CSS en profondeur, puis la copie évaluée qui suit aussi les imports `../` | 41 | **AU 41** · `a4eda8aa2a` + `d3d3d53c70`, posé par `258c347561` · banc identique à la tête | — | le rouge rapporté était **③, pas ⑧** : ⑧(3) mesuré vert sur le candidat 41, la cascade 42, le candidat moins 5C-R4 et la branche P87. ③ est fermé par P87 **+** 5C-R4 ensemble |
| **K1** — `src/diagnose/seiten-abdeckung.json` régénéré (`ERZEUGEN=1`) et les 18 citations de motif périmées recalées | 41 | **AU 41** · `18f1ec5a80` + `1774db21dd`, posés par `dff8750d38` | — | banc 39/39 vert à la pose ; `kontrollen` (c) ① ③ ⑦ verts |
| **E66** — la famille « navigateur » des bancs, **dérivée** et non recopiée | 41 | **AU 41** · `ef6ee09596` / `ec6d92d53f`, posé par `98b08a5b5b` (feu M4 14:23Z) | — | — |
| **registre / Gate Sweep** — `src/diagnose/gate-sweep.json` régénéré sur le candidat, chaque bascule nommée ; l1b : un groupe facultatif, deux épingles de la MÊME ligne | 41 | **AU 41** · `5b72662b70` + `b0ae5e39f4`, posés par `f5001e8a38` | **une dernière régénération au gel du 41, par ce couloir** — voir §2, **sans feu à cette heure** | — |
| **banc-spielen 3033** — le témoin tombe à vide, et le vide est **mesuré** | 41 | **AU 41** · `f26c0df5f2`, posé par `1ea3a77c91` | — | — |
| **FAKTEN (B)** — le registre avait raison contre ma fiche : un `ohne` qui portait un refus | 41 | **AU 41** · `1ea1c62c92`, posé par `65332cd4d6` | — | — |
| **FAKTEN (C)** — la citation rance du « Anfrage bereits bearbeitet » : **DEUX** fiches, pas une | 41 | **AU 41** · `39f9877ca6`, posé par `7b3ddd1fdf` | — | — |
| **recascade B12 + gel 39**, fiche par fiche | 41 | **AU 41** · `501f877d28` · branche à **0 commit en avance** sur la tête | — | — |
| **befunde-01 ⑧** — quarante-six portes d'unterkunft au registre, et la porte est **nommée** | 41 | **AU 41** · `44598824b9` · fichier identique à la tête | — | 45 → 46 : la porte neuve est `unterkunftEntscheidungRepository.beides` (`repository.js:2060`, `schreibend:false`, mois clos, `ohne L`) ; régénération ordonnée 752 → 762 |
| **A4 / gs0-d2 ③** — l'attente nomme le **RÔLE**, comme le Drehbuch depuis B12 | 41 | **AU 41** · `a7babc69ad` · fichier identique à la tête | — | la prose de la fixture (2 occurrences de code, 3 de commentaire) est **laissée telle quelle**, volontairement : c'est la preuve que le banc lit le champ et pas la prose |
| **uk (a)** — `MISSING REASON` est un contrôle **réel** de `entscheiden` : `ohne` sort, bloc `grund` entre ; un banc le joue | 41 | **branche** `m4/t41-uk-suite-1114@80101c6074` — **PAS ENCORE À LA TÊTE** (mesuré : `scripts/v10/lauf4/kontrollen.mjs` diffère de `de9ab99c9b`, qui porte encore `MISSING REASON` sur la fiche `entscheiden`) · **CONFORME** au contrôle CTRL 17:20Z, ASM-41-42 le pose | la pose, par ASM | banc neuf 5/5 vert, voisin `b5-entscheidung` inchangé et vert |
| **uk (b)** — annotation ④ : 303 → **305**, les deux fiches nommées | 41 | **branche** `…@872d26e4d4` — **PAS ENCORE À LA TÊTE** (même mesure) | la pose, par ASM | banc 4/4. **Le trou est déclaré, pas aplati** : `.zuruecknehmen` = **N0** légitime (aucun avis à envoyer), `.entscheiden` = **rot N1** (la décision ne sonne aucune cloche au Mitarbeiter, la garde manque dans la source). Parti à M4 pour attribution, hors de ce couloir |
| **A5** — l'idempotence : retirer `IDEMPOTENCE` des `kontrollen` de 2 gestes à la **source** | 41 | **FEU 17:22Z** (décision M4, option 1, ce couloir comme écrivain) · branche `m4/t41-a5-idempotenz-1114` depuis `de9ab99c9b` · **en cours à l'heure de cette page** | 1 commit, `konversion-1-7 ⑦` vert, aucune autre ligne touchée | les **86 autres gestes** vont dans TROUS (`I0-86-GESTES`) : **on n'y touche pas** |
| **K2 / K3** | 23 / 24 | **clos** (6–7.11.2026) | — | historique, rien en attente |

Ce que je **n'inscris pas** : une ligne « B9 ». Le registre du dépôt n'en porte aucune trace à cette heure (ni commit, ni
fichier) et je ne complète pas de mémoire. Si elle existe, elle est chez le coordinateur, pas ici.

---

## 2. Les régénérations prévues aux gels 40 et 41, DANS L'ORDRE

L'ordre n'est pas une préférence, c'est une **dépendance** : chaque étage lit l'étage du dessus.

1. **les fiches** — `scripts/v10/lauf4/kontrollen.mjs` (une **longue ligne JSON par fiche**).
2. **les jours** — les fichiers `<AAAA-MM-JJ>.kontrolle.json` du Drehbuch, **engendrés** depuis `gate-sweep.json`
   (`liesDrehbuch`, `scripts/v10/lauf4/geste-schema.mjs:164` ; `QUELLEN` = v3, woche3, stoerung, **kontrolle**, regression, deckung).
3. **le plan et le registre** — `docs/AUTOPILOT/VT2609/LAUF-4/LESEPLAN-P5.json` (`leseplan.mjs`, `STANDARD_ZIEL`) et
   `src/diagnose/gate-sweep.json` (`ERZEUGEN=1`). Dans la même famille engendrée : `JOUBAR-TABELLE.json` (`joubar.mjs`),
   `PROFIL-TAGE.json` (`profil-tage.mjs`).
4. **les liens, en dernier.**

**État : sans feu, et bloqué en amont.** `erzeugeKontrollen()` rend `{tage:{}}` dès qu'**une seule** porte écrivante
gardée n'a pas sa fiche (`bericht.fehlendeFakten`) — et ce vide **affame tous les bancs qui lisent les jours**. Mesuré
avec les deux fiches uk posées : il ne reste **qu'une** porte sans fiche, `rechnungRepository.zuruecksetzen` (de 3 à 1).
Donc : `invariant-refus-motif-plein` et `kontrollen-motif` restent rouges avec « le générateur doit vraiment avoir
tourné : expected 0 to be greater than 1000 » — **ce rouge tombe avec cette fiche, pas avec du code.**
Aucun lecteur hors `__tests__` dans `src/` pour `LESEPLAN-P5.json`, `JOUBAR-TABELLE.json`, `PROFIL-TAGE.json` (mesuré) :
leur régénération ne touche **aucun écran**.

Divergence du plan déjà tranchée : les deux commits qui ont bougé le compte `passagen` 1397/1402 sont `88723899cf`
(la première cassure) puis `b036af68fc` (de ce couloir — assumé). Ce compte est une **ancre de documents engendrés**,
sans effet sur un écran ni sur une donnée.

---

## 3. Les 101 citations (recalage par motif)

- **Répétition faite à blanc, zéro régression** : 124 → **48** échecs distincts, les deux ensembles comparés terme à terme.
- Le tableau est rédigé : **2 A / 42 B / 58 C** (102 lignes, dont 101 recalages et 1 résidu nommé).
- **Rien n'est committé.** Le dépôt agréé : un commit mesuré sur `m4/t41-recalage-101-1114`, **depuis la tête 41 finale que
  le coordinateur nommera au moment du feu** (jamais depuis un sha rance), avec
  `docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/RECALAGE-102.md` **dans le même commit**.
- **Avertissement mesuré, à ne pas perdre** : `kontrollen.test.js ⑦` **ne peut pas** devenir vert par ces recalages — il lit
  les **fichiers de jour committés**, pas le générateur. Promettre l'inverse serait faux.
- **Piège de reprise** : le brouillon du tableau vit dans le **scratchpad de la session** (éphémère, effacé avec elle).
  La fenêtre qui reprend **ne doit pas le chercher** : elle le **reconstruit** avec l'outil (§7), ce qui est de toute façon
  la seule façon honnête de le remesurer sur la tête du moment.

---

## 4. Le bloc `grund` de uk — ce qu'il faut savoir pour le relire

- La fiche `urlaubKuerzungRepository.entscheiden` est **une seule ligne JSON** ; séparateurs compacts `":"` et `","`.
  Le bloc entre **juste après `recht`** ; les quatre autres entrées de `ohne` (DOUBLE CLICK, IDEMPOTENCE, NOTIFICATION,
  RÜCKWEG) ne bougent pas. Ordre des clés après patch :
  `objekt tag tagBeleg akteur ansicht schirm recht grund anker funktion eingabe monat doppel idempotenz cas audit rueckweg ohne zweifel wache`.
- Le patch a été appliqué par **script** : il **vérifie ses ancres**, **refuse** si `grund` existe déjà, et re-sérialise en
  séparateurs compacts. Avant d'écrire, la sérialisation a été **confrontée à l'octet** à une ligne de la maison : le diff
  n'est donc pas un reformatage déguisé. **Toute reprise doit refaire cette vérification d'octets avant d'écrire.**
- Le **codeWiderspruch** est tranché : la source refuse bien sans motif
  (`src/modules/lohn/urlaubKuerzung.js:57`, `if (!clean(grund)) return "Grund ist Pflicht";`), et `zuruecknehmen` a son
  propre contrôle (l.85). Le `G0` du registre était un **défaut de portée** : le validateur est **un cran plus profond** que
  là où le Sweep regarde — prouvé par le verdict vert de la porte sœur.
- **La règle « un cran de plus » a été refusée au 41**, et c'est mesuré : **350** `ohne G0` (borne haute 125) et **87**
  `ohne I0` seraient touchés. Ce n'est pas une retouche, c'est un chantier.

---

## 5. befunde 46

Déjà en §1. Le point à retenir pour la suite : le compte **45 → 46** n'est pas un chiffre à suivre, c'est **une porte
nommée** (`unterkunftEntscheidungRepository.beides`). Un compte sans porte nommée, dans ce couloir, n'est pas une preuve.

---

## 6. A4, A5, B3

- **A4** (gs0-d2, forme du rôle) : **fait**, au 41 (§1).
- **A5** (mesure de l'idempotence) : **deux options mesurées** ont été remises sans commit ; M4 a tranché **option 1, à la
  source**, 17:22Z, ce couloir écrivain. La source visée est **tenue à la main** :
  `docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-11-30.v3.json` (quelle « v3 », 290 gestes) — **pas** un générateur, **pas** une
  fiche. Les 2 gestes : `fuhrpark-verbrauch-einstellungen#v3` et `lohn-konfig-auto#v3`. Les deux fiches portent déjà un
  bloc `idempotenz` mesuré. Raison datée exigée (registre « ohne I0 », clé écrite en entier) ; si le JSON n'accepte pas de
  commentaire, la raison va dans le **message de commit** et dans le **journal de la clause ⑦** de `konversion-1-7`.
- **Contexte mesuré, qui protège contre un faux zèle** : nommer un contrôle non vert **n'est pas rare** — **1 842** gestes
  livrés le font (IDEMPOTENCE/I0 : 88). La clause ⑦ de `konversion-1-7` est donc **plus stricte que l'usage de la maison**.
  Les **86** autres gestes partent en TROUS (`I0-86-GESTES`) et ne sont **pas** à retoucher.
- **B3 — l'ancre `krank-df`** : `durchfuehrung.krank-df-zuruecknehmen`, portée par
  `abwesenheitTor.ausDurchfuehrungErledigen`, **8 citations**. Mesures : **absente de la prod**, **présente au gel 39**,
  et le générateur la déclare lui-même dans `bericht.ankerNichtImCode` (« dans aucun des relevés du code : attribut
  littéral `data-anker`/`data-testid`, littéral ou table gelée rendue dans l'expression de ces deux attributs, prop
  `anker` rendu dans le même fichier ou par le composant qui le reçoit, `data-geste` »). **C'est la seule ancre non
  tranchée du lot** ; la décision est chez son propriétaire (ba04-8 / P03c), pas ici.

---

## 7. Les outils de ce couloir

- `scripts/v10/lauf4/recalage-par-motif.mjs` (`2b08d9381b`) — recale une citation **par son motif**, et **seulement** quand
  le motif a **exactement une** occurrence dans le corps de **sa** porte. Deux pièges d'usage, mesurés :
  il **imprime tout** `plan` mais **seulement `aTrancher.slice(0, 12)`** — le reste existe et ne se voit pas ;
  et il ne tranche **jamais** à la place de l'humain quand le motif est ambigu.
- `scripts/v10/gardes/gate-sweep.mjs` — codes M2, G0–G8, I0–I2, D1–D5, N0/N1, R0/R2, P0–P2, L, S1–S3, C0 ;
  empreinte `KRITERIEN` avec gardes ②③ ; `korpusVon`, `nurUnterSpiegel` (correctif de ce couloir, `ec6d92d53f`) ;
  `gruendePrueferVon` construit la regex des validateurs `*Fehler|*Wache|*Pruefung` qui refusent sans motif.
- `scripts/v10/lauf4/kontrollen.mjs` — le générateur FAKTEN. Lire `bericht` **avant** de conclure quoi que ce soit :
  `fehlendeFakten`, `kontrollFaktenFehlen`, `ankerNichtImCode`, `ohneBasis`, `ohneFalschen`, `rechtNichtEntziehbar`,
  `refusOhneMotif`, `codeWiderspruch`.
- `scripts/lib/css-kommentare.mjs` — `cssKommentareEntfernen` (AST, commentaires `/*…*/` **complets**, dans les
  TemplateElement seulement), `cssLeerraumKuerzen`, filtres `cssKommentareFilter` / `cssLeerraumFilter`,
  `cssKommentarePlugin()` en `apply:"build"`.
- `scripts/lib/register-projektion.mjs` — ne porte **que** les deux registres diagnose (mesuré).

---

## 8. Mes branches, avec leur sha (relevé `git ls-remote origin` à 17:25Z)

| branche | sha | contenu |
|---|---|---|
| `m4/t41-uk-suite-1114` | `872d26e4d483c7c0bd7e04cf24a986118a5dae95` | uk (a) `80101c6074` + uk (b) `872d26e4d4` — **à poser** |
| `m4/t41-gs0d2-role-1114` | `a7babc69ad86ed920fbd32d6056c7f3dd36c991e` | A4 — **au 41** |
| `m4/t41-befunde46-1114` | `44598824b9fa7509dae8a3431d710a33a0725f0e` | befunde 46 — **au 41** |
| `m4/t41-r355-octets-1114` | `d3d3d53c709d9d267948e851b1720955eebb6ed5` | r355 ③ — **au 41** |
| `m4/t41-fakten-bc-1114` | `39f9877ca6aace1cca695f5cb7adf2f13512f771` | FAKTEN B + C — **au 41** |
| `m4/t41-kontrollen-b12-1114` | `501f877d28237323237740e10deb511c84fe13f5` | recascade B12 + gel 39 — **absorbée** |
| `m4/t41-spielen-1114` | `f26c0df5f2bbe48dc2dd2a9b37eeeb7e0ab2d030` | banc-spielen 3033 — **au 41** |
| `m4/t41-registre-1114` | `b0ae5e39f42d2acf8c4c43accd82d75cacb23d0b` | gate-sweep régénéré + l1b — **au 41** |
| `m4/t41-diag-1114` | `ec6d92d53fe4074d2171be09646841c6130539d3` | B12 1/2+2/2, E66, K1, H8, 5C-R4, `nurUnterSpiegel` — **au 41 par cerises** (`72db9cb3be`, `dff8750d38`, `98b08a5b5b`, `505a658c8a`, `ef7531a740`) |
| `m4/t41-a5-idempotenz-1114` | *(à créer depuis `de9ab99c9b`)* | A5, feu 17:22Z |
| `m4/t41-recalage-101-1114` | *(à créer depuis la tête 41 finale)* | les 101 citations + le tableau |

---

## 9. Les pièges — lire avant de toucher

1. **Le sha ne prouve rien, le contenu prouve.** Les poses sont des cerises : `git branch --contains` répondra « non » sur
   un contenu pourtant posé. Mesurer `git rev-parse <sha>:<fichier>` des deux côtés.
2. **Toujours brancher depuis la tête du 41 au moment du feu**, jamais depuis un sha relevé plus tôt. La tête bouge vite
   (164 commits entre le gel 40 et cette page).
3. **Le registre amputé est une mesure jetable.** Retirer les portes sans fiche pour isoler un rouge est permis *en
   mesure* ; cela ne se committe pas, et une conclusion tirée d'un registre amputé doit être **revérifiée fichier par
   fichier** (c'est ce qui a sauvé l'attribution du rouge de `lesung-portes` : l'écart de 3 gestes venait du fichier de
   jour **committé** en retard sur le registre, pas de l'amputation).
4. **Le générateur s'affame tout seul** : une porte écrivante gardée sans fiche → `{tage:{}}` → tous les bancs qui lisent
   les jours tombent avec « expected 0 to be greater than 1000 ». Lire `bericht.fehlendeFakten` **avant** d'accuser du code.
5. **`kontrollen.mjs` est un fichier d'octets.** Une longue ligne par fiche, séparateurs compacts. Patcher par script avec
   ancres vérifiées, refus si la clé existe, et confrontation à l'octet avant écriture.
6. **`konversion-1-7 ⑦` lit les jours committés**, pas le générateur.
7. **Outils qui mordent** : un `git grep` sur `docs/` traverse ~9,9 Mo de binaires (restreindre : `-I --include="*.md"`) ;
   un `git log -S` sur tout l'historique **expire** (le borner : `git log -S … <base>..<tête> -- <chemin>`).
8. **Les bancs à noms durs sont hors périmètre, volontairement.** Et une sonde qui démasque un nom ne se **propage pas** :
   aucun nom de personne, aucune donnée de paie ne descend dans le dépôt ni dans un message.
9. **Règles de ce couloir, à ne pas perdre** : travailler **seulement** dans le couloir
   (`src/modules/diagnose/*`, `src/diagnose/*.json`, `scripts/v10/*`, `scripts/lib/register-projektion.mjs` ;
   `vite.config.js` **après** le couloir HORS-LIGNE ; ne jamais réécrire `ORAKEL-*.json` / `WELT-DUMP.json`) ;
   fichiers à jeton (`src/legacy/App.jsx`, `src/styles.js`, `src/lib/roles.js`, `src/lib/backup.js`) **jamais** sans le
   jeton, et **on remplace des lignes, on n'insère pas** ; `echtzeitKarte.js` **jamais** dans un lot ; aucune migration ;
   tout comportement neuf derrière un interrupteur **AUS** ; **ArbZG reste éteint** ; un conflit se **résout** dans le
   couloir ; branches `m4/t4x-<item>-1114`, commits normaux, `git push -u origin <branche>` ; **jamais de force-push, pas
   de PR, pas de stash, on ne touche pas `main`, aucun commentaire GitHub** ; **jamais retirer une assertion, jamais
   sauter ou désactiver un banc pour obtenir du vert** ; aucun secret, aucun jeton, aucun nom de personne, aucun
   identifiant de modèle dans un commit ; `date -u` **avant** d'écrire une heure ; **aucune ligne d'attribution** dans un
   commit (E64) ; on ne déploie pas, on n'ouvre ni staging ni prod, on ne lit pas la prod.
10. **Refusés, et à ne pas coder** : la vidéo, l'Urlaub **au prorata** (AD-4, `lohn:urlaub_anteilig`), la migration 030100,
    T45, l'ancien R1, `kvs:lohnsaetze`, Q4.
11. **Un chantier ouvert que ce couloir a nommé et refusé de faire seul** : la règle « un cran de plus » du Sweep
    (§4) — 350 `ohne G0`, 87 `ohne I0`. Elle se tranche en haut, pas dans un commit de banc.

---

## 10. Ce qui attend quelqu'un d'autre (porté, pas abandonné)

- **la fiche `rechnungRepository.zuruecksetzen`** — elle débloque A1/A3, puis les jours, puis le plan au gel (§2).
- **le trou N1 de `urlaubKuerzungRepository.entscheiden`** — aucune cloche au Mitarbeiter ; attribution chez M4.
- **A2** « Meldung ohne Empfänger » — posée par `60cd4d69f2` (RAPPELS), **absente de la prod** ; six rouges de
  `m4-rejeu-des-presumes` et trois de `rueckweg-im-passage` en dépendent. **Un correctif `sandkasten.mjs` est annoncé par
  RAPPELS et ce couloir doit le RELIRE** (deuxième feu M4).
- **B3** l'ancre `krank-df` (§6).
- **la purge des noms** dans 283 fichiers — lot à part, M4.

---

# FINAL 18:26Z

GEL DIAG reçu de M4 à 18:22Z. **Rien de neuf écrit depuis.** Tout est poussé ; mon arbre de travail est
à 0 fichier sale. Les shas ci-dessous sont relevés sur **origin** (`git ls-remote`) à 18:23Z, pas de
mémoire.

## Branches, telles qu'origin les porte

| branche | sha d'origin | contenu | état au 41/42 |
|---|---|---|---|
| `m4/t41-uk-suite-1114` | `872d26e4d483c7c0bd7e04cf24a986118a5dae95` | uk (a) bloc `grund` + banc neuf ; uk (b) 303 → 305 | CONFORME (CTRL 17:20Z), posé par ASM |
| `m4/t41-a5-idempotenz-1114` | `7ff78affff72f88e0ed6c666170fea5647b676d0` | A5 : IDEMPOTENCE retirée de 2 gestes du 30.11, à la source | CONFORME (CTRL 17:37Z), posé par ASM |
| `m4/t41-gs0d2-role-1114` | `a7babc69ad86ed920fbd32d6056c7f3dd36c991e` | A4 : l'attente nomme le RÔLE | au 41 (contenu identique) |
| `m4/t41-befunde46-1114` | `44598824b9fa7509dae8a3431d710a33a0725f0e` | befunde-01 ⑧ : 46 portes, la porte nommée | au 41 |
| `m4/t41-r355-octets-1114` | `d3d3d53c709d9d267948e851b1720955eebb6ed5` | r355 ③ : la copie évaluée suit aussi `../` | au 41 |
| `m4/t41-fakten-bc-1114` | `39f9877ca6aace1cca695f5cb7adf2f13512f771` | FAKTEN (B) et (C) | au 41 |
| `m4/t41-kontrollen-b12-1114` | `501f877d28237323237740e10deb511c84fe13f5` | recascade : gel 39 + B12 | absorbée (0 en avance) |
| `m4/t41-spielen-1114` | `f26c0df5f2bbe48dc2dd2a9b37eeeb7e0ab2d030` | banc-spielen 3033 : le vide est MESURÉ | au 41 |
| `m4/t41-registre-1114` | `b0ae5e39f42d2acf8c4c43accd82d75cacb23d0b` | gate-sweep.json régénéré + l1b | au 41 |
| `m4/t41-diag-1114` | `ec6d92d53fe4074d2171be09646841c6130539d3` | B12 (1/2, 2/2), E66, K1, H8, 5C-R4, `nurUnterSpiegel` | au 41 par cerises (`72db9cb3be`, `dff8750d38`, `98b08a5b5b`, `505a658c8a`, `ef7531a740`) |
| `m4/t41-transfert-reprise-diag-1114` | `8b2b014d06894eb02bcfb6c55c6cce30617e1316` | cette page + le verlauf nettoyé | hors train, passation |

**Jamais créée** : `m4/t41-recalage-101-1114`. Le feu n'est jamais venu (il attendait la fiche rechnung).

## Point d'arrêt

Le dernier geste de code est A5 (`7ff78affff`, un commit, `konversion-1-7` 8/8). Depuis, je n'ai fait que
des **relectures tierces** (aucun commit de code) et des dépôts de dossier sur le bus. Les deux relectures
sont écrites en entier dans `travail/M4/TRANSFERT/relectures/` : `F8-A-DIAG.md` (verdict **NON en l'état**,
le défaut des six consommateurs ; M4 a retenu le remède 2) et `CLE6-DIAG.md` (verdict **OUI**, avec la
dette de l'import statique). Rien n'est en cours, rien n'est à moitié écrit.

## Prochaine étape, pour M6.DIAG

1. **K1 — la régénération au gel du 41.** SANS FEU à cette heure, et **bloquée en amont par une seule
   porte** : `erzeugeKontrollen()` rend `{tage:{}}` tant que `rechnungRepository.zuruecksetzen` n'a pas sa
   fiche (M5). Mesuré encore à 18:19Z : `fehlendeFakten = ["rechnungRepository.zuruecksetzen"]`. L'ordre est
   une dépendance, pas une préférence : **fiches → jours → LESEPLAN-P5.json + gate-sweep.json → liens**.
   Tant que ce vide dure, `invariant-refus-motif-plein` et `kontrollen-motif` restent rouges avec « le
   générateur doit vraiment avoir tourné » — ce rouge tombe avec la fiche, pas avec du code.
2. **Les 101 citations** : répétition à blanc faite (124 → 48 échecs distincts, zéro régression), tableau
   2 A / 42 B / 58 C. Le brouillon est mort avec ma session : **à reconstruire** avec
   `scripts/v10/lauf4/recalage-par-motif.mjs` sur la tête du moment, puis UN commit mesuré avec
   `docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/RECALAGE-102.md` dedans. Avertissement mesuré :
   `kontrollen.test.js ⑦` ne peut pas verdir par ces recalages — il lit les jours COMMITTÉS.
3. **Relecture du correctif F8 de M6.VERLAUF** (remède 2 + la ligne `h3Unsicher` + clause ⑧) : la condition
   est écrite dans `relectures/F8-A-DIAG.md` §3, avec le mutant qui explique pourquoi le banc actuel ne la voit pas.
4. **B9** : tranché par CTRL, **M3.plan-b écrit, M6.DIAG relit**. Pour mémoire : rien de B9 n'existait dans
   mon registre, et je l'ai dit plutôt que de l'inventer.

## Items que M4 garde dans ce couloir (18:22Z)

**K1** (ci-dessus), **K2**, **K3**, **FEHLER I1/I2/I4**. Je dois être franche : de K2 et K3 mon registre ne
porte que des commits des 6–7.11 (trains 23/24, clos), et de **FEHLER I1/I2/I4 je n'ai AUCUNE ligne** — ni
message, ni commit, ni fichier. Si ces lignes sont vivantes, elles sont au registre TRAIN-42/43 et non chez
moi : les lire là, pas ici. Je ne complète pas de mémoire.

## Messages non traités

**Aucun.** Ma file est vide : la dernière lecture (18:23Z) ne portait que le GEL. Les deux derniers ordres
de CTRL (relectures (A) et clé ⑥) sont faits et déposés ; CTRL étant en GEL depuis 18:03Z, les verdicts
sont passés par M4 pour M6.CTRL.

## Attentes (ce qui bloque, et chez qui)

| ce qui attend | chez qui |
|---|---|
| la fiche `rechnungRepository.zuruecksetzen` (débloque A1/A3, les jours, puis le plan au gel) | M5 |
| le feu pour la régénération unique `gate-sweep.json` + `LESEPLAN-P5.json` | M6.CTRL |
| le feu et la tête finale pour les 101 citations | M6.CTRL |
| le correctif F8 (remède 2) à relire | M6.VERLAUF |
| le trou **rot N1** de `urlaubKuerzungRepository.entscheiden` (la décision ne sonne aucune cloche au Mitarbeiter) | attribution M4 |
| l'ancre `durchfuehrung.krank-df-zuruecknehmen`, 8 citations, absente de la prod, présente au gel 39 | ba04-8 / P03c |
| la purge des noms dans 283 fichiers (B12 reste le texte du plan ; le monde garde ses noms) | lot à part, M4 |
| les 8 gestes non verts HORS du trou I0-86-GESTES (5 « ohne I3 », 3 « rot I1 ») | M4 |

## Outils laissés au bus

`travail/M4/outils-DIAG/` : 16 outils + LISEZMOI, chacun avec SON PIÈGE écrit. En particulier
`sonde-postfach-128.mjs` et `sonde-postfach-128-carte.mjs` (mesurer le périmètre d'une retouche et d'une
clé), `mutants-f8.sh` et `mutants.sh` (deux bancs de mutation, avec ce que leurs mutants VERTS signifient),
`sonde-generateur.mjs` (lire `bericht` avant d'accuser du code), `patch-uk.py` (patcher une fiche à l'octet).
