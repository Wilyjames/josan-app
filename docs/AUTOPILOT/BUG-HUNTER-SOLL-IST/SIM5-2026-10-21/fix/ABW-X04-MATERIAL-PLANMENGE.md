# ABW-X04, quatrième site · la Planmenge d'un mois clos

**Ligne** O6 · **branche** `sim5/korrektur-o6` · **routé par** O1
(`ROUTAGE.jsonl` ligne 50) · **périmètre** `src/modules/material` — le mien.
**Verdict** CORRIGÉ. Banc **rouge d'abord 6/7**, puis **7/7 vert**.
`App.jsx` jamais ouvert en écriture.

## L'inventaire des entrées « vers O6 » du ROUTAGE

| # | écart | état | preuve |
|---|---|---|---|
| l.6 | **ABW-X18-DST-01** — `src/i18n.js` prêté à O6, geste ③ | **CORRIGÉ** | sha `12bda180c` (« ABW-X18-DST-01 geste 3 : la regle du changement d heure se dit en six langues ») |
| l.50 | **ABW-X04** — `MaterialMaBereich.jsx:473`, la Planmenge sans lecture de clôture | **CORRIGÉ par ce lot** | ce dossier |
| l.54 | ABW-X04 LagerAbgleich — **RÉTRACTÉ par O1** (« je m'étais trompé ») | **RIEN À FAIRE** | O1 constate que la garde existe et qu'elle est plus stricte que la sienne |
| l.56 | ABW-X04 LagerAbgleich (le routage d'origine) | **SUPERSÉDÉE par l.54** | la ligne 54 annule la 56 |

Aucune autre entrée n'est ouverte.

## L'écart

`src/modules/material/components/MaterialMaBereich.jsx:473`, avant :

```jsx
onPlanMengeAendern={(v,menge)=>updateWeek&&updateWeek(v.wi,w=>{const m=w.blocks?.[v.bi]?.mat?.[v.mi];if(m)m.menge=menge;})}
```

Vérifié avant d'écrire, et c'est net : dans TOUT le fichier,
`grep -c "istGeschlossen|monatsSperr|ersterGesperrterMonat|zentralesMonatsUrteil|abschlussRepository"`
rendait **0**. Un mois clos se rouvrait donc par la quantité planifiée d'un
article, depuis le volet du salarié, **en silence**.

O1 l'a trouvé en fermant les **trois écritures jumelles** de la coque
(`App.jsx` l.15444, 15796 et la suppression de position l.15979, son geste E) :
c'est littéralement le même callback, mot pour mot. Le quatrième vivait chez moi.

## Le correctif

### ① La porte, dans ma logique — `src/modules/material/logic.js`

**46 lignes ajoutées en FIN de fichier** (2849 → 2894), donc après la plus haute
citation LAUF-4 de ce fichier (2717). Deux imports complétés **sur place**
(l.27 et l.33, **ni l'une ni l'autre citée** ; les lignes citées 23 et 39 sont
intactes), **0 ligne insérée en tête**.

```js
export function matMonatVonRef(weeks, wi, bi, mi)              // lu comme App.jsx:22261
export async function materialPlanMonatStopp(weeks, ref, istGeschlossen)
```

Le lecteur de clôture arrive **en argument** : la logique reste pure, c'est
l'écran qui apporte le dépôt. Et une lecture qui **jette** ne ferme rien —
`ersterGesperrterMonat` avale déjà l'erreur, parce qu'un dossier illisible
n'est pas un mois clos (clause ⑤).

### ② L'écran — 1 ligne REMPLACÉE, 0 ajoutée

`MaterialMaBereich.jsx` reste à **686 lignes**. Les **18** citations LAUF-4 de
ce fichier ont été relues une par une contre HEAD : **aucune ne diverge**. La
ligne 473 n'est pas citée ; l'import a été complété sur une ligne existante.

```jsx
onPlanMengeAendern={async(v,menge)=>{if(!updateWeek||v?.wi==null)return;
  const motiv=await materialPlanMonatStopp(weeks,v,(k)=>abschlussRepository.istGeschlossen(k));
  if(motiv){toast&&toast(motiv,"err");return;}
  updateWeek(v.wi,w=>{const m=w.blocks?.[v.bi]?.mat?.[v.mi];if(m)m.menge=menge;});}}
```

Même forme que la garde d'O1 dans la coque. `weeks` était **déjà** une prop du
composant (l.92) : rien à faire passer de plus.

### Ce que je n'ai pas réinventé — et la dette que je nomme

La coque a sa porte (`App.jsx:22273` `zentralerMonatsStopp`) et son **mot
unique** (`App.jsx:22226` `monatsSperrSatz`), dont le commentaire énonce la
doctrine **n°326** : *« une seule autorité de mot pour un seul fait »*. Les deux
vivent dans `App.jsx`, qui m'est interdit en écriture et qu'un module ne peut
pas importer.

J'ai donc pris les **mêmes morceaux**, à leurs sources importables :

| pièce | source |
|---|---|
| `dayDate`, `monthKey`, `monthLabel` | `src/lib/dates.js` |
| la phrase du refus | la clef `"Monat abgeschlossen: keine Änderung mehr möglich."`, **déjà traduite dans les cinq langues** (`src/i18n.auto.js:7498`) — vérifié, 5 occurrences |
| la garde de clôture | `ersterGesperrterMonat` (`src/lib/bugs947/monatsgarde.js:54`) |
| le dépôt | `abschlussRepository.istGeschlossen` |

**Même mot, mêmes pièces, aucune phrase recopiée à la main** — et la clause ⑦
du banc est un garde-fou qui l'interdit (`MaterialMaBereich.jsx` ne doit pas
contenir « Monat abgeschlossen »).

**La dette, je ne la cache pas** : la PORTE existe maintenant en deux endroits,
la coque et mon module. C'est une conséquence de l'interdit, pas un choix de
confort. Elle part au ROUTAGE vers O1 : `monatsSperrSatz` et
`zentralerMonatsStopp` devraient vivre dans une lib que les deux importent.

**Fait notable** : aucun module ne consultait encore la clôture
(`grep` sur `src/modules` : zéro `ersterGesperrterMonat`). Celui-ci est le
premier — l'autorité du mois clos vivait entièrement dans la coque.

## Le banc

`src/modules/material/__tests__/sim5-abw-x04-die-planmenge-eines-abgeschlossenen-monats.test.js`

| # | ce que la clause tient | rouge → vert |
|---|---|---|
| ① | le mois d'une référence du plan se lit comme la coque le lit | ✗ → ✓ |
| ② | un mois OUVERT ne s'oppose à rien : motif vide | ✗ → ✓ |
| ③ | **L'ÉCART** : un mois CLOS refuse, avec le mot de la maison, le mois NOMMÉ et jamais sa clef brute | ✗ → ✓ |
| ④ | une référence qui ne désigne rien ne refuse rien (jamais de refus en aveugle) | ✗ → ✓ |
| ⑤ | une lecture qui **jette** ne ferme rien | ✗ → ✓ |
| ⑥ | **l'écran** interroge la porte **avant** d'écrire, et le refus se **dit** (toast) | ✗ → ✓ |
| ⑦ | **garde-fou** : le motif n'est jamais recopié à la main dans l'écran | ✓ → ✓ |

Rouge mesuré **6/7**, vert **7/7**. La clause ⑦ est verte des deux côtés, et
c'est voulu : elle interdit une régression que le correctif aurait pu
introduire.

### Un rouge qui venait de mon outil, et que je nomme

Au premier essai, ① et ③ ont échoué **après** le correctif
(`expected '2026-02' to be '2026-11'`). Ce n'était pas le correctif : ma fixture
écrivait `monday: "02.11.2026"` alors que la maison stocke `monday` en **ISO**
(`revDate` fait `new Date(x)`, et « 02.11.2026 » se lit février). Fixture
corrigée, puis **le rouge a été recapturé avec le banc DÉFINITIF** (sources
remises à HEAD, banc rejoué, 6/7, puis sources restaurées) — pour qu'aucun rouge
publié ici ne vienne de l'outil.

## Aucun vert perdu

| ce qui a été rejoué | fichiers | tests | résultat |
|---|---|---|---|
| le banc de l'écart | 1 | 7 | **7 vert** |
| `src/modules/material` + `src/modules/abschluss` | 113 | 1449 | **1449 vert** |

**Gate Sweep** : 673 portes, 4206 gruen, **0 rot**, 3197 ohne, ohneTor 68 —
inchangé. **Effets de bord** : aucun. Aucune dépendance ajoutée, aucun timeout
haussé, aucun rouge masqué, `--maxWorkers=1`.

## À router

**→ O1** : `monatsSperrSatz` (`App.jsx:22226`) et `zentralerMonatsStopp`
(`App.jsx:22273`) devraient descendre dans une lib importable, pour que la
doctrine n°326 — une seule autorité de mot — redevienne littéralement vraie.
Aujourd'hui la porte est en double, et c'est l'interdit sur `App.jsx` qui l'a
imposé, pas un choix.
