# X05 MISSING REASON — les domaines `lohn` et `dateien`

**Ligne** O4 · **Branche** `sim5/korrektur-o4` · **22.10.2026**, TZ Europe/Berlin
**Demande** le propriétaire : « étends la règle aux autres domaines (lohn, dateien, abwesenheit) ».

---

## 0. Ce qui est à moi, et ce qui ne l'est pas

`abwesenheit` est à **O3** (`PERIMETRES-SIM5.md` l.94). §9 des consignes interdit
de corriger hors de son périmètre : **routé, pas touché**, avec la recette
complète dans `ROUTAGE.jsonl`. `lohn` et `dateien` sont à moi : traités ici.

Second routage, d'une autre nature : `LohnabzuegeTab.jsx` est **mon écran** mais
pousse `sonstigeAntraegeRepository` (`src/modules/antraege`, à O3). Je n'y
applique pas la règle — si O3 renomme une porte, mon écran mentirait en silence,
exactement le défaut que ce lot corrige. Deux sorties proposées, à trancher par
la coordination. Même question pour `BaustellenPostfach`, qui pousse aussi
`kraftstoff` et `ln` ; `dateien` est à moi et c'est celui-là que je garde.

---

## 1. Le verdict qui a changé le lot : TROIS ÉCRANS SONT DÉJÀ CONFORMES

**La réponse n'était pas « étendre le hook partout ».** La maison a déjà appris
cette leçon dans `lohn`, et mieux écrite que chez moi :

| Écran | Ce qu'il fait déjà | Décision |
|---|---|---|
| `BueroTab:102` | `darfSchreiben("buero", drole, schreibRechte)` — la matrice **avec** la surcharge | n°392, R05/A1, bloc BE (trois fois dans ce fichier) |
| `BueroKalender` | reçoit `darfBuchen` de son hôte et affiche son `sperrgrund` | — |
| `LohnBereich:719` | `darfLohn("lohn", drole, schreibRechte)` | — |

Et `src/modules/lohn/rechte.js` porte déjà **le refus en toutes lettres**
(`rechtEntzogenText`, décision S19 du 05.09), qui nomme le domaine, sa clé
technique et qui le porte encore.

**Ces trois écrans ne sont PAS touchés.** Poser mon hook par-dessus aurait ajouté
un **second verrou sur la même matière** — le défaut exact que ces trois
décisions ont retiré. Un correcteur qui étend une règle sans regarder si elle
existe déjà fabrique le défaut qu'il croit corriger.

---

## 2. Ce qui restait : trois trous, trois mécanismes différents

Les six premières clauses du banc sont **vertes** et c'est elles qui rendent ces
trois trous **mesurés** et non supposés.

### ① `KonditionenGueltigAb:80` — le droit de VOIR tenant lieu du droit d'ÉCRIRE

`darf = darfLohnsaetze(drole)`, c'est-à-dire
`ansichtenVon(drole).includes("loehne")` (`lib/lohnsaetze.js:153`) : **une vue,
pas une écriture**. La porte `lohnRepository.konditionenSetzen` porte **deux
verrous** — son propre `darfLohnsaetze` (`repository.js:817`) **et** le
`torWache("lohn")` de l'enveloppe (`repository.js:987`) — et pour `qm` ils
répondent **deux choses**.

**Mesure (clause ⓪a, verte)** : `qm` est le **seul** profil de la maison qui voit
les Löhne sans écrire le domaine `lohn` — le même témoin que pour `verwaltung` ce
matin. L'écran lui offrait le geste, la porte le refusait.

**Correctif** : l'écran demande **aussi** la garde qu'il pousse. Pas une seconde
liste de rôles — **la même garde**, qui lit la surcharge vivante. Et le refus
s'affiche **à demeure**, au lieu de vivre seulement dans un `title` qu'un doigt
ne survole jamais.

### ② `BaustellenPostfach:682` — la surcharge que l'écran ne lisait pas

`darfSchreiben("dateien", drole)` : **le troisième argument manquait**. Sans
`overrides` (`roles.js:1847`), l'écran retombe sur la matrice **figée** quand la
porte lit la surcharge **vivante** (`torWache` → `schreibRechteAktuell()`). Ils
divergent dès que la direction touche au tableau des SCHREIBRECHTE, **dans les
deux sens** : un droit retiré et l'écran offre encore, un droit donné et l'écran
cache toujours.

**Mesure (clause ⓪b, verte)** : sous une surcharge qui retire `dateien`, la
matrice figée dit *oui* et la garde dit *non*, sur le même profil.

**Et ce n'est pas une trouvaille isolée** : une autre ligne a corrigé le **versant
portes** de cette même famille à 14 h (`07aad1246`, « la surcharge vivante mord
aussi aux portes gardées à la main » — `darfDateien` prend désormais l'ambiant).
Ce correctif-ci est le **versant écran** du même défaut, pas un doublon.

**Correctif** : on ne lit plus la matrice du tout — on demande **la garde**, une
seule source, et c'est elle qui rédige le motif. Le refus s'affiche à demeure, et
**il ne dépend pas de `updateWeek`** : un mode de lecture n'est pas un refus de
droit, et dire « pas le droit » à qui n'a demandé qu'à regarder serait un
mensonge.

### ③ `KlaerungTab` — aucun verrou sur ses propres écritures

L'écran gardait ses gestes de **retour** (`rechteDienst.darf("abschluss", …)`,
`:108`) et laissait « Fall anlegen », « geklärt » et « freigeben » — domaine
`lohn`, porte `lohnKlaerungRepository` gardée par `torWache("lohn")` — **sans
aucune question**.

**Honnêteté sur la portée (clause ⓪c, verte)** : sous la matrice standard, qui
voit la vue `lohn` écrit `lohn` — il n'y a donc **pas de mur aujourd'hui**. Le
trou est **latent** : il s'ouvre à la première surcharge. Le banc le pose ainsi,
et le dit.

**Correctif** : la garde est demandée, le refus s'affiche à demeure, et les trois
gestes ne sont plus rendus. Le fichier connaissait déjà la règle et l'écrivait
pour ses candidats — « la liste ne propose pas un bouton qui ne peut qu'échouer »
— elle vaut aussi pour le droit, pas seulement pour les champs manquants.

**Un détail qui a coûté un rouge, et qui vaut d'être retenu** : j'avais d'abord
lu la surcharge depuis la **prop** `sd.schreibrechte`. Le banc est resté rouge.
`sd.schreibrechte` est bien la voie par laquelle App.jsx passe la surcharge aux
écrans (`roles.js:1852-1858`), mais c'est une **copie** : absente, périmée ou non
câblée par l'hôte, l'écran répond autre chose que la porte. **La prop n'est pas
la source ; la garde l'est.** C'est le banc qui l'a dit, pas moi.

---

## 3. Rouge d'abord, puis vert

**Banc** `src/modules/lohn/__tests__/sim5-x05-lohn-dateien-ein-verweigern-schweigt-nie.test.jsx`
— il **monte** les trois écrans (`renderToStaticMarkup`, dans un
`QueryClientProvider`) et **appelle** les trois portes.

**Chaque chemin porte son propre mécanisme de refus**, parce qu'ils ne se
révèlent pas de la même façon : ① sous la matrice **standard** (`qm` suffit), ②
et ③ sous une **surcharge**. Un banc qui les aurait tous posés pareil n'en aurait
mesuré qu'un.

**Chaque écran reste dans son idiome** : `KonditionenGueltigAb` **désactive** ses
champs et porte son motif (sa forme depuis le 09.08) ; les deux autres
**retirent** le geste. Le banc exige donc « le geste n'est pas ACTIONNABLE » —
absent ou désactivé — et non une graphie unique imposée d'en haut.

* **Rouge** (`evidence/X05-LOHN-DATEIEN/fix/rouge.txt`) : **4 rouges sur 12**.
* **Vert** (`fix/vert.txt`) : **12/12**, et `lohn` + `dateien` + `verwaltung`
  entiers : **271 fichiers, 3140 tests verts**.

## 4. Voisins

| Banc | Résultat |
|---|---|
| `src/modules/lohn` + `dateien` + `verwaltung` | **271 fichiers, 3140 tests verts** |
| `gate-sweep`, `lauf4/train4-pruefstand-droits-vivants`, `audit-schirm-rendu` | **5 fichiers, 251 verts** |

### Les deux voisins rougis, nommés et corrigés dans leur loi

`agenten-axe-r21-a1-a8-a10-transversal-rechte-sprachen-kaskaden` et
`agenten-reparatur-r21-rechte-und-postfach-glocke` citaient **par son littéral
exact** la ligne même qui portait le défaut. **BEFUNDE-M4.jsonl relu AVANT d'y
toucher** : aucun constat tenu ouvert ne les couvre (sa seule entrée voisine
porte sur `rechnungRepository.bestaetigen`, module `ln`).

Leur loi — « le garde est un **DROIT**, et le mode d'affichage reste, les deux
conditions vraies ensemble » — **ne bouge pas d'un mot**. Elle est désormais
citée **comme une loi** et non comme un littéral, et elle est **plus forte
qu'avant** : le droit lu doit être la garde du domaine.

**CE N'EST PAS UN ROUGE MASQUÉ, ET C'EST PROUVÉ.** Les **cinq** façons de casser
cette loi rougissent toujours (sonde jetable, hors dépôt) :

| Cas | Verdict |
|---|---|
| source réelle | MATCH |
| (a) le droit disparaît — mode d'affichage seul | NO MATCH → rougit |
| (b) le mode d'affichage disparaît | NO MATCH → rougit |
| (c) un droit qui n'en est pas un (`&& true`) | NO MATCH → rougit |
| (d) la garde lue sur un **autre** domaine | NO MATCH → rougit |
| (e) retour à la matrice figée — **le défaut d'origine** | NO MATCH → rougit |

## 5. Gate Sweep

**Aucune porte modifiée** — les trois correctifs sont entièrement à l'écran.
Balayage complet : **portes 673, gruen 4206, rot 0, ohne 3197, ohneTor 69** —
identique aux trois relevés précédents. Les trois portes concernées lues une à
une : `GOOD ACTOR`, `WRONG ACTOR` et `LIVE RIGHT REMOVED` **gruen sur les
trois** (`repository.js:987`, `:705`, `klaerung.js:748`). Banc du Gate Sweep :
vert.

## 6. Aucun droit ne bouge

Vérifié : la matrice, `DISPO_ALLOW`, `SCHREIB_BEREICHE` et toutes les portes sont
intacts. **Aligner un écran sur la porte qui refuse déjà ne retire rien à
personne** — cela cesse seulement de le lui promettre. `qm` ne pouvait pas régler
un taux hier (la garde de l'enveloppe le refusait) ; il ne peut pas davantage
aujourd'hui, mais l'écran ne le lui propose plus.

## 7. Ce qui reste nommé

* **`SOLL-TO-DECIDE-X05-KONDITIONEN-01`** — quel verrou doit gouverner le réglage
  d'un taux : le droit de **voir** les Löhne (`darfLohnsaetze`, ce que la porte
  vérifie dans son corps en `repository.js:817`) ou le domaine d'**écriture**
  `lohn` (ce que `torWache` vérifie à l'enveloppe) ? Les deux existent, et pour
  `qm` ils divergent. **Je ne tranche pas** : c'est une question de droit, donc
  au mot de le propriétaire. Mon correctif prend le **croisement** des deux — l'écran
  n'offre que ce que la chaîne entière accepte — ce qui ne retire aucun droit
  quel que soit le verdict, et cesse de mentir en attendant.
* **Deux erreurs de lint préexistantes** dans `src/modules/dateien/repository.js`
  (`verlaufAkteur` et `istProfil` importés sans usage), arrivées avec
  `07aad1246`. Fichier de mon périmètre, mais **travail d'une autre ligne en
  cours** : je ne le touche pas, je le nomme.
* **Ce lot n'a pas été rejoué à l'écran** : aucun correcteur n'ouvre un compte
  staging.

## 8. Les interdits, tenus

* aucun rouge masqué : pas de `skip`/`todo`/`it.fails`, aucun timeout haussé,
  aucun plafond remonté ; les deux graphies desserrées sont **prouvées mordantes
  sur cinq mutations**, dont le défaut d'origine ;
* **BEFUNDE-M4.jsonl relu avant** de toucher aux deux clauses du Prüfstand ;
* aucun oracle, fixture, snapshot ni registre régénéré ; `src/diagnose/*.json`
  jamais ouvert ;
* aucun `KRITERIEN` ni exemption du Gate Sweep touchés ;
* **aucun droit modifié** ; aucune donnée de droits du staging approchée ;
* `src/legacy/App.jsx` jamais ouvert — et c'est lui qui rend
  `KonditionenGueltigAb` (`:14311`) : mon correctif n'a eu besoin d'aucune
  nouvelle prop, justement pour ne pas y toucher ;
* `src/lib` jamais modifié ; `src/modules/abwesenheit` et `antraege` jamais
  ouverts (routés) ;
* aucune dépendance ajoutée ; aucune migration, aucun déploiement, aucun compte
  staging, aucun navigateur, jamais la production ;
* `scripts/v10` : seul `gardes/gate-sweep.mjs`, avec sa seule option documentée
  `--tor` ;
* bancs **ciblés**, `--maxWorkers=1`, un lancement à la fois, jamais la suite
  complète ;
* commit et push après chaque geste utile — le rouge a été poussé avant que le
  correctif existe.
