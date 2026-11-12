# ABW-X18-DST-01 — CORRIGÉ (geste ② de la décision DST), atterrissage COUPLÉ avec O2

**Ligne** : O1 la coque · **Verdict** : CORRIGÉ, rouge puis vert · **Branche** : `sim5/korrektur-o1`
**Ne s'intègre pas seul** : voir §7.

## 1. Ce que S5 a mesuré, et ce que ce lot ferme

S5, niveau `BROWSER_STAGING`, 21.10.2026 à 15 h 35, `ist/formes-X18-X15.json` :

> « aucun écran n'en dit rien. Le Wochenplan de la semaine 19–25.10.2026 affiche
> bien le dimanche 25.10 et porte des heures, mais n'énonce AUCUNE règle de
> comptage (0 phrase de règle relevée sur /plan). /bilanz et /monat énoncent des
> règles […] qui disent comment on PAYE une heure, jamais ce qu'est une heure
> cette nuit-là. »

Ce lot écrit cette règle sur `/plan`. Il ne touche **aucun calcul d'heures** :
le comptage lui-même est le geste ① de la ligne O2.

## 2. Pas périmé par la bascule 555

L'écart a été mesuré sur le lot 554 ; l'écran sert le lot 555 depuis 18 h 52.
Vérifié moi-même sur ma tête (`c504561f9`) :

```
git merge-base --is-ancestor f7c4044bd HEAD   →  vrai (le lot 555 est dessous)

git grep -i -cE "Zeitumstellung|Sommerzeit|Winterzeit" HEAD -- "src/*" \
    ":(exclude)src/**/__tests__/**" ":(exclude)src/__tests__/**"
(aucune sortie = ZÉRO occurrence)
```

Le fait mesuré tient mot pour mot sur le code que l'écran sert.

## 3. La règle, telle que le propriétaire l'a tranchée

`CONSIGNES-SIM5.md` §0 bis, 21.10 au soir, verbatim :

> « Tranche en heures écoulées : la nuit du 25.10 compte le temps réellement
> écoulé (la nuit fait 9 h de présence réelle), pour le repos et la paie.
> Écris-le au Soll et fais faire les trois gestes. »

C'est ce que la phrase d'écran dit, et rien de plus.

## 4. La cause

Il n'y a ici **ni bug de calcul ni objet manquant** : il manque une PHRASE, et
la maison en a déjà la forme ailleurs. `/bilanz` et `/monat` portent la leur
dans un `hint` d'une phrase (`src/legacy/App.jsx:12654`, clef `L01_VERDIENST` :
« Verdienst = Netto-Stunden × Stundenlohn je Funktion (Stammdaten) +
Zuschläge. Brutto-Schätzung ohne Abzüge. »). `/plan` n'avait pas la sienne, et
le mot même de la bascule n'existait nulle part dans `src/`.

Deuxième moitié de la cause, et c'est elle qui rendait la phrase impossible à
écrire honnêtement : **rien dans la maison ne sait voir une nuit de bascule.**
Les six lectures du moteur que le dossier d'O3 nomme comptent toutes à
l'horloge (`netMinutes` : `if(d<0) d+=1440` ; `arbzg.js` : `tag*1440+h*60+m` ;
`arbzgMap` ; `differenz.js` ; `abrechnung.js` : `MINUTEN_MAX = 1440`). Une
arithmétique de 1440 minutes par jour **ne peut pas** rendre autre chose que
24 : elle est aveugle au fait même qu'on veut annoncer.

## 5. Le correctif, et les trois contraintes qu'il respecte

Trois fichiers, et **aucune ligne ajoutée à `App.jsx`**.

| Fichier | Ce qu'il fait | Lignes |
|---|---|---|
| `src/modules/schale/zeitumstellung.js` | **neuf** · la clef i18n et `umstellungsNacht(montag)` | +80 |
| `src/modules/schale/components/ZeitumstellungHinweis.jsx` | **neuf** · le rendu, un `hint` et son ancre | +45 |
| `src/legacy/App.jsx` | l'import et le montage dans le bloc `hinweis` du Wochenplan | **3+ / 3−** |

**① `App.jsx` : REMPLACER, JAMAIS INSÉRER.** `git diff --numstat` rend
`3 3` : trois lignes réécrites, zéro ajoutée. Le fichier fait **22 161 lignes
avant comme après**, et les **1 404 citations** du LAUF 4 ne bougent pas d'un
cran. Comment : l'import est posé **en second sur la ligne 525**, et le
`</>),` du bloc `hinweis` remonte sur la ligne qui le précède pour libérer la
sienne. Une clause du banc garde ce compte de lignes.

**② Le calcul est sur de VRAIS instants.** `umstellungsNacht` compare deux
**midis locaux** consécutifs : l'écart midi → midi EST la durée de la nuit qui
les sépare. Midi, et pas minuit : à Berlin l'heure de 02:00 à 03:00 est
doublée le 25.10.2026 et sautée le 28.03.2027, un minuit nu est ambigu
certains jours, midi ne l'est jamais. La boucle balaie les six nuits
entièrement contenues dans la semaine affichée, sans supposer que la bascule
tombe un dimanche. Une semaine sans bascule rend `null` et l'écran ne dit
rien : un écran qui annoncerait le changement d'heure cinquante-deux fois par
an n'apprendrait plus rien la semaine où il compte.

**③ L'utilitaire que je n'ai PAS écrit dans `src/lib`.** `src/lib` est le
périmètre d'O2, qui y travaille en ce moment : la coque compte donc chez elle.
Ce qui mériterait d'exister, et que je nomme ici plutôt que de l'écrire :

> **`zeitumstellungIn(vonInstant, bisInstant)` dans `src/lib/dates.js`**,
> voisine de `berlinTag` / `berlinTageDiff` — elle rendrait la nuit de bascule
> d'un intervalle et sa durée réelle. **Six lieux du moteur la voudraient** :
> `lohn.js:netMinutes`, `arbzg.js`, `planungsAssistent.js:arbzgMap`,
> `woche.js:ruheVerstoesse`, `durchfuehrung/differenz.js`,
> `zeitbefund/abrechnung.js`. Tant qu'elle n'existe pas, `umstellungsNacht`
> compte pour SAVOIR QUOI ÉCRIRE, jamais pour payer quelqu'un.

## 6. Les textes, et la route vers O6

L'allemand naît chez moi ; **il EST la clef**, et `tt()` le rend tel quel tant
que le dictionnaire ne la porte pas : rien n'est cassé en attendant O6. La
clef et ses six langues partent dans `ROUTAGE.jsonl` (`ABW-X18-DST-01` → O6).

Le **nombre s'interpole** (`.replace("{stunden}", …)`) et n'entre jamais dans
la clef : une clef par valeur ferait deux phrases pour une règle. Une clause
du banc l'interdit (`ZEITUMSTELLUNG_REGEL` ne contient ni `23` ni `25`).

⚠ **Un piège de langue évité, qu'il ne faut pas défaire** : le polonais dit
`{stunden} h` et non un nom décliné, parce que le nom polonais s'accorde avec
le nombre (23 veut « godziny », 25 veut « godzin ») et qu'une seule clef ne
peut pas porter les deux. Le roumain, lui, est sûr : 23 et 25 prennent tous
deux « de ore ». C'est écrit dans le routage pour qu'O6 ne le « corrige » pas.

## 7. ⚠ ATTERRISSAGE COUPLÉ AVEC O2, ET IL N'EST PAS NÉGOCIABLE

Aujourd'hui, sur cette tête, `arbzgMap` — **la carte que /plan peint sur la
cellule** — compte encore à l'horloge : pour la nuit du 24 au 25.10.2026 elle
sort « <11h Ruhe » (10:30 h) là où `ruheVerstoesse`, posée sur de vrais
instants, ne sort rien (11:30 h). Deux lois du même nom, deux verdicts
opposés, sur le même écran.

**Ma phrase dit la règle DÉCIDÉE. Elle ne devient vraie à l'écran qu'avec
l'alignement d'O2** (geste ①, `src/lib/arbzg.js`, `planungsAssistent.js`,
`lohn.js/netMinutes`). Posée seule, elle annoncerait une règle que la pastille
de la même page contredit : ce serait pire que le silence d'aujourd'hui.

**Je n'ai PAS fusionné la branche d'O2**, et je ne le ferai pas. C'est la
coordination qui fait atterrir les deux ensemble. Dit aussi dans `etat/O1.json`.

## 8. Rouge d'abord, puis vert

Banc : `src/modules/schale/__tests__/sim5-x18-die-woche-der-zeitumstellung-nennt-ihre-regel.test.js`
(13 clauses). Aucune horloge truquée : les deux semaines sont des semaines
réelles du calendrier, lues sous `TZ=Europe/Berlin` réel, et une clause refuse
de mesurer sous un autre fuseau.

**Rouge** — `evidence/ABW-X18-DST-01/fix-o1/rouge.txt`, rejoué contre le banc
final avec le correctif entièrement retiré de l'arbre : **11 rouges sur 13**.

```
× les deux pièces de la coque sont livrées
× la nuit du 24 au 25.10.2026 est reconnue, et elle dure 25 h — pas 24
× la nuit du 27 au 28.03.2027 dure 23 h — le sens inverse
× la semaine du 19–25.10.2026 énonce la règle EN TOUTES LETTRES, avec ses 25 h
× le bloc `hinweis` du Wochenplan monte la pièce, avec le lundi de la semaine AFFICHÉE
  (… 11 au total)
```

Les **2 verts du rouge** sont les deux gardes, et c'est voulu : le fuseau est
bien Berlin, et `App.jsx` fait bien 22 161 lignes. Un banc qui ne sait pas ce
qu'il mesure ne prouve rien.

**Vert** — `evidence/ABW-X18-DST-01/fix-o1/vert.txt` : **13 sur 13**.

Le `25` d'octobre et le `23` de fin mars **sont eux-mêmes la preuve** que la
détection passe par de vrais instants : une arithmétique de 1440 minutes ne
peut rendre que 24.

### ⚠ Pourquoi pas jsdom, puisque le brief le demandait

Cette maison n'a **ni `jsdom` ni `happy-dom`** dans ses dépendances
(`p1.schirme-rendu.test.js` l'écrit mot pour mot : « la maison n a pas de DOM
au banc »), `vite.config.js` ne déclare aucun `environment`, et `node_modules`
est une **jonction** : ajouter une dépendance pour obtenir du vert est
interdit. Le banc rend donc par `renderToStaticMarkup`, comme
`wortlaut-474-portrait.test.js` le fait **déjà pour cet écran-ci**, et il lit
le montage de `/plan` dans la source de `PlanEdit` — le chemin que la maison
emploie partout où `App.jsx` n'exporte pas la pièce qu'il monte.

**Ce que ce banc ne prouve donc PAS** : la phrase peinte à l'écran. Cela reste
à la mesure de S5 sur le staging, et la ligne de mesure garde son verdict.

## 9. Aucun ancien vert perdu

| Banc | Résultat |
|---|---|
| `src/__tests__/i18n.coverage.test.js` + `wortlaut-474-portrait.test.js` | 31 verts |
| Gate Sweep moteur (`node scripts/v10/gardes/gate-sweep.mjs`) | 673 portes, **0 rouge** |
| `npx vitest run src/__tests__/gate-sweep` | 3 fichiers, 55 verts |
| `p3.coque` + `h3-telefon-474-reste` + `bugs947/l02/L01-textes-routes` | 113 verts |
| `lauf4/banc-ankertabelle` + `invarianten-register` + `bilan` + `harmonie-coque-menu` | 29 verts, 1 sauté (pré-existant) |
| `lauf4/code-anker-register` | **19 verts** (voir ci-dessous) |

**Aucune porte de repository n'est touchée** : le correctif est présentationnel.
Le Gate Sweep a tout de même été joué, et `src/diagnose/` n'a pas bougé.

⚠ **Un rouge d'atelier, et il n'est pas de l'application.**
`lauf4/code-anker-register.test.js` a **dépassé les 20 s** et rougi quand il
tournait dans un lot de quatre fichiers, pendant que trois autres lignes
travaillaient sur la machine. Rejoué **seul et au calme : 19 verts, 5,6 s de
tests.** C'est la famille exactement décrite dans `CONSIGNES-SIM5.md` pour le
lot 555 (« un dépassement de 20 s sous charge qui passait en 883 ms au
calme »). Rien n'a été haussé : **aucun timeout touché**, le banc est intact.

## 10. Les lois tenues

- `App.jsx` : **remplacé, jamais inséré**. 22 161 lignes avant et après, gardé
  par une clause du banc.
- `BEFUNDE-M4.jsonl` relu avant de corriger, les six constats un par un : le
  `bis` d'un Auszug dans un mois clos, une Rechnung stornée acceptée par
  `bestaetigen`, un Vorschuss sans acte d'audit, un état de trajet qui entre
  tel quel dans `praesenz.status`, le verrou du mois qui ne juge que le début
  d'un Leistungszeitraum (n°466), et `rechnung_zeitraum_zuordnen` sans verrou
  (n°467). **Aucun** ne touche le Wochenplan, les dates ni le changement
  d'heure : il n'y avait rien à ménager de ce côté.
- Aucun rouge masqué : **aucune** assertion affaiblie, aucun `skip` / `todo` /
  `it.fails`, aucun timeout haussé, aucun oracle, fixture, snapshot ou
  registre régénéré, aucun `KRITERIEN` ni exemption du Gate Sweep touchés,
  aucun `src/diagnose/*.json` édité.
- Rien hors périmètre : `src/lib` n'est pas touché (l'utilitaire manquant est
  **nommé**, pas écrit), `src/i18n.js` n'est pas touché (**routé** à O6).
- Lint : `npx eslint` sur les trois fichiers, **0 problème**. La première
  version exportait le calcul depuis le fichier de composant et faisait
  rougir `react-refresh/only-export-components` : le calcul est parti dans
  `zeitumstellung.js`, comme `mobbar.js` à côté de `Mobbar.jsx`.
- Aucune migration SQL. Aucun compte ouvert, aucun navigateur, aucun
  déploiement, aucune touche à la production.
- Poussé sur `sim5/korrektur-o1` **et sur aucune autre branche**. La branche
  d'O2 **n'a pas été fusionnée**.
