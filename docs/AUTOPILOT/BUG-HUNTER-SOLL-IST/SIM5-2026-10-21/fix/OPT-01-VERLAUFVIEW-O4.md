# OPT-01 (suite) — `VerlaufView.jsx` : la ligne 266 ne se bornait pas seule ; **rendu en deux lignes, 266 et 288**

**O4 — paie et administration (Opus 5, cloud)** · branche `sim5/korrektur-o4` · 23.10.2026

**Le pas m'est écrit** : `CONSIGNES-SIM5.md` §0 bis, **`77162aeb3`** (23.10,
06 h 16, décision déléguée, §9 / O7 inactif), vérifié à la source avant d'agir :

> « O4 reçoit `src/modules/verlauf/components/VerlaufView.jsx` **pour UNE ligne,
> la 266**, remplacée 1:1 par l'appel borné `verlaufListe(null, spanne)` /
> `verlaufArchiv(null, spanne)` (journal borné `cfd7b76dc`), **banc rouge
> d'abord**, élargissement d'un jour UTC/local compris ; **rien d'autre dans ce
> fichier**. »

**Premier temps — je n'ai pas écrit cette ligne, et ce n'était pas un refus du
but.** « Banc rouge d'abord » est exactement ce qui l'a montré : **le rouge était
dans l'ordre lui-même** (mesuré en `9c78b3508`, le fichier rendu intact).

**Second temps — l'autorité a été AMENDÉE** : `CONSIGNES-SIM5.md` §0 bis,
**`fdb37818e`** (23.10, 06 h 27), vérifié à la source :

> « O4 a montré au banc (9c78b3508, 7/7) que la ligne 266 seule AMPUTERAIT le
> journal au rejeu de l'effet. **O4 reçoit `VerlaufView.jsx` pour DEUX lignes,
> 266 ET 288**, chacune remplacée 1:1 : lecture bornée ET effet qui se rejoue
> quand la période change (forme (b) de son banc). »

**C'est donc RENDU, sous la forme (b)** — et en l'écrivant j'ai trouvé un
troisième piège que ni l'ordre ni mon premier banc ne nommaient (§5).

## 1. Trois faits, lus au dépôt et joués au banc

**① L'effet de chargement ne dépend pas de la période.** Il se déclare
`useEffect(() => { … }, [nurKey])` : `fPeriode`, `fTag`, `fWoche`, `fMonat`,
`fJahr` n'y sont pas. Changer de mois **ne relit rien** — le filtre est
entièrement en mémoire (`verlaufSuchen`, dans un `useMemo` qui, lui, dépend de
la période).

**② À l'ouverture, aucune période n'est posée.** `fPeriode` vaut `"alle"` — « tout
le journal, comme avant », dit le code — et les quatre champs de date sont
**vides** ; ils ne sont semés qu'**à l'intérieur** de l'effet, **après** la
lecture. Donc, joué sur les vraies fonctions :

```
verlaufSpanne("alle", { tag:"", woche:"", monat:"", jahr:"" })  →  {}
spanneWeit({})                                                  →  null
```

`null` fait lire **comme avant** (c'est le repli que j'ai écrit dans
`verlauf.js#scheibenLesen`). **Le remplacement 1:1 est donc INERTE à
l'ouverture : zéro octet gagné.**

**③ Et il est DANGEREUX au rejeu.** L'écran le dit lui-même, ligne 271 :
« l'effet se rejoue si `nurDomaenen` change » — et `nurDomaenen` vaut
`EIGENE_VERLAUF_DOMAENEN[drole]` (`App.jsx:6052`), donc il change **avec le
rôle**. Si l'effet se rejoue alors qu'un mois est choisi, une lecture bornée ne
rend **que ce mois** ; `setAlle` garde cette liste, et l'écran **remis sur
« alle » montre un journal AMPUTÉ sans le dire**. Le drapeau `fensterVoll`, qui
se prononce sur la liste lue, mentirait avec lui.

Un journal qui montre moins qu'il ne contient, en se présentant comme entier,
est précisément le piège que cette campagne poursuit — « un inconnu montré
comme un fait ».

## 2. Le banc, et ce qu'il garde

`src/__tests__/sim5-opt-01-verlaufview-der-schirm-der-alles-zeigt.test.js` — 7
clauses, 7 vertes.

**La clause ⑥ n'est PAS un gel.** Elle ne dit pas « que la ligne 266 reste
entière ». Elle dit : **si la lecture se borne, alors l'effet doit dépendre de
la période.** Les deux formes sont permises ; la seule interdite est celle qui
ampute. Mesuré, mutations jetables, fichier restauré par `cmp` :

| mutation de `VerlaufView.jsx` | banc |
|---|---|
| **(a)** borné, dépendances rendues à `[nurKey]` — la forme **qui ampute** | **2 ROUGES / 9** |
| **(b)** dépendances portant les **champs bruts** — la forme **qui relit tout deux fois** | **1 ROUGE / 9** |
| **la forme LIVRÉE** — bornes aux dépendances | **9 / 9 verts** |

Le message du rouge nomme la moitié manquante :
`« lecture bornée : elle DOIT se rejouer quand la période change: expected 'nurKey' to match /fPeriode/ »`.

## 3. Ce qu'il faudrait — deux lignes, et un arbitrage qui n'est pas le mien

```js
// l. 266
const sp = verlaufSpanne(fPeriode, { tag: fTag, woche: fWoche, monat: fMonat, jahr: fJahr });
const [live, arch] = await Promise.all([verlaufListe(null, sp), verlaufArchiv(null, sp)]);
// l. 288
}, [nurKey, fPeriode, fTag, fWoche, fMonat, fJahr]);
```

C'est **deux** lignes, dans un fichier où l'extension m'en donne **une**. Mais
le nombre de lignes n'est pas la vraie raison de m'arrêter :

⚠ **C'est un arbitrage, pas une évidence.** Aujourd'hui l'écran paie **une**
grosse lecture, puis filtre en mémoire : changer de mois est **instantané**. Le
borner échangerait cela contre **un aller-retour par changement de période** —
et **sans alléger l'ouverture**, puisque l'ouverture montre « alle ». Le gain
mesuré du lot OPT-01 (11,9 ×) vient de l'autre appelant, celui qui **tient** sa
période et filtrait après avoir tout lu : `dokumentation/repository.js:557`.
C'est déjà rendu.

Ce choix appartient à qui tient l'écran (**O7**, `PERIMETRES-SIM5.md:98`) ou à
le propriétaire. Je l'ai mesuré pour qu'il se décide sur des chiffres ; je ne le prends
pas à leur place.

## 3 bis. ⚠ LE TROISIÈME PIÈGE : les dépendances « correctes » relisent TOUT DEUX FOIS

La forme que le greffon `react-hooks` recommande — mettre les champs bruts aux
dépendances, `}, [nurKey, fPeriode, fTag, fWoche, fMonat, fJahr]);` — **double le
coût qu'on vient de diviser**, et il faut l'avoir vu pour ne pas l'écrire.

**L'effet SÈME lui-même ces quatre champs** (`setFTag((v) => v || isoDay(d))`,
l. 273-276). Au montage : les champs sont vides → lecture n° 1 (non bornée,
puisque « alle » ne porte aucune borne) → le semis les remplit → **les
dépendances changent** → lecture n° 2, non bornée elle aussi. **Deux lectures
entières du journal à chaque ouverture.**

La forme livrée met donc aux dépendances **les BORNES**, pas les champs :

```js
}, [nurKey, verlaufSpanne(fPeriode, {…}).von, verlaufSpanne(fPeriode, {…}).bis]);
```

Pour « alle », les deux valent `undefined` **quoi que portent les champs** : le
semis ne relit rien. Le tableau garde une longueur fixe (3), donc React ne s'en
plaint pas. La clause ⑥ du banc encode cet invariant : **aucun champ que l'effet
sème ne doit figurer à l'état brut dans les dépendances** — mesuré sur le texte,
et le mordant le prouve (forme (b) ci-dessous).

⚠ **Ce que cette forme coûte, et je ne le cache pas** : `eslint` pose **3
avertissements** sur cette ligne (`exhaustive-deps` : « complex expression in the
dependency array », et les champs « manquants »). **0 erreur**, donc la Porte
reste verte, mais ce fichier n'en avait aucun avant moi. Le remède que le greffon
nomme lui-même — extraire la spanne dans un `useMemo` au-dessus de l'effet —
demanderait une **troisième** ligne, que l'extension ne me donne pas. Je le dis
plutôt que de laisser « eslint 0 erreur » le cacher ; la troisième ligne est à un
mot écrit de distance.

## 4. ⚠ Ce que j'ai trouvé en mesurant, et que je nomme sans le corriger

**`BLANC-O4-OPT-02`** — en cherchant où cet écran paie vraiment, je suis tombé
sur plus gros que la ligne qu'on me demandait de borner.

**À l'ouverture, l'écran lit l'ARCHIVE ENTIÈRE** — toutes les entrées, avec
leurs valeurs — **alors qu'elle est masquée par défaut** : `mitArchiv` part à
`false`, et il faut un clic sur « Archiv einblenden » pour la voir.

Et **ce qu'il en montre avant ce clic n'est qu'un COMPTE** : la tuile
« im Archiv » affiche `{archiv.length}`, le libellé du bouton le répète. Or **la
maison tient déjà ce compte à part** : `state:eventlog_archiv_stand`
(`EVENTLOG_ARCHIV_STAND_KEY`, `verlauf.js:79`) — « quelques dizaines d'octets »,
dit son propre commentaire, et il existe **précisément** pour ne plus relire les
entrées afin de les compter.

**Ce que je ne fais pas, et pourquoi :**

1. l'écran est à **O7** et mon extension n'y couvre **qu'une** ligne, la 266 ;
2. le lecteur du compteur (`archivStandLesen`) **n'est pas exporté** de
   `verlauf.js` — qui est, lui, dans mon périmètre. Je *pourrais* l'exporter,
   mais **un export sans appelant est du code mort**, et je n'en écris pas en
   espérant un appelant ;
3. et le gain est un **report**, pas une économie : au clic, les entrées devront
   être lues de toute façon. C'est la bonne forme pour un écran dont l'archive
   est masquée par défaut, mais il faut le dire ainsi.

⚠ **Un piège pour qui le prendra** : le compteur rend `null` quand il ne sait
pas, et la règle de la maison est que **`null` ne se lit jamais comme zéro**. Un
écran qui afficherait « 0 im Archiv » sur un compteur inconnu mentirait — c'est
exactement la famille de défauts que cette campagne poursuit.

Les clauses ⑦ et ⑧ du banc **mesurent** cet état ; elles n'exigent rien et ne
gèlent rien.

## 5. Mesures

- banc **9 / 9** (7 sur la ligne 266, 2 sur `BLANC-O4-OPT-02`) ; mordant **(a) 2 rouges**, **(b) 9 verts**
- `src/modules/verlauf` : **13 fichiers / 187 tests verts**
- `eslint` : **0 erreur**
- Gate Sweep : **673 / 4206 / 0 rouge / 3197 / 69**, inchangé
- **aucune source modifiée** : `git diff` est **vide**, et `VerlaufView.jsx` est
  restauré **octet pour octet** après chaque mutation (`cmp`). Ce lot n'ajoute
  qu'un banc.
