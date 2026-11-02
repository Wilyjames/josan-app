# Ce que le résolveur de cascade dit des neuf ancres routées vers O7

Instrument : `src/__tests__/_kaskade.js`, le résolveur hors ligne de la maison.
Il rend la valeur **gagnante** de chaque propriété et **le sélecteur qui l'a
emportée**, à une largeur donnée. Il ne sait pas la largeur d'un glyphe : il ne
dit donc jamais si un texte tient dans sa boîte, seulement quelle règle décide.
C'est exactement ce qu'il fallait ici, puisque chaque question était « quelle
règle produit cette forme, et dans quel fichier vit-elle ».

Relevé : `kaskade-375-1440.json` (375 px et 1440 px, thème clair, écran).

| Ancre | 375 px | 1440 px | Le sélecteur qui gagne, et son fichier |
|---|---|---|---|
| `.aufg-filter` | `flex-wrap:nowrap` · `overflow-x:auto` | `flex-wrap:wrap` · pas d'`overflow-x` | `.aufg-filter` — `src/styles.js:12259` |
| `.aufg-tf` | `flex:none` | (rien) | `.aufg-tf` — `src/styles.js:12261` |
| `.aufg-tf .inp` | `width:120px` | `width:150px` | `.aufg-tf .inp` — `src/styles.js:12262` |
| `.aufg-z-titel` | `text-overflow:ellipsis` · `white-space:nowrap` | idem | `.aufg-z-titel` — `src/styles.js:12184` |
| `.msgs-layout.m-list .msg-thread` | `display:none` | `display:flex` | `.msgs-layout.m-list .msg-thread` — `src/styles.js:2024` |
| `.msgs-layout.m-thread .msg-thread` | `display:flex` | `display:flex` | `.msg-thread` — `src/styles.js:987` |
| `.mi-body em` | `text-overflow:ellipsis` · `white-space:nowrap` | idem | `.mi-body em` — `src/styles.js:986` |
| `.nbell-ruf` | `position:fixed` · `left:10px` · `right:10px` · `width:auto` | `position:absolute` · `width:300px` | `.nbell-ruf` — `src/styles.js:2473` et `:2562` |

Et une lecture de la feuille entière, qui ferme une hypothèse :

> **Aucune règle de `src/styles.js` ne cache `.btn-prim` ni `.sendbtn`** — ni
> `display:none`, ni `visibility:hidden`, à aucune largeur. Le bouton d'envoi du
> fil et le bouton d'activation du push ne disparaissent donc jamais
> **par eux-mêmes** : s'ils manquent, c'est leur ancêtre ou leur état.

## Ce que chaque ligne établit

**`.aufg-filter` à 375 px est un DÉFILEUR HORIZONTAL assumé.** `flex-wrap:nowrap`
avec `overflow-x:auto` range les six filtres sur une seule ligne qu'on fait
glisser au pouce. Les quatre libellés relevés par la mesure sont les quatre
derniers de la rangée (`zu_pruefen`, `baustelle`, `verantwortlich` ferment la
liste, dans cet ordre — `src/modules/todo/aufgabe.js:396-403`) : leurs bords
droits tombent à 480, 509, 578 et 791 px parce qu'ils **attendent qu'on fasse
défiler**, pas parce qu'une boîte les a coupés. Le commentaire de la feuille
(`src/styles.js:12252`) énonce la même intention : « les actions au pouce ».

**`.aufg-z-titel` et `.mi-body em` coupent du CONTENU, pas un libellé.** Les deux
mesures portent `texte_si_de_la_maison: null` : ce sont un titre de tâche et un
aperçu de message, saisis par un humain. Le titre entier reste donné
(`title={clean(t.titel)}`, `src/modules/todo/components/AufgabePanel.jsx:97`) et
s'ouvre en entier dans le panneau de détail.

**Le fil de `msgs` à 375 px est un maître-détail.** `.m-list` cache le fil,
`.m-thread` le montre — et un clic sur une conversation bascule l'un dans
l'autre (`setMobV("thread")`, `src/legacy/App.jsx:13826`). Le bouton d'envoi
n'est donc pas hors d'atteinte : il est derrière un geste. La mesure relève les
boutons visibles sans jamais ouvrir de conversation, donc elle ne pouvait pas le
voir. À noter : le fil de chantier (`DispoChatFaeden.jsx:401-411`), qui porte le
même `div.chat-input.big>div.chat-send-row`, n'est PAS sous `.msg-thread` — son
bouton d'envoi reste visible à 375 px. Le défaut mesuré est donc propre au
maître-détail de `MsgsView`, pas au chat.

**`.nbell-ruf` est PEINTE pour le téléphone**, pas cachée : à 375 px elle passe
en `position:fixed` d'un bord à l'autre. Ce qui la fait disparaître est son
minuteur, pas une largeur.
