# ABW-X16-LANG-01 · les mots de la maison qui restaient allemands au centre et à la documentation

**Ligne** O4 (paie et administration) · **branche** `sim5/korrektur-o4` · **21.10.2026**

## Les écarts que ce correctif couvre

| Famille | Identifiants | Ce que la mesure a vu |
|---|---|---|
| libellés que le dictionnaire PORTE et que l'écran ne demandait pas | `ABW-X16-LANG-01` (fr), `-04` (en), `-07` (tr), `-10` (pl), `-13` (ro) | « Lohnbuchhaltung », « Einsatzleitung », « LN-Management » sur l'écran `datencenter` ; et, dans le relevé brut, « Lohnbuchhaltung » dans une cellule de l'écran `dokumentation` |
| libellés **sans aucune entrée** au dictionnaire | part O4 de `ABW-X16-LANG-02` (fr), `-05` (en), `-08` (tr), `-11` (pl), `-14` (ro) | « Anhang Anfrage » (écran `datencenter`) et le sous-titre de l'écran `dokumentation` |

Mesure d'origine : `ist/formes-X16.json` sur `origin/sim5/mesure-s5`, niveau
`BROWSER_STAGING`, sous `p-rolle-unterkunft` et `p-rolle-fahrgemeinschaft`, à
1440 px et 375 px. Preuve brute : `evidence/s5-formes-base-brut.json`.
Routage reçu d'O6 : `ROUTAGE.jsonl`, deux lignes `"vers":"O4"`.

**Ce que ce correctif ne couvre PAS**, et qui appartient aux routages déjà
posés par O6 : JOSAN, BÜP, HELFER, Showroom, les titres de `bilanz` et les
phrases à nombre de `assistent` et `monat`. Aucun des dix identifiants n'est
donc clos par moi seul.

## Où le mot était vu, et pourquoi seulement à 375 px

Le relevé ne donne les trois mots du `datencenter` qu'à **375 px**, et cela a
une explication qui n'est pas un comportement de l'application : à 1440 px la
ligne du tableau est une ligne de `<td>`, et `innerText` les joint par une
**tabulation** — le mot n'est alors pas une ligne à lui seul, et la sonde, qui
compare ligne à ligne, ne peut pas l'isoler. À 375 px la ligne se replie en
carte, chaque cellule prend sa ligne, et le mot devient visible pour la sonde.
**L'écart, lui, est aux deux largeurs** : le correctif ne dépend d'aucune
largeur.

C'est confirmé par le même relevé sur l'écran `dokumentation`, où la cellule
« Erstellt von » rend le texte `"Lohnbuchhaltung"`
(`…dokumentation.debordes[7].texte`) en de, fr, en, pl et ro.

## La cause, lue dans le code

**① L'écran ne consulte pas le traducteur.** Trois endroits peignaient un mot
de la maison tel quel :

| Où | Quoi |
|---|---|
| `src/modules/datencenter/components/DatencenterView.jsx:640` | `{d.wer \|\| "—"}` — la colonne « Von » |
| `src/modules/dokumentation/components/DokumentationBereich.jsx:269` | `{DROLE_LABEL[drole] \|\| drole}` — le chip du profil, le seul `DROLE_LABEL` de la maison **sans** `tt` autour |
| `…/DokumentationBereich.jsx` (archive, colonne « Erstellt von ») | `{e.von \|\| "—"}` |

Le dictionnaire porte les trois mots dans les cinq langues
(`i18n.js:229`, `:704`, `:1119`, `:1481`, `:1843`) : « Comptabilité paie »,
« Direction des opérations », « Gestion des LN ». **Le mot était possédé et
jamais demandé.**

**② Le dictionnaire n'a pas l'entrée.** « Anhang Anfrage » est le nom que le
**centre pose lui-même** quand une Kraftstoff-Anfrage n'apporte aucun nom de
fichier (`datencenter/logic.js:366`) ; le sous-titre de la Dokumentation
(`DokumentationBereich.jsx:268`) passe déjà par `tt` — `Sec` rend `tt(sub)`
(`:51`) — mais aucune des six langues n'avait la clef.

## Le correctif, et la règle qu'il suit

**On ne traduit que ce qui EST un mot de la maison.** `d.wer`, `e.von` et
`d.name` portent tantôt une **donnée** (le nom d'une personne, le nom d'un
fichier déposé), tantôt un **mot de la maison**. Un `tt` posé sur toute la
valeur traduirait un fichier nommé « Rechnung » et une personne qui
s'appellerait comme un profil. Chaque endroit interroge donc une **table qui
dit ce que la valeur est** : `DROLE_LABEL` pour les profils, `istAutoName`
pour les noms que le centre pose.

* **`src/modules/datencenter/logic.js`** — l.366 : le littéral devient
  `AUTO_NAME.anfrage`, et la table `AUTO_NAME` / `istAutoName` est **ajoutée
  en fin de fichier**, chez le producteur, pour que les deux ne dérivent pas.
  *La traduction n'est PAS faite là* : `useDatencenter` mémorise ce résultat
  (`useMemo(…, [weeks, quellenQ.data])`), et un nom traduit à la production
  resterait dans la langue d'**avant** tant qu'aucune donnée ne bouge.
* **`src/modules/datencenter/components/DatencenterView.jsx`** — l.630 et
  l.640 appellent `dokName` et `werWort`, définis **en fin de fichier**.
* **`src/modules/dokumentation/components/DokumentationBereich.jsx`** — l.269
  reçoit son `tt` ; la colonne « Erstellt von » de l'archive appelle
  `rolleWort`, défini en fin de fichier.
* **`src/i18n.js`** — deux clefs dans les cinq langues, ajoutées **à la fin de
  `nachtraege()`**, après le bloc d'O6 : aucune clef d'autrui n'est retouchée.
  Posées là et non dans `i18n.auto.js` pour les raisons qu'O6 a déjà écrites
  (le banc `i18n.coverage` lit les littéraux `tt("…")` des `.jsx` ; « Anhang
  Anfrage » naît dans `logic.js` et arrive par une variable), et parce que
  `nachtraege()` tourne au chargement **et** après la fusion tardive.

**Remplacer, jamais insérer.** Les quatre fichiers sont cités par numéro de
ligne par les artefacts du LAUF 4. Vérifié ligne à ligne contre `HEAD` : dans
`DatencenterView.jsx` seules les lignes 24, 630 et 640 changent (la dernière
citation est à 740) ; dans `logic.js` seule la 366 (dernière citation 817) ;
dans `DokumentationBereich.jsx` seule la 269 au-dessus de la dernière citation
(497) ; dans `i18n.js` **aucune** ligne jusqu'à 2869, la dernière citée. Tout
le reste est **ajouté après la dernière ligne** de chaque fichier.

## Les tests

`src/modules/datencenter/__tests__/sim5-x16-lang-der-schirm-fragt-den-uebersetzer.test.jsx`
— 10 mesures, et il les prend **des deux côtés**, comme le banc d'O6 : la
maison POSSÈDE le mot dans les cinq langues, **et** l'écran le DEMANDE. Un
banc de dictionnaire seul serait vert avec un dictionnaire parfait que
personne ne consulte ; celui-ci rend vraiment les deux écrans en français et
lit ce qui en sort.

| Sortie | Fichier |
|---|---|
| rouge (sources à `HEAD`) | `evidence/ABW-X16-LANG-01/fix/rouge.txt` — **5 échecs sur 10** |
| vert | `evidence/ABW-X16-LANG-01/fix/vert.txt` — 15 verts (avec le banc de la mise en page) |
| les cinq bancs i18n de la maison | `evidence/ABW-X16-LANG-01/fix/vert-bancs-i18n-de-la-maison.txt` — 38 verts |
| citations du LAUF 4 | `evidence/ABW-X16-LANG-01/fix/vert-lauf4-citations.txt` — `code-anker-register`, `heritage`, `ecran-ankren-code`, `banc-ankertabelle` |
| voisins des deux domaines | `evidence/ABW-X16-LANG-01/fix/vert-voisins.txt` — 39 fichiers, 520 verts |
| Gate Sweep | `evidence/ABW-X16-LANG-01/fix/gate-sweep.txt` |

## Les traductions dont je doute, et qui doivent être relues

Je ne parle ni le turc, ni le polonais, ni le roumain. **DOUTEUSES** :

1. « Anhang Anfrage » en turc (« Talep eki »), en polonais (« Załącznik do
   wniosku ») et en roumain (« Atașament la cerere ») : « Anfrage » est ici la
   **Kraftstoff-Anfrage**, une demande de carburant, pas une question.
2. Le sous-titre de la Dokumentation en turc, polonais et roumain : la
   tournure « Abweichungen mit Grund » est rendue « sapmalar … gerekçesiyle »,
   « odchylenia wraz z przyczyną », « abateri cu motiv » — le sens voulu est
   *l'écart accompagné de son motif*, pas *l'écart pour cette raison*.
3. « Belege » est rendu « belgeler » / « dokumenty » / « documente
   justificative » : ce sont les **justificatifs comptables**, pas des
   documents quelconques. Le dictionnaire français de la maison dit déjà
   « Reçus » ailleurs ; j'ai gardé « justificatifs », qui est le mot des
   autres écrans de paie.

## La dette nommée, qui n'est pas un écart

* La cellule « Geändert » de l'archive rend `(e.unterschied || []).join(" · ")`,
  c'est-à-dire des phrases du dépôt qui **portent un nombre** (« Version 2 »).
  La sonde les a vues **déborder** (`td.fns`, texte « Version # ») mais jamais
  **en allemand** : le `<details>` de l'archive était fermé, et `innerText` ne
  lit pas sous un `details` fermé. Je ne les traduis donc pas : aucun écran ne
  l'a montré, et `ttSatz` (porte d'O6) les prendra le jour où il le montrera.
* Les cellules du tableau du Datencenter portent `data-l`, alors que la
  feuille lit `data-lbl` (`styles.js:5259`) : au téléphone, les cartes du
  centre sont donc **sans étiquette**. Ce n'est dans aucun écart mesuré, et je
  ne corrige pas ce que l'écran n'a pas montré (CONSIGNES §0). C'est
  d'ailleurs ce qui a rendu les trois mots lisibles à la sonde à 375 px.

## Ce que ce correctif ne prouve pas

`renderToStaticMarkup` ne pose aucun pixel. **La relecture à l'écran reste due
à la ligne de mesure**, qui seule ferme l'étape. Aucun déploiement.
