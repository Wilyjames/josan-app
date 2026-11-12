# Les cinq entrées « vers O7 » du ROUTAGE — ce que chacune est vraiment

**Ligne** O7 (le serveur et les avis) · **branche** `sim5/korrektur-o7` ·
**21.10.2026**

Lot reçu : les cinq entrées `"vers":"O7"` de `ROUTAGE.jsonl`, écrites par O6 sur
`sim5/korrektur-o6`. Mesure d'origine : `ist/formes-X16.json` sur
`origin/sim5/mesure-s5`, niveau `BROWSER_STAGING`, 1440 px et 375 px, six
langues, sous `p-rolle-unterkunft` et `p-rolle-fahrgemeinschaft`.

O6 a routé **sans avoir lu les composants** — elle le dit elle-même à chaque
entrée (« ligne exacte non lue : hors de mon périmètre »). La première chose à
faire était donc de **localiser la cause**, et c'est ce que ce document rend.

**Résultat : aucune correction. Trois causes sur cinq tombent hors de mon
périmètre et repartent au ROUTAGE vers O1 ; deux sont dans mes fichiers et ne
sont pas des défauts.** Le détail, entrée par entrée, est plus bas — avec, pour
les trois routées, la cause à la ligne près, pour qu'O1 n'ait pas à la chercher.

Preuves : `evidence/ABW-X16-LANG-O7/kaskade-375-1440.json` (le résolveur de
cascade de la maison, `src/__tests__/_kaskade.js`) et
`evidence/ABW-X16-LANG-O7/lecture.md`.

---

## 1 · `ABW-X16-LANG-01/04/07/10/13` — « Allgemein » et « Problem », écran msgs

**C'est un VRAI défaut, et il n'est pas à moi.** → **ROUTÉ vers O1.**

O6 avait raison sur la forme : le dictionnaire porte les deux mots dans les cinq
langues, et l'écran ne le consulte pas.

| Mot | fr | en | tr | pl | ro |
|---|---|---|---|---|---|
| `Allgemein` | `i18n.js:177` | `:662` | `:1110` | `:1472` | `:1834` |
| `Problem` | `:253` / `:2204` | `:724` / `:2209` | `:2214` | `:2219` | `:2224` |

La table est `src/lib/roles.js:1007` (`TOPICS`) — elle n'est pas en cause : elle
porte les clefs allemandes, ce qui est sa forme normale. **Ce qui manque est
l'appel au traducteur au moment de peindre**, et les huit endroits sont tous
dans `src/legacy/App.jsx`, dont O1 est le seul intégrateur :

| Ligne | Ce qui est peint brut |
|---|---|
| `13773` | `allowed.map(t=>TOPICS[t]).join(" · ")` — la ligne « Sichtbare Themen » |
| `13778` | `{TOPICS[t]}` — la pastille de chaque thème |
| `13859` | `{TOPICS[msgTopic(m)]}` — la pastille sous chaque bulle |
| `13866` | `` `Mitteilung (${TOPICS[topic]}) …` `` — l'invite du champ |
| `13870` | `{TOPICS[t]}` — les options du sélecteur de thème |
| `21505` | `{TOPICS[msgTopic(m)]}` — la même pastille, côté Mitarbeiter |
| `21512` | l'invite du champ, côté Mitarbeiter |
| `21519` | les options du sélecteur, côté Mitarbeiter |

**L'idiome existe déjà dans le même fichier** : `App.jsx:13744` écrit
`${tt(TOPICS[topic])}`. Le correctif est d'étendre cet appel aux huit autres
endroits — à écrire en REMPLAÇANT, jamais en insérant.

---

## 2 · `ABW-X16-LANG-02/05/08/11/14` — « JOSAN », écran assistent

**PAS UN ÉCART.** Le fichier est à moi, je ferme.

Le mot vient de `src/modules/assistent/components/AssistentFrage.jsx:228` :
`<span className="ja-wer">Josan</span>` — **le nom de celui qui répond**, en tête
de chaque carte de réponse. Il s'affiche en capitales parce que
`src/styles.js:19167` lui pose `text-transform:uppercase` ; le relevé a lu
`innerText`, donc « JOSAN ».

La mesure l'a classé `litteral_de_src_absent_du_dictionnaire`. C'est exact au
pied de la lettre, et c'est **voulu** : `src/__tests__/i18n.coverage.test.js:19`
déclare « Josan » et « JOSAN » termes internationaux, au même titre que
« Josan Cockpit », « WhatsApp » ou « TÜV ». Le banc rappelle même pourquoi la
liste existe — le nom de la maison était passé par `tt()`, ce qui le donnait à
traduire en cinq langues et rendait cinq bancs rouges pour une marque.

**Un nom propre ne se traduit pas.** Le traduire serait le défaut. Rien à
corriger, et rien à décider par le propriétaire : la règle est déjà écrite et gardée par
un banc — ce n'est donc pas un `SOLL_TO_DECIDE`, c'est un constat clos.

---

## 3 · `ABW-X16-LANG-16/17` — trois actions invisibles à 375 px

Trois ancres dans cette entrée, et trois réponses différentes.

### 3a · `div.msg-thread>div.chat-input.big>div.chat-send-row` → **ROUTÉ vers O1**

Le fil mesuré est `MsgsView`, **`src/legacy/App.jsx:13822-13877`** — pas mon
module. Mes deux fils (`DispoChatFaeden.jsx:401`, `MaChatSchichten.jsx:604`)
portent la même classe `chat-send-row` mais ne sont **pas** sous
`div.msgs-layout>div.msg-thread`, et leur bouton d'envoi reste visible à 375 px.

La cause est `src/styles.js:2024` — `.msgs-layout.m-list .msg-thread{display:none}`.
Le résolveur le confirme : sous `.m-list` le fil vaut `display:none` à 375 px,
sous `.m-thread` il vaut `display:flex` à la même largeur.

**Et ma lecture, qu'O1 jugera : ce n'est probablement pas un défaut.** C'est un
maître-détail de téléphone — la liste, puis le fil, et un clic sur une
conversation bascule de l'un à l'autre (`setMobV("thread")`, `App.jsx:13826`).
Le Soll de la mesure dit « reste **atteignable** », pas « reste visible » : le
bouton d'envoi est à un geste, pas hors d'atteinte. La recette de la mesure
relève les boutons visibles **sans jamais ouvrir de conversation**, donc elle ne
pouvait pas le voir. Je route quand même, parce que le fichier n'est pas à moi
et que le verdict appartient à qui le tient.

### 3b · `[schale-glocke-ruf]` → **PAS UN ÉCART** (mon fichier, je ferme)

`src/modules/notifications/components/NotificationBell.jsx:248` : la carte
d'arrivée ne se peint que tant que `ruf` vit, et **`ruf` meurt tout seul au bout
de neuf secondes** — `RUF_MS = 9000` (`:21`), `setTimeout(() => setRuf(null),
RUF_MS)` (`:79`).

La recette de la mesure relève à 1440 px, redimensionne, puis relève à nouveau.
Entre les deux relevés, la carte s'est **éteinte d'elle-même**. Le résolveur
ferme l'autre hypothèse : à 375 px, `.nbell-ruf` n'est pas cachée, elle est
**peinte pour le téléphone** — `position:fixed`, `left:10px`, `right:10px`,
`width:auto` (`src/styles.js:2562`).

Le relevé se dénonce d'ailleurs lui-même : l'ancre n'est signalée qu'en `pl` et
`tr` dans la première instance, et **pas du tout** dans la seconde. Un défaut de
largeur frapperait les six langues dans les deux instances — comme le fait,
justement, la ligne 3a.

### 3c · `[push.aktivieren]` → **PAS UN ÉCART** (mon fichier, je ferme)

`src/modules/notifications/components/PushOptIn.jsx:93-101` : ce bouton n'existe
que si `status === "inaktiv"`. Les autres états rendent autre chose — « … »
pendant `laedt`, le bloc « aktiv » avec ses deux autres boutons, ou un
`div.hint` quand le navigateur ne sait pas. **C'est un état, pas une largeur.**

Lecture de la feuille entière : **aucune règle de `src/styles.js` ne cache
`.btn-prim` ni `.sendbtn`**, à aucune largeur, ni par `display:none` ni par
`visibility:hidden`. Ce bouton ne peut donc pas disparaître pour une raison de
mise en forme.

Et la même signature qu'en 3b : `pl` seul dans une instance, `de`, `en`, `fr`,
`tr` dans l'autre. Des langues qui ne se recoupent pas ne décrivent pas une
règle CSS ; elles décrivent un état lu à deux moments différents.

---

## 4 · `ABW-X16-LANG-18/22` — les étiquettes des filtres de l'écran todos

**ROUTÉ vers O1.** Mon JSX est en cause pour rien ; la règle est dans la feuille.

Le brief parlait de libellés « coupés ou non traduits ». **Ils sont traduits** :
`src/modules/todo/components/AufgabePanel.jsx:521` et `:530` rendent
`{tt(f.label)}`, et la mesure ne dit pas autre chose — elle dit « SORT de son
cadre », et dans **les six langues**, allemand compris. Une forme identique dans
les six langues n'est pas une affaire de traduction.

La cause est `src/styles.js:12259-12262`, dans le bloc `@media (max-width:430px)` :

```
.aufg-filter{overflow-x:auto;flex-wrap:nowrap; … }
.aufg-filter .chip-pick,.aufg-tf{flex:none}
```

Sous 430 px, la rangée des six filtres cesse de se replier et devient un
**défileur horizontal** — un seul rang qu'on fait glisser au pouce. Le résolveur
le confirme : `flex-wrap:nowrap` + `overflow-x:auto` à 375 px, `flex-wrap:wrap`
et aucun `overflow-x` à 1440 px.

Les quatre éléments relevés sont les quatre **derniers** de la rangée
(`zu_pruefen`, puis `baustelle`, puis `verantwortlich` ferment la liste —
`src/modules/todo/aufgabe.js:396-403`), et leurs dépassements se suivent dans cet
ordre exact : 105, 134, 203, 416 px. Ils attendent qu'on fasse défiler.

**Ma lecture : c'est la forme voulue**, et le commentaire de la feuille
(`src/styles.js:12252`) l'énonce — « SOUS 430 px : UNE COLONNE, l'en-tête colle,
les actions au pouce ». Le critère de la mesure compte `scrollWidth > clientWidth`
dès que l'`overflow` n'est pas caché : un défileur assumé tombe donc dedans.

Je ne corrige pas, et je ne contourne pas : **recouvrir cette règle depuis mon
module serait contourner une garde, pas la corriger** — et ma consigne l'interdit
en toutes lettres. Si la coordination juge que six filtres ne doivent pas se
faire défiler au téléphone, le geste est dans la feuille, chez O1.

---

## 5 · `ABW-X16-LANG-21/25` — deux textes coupés

Deux ancres, deux fichiers, **et aucun des deux n'est corrigible chez moi.**
→ **ROUTÉ vers O1**, les deux.

### 5a · `span.mi-body>em` (écran msgs)

Coupé à **deux** endroits, et les deux sont à O1 :

1. `src/legacy/App.jsx:13829` tronque déjà le texte dans le JSX —
   `last.text.slice(0, 34)` ;
2. `src/styles.js:986` — `.mi-body em{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}`.

C'est un **aperçu** de conversation dans une liste, et le texte entier est donné
par l'attribut `title` de la même ligne. `texte_si_de_la_maison: null` : ce n'est
pas un libellé de la maison, c'est le message d'un salarié.

### 5b · `[aufgabe-panel-zeile]>span.aufg-z-kopf>span.aufg-z-titel` (écran todos)

Le JSX est à moi (`AufgabePanel.jsx:97`) et **il fait déjà ce qu'il faut** :
`<span className="aufg-z-titel" title={clean(t.titel)}>`. Le titre entier est
donné à l'infobulle, et le panneau de détail le rend en entier à l'ouverture de
la ligne.

La coupure vient de `src/styles.js:12184` —
`.aufg-z-titel{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`,
aux **deux** largeurs (le résolveur donne la même valeur à 375 et à 1440).
Encore une fois `texte_si_de_la_maison: null` : c'est un titre de tâche saisi par
un humain, pas un libellé.

**Un texte coupé se corrige à sa source CSS, jamais en recouvrant la règle depuis
mon module.** La source est dans la feuille, et la feuille est à O1.

---

## Ce que je n'ai pas fait, et pourquoi

**Aucune clef ajoutée à `src/i18n.js`.** Le prêt du dictionnaire m'était ouvert,
mais aucune des cinq entrées ne demande une clef neuve : celles du n° 1 existent
déjà dans les cinq langues, et le n° 2 ne doit pas en avoir.

**Aucun banc écrit.** §9 demande un rouge **avant un correctif** ; je n'en écris
aucun, donc il n'y a pas de rouge à poser. Écrire un banc qui grave « ce
comportement est voulu » ferait entrer mon opinion dans les gardes de la maison
alors que la coordination n'a rien tranché.

**Aucun fichier source touché, aucune ligne déplacée.** Les artefacts du LAUF 4
citent `App.jsx`, `styles.js` et `i18n.auto.js` par numéro de ligne : je n'ai ni
inséré ni retiré une ligne où que ce soit.

## Un voisin non mesuré, que je signale sans y toucher

En cherchant la cause du n° 1, j'ai croisé ceci dans **mon** périmètre :
`src/modules/notifications/ereignisse.js:1841` compose le titre d'une cloche en
allemand — `"Neue Mitteilung" + (th ? " · " + th : "")` — et la cloche le peint
ensuite par `tt(ruf.liste[0].titel)` (`NotificationBell.jsx:259`). Un titre
composé n'est pas une clef : `tt("Neue Mitteilung · Allgemein")` ne trouvera
jamais rien et retombera en allemand, quelle que soit la langue.

**Je ne le corrige pas, et c'est volontaire.** Aucun écran ne l'a montré, et
l'ordre du jour est net : « chercher des défauts dans le code avant que l'écran
en ait montré un, c'est remplir la campagne de suspicions que personne n'a
vues ». Je le nomme ici pour qu'une ligne de mesure aille le regarder — la
cloche d'une Mitteilung, en pl ou en tr, après un envoi depuis `msgs`. Si
l'écran le montre, il est à moi et je le prends.
