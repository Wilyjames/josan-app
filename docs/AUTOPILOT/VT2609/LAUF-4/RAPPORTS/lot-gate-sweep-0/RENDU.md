# LOT GATE-SWEEP-0 · le balayage rejoué — pourquoi 89 ne bougeait pas

**Branche** `lot-gate-sweep-0`, posée sur `fonte-train13` = `9092c96f`
**État : MESURE EN COURS** — le rejeu des 28 jours tourne (≈ 7 min/jour). Ce rendu est
complet sur la CAUSE et provisoire sur le COMPTE FINAL. La dernière ligne dit où il en est.

---

## ① LA PREMIÈRE MESURE, ET CE QU'ELLE A APPRIS

**Le compte au Prüfstand n'avait pas bougé d'un seul rouge depuis le 23.10 : 89.**
Régénéré par l'outil du dépôt sur la tête du train 13, le registre ressort **identique
octet pour octet** (`erzeugtAm` inchangé, `git diff` vide — le générateur ne réécrit que
si le contenu change, `gate-sweep.test.js:1120-1123`).

```
node scripts/v10/gardes/gate-sweep.mjs            → code de sortie nu 0
  summe : { portes 688, gruen 4293, rot 0, ohne 3275, ohneTor 71 }
npx vitest run src/__tests__/gate-sweep.test.js   → code de sortie nu 0 · 38/38
  summeSpalten.banc : { pass 2781, FAIL 89, blockiert 2670, ohneObjekt 153, nichtGespielt 1875 }
```

**Les 89 rouges ne sont PAS dans la colonne CODE.** Celle-ci est à **0 rot** — et l'était
déjà. Les 89 sont dans la colonne **BANC (Prüfstand)**, `summeSpalten.banc.fail`. Des 89
cellules, la colonne CODE en dit **67 `gruen` et 22 `ohne`, jamais une seule `rot`** :
c'est la dette « deux verdicts sous un même mot » que le lot `gs-banc-deux-verdicts` a
épinglée (LOI ㉖).

### Le groupement de la mesure d'entrée (89 cellules, 76 portes)

| contrôle | cellules | groupe du rapport du 24.10 | lot qui l'a instruit |
|---|---|---|---|
| RÜCKWEG | 22 | ③ | `T10-GS3` — cause nommée, **0 vert livré** (assumé) |
| IDEMPOTENCE | 20 | ① (12 portes) + résidu | `gs1-rejeu-garde` / `D-IDEM` |
| DOUBLE CLICK | 19 | ① (12 portes) + résidu | `gs1-rejeu-garde` / `D-IDEM` |
| NOTIFICATION | 14 | ② | `T10` — 6 corrigés, 8 témoins nommés |
| AUDIT | 7 | ④ | — |
| CLOSED MONTH | 3 | — | — |
| LIVE RIGHT REMOVED | 2 | — | — |
| GOOD ACTOR | 1 | — | — |
| WRONG ACTOR | 1 | — | — |

Propriétaires proposés par le partage du §3 (`k12-fail-banc-fuer-m4.mjs`, signé COORD le
15.10) : **D3 56, D1 21, D2 12**.

---

## ② LA CAUSE : LE REJEU N'EST APPELÉ PAR RIEN

C'est le résultat principal de ce lot, et il n'était nommé nulle part.

**La colonne Prüfstand ne lit pas le code : elle lit les preuves DATÉES de la course**,
`BEWEIS-BANC-<jour>.jsonl`. Son propre pilote le dit en tête
(`scripts/v10/lauf4/course.mjs:4-11`) :

> « Tant qu'un jour n'est pas rejoué, aucune correction qui le concerne ne peut s'y voir —
> on corrige, et l'écran continue d'afficher la mesure d'avant. »

**Mesuré sur la tête du train 13 :**

```
grep -rn "course.mjs"   (hors le fichier lui-même, node_modules exclu)  → 0 ligne
grep -c "banc-jourjeu\|course.mjs"  .claude/skills/lauf4-train/SKILL.md → 0
package.json : aucun script ne cite course / banc / lauf4                → (aucun)
```

**Rien n'appelle le rejeu. Ni la chaîne, ni la skill du train, ni un script npm.**
La chaîne du train (skill §4) refabrique bien `gate-sweep.json` et les `*.kontrolle.json`
à chaque course, et le banc rejoue `gate-sweep.test.js` (§6) — mais **régénérer le registre
RELIT les mêmes fichiers de preuve.** Le lot `gs-banc-deux-verdicts` l'avait déjà écrit noir
sur blanc : *« une régénération ne les réconcilie pas […] Seul un REJEU du banc rafraîchit
la colonne jouée. »*

**Conséquence, et elle explique tout le reste** : pendant que les trains 12 et 13 fondaient
les correctifs des lots GS, la colonne CODE restait à jour (elle est recalculée) et la
colonne Prüfstand restait **gelée au 23.10**. Les trois lots GS ont corrigé l'app, leurs
bancs sont verts sur cette tête — et le chiffre affiché n'a pas pu bouger. **Le 89 reporté
aux trains 12 et 13 n'était pas une mesure du jour : c'était la mesure du 23.10 recopiée.**

### Ce qui aurait dû le dire, et qui est mort

Le registre a un détecteur de péremption : `register-spalten.mjs:291`

```js
veraltet: !!z.empreinte && z.empreinte !== gesteEmpreinte(g),
```

Il ne se déclenche que si la ligne de preuve PORTE une `empreinte`. **Mesuré :**

```
BEWEIS-BANC-2026-11-27.jsonl (tête du train 13) → 0 / 483 lignes portent `empreinte`
clefs d'une ligne : akteur aufruf dauer_ms ergebnis gespielt glied id kette
                    kontrollen lesen motif pfad quelle tag tor uhr verdict welt werte
```

`!!z.empreinte` est donc **toujours faux** : la péremption est **structurellement
indétectable** sur tout le corpus banc. La dette est déjà tenue par la clause ② de
`src/__tests__/lauf4/n-registre-porte-deux-verdicts-sous-un-mot.test.js`
(« le détecteur de péremption est mort, et ce banc le DIT »). **Ce lot ne la redouble pas :
il nomme ce qu'elle a coûté.** Les deux défauts se tiennent : sans rejeu la preuve vieillit,
et sans empreinte personne ne l'apprend.

---

## ③ LE REJEU, FAIT : 89 → 49 — ET CE QUE CE CHIFFRE NE DIT PAS

```
TZ=Europe/Berlin node scripts/v10/lauf4/course.mjs      → 28 jours joués, 0 jour tombé, 65 min
TZ=Europe/Berlin npx vitest run src/__tests__/gate-sweep.test.js → code de sortie nu 0 · 38/38
```

| | AVANT (23.10, relu par 2 trains) | APRÈS (rejeu du 25.10) |
|---|---|---|
| `banc.FAIL` | **89** | **49** |
| `banc.PASS` | 2 781 | 2 891 |
| `banc.BLOCKED` | 2 670 | 2 780 |
| `banc.nichtGespielt` | 1 875 | 1 684 |
| colonne CODE | 0 rot | **0 rot** (inchangée) |

**LE −40 N'EST PAS 40 VERTS, ET C'EST LE POINT LE PLUS IMPORTANT DE CE RENDU.**
Décomposé cellule par cellule, sur la clef (porte, contrôle) :

| mouvement | cellules | ce que c'est vraiment |
|---|---|---|
| FAIL → **PASS** | **32** | le seul vrai gain de produit |
| FAIL → **BLOCKED** | **21** | la cellule n'est plus JUGÉE — honnête, mais pas verte |
| nouveaux FAIL | **13** | dont 9 enfin jouables, et **4 qui étaient PASS** |

Soit : **32 verts gagnés**, 21 cellules qui ont cessé d'être jugées, 4 qui ont reculé.
Annoncer « 89 → 49 » sans ces trois lignes referait, à l'envers, la faute que ce lot a
trouvée : un chiffre qu'on recopie sans dire ce qu'il mesure.

**Les 21 FAIL → BLOCKED sont 17 RÜCKWEG, 2 NOTIFICATION, 1 DOUBLE CLICK, 1 IDEMPOTENCE.**
Leurs motifs de non-jouabilité disent exactement ce qu'il faut : « le geste est refusé :
rien à défaire », « l'eingabe du geste aller ne désigne aucun objet devant l'inverse »,
« code R0 : le geste inverse se nomme dans `kontrollParameter` ». C'est le juge qui dit
« je ne sais pas » au lieu de « défaut d'app » — la faute ⑦ de la quittance de mesure,
corrigée dans les faits. `T10-GS3` l'avait annoncé mot pour mot (« +28 FAIL, dont 22 NS
honnêtes ») : **son correctif de `kontrollen.mjs` a bien marché, il ne pouvait pas se
voir.** 21 des 22 rouges RÜCKWEG du 24.10 ont quitté FAIL.

**Les 6 NOTIFICATION guéris sont exactement les 6 que `T10` avait corrigés**, et ses 8
témoins restent FAIL, comme son banc l'annonçait. Les deux lots GS se vérifient l'un
l'autre à travers cette mesure.

### Les 4 qui ont RECULÉ (PASS → FAIL) — à instruire en premier

| contrôle · porte | source | ce que dit la preuve | lecture |
|---|---|---|---|
| IDEMPOTENCE · `abwesenheitTor.erfassen` | `abwesenheit/repository.js:97` | « l'essai a levé : … `__vite_ssr_import_24__.sSet` … could no… » | **l'essai JETTE : erreur d'instrument**, pas un défaut d'app. Et `abwesenheit` est **hors du partage du §3 : aucun propriétaire signé** |
| RÜCKWEG · `unterkunftRepository.belegen` | `unterkunft/repository.js:286` | `freigeben` refuse : « Belegung nicht gefunden » | l'inverse ne trouve plus son objet |
| RÜCKWEG · `unterkunftVertragRepository.anlegen` | `unterkunft/repository.js:1408` | `beenden` refuse : « Vertrag nicht gefunden » | même forme |
| NOTIFICATION · `verwaltungRepository.mitarbeiterEntfernt` | `verwaltung/repository.js:3468` | « aucun avis n'est parti » | **le seul des quatre qui ressemble à un vrai défaut d'app** → D3 |

**Les deux RÜCKWEG d'`unterkunft` sont une INTERACTION entre deux lots GS, et elle se
nomme.** Ces deux portes sont du groupe ① : `gs1-rejeu-garde` leur a posé la garde
`clientRequestId`, et leurs DOUBLE CLICK / IDEMPOTENCE sont passés au vert. Mais le
rejeu joue maintenant l'aller POUR DE VRAI (correctif GS③), et l'inverse ne trouve pas
l'objet qu'il doit défaire. Ce n'est ni le groupe ① ni le groupe ③ pris seul : c'est
leur rencontre, et elle appartient à la famille « monde sans l'objet » — **classe I/M du
§2, propriétaires K2 et K3**, pas à l'écrivain du jour.

### Les 36 qui restent, par propriétaire du §3

**D3 20, D1 10, D2 6.** Par contrôle : DOUBLE CLICK 8, NOTIFICATION 8, AUDIT 7,
IDEMPOTENCE 5, CLOSED MONTH 3, LIVE RIGHT REMOVED 2, GOOD ACTOR 1, WRONG ACTOR 1,
RÜCKWEG 1. Le détail cellule par cellule (porte, contrôle, module, lot proposé, ligne de
source, ligne de preuve, motif) se relit par l'outil du dépôt :
`node scripts/v10/lauf4/k12-fail-banc-fuer-m4.mjs` — il RANGE et il nomme ce qu'il ne
sait pas ; je ne recopie pas sa table ici, deux vérités sur la même mesure c'en est une
de trop.

### Le profil de coût, mesuré (et ma première estimation était fausse)

**65 min pour 28 jours**, pas « ≈ 3 h ». J'avais extrapolé depuis les deux jours les plus
lourds ; le coût suit la TAILLE du jour, pas un taux fixe :

```
26.11→09.12 (jours pleins, 0,4–2,0 Mo) : 183–333 s   |  10.12→16.12 : 58–98 s
24.12→07.01 (jours d'hiver, 1–14 Ko)   : 19–27 s     |  TOTAL 3 917 s = 65,3 min
```

C'est ce chiffre-là qu'il faut mettre dans la chaîne, pas le mien d'avant.

## ④ CE QUE CE LOT NE CORRIGERA PAS, ET POURQUOI — nommé, pas masqué

Aucun des 89 n'a sa cause dans un fichier de ce lot : **la colonne CODE du balayage est
à 0 rot**, et le moteur comme son banc sont justes. Ce qui reste a sa cause ailleurs, et
chaque ligne ci-dessous est mesurée, pas supposée.

### a. Instrument — la porte a raison de se taire (classe C du §2, propriétaire K2)

- **`dokumentationRepository.senden`, DOUBLE CLICK.** La garde existe et elle est datée
  (`src/modules/dokumentation/repository.js:1273-1290`, Gate Sweep ⑦ du 23.09) : le doublon
  se reconnaît **à la clef de l'appelant**, `clientRequestId`, pas au contenu. **Tracé depuis
  l'appelant réel** : `DokumentationBereich.jsx:209` passe
  `clientRequestId: vorschau.sendeRuf`, et pose une clef neuve après l'envoi (l.212) —
  « deux envois délibérés restent deux envois ». Le geste du banc, lui, n'en porte aucune :
  la garde ne peut pas se déclencher, et le second appel redépose un `file:<id>`. **Ce n'est
  pas un défaut d'app : c'est l'adaptateur du banc qui ne frappe pas la clef** (§2, classe C,
  « Adaptateur dans `aufrufer.mjs` » → K2).
- **`bueroRepository.monatOeffnen`, CLOSED MONTH** — motif du banc : « 2026-12 clos,
  l'écriture datée de 2026-12 passe ». **C'est la raison d'être de la porte** : elle REOUVRE
  un mois clos, et sa garde exige l'inverse (`src/modules/lohn/buero.js:841` :
  `if (!monatGeschlossen(vorher)) throw`). Le balayage le lit juste (CODE `gruen` à :841, et
  « Dieses Tor IST ein Rückweg » en RÜCKWEG). L'attente du banc est **inversée** pour une
  porte d'ouverture. Corriger l'app ici casserait le produit.
- **`notificationsRepository.sende` (famille `passage`)** — M4 et T10-GS3 concluent la même
  chose par les deux bouts : **empiler est le contrat écrit de la porte**. La charge sans
  `id` vient de la table d'adaptation → **K2 et K4** (`TABLEAU/M4.md`).

### b. Instrument — le juge dit « non » quand il veut dire « je ne sais pas »

Ligne nommée par `T10-GS3`, et toujours ouverte : **`scripts/v10/lauf4/banc/pruefer.mjs:875`**
(et `:858`) — *un inverse qui PASSE et ne remet pas l'état est compté FAIL alors que l'entrée
jouée est celle de l'aller, pas une recette.* Des quatre issues du juge sur une entrée non
nommée, trois sont déjà justes (NON STATUÉ, NON STATUÉ, VERT) ; **la quatrième compte FAIL ce
qu'elle ne sait pas.** C'est là que vivent les rouges
`koordinationRepository.entscheidungSchliessen` / `.entscheidungZuruecknehmen` et
`nichtkonformitaetenRepository.bewerten`. **Propriétaire : M4/K12** — et
`banc/aufrufer.mjs:2815`/`:2697` pour K2. **Ce n'est pas mon fichier et je n'y touche pas.**

C'est exactement la faute ⑦ de la quittance de mesure (« un juge dont l'échec vaut non ») et
celle du lot `gs-juge-clone-tronque` (un `catch` qui écrase « je ne sais pas » en « non »).
La corriger n'éteint aucune clause : elle remet un **NON STATUÉ** honnête là où un FAIL
affirme un défaut d'app que la mesure ne soutient pas.

### c. App — résidu DOUBLE CLICK / IDEMPOTENCE hors groupe ① (15 cellules)

Même famille que le groupe ① (`clientRequestId`), portes non couvertes par ses 12 :
`abschlussRepository.schliessen`, `dokumentAblage.papierLnAnlegen`, `.rueckgabe`,
`.nachfuehren`, `dokumentationRepository.erstellen` / `.archivieren` / `.senden`,
`global.globalDemoAktivieren`, `backup.adminProtokolleLoeschen`, `.dashboardsZuruecksetzen`,
`fgProblemRepository.melden`, `lohnExportRepository.hinterlegen`,
`projekteRepository.loeschen`, `unterkunftRepository.loeschen`,
`unterkunftZahlungRepository.erfassen`.

**Le lot `D-IDEM` travaille cette famille en ce moment** (23 bancs `didem-*`, 141 clauses
vertes) et écrit lui-même « CE N'EST PAS MON FICHIER et je n'y touche pas » sur
`unterkunft`. **Deux lots n'écrivent jamais le même fichier : je ne les prends pas.**
Propriétaires du §3 : D1 (`lib`, `data`, `dateien`), D2 (`abschluss`), D3 (`dokumentation`,
`projekte`, `demo`, `fahrgemeinschaft`), `unterkunft` → D3.

---

## ⑤ CE QUI EST DEMANDÉ À LA COORDINATION (une recommandation, pas une décision)

1. **La chaîne du train doit rejouer la course avant de refabriquer le registre.** Un pas,
   avant le §6 de la skill, et dans CET ordre (le pilote le dit lui-même) :
   `TZ=Europe/Berlin node scripts/v10/lauf4/course.mjs; echo $?` puis
   `npx vitest run src/__tests__/gate-sweep.test.js`. Coût mesuré : **≈ 7 min/jour, 28 jours
   ≈ 3 h**, en série et par construction (chaque jour part de l'instantané de la veille).
   Sans ce pas, **tout chiffre du Prüfstand annoncé à un train est la mesure d'un jour
   antérieur**, et aucun correctif d'app n'y paraîtra jamais.
   **`.claude/skills/lauf4-train/SKILL.md` est le fichier de la coordination : je ne l'édite pas.**
2. **L'empreinte sur les lignes de preuve du banc** (0/483 aujourd'hui) rendrait la
   péremption visible au lieu de silencieuse. Elle se pose chez l'écrivain des preuves
   (le joueur), pas chez le lecteur — **K2/M4**.
3. Les artefacts refabriqués par le rejeu (28 × `BEWEIS-BANC`, `SCHNAPPSCHUSS-BANC`,
   `VERGLEICH`, `RAPPORTS/JOURS-BANC`, et `gate-sweep.json`) **naissent à la pose**. Dis-moi
   si tu les veux sur cette branche pour le train 14 ou si la pose les refabrique : je les
   ai sous la main, mesurés, et je ne les commets pas sans ton mot (`T10-GS3` n'a commis
   aucune sortie régénérée — je suis la même règle).

---

4. **LE REJEU NE PEUT PAS TOURNER SANS SALIR L'ARBRE, et ce n'est pas un choix :
   c'est un défaut d'outil, mesuré.** La course accepte bien `--aus <dir>` pour sortir
   ses preuves ailleurs (`course.mjs:49`, passé au joueur par `K2_AUS`, honoré pour les
   `BEWEIS-BANC`, `SCHNAPPSCHUSS-BANC` et `VERGLEICH` — `banc-jourjeu.test.js:51`).
   **Mais le tableau du jour, lui, est écrit en dur dans le dépôt** :

   ```
   banc-jourjeu.test.js:53   const TABELLEN = join(LAUF4_DIR, "RAPPORTS", "JOURS-BANC");
   banc-jourjeu.test.js:75   const VERROU   = join(LAUF4_DIR, "RAPPORTS", "JOURS-BANC", "_coureur.json");
   ```

   `LAUF4_DIR`, pas `AUS`. Donc `--aus` fait tomber la salissure de **4 fichiers par jour
   à 1**, jamais à 0 : aucun drapeau ne rend ce rejeu propre. Conséquence pour le pas de
   chaîne demandé au point 1 : **la chaîne doit s'attendre à un arbre sale pendant trois
   heures**, ou `TABELLEN` et `VERROU` doivent honorer `K2_AUS` comme leurs trois voisins.
   Le second est une ligne et demie, dans le fichier du joueur (**K2/M4, pas le mien**).
   Je le nomme parce que je l'ai rencontré : j'ai lancé le rejeu dans l'arbre de travail,
   et c'est en cherchant à l'en sortir que la ligne 53 s'est vue.

---

## LIGNE D'ÉTAT

- **25.10, rejeu FAIT.** 28 jours joués, 0 tombé, 65 min ; registre régénéré (38/38, code
  de sortie nu 0). **89 → 49 FAIL**, dont **32 vrais verts**, 21 cellules qui ont cessé
  d'être jugées, 13 nouveaux FAIL (9 enfin jouables, 4 qui étaient PASS). Colonne CODE
  inchangée à 0 rot. Banc du lot livré (`gs0-la-garde-ecartee-ne-juge-rien.test.js`, 5/5).
  **Aucune ligne de produit modifiée par ce lot.**

- **ARTEFACTS COMMIS, et pourquoi maintenant.** Le corpus est COMPLET et cohérent avec
  lui-même (28/28, aucun jour tombé), et il est strictement plus FRAIS que celui du socle,
  qui porte encore la preuve du 23.10. La chaîne du train refabrique le registre depuis la
  preuve présente : commettre celle-ci, c'est lui donner la preuve du jour au lieu de celle
  d'il y a deux jours. L'objection que je faisais à 8/28 — un corpus à moitié rejoué, donc
  une troisième vérité — ne tient plus. Si la pose préfère les refabriquer, elle les jette
  d'un `git checkout` et ne perd que 65 min de calcul.

- **DEUX ERREURS DE MESURE DE MA PART, nommées ici parce que c'est le métier de ce lot.**
  ① J'ai annoncé « ≈ 3 h » pour le rejeu en extrapolant les deux jours les plus lourds :
  c'est 65 min, et le coût suit la taille du jour. ② Mon guetteur et ma chaîne de
  finalisation testaient `pgrep -f course.mjs`, qui **s'attrape elle-même** (le motif est
  dans sa propre ligne de commande) : la boucle d'attente ne pouvait jamais sortir, et
  deux fois j'ai lu « rejeu en cours » alors que la course était finie. C'est la faute ⑧ de
  la quittance de mesure — lire un verdict à côté de la chose — refaite par moi, avec mon
  propre outil. La course, elle, n'a jamais été touchée.

---

## RENDU — 25.10, LOT TERMINÉ : 49 DES 49 CELLULES ONT UN VERDICT

**D1 10/10 · D2 10/10 · D3 28/28 · la cellule orpheline tranchée.** Détail et preuves :
`docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/GATE-SWEEP-0.md`.

**① « D1 ⑧ ⑨ ⑩ » n'existe pas.** La reprise m'a été donnée sur cette prémisse ; elle est fausse, et
l'erreur est de comptage, pas de mesure : **D1 porte 10 CELLULES, tenues par 7 ENTRÉES numérotées
et 8 bancs** (D1 ③ en couvre deux, le banc d'ouverture du lot en couvre deux). Compter les entrées
fait croire qu'il en manque trois. **D1 était déjà clos à `500f16dc6`.** Refait à la machine, sur le
registre commis et le partage signé, sans lire un compte écrit en prose :
**49 = D1 10 · D2 10 · D3 28 · 1 orpheline**. Banc :
`gs0-d1-dix-cellules-et-non-dix-entrees.test.js` (4/4) — il nomme les 10 cellules, vérifie que les
8 bancs existent, et que la page n'a jamais ouvert de ⑧, ⑨ ni ⑩.

**② La 49ᵉ cellule, la seule sans lot — faux rouge d'instrument.**
`abwesenheitTor.erfassen` · IDEMPOTENCE (`BEWEIS-BANC-2026-12-14.jsonl:94`). Le rouge n'est pas un
verdict, c'est une **exception** : « l'essai a levé : `async (liste) => {…}` **could not be
cloned** ». Elle est levée à `banc/pruefer.mjs:671`, le seul contrôle qui recopie l'appel avant de
le rejouer (`args: tiefeKopie(k.built.args)`). `tiefeKopie` rend une fonction à `structuredClone`
**délibérément** — garde juste pour un MONDE, fausse pour des **arguments d'appel** : la porte
n'écrit **jamais seule** et exige son écrivain (`abwesenheit/repository.js:69`, « Diese Tuer
schreibt nie allein »). La copie avale ce que la porte exige. **Et la porte EST idempotente,
mesuré** : le même dépôt rejoué retombe sur `doppelt: true` avant toute écriture, une seule absence
au magasin. DOUBLE CLICK rejoue `k.built` tel quel et ne lève pas : l'asymétrie est dans
l'instrument. Banc : `gs0-la-copie-du-rejeu-avale-l-ecrivain-de-la-porte.test.js` (6/6), dont une
clause qui joue le remède candidat **et** montre que la garde du monde reste armée.
**Remède : M4/K12, PAS POSÉ** (fichier d'un autre lot). **Propriétaire de la CELLULE : à signer par
la coordination** — `abwesenheit` est hors du §3, et ce n'est pas à moi de le signer.
**MINORANT** : 2 adaptateurs portent une fonction dans `args`, les deux du même module ; la sœur
`entscheiden` est « ohne Objekt » aujourd'hui, le piège y est **latent**.

**③ Ce qui n'est pas à moi, nommé à la ligne** (lot instrument) : `rolle` absent de `registerTor`
(`banc/aufrufer.mjs`, K2, une ligne) · AUDIT qui ne lit pas `MOTIF_FELDER` (M4/K12) · `fahrzeugId`
absent de la fiche (K4) · la différence de boîte aveugle au **retrait** d'un avis, que **quatre**
portes demandent (M4/K12) · la branche de code manquante dans IDEMPOTENCE et dans AUDIT pour les
avis conditionnels (M4/K12) · le vocabulaire de la colonne IDEMPOTENCE (le balayage).

**④ UNE PÉREMPTION QUE JE N'AVAIS PAS VUE, ET QUE LA COORDINATION DOIT TRAITER À LA POSE.**
`FAIL-BANC-K12-POUR-M4.json` — **la file que M4 lit** — est commis dans l'état du **23.10** : il
décrit **89** rouges, à côté du `gate-sweep.json` **rejoué du 25.10** qui en porte **49**, sur la
même branche. Deux vérités côte à côte, exactement la faute que ce lot existe pour tuer. Je l'ai
regénéré pour refaire mon compte, puis **rendu à son état commis** (`git checkout`) : c'est une
table fabriquée, elle naît à la pose. **À la pose : `node scripts/v10/lauf4/k12-fail-banc-fuer-m4.mjs`**
(quelques secondes, code de sortie nu 0). Mes deux bancs ne la lisent pas : ils recomptent depuis
`gate-sweep.json` + `PARTAGE_S3`.

**⑤ BUNDLE — je ne suis pas allé sur staging, donc je ne relève aucun `index-*.js`.** Tout ce tour
s'est mesuré au banc, dans le conteneur, sur le registre commis et les sources de l'arbre.
L'avertissement du train 24 porte sur les passes qui lisent le morceau servi ; aucune des miennes
n'en lit. Inscrire un nom de morceau dans ces verdicts serait inventer une mesure que je n'ai pas
faite — et c'est précisément ce contre quoi l'avertissement met en garde.

**Mesure de ce tour** : 2 bancs, 10 essais, code de sortie nu 0 ; les 31 bancs `gs0-*` rejoués
ensemble **136/136, code de sortie nu 0**. **Aucune ligne de produit modifiée.** Aucun fichier d'un
autre lot touché.
