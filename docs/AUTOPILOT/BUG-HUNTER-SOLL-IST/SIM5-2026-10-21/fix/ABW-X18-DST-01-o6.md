# ABW-X18-DST-01 · geste ③ (O6) — la règle du changement d'heure entre au dictionnaire

**Ligne :** O6 (les moyens, Opus 5, local) · **Branche :** `sim5/korrektur-o6`
**Décision de le propriétaire :** CONSIGNES-SIM5.md §0 bis, les trois gestes · geste ③
**Routage reçu :** `ROUTAGE.jsonl`, entrée `ABW-X18-DST-01`, de O1 vers O6
**Prêt du dictionnaire :** `PERIMETRES-SIM5.md`, 21.10 à 21 h 20 — « chacune les
siennes, en fin de bloc, jamais une retouche des clefs d'autrui »

Ce document couvre **la seule part ③** : les cinq traductions. Les gestes ①
(O2, les lectures de `src/lib`) et ② (O1, la phrase sur `/plan`) sont fermés
ailleurs, chacun sur sa branche.

## La cause

le propriétaire a tranché le 21.10 au soir : la nuit du changement d'heure se compte en
temps **réellement écoulé** — la nuit du 24 au 25.10.2026 dure 25 heures, celle
de fin mars 23, et cela vaut **pour le repos comme pour la paie**.

Le geste ② écrit cette règle en toutes lettres sur `/plan`. L'allemand s'écrit
chez O1, dans `src/modules/schale/zeitumstellung.js` :

```js
export const ZEITUMSTELLUNG_REGEL =
  "Diese Woche trägt die Zeitumstellung: Stunden zählen als tatsächlich verstrichene Zeit — die Nacht der Umstellung dauert {stunden} Stunden. Das gilt für Ruhezeit und Lohn.";
```

et `ZeitumstellungHinweis.jsx` le rend par

```jsx
🕑 {tt(ZEITUMSTELLUNG_REGEL).replace("{stunden}", String(nacht.stunden))}
```

**L'allemand EST la clef** : `tt()` le rend tel quel tant que le dictionnaire ne
la porte pas, donc rien n'est cassé en attendant — et c'est exactement ce qui
rend le trou invisible. Un soudeur polonais, roumain ou turc lit en **allemand**
une règle qui décide de son **repos** et de sa **paie**, sur l'écran même qui la
lui applique. Cinq langues sur six manquaient au dictionnaire.

La cause n'est donc ni dans le calcul ni dans l'écran : elle est que
`src/i18n.js` ne portait pas la clef. C'est le fichier prêté à O6.

## Le rouge, d'abord

Banc neuf : `src/__tests__/sim5-x18-die-regel-der-zeitumstellung-spricht-fuenf-sprachen.test.js`
— 20 clauses. Il passe la phrase à `ttFor(langue, clef)`, **le vrai traducteur
de l'application**, celui que `tt()` appelle au rendu : une clef que `ttFor`
rend identique à elle-même est une clef qui s'affiche en allemand.

Sorties : `evidence/ABW-X18-DST-01/fix-o6/rouge.txt` · `vert.txt`

| | avant | après |
|---|---|---|
| banc X18 · dictionnaire | **13 échecs / 20** | **20 verts / 20** |

Les 7 clauses déjà vertes au rouge le sont **par construction** et le disent :
l'allemand est la clef (clause 1), la clef ne porte aucun nombre figé
(clause 2), et le marqueur survit à une traduction qui n'a pas encore eu lieu
(clause 5). Les 13 rouges sont les cinq langues absentes (clauses 3 et 4), le
garde polonais (6), le garde roumain (7) et les deux effets nommés (8).

Extrait du rouge, qui dit la cause sans la deviner :

```
AssertionError: expected 'diese woche trägt die zeitumstellung:…' to contain 'repos'
Received: "diese woche trägt die zeitumstellung: stunden zählen als tatsächlich
verstrichene zeit — die nacht der umstellung dauert {stunden} stunden. das gilt
für ruhezeit und lohn."
```

## Le correctif

`src/i18n.js` — **45 lignes ajoutées, 0 retirée, aucune clef d'autrui touchée.**

Une constante et cinq `Object.assign`, posés **en fin de bloc `L01_*`**, après
la fermeture du dernier bloc existant (le roumain) :

```js
const L01_ZEITUMSTELLUNG_REGEL = "Diese Woche trägt die Zeitumstellung: …";
Object.assign(I18N.fr,{[L01_ZEITUMSTELLUNG_REGEL]:"…"});
Object.assign(I18N.en,{[L01_ZEITUMSTELLUNG_REGEL]:"…"});
Object.assign(I18N.tr,{[L01_ZEITUMSTELLUNG_REGEL]:"…"});
Object.assign(I18N.pl,{[L01_ZEITUMSTELLUNG_REGEL]:"…"});
Object.assign(I18N.ro,{[L01_ZEITUMSTELLUNG_REGEL]:"…"});
```

La clef et les cinq textes n'ont pas été **retapés** : ils sont extraits de
`ZEITUMSTELLUNG_REGEL` (branche O1) et de l'entrée de routage, puis comparés
caractère par caractère avant la pose. Résultat mesuré : clef **171 car.,
identique** à celle d'O1 et à celle du routage ; fr 176, en 159, tr 162, pl 158,
ro 183 — **les cinq identiques aux textes proposés par O1**. Aucune faute
manifeste à corriger : les cinq sont repris tels quels.

### ⚠ Aucune ligne citée par le LAUF 4 ne bouge

`src/i18n.js` est cité **par numéro de ligne** dans les artefacts du LAUF 4 —
`HERITAGE-LAUF-4.json` et deux gabarits `RETENUS`. Les citations relevées dans
tout le dépôt : `:6`, `:10`, `:2098`, `:2233`, `:2309`, `:2461`, `:2831`,
`:2833`, `:2838`, `:2863`, `:2869`. **La plus haute est 2869.**

Le bloc est donc posé **après la ligne 2917**, qui ferme le dernier
`Object.assign` du bloc `L01_*` — soit après toutes. Vérifié ligne à ligne
contre `HEAD`, et non supposé depuis la position :

```
2098 INTACTE   2233 INTACTE   2309 INTACTE   2461 INTACTE   2831 INTACTE
2833 INTACTE   2838 INTACTE   2863 INTACTE   2869 INTACTE
```

C'est la même précaution que celle qui a fait défaire l'insertion dans
`src/i18n.auto.js` au lot X16 (`etat/O6.json`, `ce_qui_a_ete_defait_et_pourquoi`),
et la même faute que les dix lignes de `verwaltung/repository.js` le 21.10 au
matin.

### ⚠ Le piège polonais, gardé et non défait

Le nom polonais s'accorde avec le nombre : **23 veut « godziny », 25 veut
« godzin »**. Le nombre est interpolé, donc une clef unique ne peut pas porter
les deux — et deux clefs sont interdites par la règle du nombre (le banc d'O1
exige déjà que `ZEITUMSTELLUNG_REGEL` ne contienne ni 23 ni 25).

Le polonais écrit donc **« {stunden} h »**, l'unité que la maison écrit déjà
ailleurs (« h/W », `fmtH`). Ce n'est pas un raccourci, c'est la seule forme
juste des deux côtés de l'année. **La clause 6 du banc le garde explicitement**
(`toContain("{stunden} h")` et `not.toMatch(/\{stunden\}\s+godzin/)`) : qui le
« corrigerait » en un nom décliné verra ce banc rougir avant l'écran.

Le **roumain** est sûr et la clause 7 le fixe : 23 comme 25 prennent
« de ore » (règle des nombres ≥ 20). Allemand, français, anglais et turc n'ont
aucun accord à craindre.

### ⚠ Le roumain s'écrit à la roumaine

Les valeurs sont écrites en `\uXXXX`, comme le reste du bloc `L01_*`, et
générées — jamais tapées. Le roumain porte donc `ș` / `ț`
(**virgule souscrite**) et non `ş` / `ţ` (**cédille turque**) : la
faute exacte que `BUGS-947 · L02` cure 21 fois juste en dessous dans ce même
fichier.

## Les cinq textes, tels qu'entrés

| | |
|---|---|
| **fr** | Cette semaine porte le changement d'heure : les heures se comptent en temps réellement écoulé — la nuit du changement dure {stunden} heures. Cela vaut pour le repos et la paie. |
| **en** | This week carries the clock change: hours count as time actually elapsed — the night of the change lasts {stunden} hours. This applies to rest periods and pay. |
| **tr** | Bu hafta saat değişimini taşıyor: saatler gerçekten geçen süre olarak sayılır — değişim gecesi {stunden} saat sürer. Bu, dinlenme süresi ve ücret için geçerlidir. |
| **pl** | W tym tygodniu przypada zmiana czasu: godziny liczone są jako czas faktycznie upływający — noc zmiany trwa {stunden} h. Dotyczy to odpoczynku i wynagrodzenia. |
| **ro** | Această săptămână conține schimbarea orei: orele se numără ca timp efectiv scurs — noaptea schimbării durează {stunden} de ore. Acest lucru se aplică timpului de odihnă și salariului. |

`{stunden}` s'interpole au rendu (25 ou 23). Il est présent **une fois et une
seule** dans chacune des six langues — `.replace` avec une chaîne ne remplace
que la première occurrence — et **aucune** ne porte de chiffre figé (clause 5).

## Aucun vert perdu

| banc | mesure |
|---|---|
| X18 · dictionnaire (neuf) | 20 / 20 — `evidence/…/fix-o6/vert.txt` |
| `i18n.coverage`, `i18n.doublons`, `i18n.logik`, `i18n.material-antraege`, `i18n-tardif` | **5 fichiers, 38 verts** — `evidence/…/fix-o6/voisins-i18n.txt` |
| `gate-sweep` + `gate-sweep.clause-301` + `gate-sweep.q-b1` | **3 fichiers, 55 verts** — `evidence/…/fix-o6/gate-sweep.txt` |
| `src/i18n.js` se charge | `import('./src/i18n.js')` → 11 exports |

Aucun de ces bancs n'a été édité. Aucune porte n'est touchée : le correctif ne
sort d'aucun composant, il n'ajoute que des entrées de dictionnaire.

**Le banc d'O1 (13 clauses) ne peut pas rougir de mon fait, et c'est mesuré, pas
supposé** : `sim5-x18-die-woche-der-zeitumstellung-nennt-ihre-regel.test.js`
n'importe ni `i18n.js` ni `I18N`, n'appelle ni `tt` ni `ttFor` — il rend le
composant par `renderToStaticMarkup` et lit `ZEITUMSTELLUNG_REGEL`. En banc la
langue est l'allemand, et `tt()` rend alors la chaîne telle quelle avant même de
regarder le dictionnaire (`if(LANG==="de")return str`). Mon ajout ne peuple que
`I18N.fr/en/tr/pl/ro`. Il n'a pas été rejoué ici : il vit sur la branche d'O1, et
`src/modules/schale/zeitumstellung.js` n'existe pas sur la mienne.

## Ce qui reste nommé

- **Les cinq textes sont ceux d'O1, repris tels quels.** Je ne parle ni le turc,
  ni le polonais, ni le roumain. Le piège polonais est tranché et gardé ; le
  reste de ces trois phrases est posé dans le ton du dictionnaire et **nommé
  comme relisible**, pas comme vérifié par un locuteur.
- **Ce bloc est un abri, pas une maison.** La note n°273 du même fichier pose la
  règle inverse — toute chaîne d'interface vit dans `i18n.auto.js` — et elle a
  raison. Ces six clefs suivent le chemin des douze du lot X16 : elles rejoignent
  `i18n.auto.js` à la fusion, et le bloc `L01_*` se retire avec elles. C'est la
  seule fin propre.
- **La fusion devra recaler ce bloc**, pas le recopier : O4 et O7 ajoutent les
  leurs au même endroit en ce moment, sur leurs branches. Les conflits d'ajout se
  résolvent à l'intégration, par la coordination.
- **L'écran n'a pas été relu.** Ce document atteste le **dictionnaire**, mesuré
  par `ttFor`. Que la phrase traduite apparaisse bien sur `/plan` la semaine du
  25.10 demande le geste ② d'O1 et une lecture d'écran par la ligne de mesure :
  aucun staging, aucun déploiement ici.
