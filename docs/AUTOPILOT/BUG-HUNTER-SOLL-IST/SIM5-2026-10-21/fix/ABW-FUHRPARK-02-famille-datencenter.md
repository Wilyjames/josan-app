# ABW-FUHRPARK-02, la famille · les cinq fonds de volet du Datencenter et du Postfach

Ligne **O6** (les moyens), branche `sim5/korrektur-o6`, session **CLOUD**.
Suite de `fix/ABW-FUHRPARK-02.md` (commit `0c0729ded`) : **même cause, mêmes
trois props, cinq autres fonds**.

## ⚠ Ce geste lève une décision écrite, et il le dit en premier

La décision du coordinateur du **22.10 à 14 h 45, point 7** (`CONSIGNES-SIM5.md`)
disait l'inverse de ce qui est fait ici :

> **Les vingt fonds de volet « à l'idiome » (O6) et le foyer unique du
> gardien** : ce sont des CANDIDATS lus au code, aucun écran ne les a montrés.
> Ordre du jour (§0) : ils ne se corrigent pas, aucune coque de volet partagée
> ne se construit d'avance. Ils vivent dans `STATIC-CANDIDATES-O6.md`. Un seul
> passe en écart s'il est VU à l'écran […]. Seul ABW-FUHRPARK-02, prouvé, est
> corrigé (0c0729ded).

**le propriétaire a demandé explicitement de corriger ces cinq-là** (« fais pareil pour
les 5 fonds de datencenter et dateien »). CONSIGNES §0 bis le prévoit :
les décisions de la coordination « sont réversibles d'un mot de lui ». Le
point 7 est donc levé **pour ces cinq fonds**, et pour eux seuls : les douze
fonds de `App.jsx` et les cinq composants partagés/navigation restent des
candidats routés à O1, non corrigés.

Et ce qui ne change pas : **aucun écran n'a montré de perte ici.** Ce qui est
corrigé est une cause **identique**, prouvée trois fois à l'écran sur un
sixième fond (instance S054-M01, `ist/kapitel-11.json`), sur un motif
identique. Ce n'est pas une suspicion neuve ; c'est l'extension d'un fait.

## ⚠ Deux écrivains dans un même fichier — la coordination doit le savoir

`src/modules/datencenter` et `src/modules/dateien` sont le périmètre d'**O4**,
pas le mien (`PERIMETRES-SIM5.md:97`). Vérifié avant d'écrire :

- O4 **n'a corrigé aucun** de ces cinq fonds (`0` occurrence de `onMouseDown`
  sur `origin/sim5/korrektur-o4`, tête `4386fd8fd`) : rien n'est fait deux fois.
- O4 **écrit en ce moment dans `DatencenterView.jsx`** : sa branche le modifie
  aux lignes **21, 627, 637** et **ajoute 38 lignes en queue** (863 → 901).
  Mes deux remplacements sont aux lignes **792** et **834**, hors de ses hunks,
  et mon changement est **à nombre de lignes constant** : l'union à
  l'intégration est propre. Mais c'est à la coordination de le savoir, pas à
  moi de le supposer — d'où ce paragraphe, et l'entrée conservée dans
  `ROUTAGE.jsonl` (marquée `REPRIS PAR O6 — NE PAS REFAIRE`) au lieu d'être
  effacée.
- Les trois autres fichiers ne sont touchés par personne d'autre.

## La cause — la même, en une phrase

Un `click` n'est pas dispatché sur la cible du `mousedown` mais sur le **plus
proche ancêtre commun** du `mousedown` et du `mouseup`. Un glissé qui part du
fond et finit dans le volet — ou l'inverse — produit donc un `click` dont la
cible **est le fond**. L'idiome que ces cinq fonds portaient,
`e.target === e.currentTarget && fermer()`, est alors **vrai** : il protège du
bullage d'un descendant, jamais de ce cas-là. Le fond ne doit fermer que si le
geste a **commencé** et **fini** sur lui.

## Les cinq sites, et ce que chacun reçoit

| fichier:ligne | volet | porte une saisie ? | reçoit |
|---|---|---|---|
| `datencenter/components/DokumentPruefDialog.jsx:113` | contrôle d'une pièce | **oui** — Stand + Notiz | garde **+ n°83** |
| `datencenter/components/DatencenterView.jsx:792` | aperçu d'une pièce (`ansicht`) | non — il lit et télécharge | garde seule |
| `datencenter/components/DatencenterView.jsx:834` | « bearbeiten » (`Name` + `Kategorie`) | **oui** | garde **+ n°83** |
| `datencenter/components/DokumentWaehler.jsx:65` | choix d'un document | non — voir ci-dessous | garde seule |
| `dateien/components/BaustellenPostfach.jsx:1592` | coque du Baustellen-Postfach | non mesurable à ce prix | garde seule |

La garde, partout la même :

```jsx
<div className="modal-bg"
  onMouseDown={(e) => { fondGeste.current = e.target === e.currentTarget; }}
  onMouseUp={(e) => { fondGeste.current = fondGeste.current && e.target === e.currentTarget; }}
  onClick={(e) => { if (fondGeste.current && e.target === e.currentTarget) fermer(); }}>
```

### Une affirmation de mon propre routage, corrigée

Mon entrée de `ROUTAGE.jsonl` d'il y a trois heures disait : « deux d'entre eux
portent une SAISIE (`DokumentPruefDialog`, `DokumentWaehler`) ». **C'était faux
pour `DokumentWaehler`**, que je n'avais pas encore lu. Son propre en-tête le
dit : « il LIT le Datencenter — il n'écrit rien », et ses deux champs
(recherche, catégorie) sont des **filtres**, pas une saisie à perdre. Les deux
volets qui portent vraiment une saisie sont `DokumentPruefDialog` et le volet
« bearbeiten » de `DatencenterView`. L'entrée de routage est réécrite avec la
correction, et une clause du banc tient l'autre sens : **un filtre tapé ne
retient pas la boîte** (sinon on fabriquerait un refus là où il n'y a rien à
défendre).

### La doctrine n°83, là où elle a un objet

Les deux volets qui portent une saisie ne se vident plus par leur fond : ils
écrivent leur motif **là où l'on a saisi** (`.dz-form-fehler`, stylée par le
`.hint.rot` existant de la maison — aucune règle CSS ajoutée, `src/styles.js`
n'est pas touché), le toast d'erreur l'accompagne, et **« Abbrechen » et « × »
restent les sorties nommées**, inchangées. **Rien n'attend un OK.**

« Porte une saisie » est lu au plus juste, et seulement sur ce qui vient de
l'homme :

- `DokumentPruefDialog` : la Notiz diffère de `dok.bearbNotiz`, ou le Stand
  diffère de `dok.bearbStatus`. Un volet intact se ferme toujours par le fond,
  sans un mot.
- `DatencenterView` / « bearbeiten » : le Name ou la Kategorie diffèrent de
  l'original. Celui-ci est lu **sans deviner** : l'ouverture du volet emporte
  désormais son état de départ (`urspruenglich`, posé à la ligne 705, dans le
  même geste et sans ajouter de ligne). `bearbeitenSpeichern` n'envoie que
  `{ name, kategorie }` nommés un par un (l.379) : le champ de plus ne part
  jamais au magasin — vérifié, pas supposé.

`DatencenterView` applique déjà cette doctrine sur son geste d'écriture
(l.377-379 : « le refus garde la boîte OUVERTE — fermer sur un refus ferait
croire que le nom est changé »). Le fond suit la même règle que le bouton.

### Le dictionnaire — une seconde clef, et pourquoi pas la première

`src/i18n.js`, **26 lignes ajoutées, 0 retirée**, un seul bloc en fin de
`nachtraege()`. Clef : « Nicht gespeichert — deine Eingabe bleibt stehen. Zum
Verlassen „Abbrechen“ drücken. »

La clef du protocole (posée avec `0c0729ded`) nomme **un protocole pas encore
signé** : ce qu'un dialogue de document n'est pas. Une clef qui mentirait sur
son objet serait pire qu'une clef de plus.

Mêmes morceaux empruntés, même méthode : « Nicht gespeichert » a **sa propre
entrée** dans `i18n.auto.js` (Non enregistré / Not saved / Kaydedilmedi /
Niezapisane / Nesalvat), « deine Eingabe bleibt stehen » vient de « Der
Speicher hat noch nicht geantwortet… », « Abbrechen » de sa propre entrée. La
tournure « pour sortir, appuie sur » est **la même** que celle de la clef du
protocole : une seule tournure neuve à relire pour les deux, pas deux. Les deux
littéraux des composants ont été **extraits et comparés**, non retapés :
identiques, 83 caractères, et `ttFor` rend une phrase différente de la clef
dans les cinq langues.

## Le banc

`src/modules/datencenter/__tests__/sim5-abw-fuhrpark-02-familie-die-hintergruende-des-datencenters.test.jsx`,
**16 clauses**, aucune dépendance ajoutée.

`DokumentPruefDialog`, `DokumentWaehler` et `DatencenterView` sont **appelés**
(crochets de React doublés, la façon du banc
`lot522-notify-abweisung-gerendert` ; `../hooks.js` et `../lesungHook.js`
doublés pour que le centre soit montable sans magasin ni réseau), leur arbre
d'éléments parcouru, et leurs gestionnaires **réels** reçoivent la séquence du
DOM : `mousedown` depuis son point, `mouseup` depuis le sien, puis le `click`
**depuis le plus proche ancêtre commun**, le bullage s'arrêtant sur
`stopPropagation`. Ces clauses sont **behaviourales**.

`BaustellenPostfach` ne se monte pas à ce prix (six `useQuery`, autant de
dépôts, mille lignes de corps) : **sa clause est structurale, elle lit la
source** — c'est écrit dans l'en-tête du banc pour que personne ne la prenne
pour plus qu'elle n'est.

| | clause | rouge | vert |
|---|---|---|---|
| ⓿ | la géométrie : l'ancêtre commun du fond et du volet **est** le fond | ✔ | ✔ |
| ① | PruefDialog — glissé fond → volet : reste ouvert | `expected 1 to be +0` | ✔ |
| ② | PruefDialog — glissé volet → fond : reste ouvert | `expected 1 to be +0` | ✔ |
| ③ | TÉMOIN — vrai clic sur le fond d'un volet vide : ferme, sans un mot | ✔ | ✔ |
| ④ | TÉMOIN — clic franc dans le volet : ne ferme pas | ✔ | ✔ |
| ⑤ | n°83 — une Notiz saisie reste, avec `.dz-form-fehler` + toast `err` | `expected 1 to be +0` | ✔ |
| ⑥ | un Stand changé compte aussi, et la saisie survit | `expected 1 to be +0` | ✔ |
| ⑦ | « × » ferme toujours, saisie ou pas | ✔ | ✔ |
| ⑧ | Waehler — glissé fond → boîte : reste ouverte | `expected 1 to be +0` | ✔ |
| ⑨ | TÉMOIN — vrai clic sur le fond : ferme (rien à défendre) | ✔ | ✔ |
| ⑩ | un filtre tapé ne retient PAS la boîte | ✔ | ✔ |
| ⑪ | View/bearbeiten — glissé fond → volet : reste ouvert | `expected false to be true` | ✔ |
| ⑫ | n°83 — un Name modifié reste, avec son motif | `expected null to be truthy` | ✔ |
| ⑬ | TÉMOIN — vrai clic sur le fond d'un volet intact : ferme, sans un mot | ✔ | ✔ |
| ⑭ | les quatre fichiers lisent les DEUX bouts du geste | `to contain 'onMouseDown'` | ✔ |
| ⑮ | STRUCTURAL — BaustellenPostfach porte le même garde-fou | `to contain 'fondGeste…'` | ✔ |

- rouge : `evidence/ABW-FUHRPARK-02/famille-datencenter/rouge.txt` — **9 échecs
  sur 16**, sorti avec le banc dans sa forme **finale**. Les sept clauses
  témoins passent déjà au rouge : le rouge porte sur le défaut, jamais sur
  l'outillage.
- vert : `evidence/ABW-FUHRPARK-02/famille-datencenter/vert.txt` — **16 sur 16**.

> **Un défaut de mon banc, trouvé et corrigé AVANT le correctif, et il mérite
> d'être écrit.** La clause ⑥ a d'abord échoué sur
> `le sélecteur Bearbeitungsstand: expected undefined to be truthy` — pas sur
> le défaut. Mon parcours d'arbre dépliait les composants enfants en les
> appelant, mais **jetait l'élément de composant lui-même** : or c'est lui qui
> porte `data-testid="pruef-status"`, puisque l'ancre est posée sur un
> `JosanWahl`. L'élément de composant est désormais gardé pour qu'on puisse
> l'interroger, **sans entrer dans la chaîne des parents** — un geste du DOM ne
> traverse que des nœuds du DOM. Un rouge qui vient de l'outil n'est pas un
> rouge : il fallait le voir avant, pas après.

## Aucun vert perdu

| ce qui a été rejoué | résultat | fichier de preuve |
|---|---|---|
| voisins `datencenter` + `dateien` | 64 fichiers, 761 verts | `famille-datencenter/voisins-datencenter-dateien.txt` |
| dictionnaire (`coverage`, `doublons`, `logik`, `material-antraege`, `tardif`) | 5 fichiers, 38 verts | `famille-datencenter/i18n.txt` |
| LAUF 4, citations de ligne | 5 fichiers, 52 verts | `famille-datencenter/lauf4-citations.txt` |
| bancs hors module nommant ces écrans ou `.modal-bg` | 27 fichiers, 744 verts | `famille-datencenter/bancs-hors-module.txt` |
| Gate Sweep, moteur | 673 portes, 4206 gruen, **0 rot**, 3197 ohne, 69 ohneTor — le niveau du départ | `famille-datencenter/gate-sweep-moteur.txt` |
| Gate Sweep, banc | 3 fichiers, 55 verts | `famille-datencenter/gate-sweep-banc.txt` |
| lint sur mes cinq fichiers | 0 | |

**Portes touchées : aucune.** Le correctif ne sort d'aucun repository ; il ne
change que des gestionnaires d'écran et ajoute des entrées de dictionnaire.
Aucun `KRITERIEN` ni aucune exemption du Gate Sweep, aucune assertion existante
retirée ni affaiblie, aucun `skip`/`todo`/`it.fails`, aucun timeout haussé,
aucune dépendance ajoutée, aucune migration SQL, **aucune règle de
`src/styles.js`** (la classe du motif s'appuie sur le `.hint.rot` existant,
`styles.js:5320`).

> **⚠ Deux effets de bord vus et DÉFAITS, tous deux remis à HEAD.**
>
> 1. `flex-zeilen.sweep.test.js` réécrit `src/diagnose/flex-zeilen.json` en
>    passant (`gelesene` 214 → 216). Les deux fichiers de plus qu'il lit sont
>    arrivés avec la fusion de `sim5/kampagne`, pas de mon code.
> 2. Un banc réécrit
>    `docs/AUTOPILOT/REPRISE-2026-10-01/mesures/k3-datencenter-messung.json`
>    avec le node et la plateforme de **ce conteneur** (`v24.18.0`/`win32` →
>    `v22.22.0`/`linux`) et ses propres durées. C'est une empreinte de machine,
>    pas une mesure de Josan : pousser ça écraserait le relevé de la fenêtre qui
>    l'a pris.
>
> Même geste que pour `seiten-abdeckung.json` dans le lot précédent : les
> interdits refusent un registre régénéré, et aucun des deux n'appartient à ce
> geste. C'est à la coordination, qui joue la suite complète, de décider quand
> ces registres se recalent.

> **⚠ Deux rouges de lint PRÉ-EXISTANTS, qui ne sont pas à moi et que je n'ai
> pas touchés.** `src/modules/dateien/repository.js:14` et `:17`
> (`verlaufAkteur` et `istProfil` définis et jamais utilisés) sont arrivés avec
> la fusion de `sim5/kampagne` (commit `07aad1246`, « Prüfstand, la famille des
> droits »). Je ne les corrige pas : ce fichier n'est pas dans ce geste, et le
> réparer élargirait le correctif sans qu'aucun écran ne l'ait demandé. Nommés
> ici pour que la ligne qui tient `dateien` les voie.

**REMPLACER JAMAIS INSÉRER — tenu sur les quatre fichiers.** Trois d'entre eux
sont cités par numéro de ligne par les artefacts du LAUF 4 :

| fichier | lignes | citations |
|---|---|---|
| `DokumentPruefDialog.jsx` | 180 → **180** | 9, toutes relues |
| `DatencenterView.jsx` | 863 → **863** | 52, toutes relues |
| `DokumentWaehler.jsx` | 133 → **133** | aucune |
| `BaustellenPostfach.jsx` | 1603 → **1603** | 73, toutes relues |

**Les 134 citations ont été comparées UNE PAR UNE** à leur contenu d'avant
(`git show HEAD:<fichier>`), pas supposées depuis leur position : **aucune n'a
changé**. Les points d'ajout ont été choisis hors des lignes citées
individuellement, sur des lignes vides existantes ou en queue de lignes d'état
(`DokumentPruefDialog` 33/44/48/111/113/154 ; `DatencenterView`
9/74/84/85/383/705/792/834/849 ; `DokumentWaehler` 11/46/65 ;
`BaustellenPostfach` 693/1592). **Aucun commentaire de la maison n'a été
comprimé ni supprimé.**

**BEFUNDE-M4.jsonl relu avant de corriger** : ses six constats tenus ouverts
parlent du mois clos et de `freigeben`, du rattachement d'une facture stornée,
d'un Vorschuss sans acte, d'un état de trajet pris pour une présence, du verrou
de mois qui ne juge que le début d'une période, et des deux chemins de
`rechnung_zeitraum_zuordnen`. **Aucun ne touche cette famille**, ni le
Datencenter, ni un fond de volet.

## Ce qui reste nommé

- **AUCUN ÉCRAN N'A ÉTÉ RELU, et aucun n'avait rien montré ici.** Ces cinq
  fonds ne sont pas des écarts d'écran : ce sont des candidats de famille
  corrigés sur ordre, par une cause prouvée ailleurs. Si une ligne de mesure
  veut les fermer, le chemin est le même partout : ouvrir le volet, remplir un
  champ, partir d'un `mousedown` **sur le fond** et finir le geste **dans le
  volet** — le volet doit rester, avec son motif — puis vérifier qu'un vrai
  clic sur le fond d'un volet **intact** ferme toujours.
- **`BaustellenPostfach` n'est couvert que structuralement**, et sa coque n'a
  pas reçu la doctrine n°83. Savoir si cette boîte aux lettres porte, quelque
  part dans ses mille lignes et ses dix sections, une saisie non enregistrée
  qu'un fond pourrait jeter, demande un audit de tout le composant : hors de
  proportion avec ce geste, et aucun écran ne l'a demandé. Nommé, pas fait.
- **Le foyer unique du gardien reste la bonne réponse, et il n'est toujours pas
  à moi.** Ces trois props vivent maintenant à **dix** endroits de ma main
  (cinq dans mes modules, cinq ici). La maison n'a aucune coque de volet
  partagée ; le gardien devrait vivre une fois, à côté de `Bestaetigen`
  (`src/components`) ou dans `src/modules/gemeinsam` — ni l'un ni l'autre n'est
  à O6, et `gemeinsam` est explicitement non attribué. La question est routée à
  O1 et reste ouverte.
- **Le moteur de geste du banc est le jumeau de celui du banc Fuhrpark.** Même
  question, même réponse : il devrait vivre une fois dans un atelier partagé.
  Il est recopié, et c'est dit dans l'en-tête du banc.
- **Les dix-sept autres fonds à l'idiome ne sont pas corrigés** : douze dans
  `src/legacy/App.jsx`, cinq dans `src/components` et `src/modules/navigation`.
  Le point 7 de 14 h 45 tient pour eux, et ils restent routés à O1.
- **Ce bloc de dictionnaire est un abri, pas une maison** : il rejoindra
  `i18n.auto.js` à la fusion, et la coordination le **recale** au lieu de le
  recopier — O4 et O7 ajoutent les leurs au même endroit.
