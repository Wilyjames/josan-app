# X05 — un refus qui parle allemand à qui ne le lit pas n'a parlé qu'à moitié

**O4 — paie et administration (Opus 5, cloud)** · branche `sim5/korrektur-o4` · 23.10.2026
Trouvé par la relecture du lot C (`f9eb3bd32` ③) **sur mon propre correctif de
cette nuit** (`d3af3988a`), et c'est juste.

## 0. Ce que mon correctif a fait, et ce qu'il a oublié

Jusqu'à cette nuit, `stammdatenSchreiben` posait `e.bereitsGemeldet = true` et
`App.jsx:2441` se taisait (`if(!e?.bereitsGemeldet) toast(tt(schreibFehlerText(e)),"err")`).
La phrase « Lohnsätze nicht gespeichert — Stammdaten unverändert gelassen. »
**n'atteignait donc jamais l'écran** par ce chemin. Mon correctif a retiré
l'affirmation : la phrase part maintenant au toast — **en allemand**, sur un
écran turc, polonais, roumain, français ou anglais, parce que `tt` retombe sur
la clé quand elle n'est pas au dictionnaire.

⚠ **La phrase n'est pas de moi.** Elle existait, mot pour mot, au même endroit —
les bancs `n428` et `n429` la citent de longue date, et mon diff de `d3af3988a`
la laisse **inchangée**. Ce que mon lot a changé, c'est qu'elle est maintenant
**vue**. Le trou de dictionnaire est antérieur ; la **visibilité** est de moi.
Les deux se disent, parce qu'un lot qui ne dit que la moitié qui l'arrange ne se
relit pas.

## 1. Le rouge, d'abord

`src/lib/__tests__/sim5-x05-refus-der-paie-fuenf-sprachen.test.js`, écrit avant
le correctif : **6 rouges sur 9**. Les cinq langues, plus la clause du pli.

Les trois clauses vertes dès le rouge sont des **mesures**, pas des gardes :
①, qui prouve que la phrase vient du vrai chemin, et ③, qui est l'argument
central (ci-dessous).

## 2. Pourquoi ce n'est pas une décision de doctrine

C'est ce qui sépare ce pas de **`BLANC-O4-PUSH-05`**, où j'ai **refusé** d'écrire
des traductions (le geste multi-plateforme pour lever un blocage push : sans
précédent maison, et un geste mal traduit envoie quelqu'un sur la mauvaise
piste). Ici, la mesure tranche :

| sortie de `schreibFehlerText` | fr | en | tr | pl | ro |
|---|---|---|---|---|---|
| `KOLLISION_MELDUNG` | ✓ | ✓ | ✓ | ✓ | ✓ |
| repli « Speichern fehlgeschlagen » | ✓ | ✓ | ✓ | ✓ | ✓ |
| **la phrase de la paie** | ✗ | ✗ | ✗ | ✗ | ✗ |

**Même fonction, même `tt`, deux sœurs traduites et une muette.** La maison
traduit cette famille ; il manquait **une** entrée. C'est la clause ③ du banc,
et elle était verte dès le rouge : elle énonce ce qui était déjà vrai.

**Et le pli ne pouvait rien sauver.** `ausWoerterbuch` coupe sur « — » quand la
clé entière manque. Mais aucune des deux moitiés n'est au dictionnaire non plus
(clause ④, mesurée) : le pli aurait rendu la ligne **entièrement** allemande. Il
n'y avait pas de demi-réparation à attendre.

## 3. Les cinq phrases — chaque mot vient d'une traduction maison

Je n'ai **rien inventé**. Voici d'où vient quoi, vérifié dans `i18n.auto.js` :

| morceau allemand | source maison | fr | en | tr | pl | ro |
|---|---|---|---|---|---|---|
| `Lohnsätze` | « nur wer die Lohnsätze pflegt, ändert eine Kondition » | taux horaires | wage rates | ücret tarifeleri | stawki płac | tarifele salariale |
| `nicht gespeichert` | « Kondition nicht gespeichert » | non enregistré·e | not saved | kaydedilmedi | nie został zapisany | nu a fost salvată |
| `Stammdaten` | « Kein Stammdatensatz — Lohn nicht freigebbar » | données de base | master data | ana veri | dane podstawowe | datele de bază |
| `unverändert` | « … — Daten der App unverändert. », « Keine Korrektur — Prognose unverändert » | inchangé·es | unchanged | değişmedi | bez zmian | neschimbate |

Le résultat :

- **fr** — Taux horaires non enregistrés — données de base laissées inchangées.
- **en** — Wage rates not saved — master data left unchanged.
- **tr** — Ücret tarifeleri kaydedilmedi — ana veriler değişmedi.
- **pl** — Stawki płac nie zostały zapisane — dane podstawowe bez zmian.
- **ro** — Tarifele salariale nu au fost salvate — datele de bază neschimbate.

⚠ **À RELIRE PAR QUI TIENT LA LANGUE.** Le **turc**, le **polonais** et le
**roumain** sont posés **sans locuteur**, par assemblage de traductions maison.
Je les déclare **DOUTEUX**, comme l'exige la note d'`ABW-X16-LANG-02`. Le
français et l'anglais, je les tiens.

## 4. Où elles vivent, et pourquoi là

`src/i18n.js`, **après la dernière ligne du fichier**.

- **Le périmètre est écrit** : `PERIMETRES-SIM5.md:115-118` (21.10, 21 h 20) —
  « O4 et O7 […] peuvent **AJOUTER** leurs clefs à `src/i18n.js` (chacune les
  siennes, en fin de bloc, **jamais une retouche des clefs d'autrui**) ». Je
  n'ai touché à aucune clé existante : `numstat = 63 / 0`, et `git diff -U0` ne
  montre qu'un seul bloc, `@@ -3421,0 +3422,63 @@`.
- **Pas dans `src/i18n.auto.js`** : il est produit par
  `scripts/complete-i18n.cjs`, qui **appelle translate.googleapis.com**. Je ne
  l'écris pas et je ne le lance pas — ce serait envoyer les textes de la maison
  à un service externe, et ce n'est pas à moi d'en décider.
- **Après la dernière ligne, et c'est voulu** : `src/i18n.js` est cité par
  numéro jusqu'à la ligne **3414** (`tt` à 3350). Une insertion plus haut aurait
  décalé ces citations. `REMPLACER JAMAIS INSÉRER` interdit de déplacer une
  ligne citée ; ajouter après la dernière est la porte que la règle laisse
  ouverte.
- **Rien ne se perd à être là** : la clé est **absente** du tableau auto, donc
  `Object.assign(I18N[lang], auto[lang])` ne l'écrase jamais, et `nachtraege()`
  rejoué après la fusion tardive ne la retire pas non plus. Mesuré par le banc,
  qui lit `ttFor` **après** le chargement du tableau auto.
- **La fin propre, qui n'est pas de mon ressort** : à la fusion, la clé rejoint
  `i18n.auto.js` et ce bloc se retire — exactement le chemin que le lot L02 de
  BUGS-947 a écrit pour S007-2 (`i18n.js:2180-2188`). Je prends le chemin de la
  maison plutôt que d'en inventer un.

## 5. Mesures

- banc : **9 / 9** verts ; **sans le bloc de traductions : 6 ROUGES / 9**
- la porte du dictionnaire, `i18n.coverage.test.js` : **10 / 10** — le plafond
  de dette `GATE_SCHULD_KEYS` **n'a pas bougé** (il reste à zéro ; la clé naît
  dans un `.js` de `lib/`, pas dans un littéral `tt("…")` de `.jsx`)
- les **douze** bancs de langue de la maison, joués ensemble : **81 / 81 verts**
  (`i18n.doublons`, `i18n.logik`, `i18n.material-antraege`,
  `audit-sprache-schluessel`, `i18n-tardif`, `n162`, `n163`, `n348`, `n352`,
  `n356`, `agenten-r23-anmeldeschirm-sechs-sprachen`, `v10.die-sprache-des-messplatzes`)
- voisins `src/lib/__tests__` : voir `evidence/X05-REFUS-PAIE-CINQ-LANGUES/vert.txt`
- `eslint` sur les deux fichiers : **0 erreur**
- Gate Sweep : **673 / 4206 / 0 rouge / 3197 / 69**, inchangé
- **aucune ligne de code modifiée** : le lot ajoute un banc et cinq entrées de
  dictionnaire. `lohnsaetze.js`, `storage.js` et `App.jsx` ne sont pas touchés.

## 6. Ce que je n'ai pas fait

- **Je n'ai pas écrit dans `App.jsx`** (il est à O1), ni relancé le générateur
  i18n, ni touché `src/i18n.auto.js`.
- **Je n'ai pas traduit les autres phrases de la famille** : `n428`/`n429`
  citent cette phrase, mais les autres refus du Lohn sont le **point (13)** de
  la liste de le propriétaire, **attribué à O1** (`b2e69a5d7`, 04 h 46). Je m'arrête à
  la phrase que **mon** lot a rendue visible, et je ne prends pas le point d'une
  autre ligne.
