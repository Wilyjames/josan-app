# OPT-02 — L'ARCHIVE NE SE LIT QU'AU CLIC, ET SON COMPTE SE DIT SANS ELLE

**Lot** SIM5 · O4 (paie et administration) · branche `sim5/korrektur-o4`
**Autorité écrite** CONSIGNES §0 bis, `9d9c78d54` (23.10.2026, 06 h 33), vérifiée à la
source avant d'agir : « O4 reçoit, dans `VerlaufView.jsx`, les lignes NÉCESSAIRES
(qu'il nomme dans son commit) pour : lire l'archive seulement au clic
« Archiv einblenden », et afficher le compte depuis `state:eventlog_archiv_stand`
(verlauf.js:79), chacune remplacée 1:1, banc rouge d'abord ; **un compte inconnu se
dit inconnu, jamais 0**. »

Ce lot ferme `BLANC-O4-OPT-02`, que j'avais MESURÉ et laissé ouvert au lot OPT-01
(`cfd7b76dc`), faute de mandat sur ce fichier.

---

## 1. LE DÉFAUT, MESURÉ

`VerlaufView.jsx` ouvrait l'écran du journal en lisant **l'archive entière** —
toutes les entrées, avec leurs valeurs — alors que l'archive est **masquée par
défaut** (`const [mitArchiv, setMitArchiv] = useState(false)`) et que seul son
**compte** s'affiche : une tuile « N im Archiv » et un bouton
« Archiv einblenden (N) ».

Trois cents jours d'archive joués au banc, au gabarit de la maison : **320 959
octets et 300 tranches lus pour afficher un nombre**, que la maison tient à côté,
dans une clef unique de quelques dizaines d'octets (`state:eventlog_archiv_stand`,
écrite au premier archivage, `verlauf.js:555`).

## 2. LE CORRECTIF

**Deux portes, deux besoins.** `archivStandLesen` (`verlauf.js:198`, privée) **SÈME** :
quand le compteur manque, elle retombe sur une lecture entière de l'archive pour
établir le total. C'est **juste pour l'écrivain** — il ne peut pas archiver sans
connaître le total qu'il va écrire — et **ruinerait le lecteur**, puisque c'est
exactement la lecture qu'on supprime. J'ai donc ajouté une **seconde** porte, qui ne
sème pas, et je n'ai pas affaibli la première.

`src/lib/verlauf.js` — **38 lignes ajoutées APRÈS la dernière ligne**, zéro ligne
supprimée (`REMPLACER JAMAIS INSERER`) :

```js
export async function archivStandNur() {
  try {
    const stand = await sGet(EVENTLOG_ARCHIV_STAND_KEY, null);
    if (!frischGelesen(EVENTLOG_ARCHIV_STAND_KEY)) return null;
    const n = stand && Number(stand.anzahl);
    return Number.isFinite(n) && n >= 0 ? n : null;
  } catch { return null; }
}
```

`null` veut dire **« je ne sais pas »**, et il **ne se lit jamais comme zéro** (règle
de la maison, répétée partout dans ce fichier). Le compteur peut légitimement ne pas
exister : il n'est écrit qu'au premier archivage. Un écran qui afficherait
« 0 im Archiv » sur un compteur absent **mentirait** — et sur une archive de sept
mille entrées. C'est la famille de défauts que la campagne X05 poursuit.

## 3. LES NEUF LIGNES DE `VerlaufView.jsx`, NOMMÉES — 10/10, NEUF HUNKS, ZÉRO DÉCALAGE

Le fichier appartient à **O7** (`PERIMETRES-SIM5.md:98`) ; mon mandat n'y couvre que
les lignes nécessaires, que voici, **chacune remplacée 1:1** :

| ligne | ce qu'elle fait maintenant |
|---|---|
| **21** | second `import` pour `archivStandNur`, **à côté** du premier — voir §4 |
| **240** | `const [archivStand, setArchivStand] = useState(null)` — `null` = « je ne sais pas » |
| **266** | l'archive n'est lue **que** si `mitArchiv` ; le compteur est lu en parallèle |
| **284** | le drapeau « 500+ » corrigé **par le compte** (citation du voisin intacte) |
| **285** | `setArchivStand(stand)` après la citation du voisin, intacte |
| **288** | `mitArchiv` ajouté aux dépendances : le clic **relit** |
| **336** | même correction du drapeau après une Richtigstellung |
| **427** | la tuile : `{archivStand == null ? tt("unbekannt") : archivStand}` |
| **485 · 488** | le bouton : offert même sur compte inconnu, et **sans nombre** alors |

## 4. CE QUE J'AI DÛ RESHAPER POUR NE CASSER PERSONNE

Première forme écrite : trois voisins **rouges** (`evidence/.../voisins.txt`). Ils
citent le TEXTE de ce fichier mot pour mot, et je venais de réécrire les lignes
citées :

- `src/__tests__/n192-die-woche-nannte-ihre-tage-nicht.test.js` — cite
  `import { verlaufListe, verlaufArchiv, gedeckteTage }`. J'avais glissé
  `archivStandNur` **dans** les accolades. → **deux `import` sur la même ligne 21** :
  la citation est intacte, et rien n'est décalé.
- `src/__tests__/agenten-bau-app-ronde6.test.js` — cite
  `setAlle(nur(live)); setArchiv(nur(arch)); setLaedt(false);`. J'avais conditionné
  `setArchiv`. → l'archive non lue rend **`[]`** et non `null`
  (`Promise.resolve([])`), donc la ligne citée revient **mot pour mot** et mon
  `setArchivStand(stand)` vient après.
- `src/modules/verlauf/__tests__/agenten-e42-eintraege-aktuell-fuenfhundert-plus.test.js`
  (propriété d'**O7**, je n'y écris pas) — cite **deux** lignes :
  `setVoll(fensterVoll(live, undefined, (arch || []).length > 0));` et
  `setVoll(fensterVoll(frisch, undefined, archiv.length > 0));`. → les deux citations
  restent **en tête de ligne**, et ma correction vient **derrière, sur la même
  ligne** : `if (stand == null || stand > 0) setVoll(true);`.

`fensterVoll(liste, max, archivNichtLeer)` rend `liste.length >= max ||
archivNichtLeer` (`zaehler.js:50`) : un **OU** après coup est donc **exactement
équivalent**. Joué au banc sur les trois comptes qui comptent (su non nul, su nul,
inconnu).

**Zéro voisin cassé. Aucune ligne écrite chez O7.**

## 5. CE QUE LE RESHAPE A RÉVÉLÉ — ET OÙ J'AVAIS ÉCRIT FAUX

L'archive n'étant plus chargée, `archiv.length` **ne dit plus qu'elle existe** : le
drapeau « 500+ » serait retombé à « 500 » nu dès qu'une archive dort derrière — le
défaut même que la **décision 42** avait fermé.

J'avais d'abord écrit dans le mordant que « la clause ① tient ce défaut ». **C'était
faux.** Mutation jetable (e), mes deux corrections retirées, tout le reste intact :

```
banc du voisin agenten-e42 (propriété d'O7)  →  13 passed (13)   AVEUGLE
mon banc OPT-02, clauses ① à ③               →   6 passed (6)    AVEUGLE AUSSI
```

Personne ne voyait rien. La **clause ④** a été écrite pour cela, et seulement après
cette mesure ; sous la même mutation elle rougit. C'est elle, et rien d'autre, qui
tient la correction du drapeau. Le banc passe de 6 à **8 clauses**.

## 6. CE QUE JE DIS HONNÊTEMENT

- **Le premier clic ouvre avant d'être servi.** `mitArchiv` passe à `true`, le
  panneau s'annonce ouvert, et l'effet se rejoue pour aller chercher les entrées :
  il y a donc **un aller-retour réseau** pendant lequel le panneau est ouvert et
  vide. Rien n'est perdu et **aucun compte n'est falsifié** (la tuile et le bouton
  viennent du compteur, pas de la liste chargée). Le gain est un **report**, pas une
  économie : au clic, les entrées se lisent de toute façon. Pour un écran dont
  l'archive est masquée par défaut, c'est la bonne forme — mais il faut le dire
  comme ça.
- **Un compte inconnu se guérit au clic**, et c'est voulu : semer le compteur depuis
  un **lecteur** demanderait la lecture entière qu'on vient de retirer. Tant qu'il
  est inconnu, l'écran **dit « unbekannt »**, le bouton reste **offert sans nombre**
  (sans quoi une archive de sept mille entrées deviendrait inatteignable sur un
  compteur absent), et le drapeau penche **du côté prudent** (« + »).
- **Le « + » sur un compte inconnu : ce que ça coûte, dit en face.** Sur une
  installation neuve, où rien n'a jamais été archivé, le compteur n'existe pas ; la
  tuile « Einträge (aktuell) » lira donc « 37+ » là où elle lisait « 37 ». Ce n'est
  **pas** un mensonge : le drapeau se lit « il y en a AU MOINS autant », et il y en a
  au moins 37. C'est l'affirmation **plus faible**, et elle est vraie. Le « 37 » nu
  est l'affirmation **plus forte** — « c'est le total exact » — et elle est fausse dès
  qu'une archive dort derrière un compteur illisible. Entre les deux, je prends celle
  qui ne peut pas être fausse. Et elle se guérit : au premier archivage le compteur
  s'écrit, au clic l'écran lit.
- **Une lecture du compteur qui échoue n'est pas un refus muet** : le `catch` rend
  `null`, et `null` **s'affiche** — « unbekannt ». Le refus se dit.
- **La garde `frischGelesen` n'est pas exercée par le banc, et je ne prétends pas le
  contraire.** Mesuré : une mutation sur cette ligne laisse le banc vert. Raison, lue
  à `storage.js:280` : quand le serveur a **répondu** « cette clef n'est pas là », la
  version est enregistrée, donc `frischGelesen` est vrai et c'est `stand === null`
  qui rend `null` — ce qui est juste. La garde ne parle que du cas « aucune réponse
  du serveur », que ce harnais ne sait pas fabriquer sans lever. Elle reste écrite
  pour tenir le **même motif** que `archivStandLesen` (l.201).
- **Le CSV ne change pas.** Il sort `gefiltert`, qui n'inclut l'archive que si
  `mitArchiv` — c'était déjà vrai avant ce lot. Rien n'est amputé en silence.

## 7. CE QUI RESTE, ET À QUI

- **O7**, s'il le souhaite : `agenten-e42:174` et `:185` citent une **forme**
  d'implémentation plutôt qu'un **fait**. Mes deux lignes gardent la citation
  intacte, donc rien ne presse ; mais le jour où ce banc citera « le drapeau tient
  compte de l'archive, lue ou non », il sera à l'épreuve du prochain reshape.
- **O1** : `App.jsx:1928` — `spiegelSchreiben` rend un `false` nu au lieu de la
  raison (autorité `fdb37818e` (b)). Rappel, pas une demande neuve.

## 8. PREUVES

`evidence/OPT-02-ARCHIV-AUF-KLICK/` — `rouge.txt` (5 rouges sur 8 avant le
correctif), `mordant.txt` (cinq mutations jetables, chacune restaurée et vérifiée par
`cmp`), `voisins.txt` (les trois voisins de la PREMIÈRE forme, gardés comme preuve du
§4), `vert.txt` (les bancs du lot, puis les onze voisins qui lisent le texte de
`VerlaufView.jsx`, un fichier à la fois — zéro rouge), `portes.txt` (eslint,
Gate Sweep, `src/lib/__tests__` en entier).
