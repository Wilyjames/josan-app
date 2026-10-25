# LAUF 4 · K2 — UNE SOUSTRACTION, DEUX PIÈGES, ET CINQ PORTES QUE L'APP N'OFFRE PAS

Relevé daté de ma tête `l4c-k2` **148c66a43**, app lue au même commit.
Six portes de plus du LOT K2, lues à la source. **Aucune posée**, et chacune
pour une raison qui se vérifie en deux minutes dans un fichier nommé.

---

## ① `bestaetigungRepository.bloeckeVerschieben` — 4 fautes — **UNE SOUSTRACTION, ET LE LANGAGE DES PAS N'EN FAIT PAS**

C'est la porte la plus près d'être posable de tout ce que j'ai lu aujourd'hui,
et elle manque d'UN caractère.

L'ancre existe et elle porte son index — `data-anker="kasten.duplizieren"
data-id={bi}` (`src/legacy/App.jsx:9884`). Le bouton appelle `dupB(bi)`
(`:8457`), qui pose sa boîte (`frage({ gefahr: true, okLabel: "Duplizieren" })`,
`:8477-8483`) puis, cinquante lignes plus bas, la porte :

```js
bestaetigungRepository.bloeckeVerschieben(week.tag, bi + 1);   // App.jsx:8538
```

**Le geste porte `abBi: 3`. Le bouton porte `data-id="2"`.** `abBi` est
l'argument de la PORTE (« à partir du Kasten suivant »), `bi` est l'index de
l'ÉCRAN, et entre les deux il y a `+ 1`. Les six gestes de la porte portent
tous `abBi`, aucun ne porte `bi`.

Le langage des pas interpole (`${eingabe.abBi}`) ; il ne calcule pas. Viser
`[data-id="${eingabe.abBi}"]` dupliquerait **le Kasten d'à côté** — un
sélecteur qui trouve toujours quelque chose et toujours le mauvais, c'est-à-dire
le pire cas qui existe dans ce travail. Je ne le pose pas.

**C'est une QUATRIÈME forme, et je l'ajoute à la loi du 15.10.** Les trois
connues étaient ① l'id entier en prose, ② la sortie à la place des entrées,
③ les champs que l'écran fournit lui-même. Celle-ci est différente des trois :
la valeur est RÉELLE, elle est JUSTE, elle est à l'écran — mais elle y est sous
une autre arithmétique. **Forme ④ : le geste porte une valeur DÉRIVÉE de celle
de l'écran, par un calcul que le langage des pas ne sait pas défaire.**

**Remède d'un mot, côté geste :** que l'eingabe porte AUSSI `kasten: abBi - 1`.
Le générateur connaît déjà les deux nombres — c'est lui qui a écrit `abBi`
depuis la signature. Aucun changement du langage des pas, et le gabarit tient
alors en deux pas.

---

## ② `faelleRepository.entfernenWo` — 4 fautes — **DEUX PIÈGES, ET LE PREMIER AURAIT CLIQUÉ LE MAUVAIS BOUTON**

La porte a un appelant d'écran, ce qui est déjà mieux que la moitié de ce
chapitre : `SaatPanel.jsx:296`, dans la grande purge des données de semis.

**PIÈGE ①, et j'ai failli y tomber : `:has-text` est INSENSIBLE À LA CASSE et
cherche une SOUS-CHAÎNE.** Le bouton de la purge porte le seul mot
« Purgieren » (`:373`). Mais quatre lignes plus haut vit
« Personalakte purgieren (P-) » (`:369`) — et « purgieren » EST contenu dans
ce libellé. Un `:has-text("Purgieren")` désigne donc les DEUX boutons, et le
joueur prend le premier du DOM, c'est-à-dire **celui de la Personalakte**.
Le sélecteur par le texte, que j'emploie sans hésiter sur `.dg-tools` et sur
`.uk-fakten`, est FAUX ici — et ce qui change n'est pas la méthode, c'est le
voisinage. Un relevé qui dirait « les boutons sans ancre se visent par leur
libellé » serait vrai cinq fois et faux la sixième.

**PIÈGE ②, qui tient tout seul : la variante MISSING REASON n'est pas jouable
depuis cet écran, et ce n'est pas un défaut.** Le geste `ohne-grund` porte
`grund: ""`. L'écran, lui, écrit le motif EN DUR :
`{ grund: "Prüfdaten (Saat) purgiert" }` (`:298`) — exactement la chaîne que
portent les cinq autres gestes. **Un écran ne peut pas omettre un motif qu'il
écrit lui-même.** Ce contrôle-là se mesure à la porte, pas à l'écran, et le
dire vaut mieux que poser un gabarit qui le ferait passer pour vert.

Troisième fait, dit sans en faire un grief : ce bouton déclenche une douzaine
de portes à la file (Fahrzeuge, Führerscheine, Fälle, Strecken, Personalakte,
Scheine…). Mesurer `entfernenWo` par ce clic, c'est mesurer la purge entière.

---

## ③ `todoRepository.aufgabeErinnerungenSenden` (2) et `…Zuruecknehmen` (3) — **LE GESTE LE DIT LUI-MÊME**

Ces cinq fautes n'ont demandé aucune enquête : le `rezept.schirm` des huit
gestes est la phrase, écrite par le générateur lui-même —

> `« Alle Aufgaben (aucun écran n'appelle la porte : todoRepository.aufgabe-
> ErinnerungenSenden n'a pas d'appelant hors tests) »`

Vérifié à la source plutôt que cru sur parole, et c'est exact. Elles entrent
dans la catégorie que CET a ouverte dans la répartition : **un MOTIF ÉCRIT au
registre, pas un gabarit de complaisance.** Le champ `schirm` d'un gabarit ne
peut pas recevoir cette phrase : ce n'est pas un nom d'écran.

## ④ `aktenRepository.setzen` — 1 faute — même famille

Aucun `rezept.schirm`, et l'eingabe est un `register` entier
(`{ eintraege: [...], zaehler: {...} }`) : la SORTIE de la porte posée à la
place de ses entrées — **forme ②**. Six de ses gestes sont d'ailleurs des
essais `#deckung` par la base, qui ne passent par aucun écran par dessein.

## ⑤ `dokumentregisterRepository.ablegen` (3) et `ficheZuruecknehmen` (3) — **AUCUN APPELANT, ET CETTE FOIS LA MÉTHODE EST COMPLÈTE**

Les deux sont déclarées dans `src/modules/datencenter/registerRepository.js`
(`:221` et `:268`) et **personne ne les appelle hors de ce fichier et des
bancs.** Je l'ai cherché des TROIS façons dont je me suis déjà fait prendre le
14.10, quand un relevé qui n'en connaissait qu'une m'a fait compter « 13 portes
sans appelant » dont quatre que j'avais servies une heure plus tôt :

1. l'appel qualifié — `\.ablegen\(` et `\.ficheZuruecknehmen\(` dans tout
   `src/` : les deux seuls résultats sont `wocheAblage.ablegen`
   (`src/data/repositories/planung.js:734` et `:815`), un homonyme sans rapport ;
2. l'import nommé — aucun des dix fichiers qui importent `registerRepository`
   ne le déstructure ; tous prennent l'objet entier ;
3. l'appel nu — aucun.

Et un quatrième garde, parce que le troisième ne suffisait pas : le seul voisin
proche, `ablegenViele` (`:297`, appelé par `registerSaat.js:188`, le semis),
**ne délègue PAS** à `ablegen` — lu ligne par ligne, il n'y a aucun `this.`
dans son corps.

---

## CE QUE CE CHAPITRE AJOUTE

Une forme de plus à la loi (**④, la valeur dérivée**), et un garde-fou au
sélecteur par libellé dont je me sers depuis ce matin : **il vaut par son
voisinage, pas par lui-même**, parce que `:has-text` cherche une SOUS-CHAÎNE
sans regarder la casse.

### ET LA PREMIÈRE VERSION DE CE PARAGRAPHE DISAIT « TROIS DE MES SEIZE GABARITS »

Elle était fausse. **Je les ai comptés : douze sur seize** en dépendent, et
deux d'entre eux portent DEUX sélecteurs par libellé. J'ai écrit « trois » de
mémoire, sur l'image que j'avais de mon propre travail — c'est la septième fois
aujourd'hui qu'un relevé commode prend la place de la chose, et la première où
le relevé porte sur MOI. Le compte est à une commande ; je ne l'avais pas faite.

Les douze relus un par un, après avoir trouvé le piège de `SaatPanel` :

| gabarit | voisinage vérifié | verdict |
|---|---|---|
| `backup-adminProtokolleLoeschen`, `backup-dashboardsZuruecksetzen`, `baustelleCascade-…Bereinigen` | les trois `button.btn-mini.red` de la même `.dg-tools` (DiagnoseView.jsx:1401-1403) | libellés deux à deux disjoints ✓ |
| `backup-backupWiederherstellen` | les quatre `btn-ghost` de la `.dg-tools` DATENSICHERUNG (:1284-1295) | aucun n'est sous-chaîne d'un autre ✓ |
| `global-globalDemoAktivieren` / `…Deaktivieren` | « Demo einschalten » contre « Demo AUSSCHALTEN » | disjoints MÊME en ignorant la casse, et l'app n'en rend qu'un à la fois ✓ |
| `lehrenRepository-lehreSchreiben` | les treize onglets de `.ln-reiter` (LnManagementView.jsx:1113-1140) | « LNW-Vorbereitung » n'est sous-chaîne d'aucun ✓ |
| `rechnungRepository-bestaetigen` (×2) | le même onglet « Rechnungen » ; puis UN SEUL `button.btn-mini.green` dans `.rg-card.vorschlag` (RechnungAbgleich.jsx:342) — les trois autres verts (:220, :264, :304) sont dans le panneau de choix, hors de la carte | ✓ |
| `rechnungRepository-aufheben` | « Rechnungs-Zuordnung entfernen » : un seul bouton le porte dans tout `src/` (BaustellenPostfach.jsx:1242) ; les deux autres occurrences sont un titre de boîte et un toast | ✓ **mais le sélecteur n'est pas scopé** — je le note plutôt que de le taire |
| `wirtschaftRegelnRepository-zuruecksetzen` | « Regeln ändern » contre « Auf Standard zurücksetzen » dans `.uk-fakten` | disjoints ✓ |
| `durchfuehrungRepository-sakraMeldung` | « anwesend » contre « abwesend » | aucun ne contient l'autre ✓ |
| `befundRepository-befundAnlegen` | le titre vient du geste (`${eingabe.daten.titel}`) | ✓ sous réserve nommée ci-dessous |

**DEUX RÉSERVES QUE CE CONTRÔLE FAIT APPARAÎTRE, et que je n'avais pas écrites
quand j'ai posé les gabarits concernés.** Elles ne portent pas sur un voisin
fixe de l'app mais sur une DONNÉE du monde, donc elles ne se referment pas en
lisant un fichier :

1. `befundRepository-befundAnlegen` vise `.wis-rang-t:has-text("${eingabe.daten.titel}")`.
   Deux Baustellen dont l'un des titres contient l'autre (« VT2609-B01 » dans
   « VT2609-B01 Frankfurt ») désigneraient deux lignes, et le joueur prendrait
   la première. Le titre du geste est aujourd'hui un nom complet, donc la
   réserve ne mord pas ; elle mordrait sur un monde plus dense.
2. `durchfuehrungRepository-sakraMeldung` vise `.mc-team-row:has-text("${eingabe.name}")`.
   Même raisonnement sur deux coéquipiers dont l'un des noms contient l'autre.

Dans les deux cas le remède est le même et il est côté app : **un attribut sur
la ligne**, comme le font déjà `kasten.person-loeschen` (`data-kasten`,
`data-zeile`) et les boutons de présence voisins du Sakra (`data-schicht`).
C'est le même remède que celui de la loi du 15.10, et c'est la troisième fois
aujourd'hui qu'il revient sous un autre angle.
