# POSE DU TRAIN 24 — journal de la fenêtre de pose

Branche `pose-train24`, assise `0b36408ba` (= `origin/fonte-train23`),
tête `5037cec25` (= `origin/fonte-train24`).
Ce fichier est le canal de retour : la fenêtre de pose ne peut pas joindre la
coordination, elle écrit ici à chaque jalon.

---

## JALON 1 — l'en-tête vérifié, l'assise attestée, et DEUX BLOCAGES

### A. Ce que j'ai refait moi-même de l'en-tête (et qui tient)

| Affirmation de l'en-tête | Ma mesure | Verdict |
|---|---|---|
| C1 : l'assise est ancêtre de la tête | `git merge-base --is-ancestor` → 0 | **confirmé** |
| 12 commits d'écart | `git rev-list --count 0b36408ba..5037cec25` → 12 | **confirmé** |
| les 4 fusions sont sous la tête | les 4 sont ancêtres de `5037cec25` | **confirmé** |
| ① aucune migration | `git diff … -- supabase/` → vide | **confirmé** |
| ④ `src/` bouge, 7 fichiers dont 4 `__tests__` | numstat ci-dessous | **confirmé** |

```
184  0  src/__tests__/lauf4/gs0-d1-un-dossier-nomme-seulement-en-prose-….test.js
171  0  src/__tests__/lauf4/gs0-d2-les-deux-portes-du-verrou-….test.js
168  0  src/__tests__/lauf4/gs0-d2-un-motif-obligatoire-….test.js
  5  5  src/diagnose/gate-sweep.json
126  0  src/lib/__tests__/sim5-ligne3-schicht-confirmee-non-realisee.test.js
 11  0  src/modules/lohn/azk.js
  7  0  src/modules/lohn/sonderfall.js
```

Le marqueur est donc **bundle qui change ⇒ portes complètes obligatoires**. Rien
dans ce qui suit ne cherche à s'y soustraire.

### B. UNE CORRECTION À L'EN-TÊTE : le marqueur vise le mauvais fichier

L'en-tête dit : « Grep ces deux chaînes dans **le morceau servi** », après avoir
nommé `index-BpVJWF4F.js`. **Dans `index-*.js`, les DEUX littéraux sont absents**
— y compris celui de l'assise, qui devrait y être. Pris tel quel, ce marqueur
aurait rendu « l'ancien bundle n'est pas servi non plus », c'est-à-dire rien.

Cause mesurée : `DiagnoseView` est chargé **à la demande**. `src/diagnose/gate-sweep.json`
ne vit pas dans `index-*.js` mais dans `DiagnoseView-CgCiEdPg.js` (4 184 690 o),
morceau qui n'est pas préchargé par le HTML et qui n'est cité que depuis
`App-DGZBka6j.js`. Chaîne à suivre pour le retrouver : HTML → `index-*.js` →
`App-*.js` → `DiagnoseView-*.js`.

Le marqueur, **lu au bon endroit**, fonctionne et dit l'état d'avant :

| littéral | dans `index-*.js` servi | dans `DiagnoseView-*.js` servi |
|---|---|---|
| assise `2026-10-25T08:12:41.402Z` | 0 | **1** |
| tête `2026-10-25T10:26:28.082Z` | 0 | **0** |

⇒ le staging sert aujourd'hui le paquet de l'assise. « Avant » établi.

Deux pièges évités en chemin, les deux déjà nommés par la campagne :
- le piège SPA : HTTP 200, HTML de **6 032** octets (l'en-tête disait 6 031 —
  écart d'un octet, sans portée) ; le verdict n'est pris que sur le morceau ;
- `erzeugtAm` est identique à `train20` et à `train23` (`08:12:41.402Z`), ce qui
  est cohérent avec « bundle inchangé depuis le train 20 ». La tête le change.

### C. Attestation de l'assise PAR RECONSTRUCTION — réussie, avec sa limite

Build de `0b36408ba` dans un arbre de travail séparé, `npm ci` vert, build EXIT=0.

- `DiagnoseView` servi (`md5 841caacb9f8608d01bb2b4313b9fee37`) et reconstruit
  (`md5 a666c0210fad7c3a3bdc4f743381895c`) : **même taille exacte**, 4 184 690 o,
  et **202 octets** d'écart seulement. Ces 202 octets sont des **noms de morceaux
  dépendants**. Une fois ces noms neutralisés, les deux fichiers rendent le
  **même md5 : `00a83283dbfb3b0926ef551c2480f3b1`**.
  ⇒ le code servi au staging EST celui de l'assise, pour le morceau qui porte le
  marqueur.
- Les 5 noms qui diffèrent sont `index`, `storage`, `repository`, `ereignisse`,
  `verlauf` — exactement les morceaux porteurs d'identifiants. Cause au D. ci-dessous.

**Ce que cette attestation ne dit pas**, et je préfère l'écrire que le laisser
croire : elle porte sur `DiagnoseView`, pas sur le bundle entier, parce que ce
conteneur ne peut pas reconstruire les morceaux à identifiants (D.1).

Une mesure que je ne publie PAS, et pourquoi : `cmp -l` entre l'`index` servi et
l'`index` reconstruit compte 1 774 325 octets différents. **Ce nombre ne mesure
rien** : les deux fichiers n'ont pas la même longueur (92 o d'écart), et un
décalage transforme une comparaison position-à-position en faux massif.

### D. DEUX BLOCAGES — la pose ne peut pas avoir lieu depuis cette fenêtre

**D.1 — Aucun fichier `.env`.** Seul `.env.example` existe ; rien dans le
conteneur (`find /` → un seul fichier). Les identifiants Supabase sont **cuits au
build**. Conséquence mesurée sur mon build de l'assise :

| adresse | `index` servi | `index` que JE produis |
|---|---|---|
| staging `sbiwnyrmfroabvnbjslj` | 1 | **0** |
| production `uvtruhrykxkvjutbzkup` | 1 | 1 |

La production survit parce qu'elle est **codée en dur en repli**
(`src/supabase.js:41`), là où le staging n'a que `|| ""` (`:46`). Donc un build
fait ici **ne parle pas au staging du tout**, et porte l'adresse de production.
`scripts/deploy-guard.mjs staging` exige l'adresse de staging dans `dist/` : il
**refuserait**, et il aurait raison. Le garde-fou fonctionne ; c'est le seul point
rassurant de ce paragraphe.

Il manque les 4 valeurs `VITE_SUPABASE_{URL,KEY}_{PRODUKTION,STAGING}` (publiables :
faites pour le navigateur, RLS derrière) et `VITE_VAPID_PUBLIC_KEY`.

**D.2 — Aucun identifiant Cloudflare.** Mesuré, pas déduit :

```
$ npx wrangler@4.152.0 whoami
You are not authenticated. Please run `wrangler login`.
```

Aucune variable `CLOUDFLARE_*` / `CF_*`, aucun `~/.wrangler`, et `wrangler` n'est
même pas une dépendance du dépôt. Ce blocage a un **précédent écrit dans ce dépôt**
(`docs/TEST-ULTIME/RETEST-QUEUE.md:41`) : « wrangler refuse en environnement non
interactif faute de `CLOUDFLARE_API_TOKEN` », et l'étape n'a été jouée que le jour
où le jeton était là. `LANCEMENT-CLOUD-LAUF-4.md:197` dit d'ailleurs que la pose se
fait **depuis le PC de Wilfrid**.

Le repli que `wrangler` propose lui-même — `--temporary`, un compte d'aperçu —
**n'est pas une option** : il publierait l'app sur un compte tiers. Je ne le fais pas.

### E. Ce que je n'ai pas pu lire

`REPRISE-AUTRE-COMPTE.md`, section « LE PROTOCOLE POSE », que l'en-tête me dit de
lire : introuvable par `git` au moment du jalon 1.

> **CORRECTION (jalon 2) — l'observation était bonne, ma cause était fausse.**
> J'avais écrit « le fichier n'est poussé sur aucune branche ». Faux : le commit
> `5c91d3726` vit sur `origin/claude/autopilot-prompt-cloud-errors-t8yaq0`. Ce qui
> échoue, c'est le `fetch` **par SHA** (`couldn't find remote ref` — le serveur a
> `uploadpack.allowReachableSHA1InWant` désactivé). Le remède n'est donc pas de
> pousser le commit ailleurs, c'est de fetcher **sa branche**. J'ai lu le document
> par l'API GitHub, et le protocole POSE confirme la marche suivie ici. J'ai donc travaillé sur les deux documents qui,
eux, existent (`.claude/skills/lauf4-train/SKILL.md`, `CONSIGNES-SIM5.md` dont §7)
et sur l'en-tête. **Si « LE PROTOCOLE POSE » nomme des portes que je n'ai pas
jouées, c'est cette lacune-là qu'il faut regarder en premier.**

### F. Suite immédiate, sans attendre de réponse

Les portes complètes sur la tête ne dépendent d'aucun identifiant : je les joue
maintenant et j'écris leur verdict au jalon 2. Quand le jeton et le `.env`
arriveront, la pose sera à une commande.

**La production n'est pas touchée, et ne le sera pas sans l'ordre de Wilfrid dans
la fenêtre de pose.**


---

## JALON 2 — portes complètes : TOUT VERT, et une troisième variable que personne n'avait vue

### A. Les deux portes, lues en clair (code de sortie nu)

| porte | code | ce qu'elle dit |
|---|---|---|
| `node scripts/v10/lauf4/liens.mjs --plan --controle` | **0** | 7356 gestes, 2151 liens ouverts, « rien à relancer » |
| `node scripts/v10/lauf4/refus-motif-leer.mjs` | **0** | 0 violation sur 7356 gestes |

L'arbre est resté **propre** après les deux : aucun artefact réécrit. C'est la
preuve, par un autre chemin que la parole du train, que le point fixe de la chaîne
était bien atteint à la tête — je n'avais donc pas à rejouer la chaîne, et je ne
l'ai pas fait (un artefact n'est cohérent qu'à la tête qui l'a engendré).

### B. Le banc — DEUX compositions, nommées, et leurs chiffres

**Composition prescrite par le protocole POSE**, jouée telle quelle :

| groupe | composition | fichiers | essais | code |
|---|---|---|---|---|
| A | les 13 du skill + **les 25** `gs0-*` + `sim5-ligne3-*` + `verwaltung-persistenz-*` | 40 | **319 verts** | **0** |
| B | `src/modules/lohn/__tests__` entière | 173 | **1895 verts** | **0** |

**Les deux tombent exactement sur les chiffres attendus (319 et 1895), 0 rouge.**

Deux écarts de DESCRIPTION, sans écart de chiffre, qu'il faut consigner parce
qu'une composition qui ne se décrit pas juste ne se rejoue pas juste :
- le protocole annonce « les 8 `gs0-*` » ; il y en a **25** dans l'arbre, et c'est
  en les jouant **tous** que l'on obtient 319. Les 319 attendus correspondent donc
  à 40 fichiers, pas à 23 ;
- le protocole annonce 173 fichiers pour `lohn` ; un `ls *.test.js` en compte
  **170**. Vitest en charge bien 173 : l'écart est mon motif, qui ne voyait que le
  premier niveau. Le chiffre du protocole est juste.

**Composition supplémentaire**, jouée d'abord pour couvrir le voisinage du
correctif (les 13 + les 3 bancs neufs du train + `sim5-ligne3` + 4 bancs `lohn`
+ les 13 `verlauf`) : **34 fichiers, 428 essais, 0 rouge, code 0.** Ce chiffre ne
se compare à aucun autre : il porte sa propre liste.

### C. Build de la tête, et invariants

```
npm run build  → EXIT=0   (Service Worker étampé : build Bhtb6sTG)
src/legacy/App.jsx : 22593 lignes  (attendu 22593)  ✓
src/styles.js      : 21440 lignes  (attendu 21440)  ✓
```
Arbre resté propre.

**Le marqueur est pré-validé sur le build de la tête** : son `DiagnoseView-*.js`
porte `2026-10-25T10:26:28.082Z` ×1 et `2026-10-25T08:12:41.402Z` ×0 — l'inverse
exact de ce qui est servi aujourd'hui.

⚠ **La recette d'après-pose ne doit pas supposer un nom de morceau.** Le nom du
`DiagnoseView-*` changera encore (les hachages des dépendances entrent dans le
sien). Il faut **remonter la chaîne** à chaque fois : HTML → `index-*` →
`App-*` → `DiagnoseView-*`, puis grep les deux littéraux dans ce dernier.

### D. UNE TROISIÈME VARIABLE, ET SON ABSENCE EST SILENCIEUSE

La coordination m'a corrigé à raison sur le blocage D.1 : la **clef** de production
est codée en dur elle aussi (`src/supabase.js:43`), pas seulement l'adresse. Mon
build sans `.env` porte donc déjà 1 adresse et 1 clef de production, et il ne
manque que `VITE_SUPABASE_URL_STAGING` + `VITE_SUPABASE_KEY_STAGING` pour que
`deploy-guard` passe (il exige les 2 mondes, 2 clefs **distinctes**, et
l'aiguillage par hôte).

**Mais une troisième variable manque, et le garde ne la regarde pas.** Mesuré sur
le morceau `push-*.js` des deux côtés :

| morceau `push-*.js` | chaîne base64 longue | `kein_schluessel` |
|---|---|---|
| servi aujourd'hui (`push-C5UcH7ko.js`) | **1** (la clef VAPID) | 0 |
| produit ici sans `.env` (`push-moa1ip67.js`) | 0 | **1** |

Le compilateur tranche la branche morte de `push.js:121`
(`if (!import.meta.env.VITE_VAPID_PUBLIC_KEY) return "kein_schluessel"`) : clef
présente ⇒ le littéral disparaît ; clef absente ⇒ la fonction y retourne toujours.

⇒ poser un build sans `VITE_VAPID_PUBLIC_KEY` **éteindrait les notifications push**
de l'app, sans un mot, avec un `deploy-guard` qui annonce « vérifié ». C'est
exactement la classe d'accident silencieux que ce garde existe pour empêcher, par
un chemin qu'il ne couvre pas. **Trois variables, donc, pas deux.**

### E. État — ce qui reste, et à qui

Tout ce qui ne demandait pas d'identifiant est **fait et vert**. Il reste :

1. **La pose elle-même** — bloquée : pas de `CLOUDFLARE_API_TOKEN`
   (`wrangler whoami` → « You are not authenticated »), pas de `.env`. Cette
   fenêtre est un conteneur cloud (`CLAUDE_CODE_REMOTE=true`), pas le poste de
   Wilfrid. Deux routes, à son choix : les secrets dans l'environnement cloud —
   et il faudra une **nouvelle** session, celle-ci ne les verrait pas — ou la pose
   depuis son PC.
2. **L'A/B de comportement** — pas jouable par cette fenêtre : `PERIMETRES-SIM5.md`
   n'attribue de comptes qu'à S1–S5, et CONSIGNES §4 interdit d'ouvrir un compte
   hors liste même pour vérifier. Recommandation soutenue par la coordination :
   la confier à **S2** (`p-rolle-lohn`). L'attribution appartient à Wilfrid.
   **Aucun compte n'a été ouvert ici.**

**La production n'est pas touchée.**
