# ABW-FUHRPARK-02 · le fond qui fermait un protocole signé, en silence

Ligne **O6** (les moyens), branche `sim5/korrektur-o6`.
Écart posé par le train Fuhrpark (`ist/kapitel-11.json`), niveau `BROWSER_STAGING`,
`p-rolle-fuhrpark`, build `index-DDW1eYaE.js`, instance **S054-M01 (SIM5-VA,
Rückgabe)**, `bloquant: true`. Mesuré **trois fois** le 22.10, dont une passe
purement géométrique **sans aucune écriture ni aucun clic**.

## Ce que l'écran a montré

1. et 2. Un remplissage propre et sans ambiguïté de libellé (Mitarbeiter,
   Kilometerstand, Zustand des Fahrzeugs ; `.fp-form-fehler` **vide** avant
   toute tentative) est suivi, **pendant** le geste de signature sur le
   canevas, de la disparition complète du volet (`.modal.ma-mat-sheet`,
   0 élément) — **avant** que le bouton « Rückgabe verbindlich unterschreiben »
   n'ait jamais été cliqué. Après rechargement complet : SIM5-VA reste à
   2 lignes Übernahme identiques et **0 ligne Rückgabe**.
3. La sonde géométrique (`evidence/chap11-journal/s054-rueckgabe-forensique-v3.json`)
   donne les chiffres : `.modal.ma-mat-sheet` porte `overflow-y:auto`,
   `clientHeight` 828 px pour `scrollHeight` 1121 px, `scrollTop` 0 au moment
   du geste. `canvas.signatur-pad` occupe `{x:515, y:808.875, w:410, h:150}` :
   sa moitié haute est dans la fenêtre du volet, sa moitié basse non.
   `document.elementFromPoint(597.0, 883.9)` — le point de départ d'un geste
   de signature **centré** sur le canevas — rend `DIV.modal-bg` ; le même
   geste 30 px plus haut rend bien `CANVAS.signatur-pad`. Le bouton de
   validation est à `{y:1043.875, h:46}`, entièrement sous `innerHeight` 900 :
   `elementFromPoint` n'y trouve même plus d'élément.

Impact : **perte totale et silencieuse d'un protocole de restitution** —
conducteur, kilométrage, état constaté, signature — c'est à dire d'un document
qui engage (« verbindlich »). L'homme croit avoir signé : aucune erreur, le
geste a l'air de fonctionner jusqu'à la fermeture.

## Reproduction, faite ici depuis l'affirmation et non depuis la cause

Reproduite **au banc**, sur le code committé, par la séquence d'événements que
le DOM produit réellement — `mousedown` sur son point, `mouseup` sur le sien,
puis le `click` **depuis le plus proche ancêtre commun des deux**, le bullage
s'arrêtant sur `stopPropagation`. Avec les boîtes que la sonde a mesurées, le
point de départ d'un tracé centré tombe sur `.modal-bg` et le point d'arrivée
sur le canevas : le volet se ferme. Rouge réel, quatre clauses sur neuf, sorti
de `evidence/ABW-FUHRPARK-02/fix/rouge.txt`.

**Aucun navigateur, aucun compte staging, aucun déploiement dans ce geste.**

## La cause, lue et non devinée

`src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx:89-90`.

```jsx
<div className="modal-bg" onClick={onClose}>
  <div className="modal ma-mat-sheet" onClick={(e) => e.stopPropagation()}>
```

Le fond ferme le volet ; le volet arrête le bullage. Cela tient pour tout clic
**dont la cible est un descendant du volet**. Mais un `click` n'est pas
dispatché sur la cible du `mousedown` : il est dispatché sur **l'ancêtre commun
le plus proche** du `mousedown` et du `mouseup`. Un tracé parti sous la fenêtre
visible du volet (donc sur `.modal-bg`) et fini sur le canevas produit donc un
`click` dont la cible est **`.modal-bg` lui-même** — et le `stopPropagation()`
du volet ne le voit **jamais** passer, puisque cette cible n'est pas un de ses
descendants mais un de ses **ascendants**. Le volet se ferme exactement comme
« Abbrechen », sans qu'aucun bouton n'ait été visé.

### ⚠ Et l'idiome courant de la maison n'y suffit pas — c'est le point central

Les vingt autres fonds de volet du dépôt écrivent
`onClick={(e) => e.target === e.currentTarget && onClose()}`. Sur **ce** geste,
la cible du `click` **est** le fond : l'égalité est **vraie**, et le volet se
fermerait quand même. Cet idiome protège du bullage d'un descendant ; il ne
protège pas du clic sur l'ancêtre commun. Un correctif qui se réduirait à
l'égalité laisserait le défaut entier.

La seule lecture qui sépare les deux cas est celle des **deux bouts du geste** :
le fond ne ferme que si le geste a **commencé** et **fini** sur lui. La clause ⑨
du banc le mesure et le garde, pour que personne ne « simplifie » ce correctif
vers l'idiome en croyant le ranger.

### Ce que la cause n'est pas

- **Le volet n'est pas tronqué, et rien n'est inatteignable.** Vérifié sur les
  règles de la feuille aux deux largeurs. À 1440×900, `.ma-mat-sheet`
  (`styles.js:3963`) est le défileur : `max-height:min(92vh, 100svh - 24px)`
  vaut 828 px — **exactement le `clientHeight` mesuré** — pour 1121 px de
  contenu, et le canevas comme le bouton s'atteignent en défilant. À 375 px
  (`styles.js:3912, :4194, :4229, :5542`) le volet devient un bottom-sheet
  presque plein écran dont `.modal-b` défile, et la bande de fond exposée se
  réduit presque à rien : c'est pourquoi le défaut s'est montré en desktop et
  pas au téléphone. **Il n'y a pas de cause CSS dans cet écart**, donc rien à
  router vers O8 à ce titre ; une question de feuille reste nommée plus bas.
- **Ce n'est pas la garde de double clic** (`laeuft`, n°420, l.63) : elle ne
  concerne que `speichern`, qui n'a jamais été appelé — le bouton n'a jamais
  été cliqué, la mesure le dit.
- **Ce n'est pas `SignaturPad`.** Son `start` appelle `e.preventDefault()`,
  qui n'arrête aucune propagation, et il ne touche pas au fond. Le geste
  fautif ne l'atteint même pas : son `pointerdown` tombe hors du canevas.
- **Ce n'est pas un refus de la porte d'écriture.** `protokollFehler` refuse en
  nommant sa raison depuis le 05.09 (S11) et laisse le volet ouvert avec son
  motif. Aucun refus n'a joué : rien n'a été envoyé.

## Le correctif

### ① Les deux bouts du geste — `FahrzeugProtokollSheet.jsx`, 4 lignes remplacées

**208 lignes avant comme après.** Trois props sur le fond :

```jsx
<div className="modal-bg"
  onMouseDown={(e) => { fondGeste.current = e.target === e.currentTarget; }}
  onMouseUp={(e) => { fondGeste.current = fondGeste.current && e.target === e.currentTarget; }}
  onClick={(e) => { if (fondGeste.current && e.target === e.currentTarget) fondVerlassen(); }}>
```

Le `mousedown` pose « le geste a commencé sur moi » ; le `mouseup` ne le
**conserve** que s'il finit aussi sur lui ; le `click` ne ferme qu'alors. Les
quatre cas, et ils sont tous couverts par le banc :

| geste | avant | après |
|---|---|---|
| fond → fond (un vrai clic sur le fond) | ferme | **ferme** (clause ②) |
| fond → canevas (le tracé de signature mesuré) | ferme | **reste ouvert** (①) |
| canevas → fond (le tracé inverse) | ferme | **reste ouvert** (③) |
| dans le volet | ne ferme pas | **ne ferme pas** (④) |

### ② Doctrine n°83 — un volet qui porte une saisie ne se vide pas par le fond

Même corrigé, un vrai clic sur le fond jetterait un formulaire rempli sans un
mot. La maison a déjà sa règle, et elle est citée dans ce fichier même
(l.38-48) : **« ce qui refuse une saisie paraît à l'endroit même où on l'a
saisie, et il y reste jusqu'à correction »**. Donc le fond, quand le volet
porte un remplissage, **ne ferme pas** : il écrit son motif dans
`.fp-form-fehler` — le même emplacement, la même classe et le même ✕ que le
refus de `speichern` — et **« Abbrechen » et « × » restent les sorties
nommées**, inchangées.

**Rien n'attend un OK** (règle de le propriétaire, dite trois fois) : aucune
confirmation n'est posée, aucun bouton ne demande la permission de partir. Le
volet dit pourquoi il reste, et la sortie est à sa place habituelle.

Le motif est **apparié à un toast d'erreur**, exactement comme le fait déjà la
prise de `speichern` (l.79-83, « le toast demeure : il alerte, il ne remplace
pas l'écrit »). Ici l'appariement compte double, et c'est la sonde qui le dit :
`.fp-form-fehler` vit au bas du formulaire, juste au-dessus du bouton mesuré à
`y:1043` — donc **sous le bord visible** tant que le volet n'a pas défilé.
L'écrit tient le motif ; le toast le porte à l'œil.

« Porte un remplissage » est lu au plus juste, et seulement sur ce qui vient de
l'homme : Kilometerstand, Zustand, Mängel, signature, un Tankstand déplacé de
son défaut, un Mitarbeiter saisi à la main (pas celui qu'un `maVorgabe` pose),
et pour l'Übernahme les deux cases et des Bedingungen modifiées par rapport à
`fahrzeug.notiz`. Un volet **vide** se ferme toujours par le fond, sans un mot
(clause ②) : le correctif n'invente pas un refus là où il n'y a rien à perdre.

### ③ Le motif, en six langues — `src/i18n.js`, 25 lignes ajoutées, 0 retirée

Clef (l'allemand EST la clef) :
« Das Protokoll ist noch nicht unterschrieben — deine Eingabe bleibt stehen.
Zum Verlassen „Abbrechen“ drücken. »

Posée **en fin de `nachtraege()`**, après les clefs d'autrui et bien après la
dernière ligne que les artefacts du LAUF 4 citent dans ce fichier
(`src/i18n.js:2869`) : le diff est un **seul bloc en ajout à la ligne 3215**, et
les neuf lignes citées (6, 10, 2098, 2233, 2309, 2461, 2831, 2833, 2838, 2863,
2869) ont été relues une par une après la pose — toutes intactes.

**Les cinq traductions sont assemblées avec des morceaux que le dictionnaire
rend déjà, jamais inventées** : « Protokoll » vient de « Das Protokoll bleibt
stehen, als widerrufen markiert… », « deine Eingabe bleibt stehen » de « Der
Speicher hat noch nicht geantwortet… », « Abbrechen » de sa propre entrée. Les
guillemets suivent la convention de chaque langue telle que le bloc L01_* la
pose déjà (« … » en français avec espaces insécables, “ … ” en anglais, „ … “
en turc, „ … ” en polonais et en roumain), et le roumain porte `ș`/`ț`
(virgule souscrite), jamais la cédille turque.

La clef a été **extraite du composant** et comparée aux six rendus, non
retapée : 109 caractères, et `ttFor` rend une phrase différente de la clef dans
chacune des cinq langues.

### ④ La famille, chez moi — quatre autres fonds, même motif, même remède

Le motif **nu** `.modal-bg onClick={onClose}` (sans même l'idiome) vit à cinq
endroits dans le dépôt, et les cinq sont dans mon périmètre :

| fichier:ligne | volet | lignes avant / après |
|---|---|---|
| `fuhrpark/components/FahrzeugProtokollSheet.jsx:89` | Übernahme/Rückgabe — **l'écart mesuré** | 208 / 208 |
| `fuhrpark/components/FuhrparkBereich.jsx:1133` | Fahrzeugpostfach | 2318 / 2318 |
| `material/components/MaterialMaBereich.jsx:561` | fiche article du salarié | 685 / 685 |
| `material/components/MaterialAktionSheet.jsx:199` | Ausgabe/Rückgabe de matériel | 388 / 388 |
| `material/components/MaterialScan.jsx:103` | scan QR | 142 / 142 |

Les quatre derniers reçoivent **les trois props seules**, sans la couche n°83 :
aucun écran n'a montré de perte chez eux, ils ne portent pas de
`.fp-form-fehler`, et inventer un motif sans mesure remplirait la campagne de
suspicions que personne n'a vues (CONSIGNES §0). Ce qu'ils gagnent est exact et
borné : un geste qui ne commence pas ET ne finit pas sur le fond ne ferme plus
rien.

**Le foyer unique, et pourquoi il n'est pas ici.** La maison n'a **aucune coque
de volet partagée** : les vingt fonds réécrivent chacun leur gestionnaire, et
c'est précisément pour cela que la même faille vit en vingt endroits. Le
correctif devrait vivre **une fois** — à côté de `Bestaetigen` dans
`src/components`, ou dans `src/modules/gemeinsam`. Ni l'un ni l'autre n'est à
O6 : `PERIMETRES-SIM5.md:97` ne me donne que mes cinq modules, et `gemeinsam`
est explicitement **non attribué** (« personne n'y touche sans que la
coordination l'ait dit »). Dupliquer un **fichier** entre deux de mes modules
serait pire que d'écrire trois props en clair à cinq endroits : les cinq sites
portent donc l'idiome, chacun avec un commentaire qui renvoie à l'écart, et la
question du foyer part en ROUTAGE vers O1.

### Hors de mon périmètre — ROUTAGE, par fichier et par ligne

`ROUTAGE.jsonl`, quatre entrées neuves, toutes **nommées comme candidats de
famille et non comme écarts prouvés** :

- **→ O1**, `src/legacy/App.jsx` : `:3225`, `:3628`, `:11982`, `:12009`,
  `:12050`, `:12118`, `:12250`, `:12259`, `:20518`, `:21252`, `:21268`,
  `:22057` — douze fonds à l'idiome.
- **→ O1**, la question du foyer unique et les composants partagés :
  `src/components/GlobalSearch.jsx:82`, `src/components/MaSearch.jsx:104`,
  `src/components/Bestaetigen.jsx:77`, `src/components/DateiVorschau.jsx:81`
  (`.datei-vorschau-bg`), `src/modules/navigation/Tastenblatt.jsx:25`.
- **→ O4** : `datencenter/components/DokumentPruefDialog.jsx:113`,
  `datencenter/components/DatencenterView.jsx:792` et `:834`,
  `datencenter/components/DokumentWaehler.jsx:65`,
  `dateien/components/BaustellenPostfach.jsx:1592`. Deux d'entre eux portent
  une **saisie** : la doctrine n°83 y vaut comme chez moi.
- **→ O8**, une question de feuille **nommée, pas une cause** : voir ci-dessous.

## Le banc

`src/modules/fuhrpark/__tests__/sim5-abw-fuhrpark-02-der-hintergrund-der-das-protokoll-schloss.test.jsx`,
**neuf clauses**, aucune dépendance ajoutée.

Les crochets de React sont doublés (la façon du banc
`lot522-notify-abweisung-gerendert`), le composant est **appelé**, son arbre
d'éléments parcouru — un élément de composant est **déplié en l'appelant**, et
c'est ainsi que le `canvas.signatur-pad` de `SignaturPad` entre dans l'arbre à
sa vraie place, sous `.modal.ma-mat-sheet`. Les gestionnaires **réels**
reçoivent ensuite la séquence du DOM : `mousedown` depuis son point, `mouseup`
depuis le sien, puis le `click` **depuis le plus proche ancêtre commun**, le
bullage s'arrêtant sur `stopPropagation`.

| | clause | rouge | vert |
|---|---|---|---|
| ⑧ | la géométrie : l'ancêtre commun du fond et du canevas **est** le fond | ✔ | ✔ |
| ① | le tracé fond → canevas laisse le volet ouvert | `expected 1 to be +0` | ✔ |
| ② | TÉMOIN — un vrai clic sur le fond ferme toujours un volet vide, sans un mot | ✔ | ✔ |
| ③ | le tracé inverse canevas → fond laisse aussi le volet ouvert | `expected 1 to be +0` | ✔ |
| ④ | TÉMOIN — un clic franc dans le volet n'a jamais fermé et ne ferme pas | ✔ | ✔ |
| ⑤ | n°83 : saisie remplie → volet ouvert, `.fp-form-fehler` écrit, toast `err` | `expected 1 to be +0` | ✔ |
| ⑥ | la saisie survit au refus : rien n'est remis à zéro | ✔ | ✔ |
| ⑦ | « Abbrechen » et « × » restent des sorties, saisie ou pas | ✔ | ✔ |
| ⑨ | GARDE-FOU : l'idiome `target === currentTarget` seul ne suffit pas | `expected false to be true` | ✔ |

- rouge : `evidence/ABW-FUHRPARK-02/fix/rouge.txt` — **4 échecs sur 9**, sorti
  avec le banc dans sa forme **finale** et les six sources remises à HEAD, puis
  les sources restaurées. Les cinq clauses témoins passent déjà au rouge : le
  rouge porte sur le défaut, jamais sur l'outillage.
- vert : `evidence/ABW-FUHRPARK-02/fix/vert.txt` — **9 sur 9**.

## Aucun vert perdu

| ce qui a été rejoué | résultat | fichier de preuve |
|---|---|---|
| voisins `fuhrpark` + `kraftstoff` + `fahrgemeinschaft` | 146 fichiers, 1726 verts | `fix/voisins-fuhrpark.txt` |
| voisins `material` + `unterkunft` | 164 fichiers, 2213 verts | `fix/voisins-material-unterkunft.txt` |
| dictionnaire (`coverage`, `doublons`, `logik`, `material-antraege`, `tardif`) | 5 fichiers, 38 verts | `fix/i18n.txt` |
| LAUF 4, citations de ligne (`code-anker-register`, `heritage`, `ecran-ankren-code`, `liens`, `profile`) | 5 fichiers, 52 verts | `fix/lauf4-citations.txt` |
| bancs hors module nommant ces écrans ou `.modal-bg` | 9 fichiers, 450 verts | `fix/bancs-hors-module.txt` |
| Gate Sweep, moteur | 673 portes, 4206 gruen, **0 rot**, 3197 ohne, 69 ohneTor — le niveau du départ | `fix/gate-sweep-moteur.txt` |
| Gate Sweep, banc | 3 fichiers, 55 verts | `fix/gate-sweep-banc.txt` |
| lint (`fuhrpark`, `material`, `i18n.js`) | 0 | |

**Portes touchées : aucune.** Le correctif ne sort d'aucun repository ; il ne
change que des gestionnaires d'écran et ajoute des entrées de dictionnaire.
`src/diagnose/*.json` n'a pas été touché, aucun `KRITERIEN` ni aucune exemption
du Gate Sweep non plus, aucune assertion existante n'a été retirée ni
affaiblie, aucun `skip`/`todo`/`it.fails`, aucun timeout haussé, aucune
dépendance ajoutée, aucune migration SQL écrite.

> **⚠ Un effet de bord vu et DÉFAIT, et il mérite d'être écrit.**
> `src/__tests__/seiten-abdeckung.test.js`, que j'ai rejoué parce qu'il nomme
> ces écrans, **réécrit** `src/diagnose/seiten-abdeckung.json` en passant.
> Le fichier a été **remis à HEAD** : les interdits refusent un registre
> régénéré, et celui-ci n'appartient pas à ce geste. Pour mémoire, la
> réécriture ne venait pas de mon code — elle faisait passer
> `summeLauf4.banc` de 250/318 à 255/313, c'est à dire qu'elle rattrapait des
> preuves de banc arrivées avec la fusion de `sim5/kampagne`. C'est à la
> coordination, qui joue la suite complète, de décider quand ce registre se
> recale.

**REMPLACER JAMAIS INSÉRER — tenu sur les cinq fichiers.** Les cinq sont cités
par numéro de ligne par les artefacts du LAUF 4 (`HERITAGE-LAUF-4.json`,
`PROFILE-LAUF-4.json`, `outils/K5/torkarte`, `drehbuch/*`), et `FuhrparkBereich.jsx`
l'est à plus de cent endroits. Chacun garde donc **exactement** son nombre de
lignes, par ajout en queue de lignes existantes et remplacement de la ligne du
fond ; aucun n'a reçu ni perdu une ligne. Pour `FahrzeugProtokollSheet.jsx`,
les deux lignes citées (`:63` `const laeuft = useRef(false);` et `:73`
`await fp.protokollAnlegen({ … }`) ont été **relues après la pose**, non
supposées depuis leur position. Les points d'ajout ont été choisis **hors** des
lignes citées individuellement (`FuhrparkBereich.jsx:1056`,
`MaterialMaBereich.jsx:495`, `MaterialAktionSheet.jsx:32`,
`MaterialScan.jsx:22`). Aucun commentaire de la maison n'a été comprimé ni
supprimé pour faire de la place.

**BEFUNDE-M4.jsonl relu avant de corriger** : ses six constats tenus ouverts
parlent du mois clos et de `freigeben`, du rattachement d'une facture stornée,
d'un Vorschuss sans acte, d'un état de trajet pris pour une présence, du verrou
de mois qui ne juge que le début d'une période, et des deux chemins de
`rechnung_zeitraum_zuordnen`. **Aucun ne touche cette famille**, ni le Fuhrpark,
ni un fond de volet.

## Ce qui reste nommé

- **L'ÉCRAN N'A PAS ÉTÉ RELU, et ce geste ne le prétend pas.** Aucun compte
  staging, aucun navigateur, aucun déploiement ici. La relecture d'écran qui
  **ferme** l'écart appartient au train Fuhrpark, après intégration, sur le
  chemin exact de la mesure : `/fzprotokoll`, un véhicule qui a déjà une
  Übernahme, remplir Mitarbeiter / Kilometerstand / Zustand **sans défiler**,
  tracer la signature en partant du **centre vertical** du canevas — le volet
  doit rester ouvert — puis défiler, signer et valider, et relire la ligne
  Rückgabe au dossier après rechargement complet. Deux contre-épreuves vont
  avec : un vrai clic sur le fond d'un volet **vide** doit toujours fermer, et
  le même sur un volet **rempli** doit laisser le volet ouvert avec son motif.
- **Le risque symétrique sur l'Übernahme est couvert par le même correctif,
  mais n'a pas été mesuré à l'écran.** C'est le même volet, les mêmes
  coordonnées, et l'Übernahme pousse le canevas **plus bas** encore (deux
  champs et deux cases de plus). Les deux Übernahme identiques déjà
  enregistrées pour SIM5-VA viennent probablement du même geste répété
  (famille d'ABW-FUHRPARK-01, corrigé le 22.10 à 06 h 55) : le train Fuhrpark
  est le seul à pouvoir le dire.
- **Une question de feuille, nommée et routée vers O8, qui n'est PAS cet
  écart.** La règle collante du bas de volet (`styles.js:9587`,
  `.modal>.m-actions{position:sticky;bottom:0}`) ne vise que `.m-actions`
  **enfant direct** de `.modal`. Ici la rangée d'actions est `.kf-lt-akt`,
  imbriquée dans `.modal-b > .fp-form` : le bouton « Rückgabe verbindlich
  unterschreiben » défile donc hors de vue (`y:1043` pour `innerHeight` 900,
  `scrollTop` 0), et le motif du n°83 juste au-dessus de lui aussi — c'est
  pourquoi le toast l'accompagne. Je ne l'ai pas corrigé : **aucun écran ne l'a
  rendu comme écart**, et restructurer le DOM du volet pour adopter
  `.m-actions` est un geste plus gros que celui-ci. La part DOM est à moi et je
  la ferai sur demande ; la part feuille (faut-il que `.ma-mat-sheet` porte une
  rangée collante ?) est à O8, puisque `src/styles.js` est hors de mon
  périmètre.
- **Les vingt fonds à l'idiome ne sont pas corrigés, et ce sont des candidats,
  pas des écarts.** Aucun écran n'en a montré un seul. Ils partent en ROUTAGE
  avec leur file et leur ligne, le remède et le banc qui le mesure ; la ligne
  qui les reçoit dit s'ils tiennent.
- **La tournure « pour sortir, appuie sur » est la seule part neuve des cinq
  traductions**, et je ne parle ni le turc, ni le polonais, ni le roumain. Le
  reste est repris des rendus que le dictionnaire porte déjà, mot pour mot.
  Une relecture par locuteur est un blanc nommé, pas un bloqueur. Le turc dit
  « „İptal“ düğmesine bas » (« appuie sur le bouton „İptal“ ») et non une forme
  déclinée collée au mot entre guillemets : c'est volontaire, et plus sûr.
- **Ce bloc de dictionnaire est un abri, pas une maison** : comme les douze
  clefs du lot X16 et les six du geste DST, il rejoindra `i18n.auto.js` à la
  fusion. À l'intégration, la coordination **recale** ce bloc au lieu de le
  recopier : O4 et O7 ajoutent les leurs au même endroit, sur leurs branches.
