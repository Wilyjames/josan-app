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

## ③ LE REJEU EN COURS — CE QU'IL DONNE DÉJÀ

`TZ=Europe/Berlin node scripts/v10/lauf4/course.mjs` (28 jours, un processus par jour).
Les trois premiers jours, comparés à la preuve committée :

| jour | FAIL avant | FAIL après | PASS avant | PASS après |
|---|---|---|---|---|
| 2026-11-26 | 251 | **214** | 458 | **517** |
| 2026-11-27 | 131 | **116** | 254 | **276** |
| 2026-11-28 | 216 | **189** | 371 | **407** |

Ce sont les verdicts de TOUS les gestes du jour, pas seulement les cellules du gate sweep :
ils disent la direction, pas le compte final. **La direction est celle attendue** — les
correctifs des lots GS existent bien dans le produit et le rejeu les voit.

Vérifié sur cette tête, au code de sortie nu, avant de conclure quoi que ce soit :

```
npx vitest run src/__tests__/lauf4/gs1-rejeu-garde-douze-portes.test.js          → 0 · 13/13
npx vitest run .../t10-gs-notifications-die-vierzehn-glocken.test.js
            src/__tests__/t10-gs-rueckweg-la-cause-des-22-rouges.test.js         → 0 · 61/61
```

Les trois lots GS sont verts ici : **ce qu'ils ont corrigé est dans le produit.** Il ne
manquait que la mesure.

---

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

- **25.10, rejeu en cours** — cause trouvée et mesurée (le rejeu n'est appelé par rien ;
  le détecteur de péremption est aveugle faute d'empreinte). Compte d'entrée 89, colonne
  CODE à 0 rot. 8 jours rejoués sur 28, FAIL en baisse sur tous les jours mesurés.
  Banc du lot livré : `src/__tests__/lauf4/gs0-la-garde-ecartee-ne-juge-rien.test.js`,
  5/5, code de sortie nu 0. Aucune ligne de produit modifiée.

- **POURQUOI MON ARBRE EST SALE, ET POURQUOI JE NE LE COMMETS PAS.** 32 fichiers non
  commis, et **tous** sont la sortie du rejeu EN COURS : 8 × `BEWEIS-BANC-<jour>`,
  `SCHNAPPSCHUSS-BANC-<jour>`, `VERGLEICH-<jour>` et `RAPPORTS/JOURS-BANC/<jour>`.
  **Rien de ce lot n'est non commis** : la source et ce rendu sont poussés.

  Les commettre maintenant poserait un corpus **incohérent avec lui-même** — 8 jours
  rejoués sur le code corrigé, 20 jours portant encore la preuve du 23.10 — et un
  registre lu sur ce mélange serait une **troisième** vérité, pire que les deux qu'on
  cherche à réconcilier : exactement le défaut que ce lot vient de nommer. Sur une
  branche qui peut être fondue pour le train 14, c'est le geste à ne pas faire.
  Les reverter détruirait la mesure en vol. **Et les sortir de l'arbre n'est pas possible** :
  mesuré ci-dessus (point 4), `--aus` n'enlève que 3 des 4 fichiers par jour, parce que le
  tableau du jour est écrit en dur dans le dépôt (`banc-jourjeu.test.js:53`). Relancer la
  course pour la déplacer coûterait l'heure déjà jouée **et laisserait l'arbre sale quand même**.

  Ils restent donc sur le disque, non commis, jusqu'à la fin du rejeu. **Ce sont des
  artefacts fabriqués** : ils naissent à la pose et la chaîne les refabrique (skill du
  train §4) ; `T10-GS3` n'en a commis aucun et je suis la même règle. Ma demande à la
  coordination est au §⑤ point 3 : les veut-elle sur cette branche pour le train 14,
  ou la pose les refabrique-t-elle ? **Je ne les commets pas sans son mot.**
