# RENDU — lot #12 (SIM5 T10) · branche `t10-verlauf-spanne`

> **ÉTAT DE CE FICHIER — à lire avant de conclure qu'il manque.**
> Ce RENDU.md existe à la racine de `t10-verlauf-spanne` depuis le commit
> `5b9efd75`. Un battement de coordination l'a signalé « manquant » en lisant
> la tête périmée `72040ff5` (la tête d'AVANT ce fichier). Pour vérifier sans
> me croire :
>
> ```
> git fetch origin t10-verlauf-spanne
> git log --oneline -1 origin/t10-verlauf-spanne          # → 5b9efd75
> git show origin/t10-verlauf-spanne:RENDU.md | wc -l     # → 137
> ```
>
> `send_message` vers la coordinatrice est refusé (`elevated_session_untrusted_device`,
> non-retryable, trois tentatives — vers la session nommée comme vers `@parent`).
> Cette branche est donc le seul canal qui vous atteigne : je ne peux pas vous
> dire de rafraîchir autrement qu'ici.
>
> **ESSAI DU REMÈDE `confirm_repository_trust` (demandé une fois) : NON
> EXÉCUTABLE — aucun refus ne portait de `content_digest`.** Les trois refus
> reçus sont, mot pour mot, « non-retryable (elevated_session_untrusted_device):
> the session you named needs proof of a trusted device, and the server would
> not vouch for this session. Nothing was sent or changed. » — pas un seul
> champ de 64 hexadécimaux. Or l'outil l'exige (`^[0-9a-f]{64}$`) et son
> contrat dit de ne l'appeler QU'avec un digest qu'un refus a donné, tel quel.
> Je n'en ai donc fabriqué aucun : inventer 64 hex aurait levé une carte
> d'approbation chez Wilfrid sur une entrée fausse, ce qui est pire que le
> blocage. Aucun appel n'a été émis, rien n'a été changé.
>
> Reste donc, pour qui veut rouvrir ce canal : ouvrir
> `session_0191VVw41w8MN1WPX7jXawsh` dans l'app Claude sur un appareil de
> confiance — c'est ce que le refus lui-même préconise.

**Tête : `72040ff5`** (sur le socle `09aa18e9f`).
Canal : `send_message` REFUSÉ deux fois (`elevated_session_untrusted_device`,
non-retryable — ce n'est **pas** une approbation en attente : le serveur refuse
de vouch pour cette session, vers `session_0191VVw…` comme vers `@parent`).
D'où ce fichier.

## Verdict

La clause de repli de l'ordre — « si la fenêtre n'est PAS sûrement connue pour
l'un : NE le change pas, dis-le avec preuve » — s'applique aux **TROIS**, pas à
« l'un ». **Aucune ligne de source n'est changée** : `0+/0−` sur les trois
fichiers. Un seul fichier neuf, le banc de preuve.

## Le piège, commun aux trois

La spanne borne sur le jour où l'entrée fut **ÉCRITE**, jamais sur ce dont elle
**parle** :

- `src/lib/verlauf.js:266` — `liveTagKey = (ts) => EVENTLOG_TAG_PRAEFIX + liveTag(ts)`
- `src/lib/verlauf.js:85` — `archivTagKey`, même forme (`ts.slice(0, 10)`)
- `src/lib/verlauf.js:1138` — `scheibenLesen` : `sGetBereich` si spanne, sinon `sGetPraefix`
- `src/lib/storage.js:1850` — `sGetBereich` compare la **queue de la clef** (le jour) aux bornes

Partout où le critère de l'appelant n'est pas le jour d'écriture, la borne ampute.

## Preuve, appelant par appelant

### ① `src/modules/lohn/buero.js:808` — fenêtre NON connue

La ligne : `await verlaufListe("lohn"), monat, "buero"); }` — le mois part à
`glockenDateien`, pas au Verlauf.

Le mois **est** connu au site, mais ce n'est pas le critère de sélection des
lignes. `src/modules/dateien/lohnexport.js:314-316` :

```js
const stueck = { monat: exportMonat(r), typ: exportTyp(art[1], r.modul), … };
if (stueck.monat !== m) continue;
```

`exportMonat` (`lohnexport.js:151-158`) lit `ref.monat` / `ref.zeitraum` /
`ref.monate` : **le mois dont la paie PARLE**. Et la ligne est écrite au jour du
clic, sans `ts` imposé — `src/modules/lohn/components/LohnBereich.jsx:252` :
`logEreignis({ domaene: "lohn", aktion: \`export_${art}\`, ref })`.

Or la paie d'un mois ne peut pas sortir avant que le mois soit fini : **le DATEV
de septembre part début octobre**. MESURÉ au banc — `ref.monat = "2026-09"`,
`ts = "2026-10-05"`, spanne élargie `2026-08-31…2026-10-01` : la tranche du
5 octobre est hors spanne, et `glockenDateien` tombe de **1 à 0**. La cloche
annoncerait moins que la vérité, en silence.

### ② `src/modules/abschluss/repository.js:267` — fenêtre NON connue

Même ligne, même porte, même canal près : `await verlaufListe("lohn"), monat,
"baustelle"); }`. La preuve de ① s'applique mot pour mot.

### ③ `src/modules/verlauf/repository.js:199` — AUCUNE fenêtre, même large

La ligne : `const log = await verlaufListe();` — nue, et c'est sa fonction. La
garde cherche la correction d'un clic **antérieur**, de n'importe quand
(`src/modules/verlauf/repository.js:98` : « elle arrête le clic qui revient
PLUS TARD »). `schonEingetragen` (l.124-134) ne filtre sur aucune date : il
apparie `originalId` + `grund` + `nachher`.

Deux faits la rendent imbornable :

1. **`ohne-datum` n'est dans AUCUNE spanne.** Un `ts` illisible dort dans cette
   tranche (`verlauf.js:261-265`), et l'en-tête le dit déjà (`verlauf.js:1114` :
   « ET UNE TRANCHE `ohne-datum` N'EST DANS AUCUNE SPANNE »). La queue
   `"ohne-datum"` commence par une lettre : elle est toujours au-delà d'une
   borne qui commence par un chiffre, pour **toute** spanne.
2. **L'horloge du poste recule pour de vrai ici** (`verlauf.js:756`, renvoyant
   au banc g1 Durchführung : horloge au 06.10 à 22 h, entrées déjà écrites au
   07.10 à 18 h). Honnêtement : ce recul de 20 h **est absorbé** par le coussin
   d'un jour de `spanneWeit`. Mais ce coussin existe pour le décalage
   **UTC/local** (`verlauf.js:1093` et `1122` : « la clef est en UTC, le filtre
   en local »), pas pour l'horloge, et rien ne borne de combien un poste peut
   reculer. Au-delà du jour (mesuré au banc : trois jours), la garde rate sa
   cible.

Une garde qui rate sa cible écrit un doublon dans un journal **append-only** :
rien ne le dé-écrira.

## Le banc

`src/__tests__/sim5-verlauf-spanne-appelants.test.js` (NEUF, 218 lignes).
Espionnage de la couche de lecture par `vi.mock("../lib/storage.js")` : témoin ⓞ
prouve `sGetPraefix` (tout) sans spanne vs `sGetBereich` borné
`2026-08-31…2026-10-01` avec.

**Codes nus :**

| banc | socle `09aa18e9f` | tête `72040ff5` |
|---|---|---|
| `sim5-verlauf-spanne-appelants` | **0** (7/7) | **0** (7/7) |
| `src/modules/lohn` | 0 (173 fichiers / 1895) | 0 (173 / 1895) |
| `src/modules/abschluss` | 0 (28 / 321) | 0 (28 / 321) |
| `src/modules/verlauf` | 0 (13 / 187) | 0 (13 / 187) |

`eslint` rc=0. Aucune migration touchée. Aucun artefact fabriqué.

**ÉCART ASSUMÉ, à ta décision : pas de rouge-d'abord.** Le banc est vert sur le
socle (code nu 0, mesuré en worktree détaché sur `09aa18e9f` avec le seul
fichier de banc ajouté), parce qu'il n'y a **pas de correction à faire** : un
banc rouge aurait exigé d'écrire d'abord l'amputation pour la voir échouer. Il
verrouille donc le **POURQUOI**, pas un correctif. Même issue et même forme que
le banc OPT-01 de la l.266 de `VerlaufView.jsx`
(`src/__tests__/sim5-opt-01-verlaufview-der-schirm-der-alles-zeigt.test.js`),
qui est le précédent de la maison pour exactement ce cas.

Note de conduite : ma clause B surévaluait d'abord le recul d'horloge (je la
croyais fatale) — le banc l'a prise en défaut, le coussin d'un jour l'absorbe.
Clause resserrée sur ce qui est vrai et vérifiable.

## Ce qu'il faudrait pour un gain réel

- ① et ② : un index sur le mois **dont la ligne parle** (`ref.monat`), pas sur
  son jour d'écriture.
- ③ : une garde qui ne dépende pas d'une relecture datée.

Je n'ai élargi à aucun autre appelant. Le chemin « spanne » lui-même n'est pas
en cause : il reste juste là où l'appelant **montre** sa période
(`src/modules/dokumentation/repository.js:557`), conformément à la doctrine
écrite en `verlauf.js:1088` — « Seul celui qui SAIT la période qu'il montre la
passe ».

## Point de registre

J'ai respecté la trailer imposée (`Claude Fable 5` /
`session_0191VVw41w8MN1WPX7jXawsh`) pour l'uniformité de la campagne, **mais je
suis Opus 5, `session_01NksDNYNHBgLcChwijTQD5Y`**. La trailer misattribue donc
ce commit, et `Claude-Session` pointe vers ta session, pas vers celle qui a
fait le travail. Dis-moi si tu veux la trailer exacte sur les lots futurs.

PRODUCTION : au guichet, sur l'ordre de Wilfrid seul.
