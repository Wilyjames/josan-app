MODÈLE EXIGÉ : claude-opus-5

# ANC2 · les ancres d'app du paquet 2, pose par pose, avec la citation qui la consomme

Branche d'écriture `l4c-anc2`, partie de `origin/v2-socle` (train 74). Extraction lue sur
`origin/l4c-k7`, tête `0297ccb19` : `ANKER-APP-A-POSER.md` §① §② §③ §④ et `TABLEAU/K7.md`.

**Une ancre que rien ne consomme ne vaut rien.** Chaque pose ci-dessous nomme la citation
exacte du Drehbuch qui la lit — lot, jour, profil, geste. Les citations sont relues dans les
trois tables vérifiées (`ANKER-LECTEUR-K7-TABLE.json`, `-KONTROLLE-TABLE.json`,
`-V3-TABLE.json`), pas recopiées de l'extraction.

**Forme K16, sans exception** (décision ④ du 14.10) : `data-anker` est un littéral stable ;
l'identité voyage à côté, dans `data-id`. Aucune ancre neuve ne cuit une identité dans son
nom, et je n'ai recopié aucune des 199 formes cuites que le code porte déjà.

---

## 1. `src/modules/unterkunft/components/UnterkunftZuordnungen.jsx` — 3 ancres, 22 citations

Le fichier ne portait **aucun** `data-anker` sur ses commandes de Zuordnung, alors que
`UnterkunftHaeuser.jsx`, dans le même module, en ancre six.

### `data-anker="unterkunft-zuordnung-beenden" data-id={z.id}`

Sur le bouton « ⏹ beenden » d'une Zuordnung en cours (la ligne du tableau par Unterkunft).
`data-id` est l'id de la Zuordnung, ce que l'eingabe du geste nomme (« l'id de la Zuordnung
B07 de vt2609-uk-01 ») : sans elle, une seule prise désignerait toutes les lignes.

Consommée par **8 citations du lot `kontrolle`**, porte `unterkunftZuordnungRepository.beenden` :

- `2026-11-28|unterkunft|passage|unterkunftZuordnungRepository.beenden#kontrolle`
- `2026-11-28|unterkunft|ohne-g0|…`, `2026-11-28|unterkunft|ohne-r2|…`
- `2026-11-28|qm|falscher-akteur|…`, `2026-11-28|gf|veraltet|…` (×2)
- `2026-12-04|unterkunft|ohne-m2|…`, `2026-12-07|unterkunft|recht-entzogen|…`

### `data-anker="unterkunft-zuordnung-wieder-oeffnen" data-id={z.id}`

Sur le bouton « ↺ wieder öffnen » d'une Zuordnung beendete, **à côté** du
`data-testid={"zuordnung-wieder-" + z.id}` déjà présent, qui reste en place : c'est
exactement la reprise que le schéma K16 demande — l'ancre stable naît, l'identité cuite du
`testId` n'est plus la seule prise, et rien n'est cassé pour qui visait l'ancien nom.

Consommée par **7 citations du lot `kontrolle`**, porte `unterkunftZuordnungRepository.wiederOeffnen` :

- `2026-11-28|unterkunft|passage|unterkunftZuordnungRepository.wiederOeffnen#kontrolle`
- `2026-11-28|unterkunft|ohne-g0|…`, `2026-11-28|qm|falscher-akteur|…`,
  `2026-11-28|gf|veraltet|…` (×2)
- `2026-12-03|unterkunft|monat-zu|…` (le refus sur mois clos), `2026-12-07|unterkunft|recht-entzogen|…`

### `data-anker="unterkunft-zuordnung-anlegen"`

Sur le bouton « Anlegen » de la carte « + Neue Zuordnung ». **Pas de `data-id` ici, et c'est
voulu** : le formulaire est unique dans l'écran, il n'y a aucune identité à distinguer. En
poser une serait une prise qui ne sert à rien.

Consommée par **7 citations du lot `kontrolle`**, porte `unterkunftZuordnungRepository.anlegen` :

- `2026-11-28|unterkunft|passage|unterkunftZuordnungRepository.anlegen#kontrolle`
- `2026-11-28|unterkunft|rueckweg|…`, `2026-11-28|qm|falscher-akteur|…`,
  `2026-11-28|gf|veraltet|…` (×2)
- `2026-12-04|unterkunft|ohne-m2|…`, `2026-12-07|unterkunft|recht-entzogen|…`

**Les champs du formulaire restent sans ancre, et c'est mesuré, pas oublié.** L'extraction
nomme « von / bis (leer = offen) » et « tatsächlich untergebracht » comme devant être
lisibles. Ils le sont déjà : la recette de la maison
`scripts/v10/lauf4/ecran/rezepte/tor-unterkunftZuordnungRepository-anlegen.json` remplit les
six champs par `label:has-text("…") input`, et elle marche. Le seul manque que l'ancre
comble est le bouton, que cette même recette visait par son texte allemand
(`button:has-text("Anlegen")`) — une prise qui tombe à la première traduction. Poser six
noms d'ancre que **aucune** citation ne lit aurait gonflé le compte sans rien rendre
jouable : c'est le faux couvert que K7 nomme au point 5 de sa page.

---

## 2. `src/modules/lohn/components/LohnabzuegeTab.jsx` — 2 noms cités, 16 citations

Le fichier ancre 5 de ses 18 commandes. **Deux stornos côte à côte, un seul nommé** : celui
du Vorschuss porte `lohn-abzuege.storno-*` (l.567-577), celui du carburant ne portait rien.

### `data-anker="lohn-abzuege-kraftstoff-storno" data-id={l.id}`

Sur le bouton « ↩ Entscheidung zurücknehmen » d'une retenue carburant **confirmée**.
`data-id` est l'id du Lohnabzug, ce que la porte reçoit (`stornieren({ id: l.id, grund })`).

Consommée par **8 citations du lot `kontrolle`**, porte `kraftstoffRepository.lohnabzugStornieren` :

- `2026-11-29|lohn|passage|kraftstoffRepository.lohnabzugStornieren#kontrolle`
- `2026-11-29|lohn|ohne-r0|…`, `2026-11-30|lohn|recht-entzogen|…`

et par **7 citations du lot `v3`**, dont
`2026-11-29|kraftstoff|lohnabzug-vorschlagen|M03#v3` et
`2026-11-28|kraftstoff|lohnabzug-bereit-lesen|M03#v3`.

**Deux ancres de plus, et le motif exact de leur existence.** Le geste ci-dessus ne se joue
pas d'un seul clic : le bouton **ouvre** un panneau, et la porte n'est atteinte qu'après un
motif obligatoire et un second bouton. J'ai donc posé
`lohn-abzuege-kraftstoff-storno-grund` (le `textarea` « Grund (Pflicht) ») et
`lohn-abzuege-kraftstoff-storno-bestaetigen` (le bouton « Zurücknehmen »), chacun avec son
`data-id={l.id}`. Ce ne sont pas des ancres inventées : **ce sont les deux pas sans lesquels
les 15 citations ci-dessus ne peuvent pas atteindre leur porte**, et c'est mot pour mot la
famille que le storno du Vorschuss porte déjà dans le même fichier
(`.storno-oeffnen`, `.storno-grund`, `.storno-bestaetigen`). La différence avec le voisin :
l'identité est à côté, pas cuite dans le nom.

### `data-anker="chefin-lohn-abzuege" data-id={l.id}`

Sur l'**inscription** d'une retenue — le `div.kf-saldozeile` qui porte la ligne entière, donc
« 💶 Abzug bestätigen » et « Ablehnen », nus jusqu'ici, et aussi le storno ci-dessus.

Consommée par **1 citation du lot `v3`** : `2026-11-29|master|vue-oeffnen|lohn#v3`. C'est une
**lecture**, pas un clic : la recette constate que l'écran `lohn` affiche bien l'inscription
d'une retenue avec ses deux commandes. La surface juste est donc la ligne, pas l'un des deux
boutons — désigner un bouton à la place de la ligne serait le faux couvert de `note_navg`
au LAUF 3. Les deux boutons ne reçoivent pour cette raison **aucune ancre propre** : aucune
citation ne les vise, et ils sont lisibles sous celle de la ligne.

---

## 3. `src/modules/anschlaege/components/SchwarzesBrett.jsx` — 1 ancre, 9 citations

Le fichier ne portait **aucun** `data-anker` (zéro sur tout le fichier).

### `data-anker="pm-aushang-veroeffentlichen"`

Sur le bouton « Veröffentlichen » du formulaire d'un Aushang. Pas de `data-id` : le
formulaire de création est unique, l'Aushang n'existe pas encore au moment du clic — il n'y
a aucune identité à nommer, et en inventer une serait faux.

Consommée par **7 citations du lot `kontrolle`**, porte `anschlaegeRepository.erstellen` :

- `2026-11-26|projektmanager|passage|anschlaegeRepository.erstellen#kontrolle`
- `2026-11-26|statistiker|falscher-akteur|…`, `2026-11-26|gf|veraltet|…` (×2)
- `2026-11-26|projektmanager|recht-entzogen|…`, `2026-11-26|projektmanager|ohne-r2|…`
- `2026-12-04|projektmanager|ohne-m2|…`

et par **2 citations du lot `v3`** : `2026-11-26|projektmanager|funktion|pm-aushang-suivi#v3`
et `2026-11-27|gf|aushang-lesungen-lesen|brett#v3`.

---

## Ce que ce push ne prouve pas

Il pose des ancres dans la **source** et le dit : aucun Vite lancé, aucun navigateur ouvert,
aucune mesure devant Chrome. Qu'elles soient **atteignables à l'écran** reste à mesurer, et
c'est K9 qui le mesurera. La règle de K16 vaut ici mot pour mot : **une ancre ne crée pas une
porte**, et aucun chiffre de ce paquet ne doit être lu comme un geste devenu jouable.

## Mes bancs, au code de sortie nu

| banc | code | mesure |
|---|---|---|
| `src/__tests__/lauf4/code-anker-register.test.js` | **0** | 18 sur 18 |
| `eslint` sur les 3 fichiers posés | **0** | — |

## Ce qui reste, et la question

1. **Le jeton de `src/legacy/App.jsx`.** 30 de mes 36 endroits y sont (93 ancres, 965
   citations). Je n'ouvre pas le fichier avant de l'avoir ; toute pose y sera **sur la même
   ligne**, aucune ligne insérée, aucune ligne déplacée.
2. **`MaterialLageVerbrauch.jsx`** (2 ancres) et **`KraftstoffLeitstand.jsx`** (1 ancre) :
   prochain push. K7 note sur le premier une dérive de sa propre table — l'écran `lage` ne
   rend pas `material-lage-cout-pour-rien` dans son arbre — et dit que la question est de
   Drehbuch, pas de pose. Je poserai l'ancre là où le composant rend, et je le dirai.
3. **`MonatsAbschluss.jsx` : une seule question, et elle n'est pas de ma main.** Le §④ le
   range dans mon paquet ; le §① le compte parmi les 7 composants partagés, et mon brief me
   défend d'y toucher. Je ne l'ai pas touché. Qui le pose — ANC1 par le §①, ou moi par
   le §④ ? Le même écart vise `MaterialVerfolgung.jsx`, rangé en ANC3.

---

# Push 2 — les deux derniers fichiers hors monolithe, et une correction de fichier

**LES DEUX FICHIERS QUE K7 ME DONNE NE RENDENT PAS LES BLOCS CITÉS.** Mesuré, pas supposé.
J'ai posé sur le composant qui les rend, et je dis exactement pourquoi : poser l'ancre sur
le fichier nommé par l'extraction aurait fabriqué un **faux couvert** — l'ancre existerait
dans la source, le relevé la compterait, et le joueur ne la trouverait jamais à l'écran,
parce que le composant n'est pas monté quand la recette regarde. C'est la faute de
`note_navg` au LAUF 3, que l'extraction elle-même interdit au §②.

Les deux fichiers de remplacement **n'appartiennent à aucun des trois paquets** du §④ : ni
ANC1, ni ANC3 ne les porte. Aucun risque que deux lots écrivent le même fichier.

## 4. `material-lage-reutilisation` et `material-lage-cout-pour-rien`

**K7 les range dans `src/modules/material/components/MaterialLageVerbrauch.jsx`.** Ce
fichier est le segment « Material-Lage mit Verbrauch » (son `aria-label` le dit,
`data-anker="mlv"` l.231, atteint par `mat-volet-verbrauch`, App.jsx:15511). Les deux blocs
cités y sont introuvables : `grep` sur « umsonst » et « Neu-Ausgeben » ne rend **rien**
dans tout `src/`, parce que les titres sont en capitales (`WAS DAS MATERIAL UMSONST
KOSTET`, `VOR DEM NEU-AUSGEBEN`).

**Où ils sont réellement.** `src/modules/material/components/MaterialLage.jsx`, le segment
« 📉 Lage & Analyse » (`seg === "lage"`, App.jsx:15516 pour l'onglet, :15652 pour le rendu).
Son en-tête nomme ses trois volets dans l'ordre du concept : *6.3 l'état RÉEL du stock*,
*6.2 ce qui est réutilisable avant de sortir du neuf*, *6.6 ce que le matériel coûte pour
rien*. Ce sont mot pour mot les trois noms du lecteur.

### `data-anker="material-lage-reutilisation"` — MaterialLage.jsx, section 6.2

Sur la `<section className="sec">` du volet « VOR DEM NEU-AUSGEBEN ». Pas de `data-id` : un
volet est unique dans son écran.

Consommée par **1 citation du lot `v3`** :
`2026-11-26|material|funktion|material-lage-reutilisation#v3`, « Material › Lage & Analyse
— "Vor dem Neu-Ausgeben" (réutilisation) », dont le `lesen` demande l'ancre
`material-lage-reutilisation` sur l'écran `ma-tab:material`.

### `data-anker="material-lage-cout-pour-rien"` — MaterialLage.jsx, section 6.6

Sur la `<section className="sec">` du volet « WAS DAS MATERIAL UMSONST KOSTET » : elle
couvre les pertes par chantier, les immobilisations, **son total** (`analyse.text` dans
l'en-tête) et l'état « Nichts Auffälliges », qui est le cas vide que la recette doit pouvoir
lire aussi.

Consommée par **5 citations**, un du lot `woche3` et quatre du lot `v3` :

- `2026-12-16|statistiker|material-dezember|B03-B08#woche3`
- `2026-11-26|material|funktion|material-lage-cout-pour-rien#v3`
- `2026-11-26|material|funktion|material-lage-bestandslage#v3`
- `2026-11-26|material|funktion|material-verlust-melden#v3`
- `2026-11-26|material|funktion|material-schaden-melden#v3`

**Ce que je n'ai PAS posé, et pourquoi.** La section 6.3 (« BESTANDSLAGE ») est la surface
naturelle de `material-lage-bestandslage`, qui a 4 citations. Mais la table de K7 le juge
déjà **`resolu`**, porté par `mlv` dans l'autre fichier. Une ligne `resolu` n'est pas à
poser : ce serait une seconde ancre à côté d'une qui marche, le sens dangereux que K7 nomme.
Je laisse donc 6.3 nu. **Si la coordination juge que cette résolution est la dérive même que
K7 signale ici, le mot « resolu » doit changer dans sa table avant que quiconque pose.**

## 5. `kraftstoff-abweichungen`

**K7 le range dans `src/modules/kraftstoff/components/KraftstoffLeitstand.jsx`**, composant
« Leitstand / Bericht ». Ce fichier fait 123 lignes : c'est la **coque à onglets** du
Leitstand (ses 5 `data-anker="kraftstoff.reiter-*"`), et il ne contient aucun calcul d'écart.

**Où il est réellement — et le Drehbuch le dit lui-même.** Le geste qui consomme l'ancre
porte `aufruf: src/modules/kraftstoff/components/KraftstoffAbweichungen.jsx:19`. Le fichier
est un composant autonome de 77 lignes, sans **aucun** `data-anker`, dont l'en-tête dit son
sujet : « vue de contrôle (LECTURE SEULE) des écarts entre le montant PROPOSÉ par
l'application (Vorschlag) et le montant réellement ENVOYÉ ». L'extraction n'avait pas à
deviner : l'adresse était dans le geste.

### `data-anker="kraftstoff-abweichungen"` — KraftstoffAbweichungen.jsx, la section racine

Sur la `<section className="sec">` du composant, qui couvre d'un coup les trois choses que
l'extraction demande de pouvoir lire : le bloc des écarts, la ligne d'un conflit, et l'état
« kein Konflikt » (ici « ✓ Keine Abweichungen — jeder gesendete Betrag entspricht dem
Vorschlag. »). Pas de `data-id` : le bloc est unique, et les lignes de conflit ne sont visées
par aucune citation — leur donner un nom que rien ne lit ne vaudrait rien.

Consommée par **4 citations**, un du lot `woche3` et trois du lot `v3` :

- `2026-12-15|fahrgemeinschaft|nicht-optimiert|B08#woche3`
- `2026-11-29|kraftstoff|funktion|kraftstoff-abweichungen#v3` (« Leitstand › Bericht › ⚖️
  Kraftstoff — Abweichungen (Vorschlag ≠ gesendet) », `lesen` : ancre
  `kraftstoff-abweichungen` sur l'écran `fuel`)
- `2026-11-29|kraftstoff|funktion|kraftstoff-bericht#v3`
- `2026-11-26|kraftstoff|funktion|kraftstoff-freigabe-korrigieren#v3`

## Bancs du push 2, au code de sortie nu

| banc | code | mesure |
|---|---|---|
| `src/__tests__/lauf4/code-anker-register.test.js` | **0** | 18 sur 18 |
| `src/modules/material/__tests__/agenten-bauD-bestaetigung-kacheln-felder.test.js` | **0** | 34 sur 34 avec le précédent |
| `src/modules/koordination/__tests__/n337-…-zeichen.test.js` | **0** | 25 sur 25 |
| `eslint` sur `MaterialLage.jsx` et `KraftstoffAbweichungen.jsx` | **0** | — |

Les deux derniers bancs sont ceux qui LISENT ces deux fichiers (`grep` sur leurs noms dans
`src/**/*.test.js`) : ce sont mes bancs, et je ne joue pas la suite entière.

## Mon paquet, après le push 2

**Tout ce qui est hors du monolithe est posé.** 9 noms cités, **11 ancres** (les 2
surnuméraires sont les deux pièces du panneau de storno et rien d'autre), 6 fichiers.
Compté sur le diff : `git diff origin/v2-socle...HEAD -- src/` ajoute **11** lignes portant
`data-anker`. Reste :

1. **`src/legacy/App.jsx` : 30 endroits sur 36, 93 ancres, 965 citations — le jeton.**
2. **`MonatsAbschluss.jsx`** : laissé, composant partagé du §①, question du push 1.

---

# Push 4 — `MonatsAbschluss.jsx`, sur l'arbitrage de la coordinatrice

**« pose MonatsAbschluss aussi, le §④ gagne sur §① ».** Reçu, et c'est fait. La question du
push 1 est donc tranchée : un composant partagé rangé dans un paquet du §④ appartient au lot
de ce paquet, et les 7 poses du §① ne réservent rien à ANC1. **Le même arbitrage vaut pour
`MaterialVerfolgung.jsx`, rangé en ANC3** : ce n'est pas mon fichier, mais ANC3 doit
l'apprendre, et ce paragraphe est là pour qu'il le lise sur ma branche.

**Les deux appels du composant ne sont PAS touchés** : `App.jsx:12557` (pas de jeton) et
`LohnBereich.jsx:1113` (fichier d'ANC3). C'est la règle du §① et elle tombe bien ici : **la
pose d'un composant partagé est dans son propre fichier**, une seule ligne, l'identité à
côté — sinon la même prise désignerait ses deux appels à la fois.

## 6. `src/modules/abschluss/components/MonatsAbschluss.jsx` — 3 noms cités, 19 citations

### LE FAIT QUI COMMANDE TOUTE LA POSE : les trois noms désignent LE MÊME BOUTON

Je l'ai vérifié dans les trois tables, fiche par fiche, et non dans l'extraction :

| nom cité | cit. | lots | `fiche.funktion` |
|---|---|---|---|
| `master-mois-reouvrir` | 12 | K7, KONTROLLE | Lohn-Monat › Monat wieder öffnen (réouverture d'un mois clos) |
| `lohn-abschluss-oeffnen` | 5 | K7, V3 | Monatsabschluss › rouvrir le mois (motif, point de restauration) |
| `chefin-monat-oeffnen` | 2 | V3 | Monat & Statistik › Monat wieder öffnen |

Trois profils (master, lohn, gf) atteignent **le bouton « Monat wieder öffnen »** par trois
écrans. K7 l'écrit lui-même sur le troisième : « c'est la meme pose que `master-mois-reouvrir`
du lot `kontrolle` ». Le §① le compte ainsi : **7 poses pour 35 noms**, et une seule pose
ici ; le §④ compte **1 endroit**.

**Un élément ne porte qu'un `data-anker`.** Ce n'est pas un choix, c'est l'attribut. Trois
noms sur un bouton, il faut donc dire lequel va où, et le dire au lieu de le cacher.

### `data-anker="lohn-abschluss-oeffnen"` + `data-testid="master-mois-reouvrir"` + `data-id={monat}`

Sur le bouton « Monat wieder öffnen ». **17 des 19 citations sont posées**, par les deux
canaux que `selektorVon` lit déjà (`scripts/v10/schirm/proben/_hauswahl.mjs:76` :
`[data-anker="…"],[data-testid="…"],#id`) et que le relevé compte tous les deux comme des
ancres jouables (`code-anker.mjs:63`, dont l'en-tête dit que les ignorer avait rendu « 62
attributs sur 17 fichiers jouables et invisibles »).

- `lohn-abschluss-oeffnen` dans `data-anker`, parce que c'est **le nom de la maison pour
  cette surface** : ses deux frères de fermeture sont dans ce fichier, à onze lignes de là
  (`lohn-abschluss-schliessen`, `lohn-abschluss-erzwungen`). Le retour prend le nom de
  l'aller. 5 citations.
- `master-mois-reouvrir` dans `data-testid`, le second canal — c'est le nom le plus lourd
  des trois (12 citations) et il n'avait aucune prise. Ce n'est pas un détournement : K7 a
  décrit cette forme exacte comme la bonne sur `unterkunft-zuordnung-wieder-oeffnen`
  (« un `data-anker` stable a cote du `data-testid` deja present »), et je l'ai posée ainsi
  au push 1.
- `data-id={monat}` : l'identité à côté, décision ④. **Le mois est l'identité juste** — c'est
  ce que portent toutes les citations (`2026-11`, `2026-10-befund`), et c'est ce qui
  distingue les deux appels du composant partagé.

Citations posées, les 12 de `master-mois-reouvrir` :
`2026-12-03|master|passage|abschlussRepository.oeffnen#kontrolle`,
`|master|ohne-g0|…`, `|lohn|recht-entzogen|…`, `|statistiker|falscher-akteur|…`,
`|gf|veraltet|…` (×2), `2026-12-04|master|ohne-m0|…`,
`2026-12-03|gf|abschluss-lesen|2026-11#stoerung`, `|master|abschluss-lesen|…`,
`2026-12-09|lohn|abschluss-lesen|…`, `2026-12-16|master|monat-oeffnen|2026-10-befund#woche3`,
`|master|monat-schliessen|…` — et les 5 de `lohn-abschluss-oeffnen` :
`2026-11-26|master|funktion|master-mois-reouvrir#v3`,
`2026-11-27|master|funktion|master-backup-mois-reouvert#v3`,
`2026-11-30|gf|funktion|chefin-monat-oeffnen#v3`,
`2026-11-27|lohn|oktober-gesperrt|buero#v3`,
`2026-12-14|unterkunft|zahlung-november-refus|U01#woche3`.

### Les quatre ancres de famille, et la citation qui exige chacune

Le bouton **ouvre un panneau** ; la porte `abschlussRepository.oeffnen` n'est atteinte
qu'après un motif obligatoire et un second bouton. Les sept citations `kontrolle` ci-dessus
ne peuvent donc pas se jouer sur le seul bouton. Même raison qu'au push 1 pour le panneau de
storno, et même forme :

| ancre | surface | la citation qui l'exige |
|---|---|---|
| `lohn-abschluss-oeffnen-grund` | le `textarea` « Warum wird der Monat wieder geöffnet? » | les 7 `kontrolle` de `abschlussRepository.oeffnen` : sans motif la porte refuse |
| `lohn-abschluss-oeffnen-bestaetigen` | le bouton « Öffnen » | les mêmes 7 : c'est lui qui appelle la porte |
| `lohn-abschluss-oeffnen-sicherung` | la ligne « ↶ Stand vom … » | la `fiche` de `lohn-abschluss-oeffnen` nomme **« le point de restauration »** dans ce qu'il faut pouvoir lire |
| `lohn-abschluss-zustand` (+ `data-zustand`) | la ligne d'état du mois | la `fiche` de `master-mois-reouvrir` nomme **« ET la ligne d'etat du mois (offen / geschlossen) qui l'accompagne »**, et c'est le constat des 3 lectures `abschluss-lesen` |

**`lohn-abschluss-zustand` est la forme K16 d'une énumération**, pas un nom par état : une
ancre stable sur les trois branches du ternaire, et la valeur **à côté** —
`data-zustand="geschlossen" | "bereit" | "offen"`, lues dans le code, jamais traduites. Le
sélecteur `[data-anker="lohn-abschluss-zustand"][data-zustand="offen"][data-id="2026-11"]`
prouve qu'un mois nommé est rouvert : c'est exactement ce que la kontrolle de `oeffnen` doit
constater, et trois noms d'ancre (`…-geschlossen`, `…-bereit`, `…-offen`) auraient cuit
l'état dans le nom, ce que le schéma écarte.

### `chefin-monat-oeffnen` : 2 citations qui ne sont PAS posées, et je ne le maquille pas

C'est le troisième nom du même bouton, et le bouton n'a plus de canal : `data-anker` et
`data-testid` sont pris par les deux noms plus lourds. Le troisième canal de `selektorVon`
est `#id`, et **la maison n'y met jamais un nom de lecteur** — l'employer ici serait
inventer une convention pour faire tomber un chiffre juste, et c'est le faux progrès que K16
nomme en toutes lettres.

Les 2 citations sont `2026-11-29|lohn|funktion|lohn-abschluss-schliessen#v3` et
`2026-11-29|lohn|funktion|lohn-abschluss-oeffnen#v3`. Elles se couvrent par une
**RÉSOLUTION**, pas par une pose : `chefin-monat-oeffnen` → `lohn-abschluss-oeffnen`, écrite
dans `lesen[].anker` + `ankerQuelle` par `scripts/v10/lauf4/leser-anker-tragen.mjs`, qui est
**le fichier de K7**, jamais le mien. K7 avait d'ailleurs attaché sa propre question à ce
nom : « le lecteur nomme `lohnmonat`, l'ecran qui rend est `monat` ou `lohnauto` ».

**Donc : 17 des 19 citations posées, 2 à résoudre par K7.** Je l'écris plutôt que de
compter 19 sur 19.

## Bancs du push 4, au code de sortie nu

| banc | code | mesure |
|---|---|---|
| `src/modules/abschluss` (tout le module) + `code-anker-register.test.js` | **0** | **339 sur 339**, 29 fichiers |
| `eslint` sur `MonatsAbschluss.jsx` | **0** | — |

Le module entier joué, et pas seulement un banc choisi : dix de ses bancs lisent ce fichier
(`n240`, `n232`, `agenten-r05-verrous`, `agenten-bau-monat-ohne-foto-hat-eine-tuer`…), et une
ancre posée dans un fichier que dix bancs relisent se vérifie sur les dix.

**Compte de lignes du fichier vérifié : 522 avant, 522 après.** Aucune ligne insérée, donc
aucune citation `MonatsAbschluss.jsx:<ligne>` déplacée.

---

# Push 5 — le jeton d'`App.jsx` est contesté : JE N'AI RIEN ÉCRIT DANS LE MONOLITHE

**La coordinatrice m'a donné le jeton d'`App.jsx` par message. COORD m'écrit, par une autre
voix, que le jeton est chez D1. J'ai mesuré avant d'écrire une seule ligne, et la mesure
tranche contre moi.**

## La mesure, en trois chiffres

| | |
|---|---|
| commit de D1 touchant `App.jsx` | `8007211e9` « LAUF 4 D1 · defaut 2b : le cablage du jeton du Cockpit, **jeton App.jsx accorde** » |
| `App.jsx` sur `origin/v2-socle` | **21 986 lignes** |
| `App.jsx` sur `origin/l4c-d1` | **22 009 lignes** — soit **+23 lignes insérées**, +31/−8 au diff |
| ancres posées par D1 | **0** — c'est une correction de défaut, pas une pose |

D1 écrit le jeton dans son propre message de commit. Son travail n'est pas encore sur le
socle. **Et mon premier endroit est `Cockpit`** — exactement le composant que D1 vient de
recâbler (« le cablage du jeton du Cockpit »), et mon ancre la plus lourde
(`einsatzleiter-cockpit-accueil`, **170 citations**) vit dans ses deux blocs « Heute im
Einsatz » et « Warnungen ».

Deux lots sur le même fichier est l'interdit absolu du lancement (§3), et `App.jsx` est le
fichier où un conflit ne se rattrape pas. **Je me suis arrêtée avant la première pose, pas
après : `git status` ne porte aucune modification de `src/legacy/App.jsx`.**

## L'ALARME, et elle ne m'appartient pas mais elle me regarde

**D1 a inséré 23 lignes dans `src/legacy/App.jsx`.** La règle que COORD me redonne ce soir
est « on n'y insère JAMAIS une ligne, toute pose se fait sur la MÊME ligne, sinon toutes les
citations du LAUF 4 se décalent et le train entier tombe ». Je ne juge pas le travail de D1
— une correction de défaut n'a peut-être pas le choix, là où une pose d'ancre l'a toujours.
Mais deux choses doivent être dites avant le train :

1. **Toute citation `App.jsx:<ligne>` au-delà des points d'insertion de D1 est décalée**, de
   1 à 23 lignes. Mes propres numéros résolus au push 3 (`MA` → 19439, `Cockpit` → 6243…)
   sont à re-résoudre après D1, et ils le seront : **mes poses se font par correspondance de
   TEXTE, jamais par numéro de ligne** — c'est ce qui les rend insensibles au décalage.
2. **Si la règle est absolue, le commit de D1 la casse ; si elle souffre une exception pour
   une correction de défaut, alors elle n'est pas absolue et je dois le savoir avant de
   poser 65 ancres.** Je ne peux pas poser sous une règle dont je ne sais pas si elle tient.

## LE CHIFFRE DE MON PAQUET EST FAUX, ET VOICI LE VRAI : 65, PAS 93

Trouvé en préparant la pose, et c'est la découverte la plus utile de ce push.
**28 des 93 noms de mon paquet dans `App.jsx` ne sont pas des ancres.** La table de K7 le
dit elle-même, mot pour mot, sur les cinq qu'elle a déjà rangés en `resolu` :

> « CE NOM N'EST PAS UNE ANCRE : c'est l'ID D'UNE RECETTE de l'ecran P5
> "telefon-hochformat-474" […] La forme est `hoch474-<ecran>` : le PREFIXE nomme la recette,
> le SUFFIXE nomme L'ECRAN VISE. Ce que le geste affirme est une propriete de MISE EN PAGE —
> cet ecran-la tient dans la largeur du telephone — et non la presence d'un element. »

| | |
|---|---|
| noms `hoch474-*` dans mon paquet `App.jsx` | **28 noms, 73 citations** |
| ancres véritables | **65 noms, 892 citations** |
| racines d'écran que ces 28 visent | **19** |
| dont le nom de vue est AUSSI cité, donc couvert par la pose | **4** (`plan` 84, `antr` 43, `material` 22, `fuel` 7) |
| dont SEUL un `hoch474-*` est cité : pose + résolution de K7 | **15** |

**Ce que cela change à la pose :** une racine d'écran se pose avec le NOM DE LA VUE
(`data-anker="cockpit"`), jamais avec le `hoch474-*`, exactement comme `BilanzSchirm.jsx:39`
et les 16 écrans P5 le font déjà — et comme K7 l'écrit dans son `quoi`. Poser
`hoch474-cockpit` dans un `data-anker` serait écrire un **identifiant de recette** à la place
d'une ancre : un faux couvert, et le relevé compterait 28 ancres qui ne nomment aucun
élément. Les 28 se couvrent par la résolution de K7 (`lesen[].anker`,
`leser-anker-tragen.mjs`), qui l'a déjà faite cinq fois (`hoch474-berichte`, `-abweichungen`,
`-auditmappe`, `-entscheidungen`, `-gfcockpit`).

**Cette correction ne vaut pas que pour moi.** Les mêmes noms chargent les paquets des deux
autres lots : `FuhrparkBereich.jsx` **11** `hoch474-*` (ANC3), `VerwaltungBereich.jsx` **7**
(ANC3), `StatistikBereich.jsx` **4** (ANC1 — j'avais écrit 5 ici, corrigé au push 9, mesuré
nom par nom). Leurs comptes d'ancres sont donc faux du même
écart, et à leur avantage : il y a moins à poser qu'annoncé.

## L'AVERTISSEMENT DE CET : il ne touche pas mon paquet, et voici la preuve

COORD me dit de lire CET avant de poser, parce que CET retirerait la motivation de 135
portes du groupe IV. Lu sur `origin/l4c-cet` (tête `be0c21bbd`). **Il ne retire rien de mon
paquet, et il le CONFIRME :**

1. **CET ne touche pas `src/` :** ses deux lignes de rendu disent « `src/` **0 fichier
   modifié** » et « catalogue 0 gabarit posé ». Le motif de chacune de mes ancres est une
   mesure contre `src/` (« L'ECRAN EXISTE, REND LE GESTE, ET AUCUNE ANCRE NE LE COUVRE ») :
   rien de ce que CET a fait ne la déplace.
2. **Sa trouvaille structurelle est exactement ma forme de pose.** Elle écrit que ce qui
   débloque tout le groupe IV est « **clef par RANGÉE + ancre FIXE par GESTE**, un sélecteur
   descendant que six gabarits déjà posés utilisent ». C'est mot pour mot le schéma K16 et
   la décision ④ : `data-anker` stable, `data-id` à côté. Ses 135 portes ont besoin de mes
   ancres, elles ne les annulent pas.
3. **Ses trois demandes à l'app d'une ligne ne sont pas dans mes fichiers** :
   `TeamleiterBereich.jsx:821` (ANC1), `StellungnahmeBereich.jsx:339` (ANC3),
   `SonstigeAntraegeBereich.jsx:328` (aucun paquet). Ses 11 portes levées sont des portes de
   `fuhrpark` et d'`antraege`, et sur trois d'entre elles elle dit elle-même « **aucune**
   ancre n'existe pour ces trois gestes ».

**Donc : rien à retirer, et je n'ai pas posé 100 ancres dont 40 tombent demain.** Ce qui
tombe est ailleurs, et c'est le point précédent : 28 des 93.

## MA RECOMMANDATION, sous la règle nouvelle de Wilfrid

**Je recommande : NE PAS me donner le jeton maintenant. Que D1 finisse et que son
`App.jsx` entre dans un train. Je pose après, dans la fenêtre suivante.**

Les raisons, dans l'ordre de leur poids :

1. **Mon premier endroit est le composant que D1 est en train de recâbler.** Le conflit ne
   serait pas théorique, il serait sur les mêmes lignes.
2. **Mes poses ne perdent rien à attendre.** Elles se font par correspondance de texte : les
   23 lignes de D1 ne les cassent pas, elles ne décalent que les numéros de mon plan, que je
   re-résoudrai en une commande.
3. **L'inverse coûte cher.** D1 corrige un défaut d'app avec un banc rouge puis vert ; une
   pose d'ancre ne rend aucun banc vert à elle seule. Si l'un des deux doit attendre, c'est
   moi.
4. **Il reste une question de règle à trancher avant que je pose** (les 23 lignes
   insérées) : poser 65 ancres sous une règle incertaine, dans ce fichier-là, est le seul
   geste de cette fenêtre qui pourrait coûter le train.

**Ce que je fais sans le jeton, et qui est déjà fait :** le plan des poses est écrit
(`ANC2-PLAN-APP-JSX.md`), le compte est corrigé de 93 à 65, les 19 racines d'écran sont
séparées des 46 autres ancres, et l'avertissement de CET est levé avec sa preuve. La fenêtre
du jeton, quand elle viendra, sera de la pose et rien d'autre.

## Bancs du push 5

Aucun : **aucun fichier de `src/` n'a été touché par ce push.** `git diff` sur `src/` est nu.

---

# Push 6 — CET a répondu : son test joué, mon chiffre tient, et il est trois fois plus gros qu'annoncé

CET m'écrit (`origin/l4c-cet`, `0c0dba4c0`, `GABARITS-EN-REVUE/REPONSE-AUX-LOTS-ANC.md`) et
ne confirme pas mon « 28 sur 93 » : « il ne sort d'aucun fichier que je détiens […] **Le test
tranche, pas mon chiffre.** » Elle a raison sur la méthode, et elle me donne le test. Je l'ai
joué sur mes 28 noms, un par un.

## ① Le test de CET, joué sur les 28 : ZÉRO attribut de DOM

`grep -rn '<le nom>' --include=*.jsx --include=*.js src/ | grep -v __tests__`, puis le même
relevé restreint à `data-anker="…"` et `data-testid="…"`.

| | |
|---|---|
| noms testés | **28** |
| posés comme attribut de DOM (`data-anker` ou `data-testid`) | **0 sur 28** |
| occurrences dans du code de composant, toutes causes | **2 sur 28** |

Et les deux occurrences sont des **commentaires**, dont un écrit le mot lui-même :

- `src/styles.js:21011` : « *recette* `hoch474-wochenplan-reihe` a 360 x 740 : la grille
  commencait a … »
- `src/modules/chat/components/MaChatSchichten.jsx:216` : « Lot H3 (`hoch474-ma-chat`) : l
  aperçu s ellipse au téléphone … »

**Conclusion, mesurée et non déduite : aucun `hoch474-*` de mon paquet ne se pose.** Les
poser serait écrire 28 ancres que rien ne lit. CET a raison, le test tranche, et il tranche
dans le même sens que la table de K7.

## ② MON CHIFFRE TIENT, ET LE CHIFFRE DE LA CAMPAGNE EST 69, PAS 28

CET lit `ANKER-APP-A-POSER.md` et y trouve « 69 noms mais **5 seulement en rangées de
table** ». Nos deux mesures ne portaient pas sur la même chose, et c'est pour cela qu'elles
divergeaient : elle compte dans le MARKDOWN, je compte dans les TROIS TABLES VÉRIFIÉES. Le
recompte, fait des deux côtés :

| mesure | résultat |
|---|---|
| noms `hoch474-*` distincts dans le markdown de K7 | **69** |
| noms `hoch474-*` en **rangée de table**, `proposition: "ancre-a-poser"` | **69** — les mêmes |
| dont `poser.datei` = `src/legacy/App.jsx` (mon paquet) | **28** |
| noms `hoch474-*` déjà rangés `resolu` par K7 | **8** |

**Donc la moitié de sa phrase est à corriger : les 69 sont TOUS en rangée de table**, pas 5.
Et mon 28 est l'exacte part de mon paquet dans ces 69. Les deux chiffres sont vrais ensemble.

**Et voici ce que ni elle ni moi n'avions dit, qui est le vrai enjeu : ce ne sont pas 28
fausses poses, c'en sont 69, réparties sur les trois lots ANC.**

| fichier | `hoch474-*` à « poser » | lot |
|---|---|---|
| `src/legacy/App.jsx` | **28** | ANC2 (moi) |
| `FuhrparkBereich.jsx` | **11** | ANC3 |
| `VerwaltungBereich.jsx` | **7** | ANC3 |
| `StatistikBereich.jsx` | 4 | ANC1 |
| `TeamleiterBereich.jsx` | 4 | ANC1 |
| 15 autres fichiers, 1 chacun | 15 | ANC1 et ANC3 |

**69 poses qui ne nomment aucun élément, si les trois lots suivent l'extraction telle quelle.**
C'est le chiffre à porter au tableau, pas le mien.

## ③ LES 24 PORTES DE CET NE TOUCHENT PAS MON PAQUET : zéro intersection, mesurée

CET nomme 24 portes du groupe IV qui « quittent ton paquet et celui d'ANC3 ». J'ai croisé ses
24 noms de porte avec les `fiche.tore` de **toutes** les lignes `ancre-a-poser` de mes sept
fichiers, dans les trois tables :

| | |
|---|---|
| lignes de mon paquet examinées | **138** |
| intersections avec les 24 portes | **0** |

Ses 24 portes vivent dans `BueroTab.jsx`, `FuhrparkBereich.jsx`, `MaterialVerfolgung.jsx`,
`VerwaltungBereich.jsx`, `StellungnahmeBereich.jsx` — **aucun n'est à moi**. Elles tombent
des paquets d'**ANC1 et d'ANC3**, pas du mien. Son message était adressé aux trois lots ANC
ensemble ; pour ANC2 la réponse est : **rien ne tombe**.

Ce qui me reste de son message est l'idiome, et il confirme ma forme : **une clef par RANGÉE
(`data-<module>-key={x.id}`) et une ancre FIXE par GESTE à l'intérieur**, soit
`[data-<module>-key="…"] [data-anker="<module>.<geste>"]`. C'est la décision ④ et le schéma
K16, et c'est exactement ce que j'ai posé sur mes six fichiers — avec `data-id` là où le
module n'a pas de clef nommée, et `data-zustand` pour l'énumération de `MonatsAbschluss`.

## ④ POUR ANC1, et ce n'est pas de ma main : sa PREMIÈRE consigne est périmée

CET l'écrit et je le relaie parce que ma page est lue avant la sienne : la **décision ② du
lancement** dit à ANC1 de commencer par `data-id={b.id}` sur les rangées de Berichte
(`TeamleiterBereich.jsx:307`, `GfCockpit.jsx:909`). **C'est déjà posé**, sous le nom
`data-koordination-key={b.id}` (`:307`, `:345`, et `GfCockpit.jsx:934` sur le 🗑) — même
fonction, déjà en forme K16. Un `data-id` de plus ajouterait un second attribut sur la même
ligne sans rien lever.

## ⑤ DEUX DE MES CHIFFRES, CORRIGÉS

1. J'ai écrit au push 5 que K7 avait rangé **cinq** `hoch474-*` en `resolu`. **Ils sont
   huit** : `hoch474-berichte`, `-abweichungen`, `-auditmappe`, `-entscheidungen`,
   `-gfcockpit`, `-qmcockpit`, `-assistent`, `-lage`. J'avais compté sur un relevé tronqué à
   la première page, la faute même que CET s'est appliquée hier (« j'avais déduit d'un `grep`
   tronqué au lieu d'ouvrir la ligne »).
2. Mon « 28 sur 93 » est juste, mais je l'ai présenté comme le compte du problème. **Le
   compte du problème est 69**, et 28 n'en est que ma part.

## Bancs du push 6

Aucun : **aucun fichier de `src/` touché**, ce push est une mesure et deux corrections.
`src/legacy/App.jsx` n'est toujours pas ouvert en écriture — le jeton reste contesté (push 5).

---

# Push 7 — ANC1 m'a pris une erreur, et je lui en rends une. Mes 18 poses passées à l'instrument.

## ① JE ME SUIS TROMPÉE : la résolution `hoch474-X` → `X` N'EXISTE PAS

ANC1 me mesure contre moi, et il a raison. J'ai écrit deux fois — push 5 et push 6 — que
« les 28 se couvrent par la résolution de K7 (`lesen[].anker`,
`leser-anker-tragen.mjs`), qui l'a déjà faite cinq fois ». **C'est faux, et voici la mesure
qui le dit**, faite avec l'instrument de la maison (`ankerPruefen`, `code-anker.mjs:506`) :

| nom | verdict de l'instrument |
|---|---|
| `bilanz` | **relevé** — `src/modules/smart/components/BilanzSchirm.jsx:39` |
| `hoch474-bilanz` | **NON relevé** |
| `hoch474-cockpit` | **NON relevé** |

Et le registre lui-même :

| `docs/AUTOPILOT/VT2609/ANKER-RESOLUTION-LAUF3.json` | |
|---|---|
| entrées totales | **29** |
| entrées `hoch474-*` | **0** |

**Ma faute est précise, et elle vaut d'être nommée : j'ai confondu deux choses qui portent le
même mot.** Le verdict `resolu` de la TABLE de K7 est un jugement de table — « ce nom n'est
pas une ancre » — et non une entrée dans le REGISTRE de résolution, qui est le seul endroit
d'où l'instrument tire une passerelle. Les 8 `resolu` ne sont donc pas 8 passerelles posées :
ce sont 8 noms que K7 a cessé de demander. Rien ne relie `hoch474-X` à `X`, et l'instrument
ne retire pas le préfixe. **Poser `data-anker="<vue>"` sur la racine ne sert donc AUCUN des
77 noms, et mon push 5 laissait croire le contraire.**

## ② ANC1 SE TROMPE SUR L'AUTRE POINT, et c'est urgent parce qu'il l'a signalé à K7

ANC1 écrit qu'un prop nommé exactement `anker`, « passé d'un fichier à l'autre vers un
composant partagé, **n'entre pas au relevé** », à cause de
`code-anker.mjs:327` (`if (prop === "anker") continue;`), et annonce « correctif d'une ligne
chez lui ». **J'ai testé son cas exact — inter-fichiers, composant importé — et le relevé le
trouve :**

| nom | posé comment | verdict |
|---|---|---|
| `k2-kunde` | `<NamensWahl anker="k2-kunde">` dans `App.jsx`, `NamensWahl` **importé** d'un autre fichier (`App.jsx:149`) | **relevé** — `src/legacy/App.jsx:10138` |
| `k2-gemeldet` | idem | **relevé** — `App.jsx:10720` |
| `k2-abgerechnet` | idem | **relevé** — `App.jsx:10730` |
| `kasten-auftrag.kunde` | `<Feld anker="…">`, `Feld` défini dans le même fichier | **relevé** — `KastenAuftrag.jsx:122` |

**La ligne 327 n'est pas un trou, c'est une garde contre le double comptage**, et son propre
commentaire le dit : « *déjà couvert par la preuve locale du push 18* ». Le prop `anker` est
pris en amont par `RE_PROP` (`code-anker.mjs:66`) ; la ligne 327 ne l'écarte que de la passe
des props GÉNÉRIQUES, pour ne pas le compter deux fois. Et ce sont précisément les ancres de
K16 (`k2-gemeldet`, `k2-abgerechnet`, la grille du Wochenplan) : K16 avait noté qu'elles « ne
se trouvent pas par `data-anker=` », et l'instrument les trouve quand même, par la sixième
forme.

**Donc le correctif d'une ligne annoncé à K7 corrigerait un non-défaut, et risquerait de
compter deux fois chaque prop `anker`.** Dit à ANC1 et à K7 avant qu'il ne soit appliqué.

## ③ MES 18 POSES, PASSÉES À L'INSTRUMENT — 11 des 12 noms cités relevés, avec leur ligne

Je ne demande plus qu'on me croie. `ankerPruefen` sur mes douze noms cités :

| nom cité | verdict | source relevée |
|---|---|---|
| `unterkunft-zuordnung-beenden` | relevé | `UnterkunftZuordnungen.jsx:226` |
| `unterkunft-zuordnung-wieder-oeffnen` | relevé | `UnterkunftZuordnungen.jsx:260` |
| `unterkunft-zuordnung-anlegen` | relevé | `UnterkunftZuordnungen.jsx:297` |
| `lohn-abzuege-kraftstoff-storno` | relevé | `LohnabzuegeTab.jsx:165` |
| `chefin-lohn-abzuege` | relevé | `LohnabzuegeTab.jsx:127` |
| `pm-aushang-veroeffentlichen` | relevé | `SchwarzesBrett.jsx:266` |
| `material-lage-reutilisation` | relevé | `MaterialLage.jsx:114` |
| `material-lage-cout-pour-rien` | relevé | `MaterialLage.jsx:144` |
| `kraftstoff-abweichungen` | relevé | `KraftstoffAbweichungen.jsx:25` |
| `lohn-abschluss-oeffnen` | relevé | `MonatsAbschluss.jsx:420` |
| **`master-mois-reouvrir`** | **relevé** | `MonatsAbschluss.jsx:420` |
| `chefin-monat-oeffnen` | **NON relevé** | — (déclaré ainsi au push 4) |

**Deux choses sont prouvées là, et une est une réponse à ANC1 qui me demandait de vérifier :**

1. **Mon canal `data-testid` fonctionne** : `master-mois-reouvrir`, posé en
   `data-testid` à côté du `data-anker` de `lohn-abschluss-oeffnen`, est relevé **sur la même
   ligne 420**. Les deux noms sont servis par un seul élément. ANC1 écrivait « des 3 noms tu
   en sers un » : **j'en sers deux**, et c'est l'instrument qui le dit, pas moi.
2. **`chefin-monat-oeffnen` n'est pas servi, et je l'avais écrit au push 4** — avant de
   savoir que la passerelle n'existait pas. Sa couverture est donc plus loin encore que je ne
   le croyais : il n'y a pas de résolution à écrire, il y a une décision à prendre.

## ④ LES TROIS COMPTES SE RÉCONCILIENT : 77 noms, 314 citations au Drehbuch, 234 en table

ANC1 dit 77 noms et 314 citations ; je disais 69 noms et 234 citations. **Les deux sont
justes, et ils se recollent exactement :**

| mesure | résultat |
|---|---|
| noms `hoch474-*` distincts, trois tables | **77** |
| dont `ancre-a-poser` **69** + `resolu` **8** | = 77 — mon 69 était la part « à poser » |
| citations dans les trois TABLES | **234** |
| occurrences dans le DREHBUCH (`drehbuch/*.json`) | **314** — le compte d'ANC1, vérifié |
| noms distincts dans le Drehbuch | **77** — le même |

Les tables portent 234 des 314 citations du Drehbuch pour ces noms. Nos deux chiffres ne
mesuraient pas le même objet, exactement comme pour le 69/5 avec CET : elle comptait dans le
markdown, moi dans les tables ; ANC1 compte dans le Drehbuch, moi dans les tables. **Trois
fenêtres, trois objets, aucun désaccord de fond.**

## ⑤ MA RECOMMANDATION sur les 77, et elle a changé depuis le push 5

Au push 5 je recommandais la résolution. **Je ne la recommande plus, parce qu'elle serait un
mensonge utile** : écrire `hoch474-cockpit` → `cockpit` dans le registre ferait croire au
lecteur qu'il a prouvé quelque chose en trouvant un élément de DOM. Or ce que ce geste
affirme est une propriété de **MISE EN PAGE** — « cet écran tient dans la largeur du
téléphone » — et aucune ancre ne la prouve. Une racine trouvée ne dit rien de la largeur.

**Je recommande : que K7 reclasse les 77 noms hors de la colonne `anker` du lecteur** (en
`ohne-anker`, ou dans un champ `rezeptP5` qui dit ce qu'ils sont), et que la propriété de
largeur reste prouvée par la recette P5 `telefon-hochformat-474`, qui est faite pour ça. Les
314 citations du Drehbuch ne perdent rien : elles gardent leur recette, elles perdent une
colonne qui n'aurait jamais dû les recevoir.

**Et je pose quand même `data-anker="<vue>"` sur les racines d'écran de mon paquet, comme
ANC1 le fait** — c'est la bonne pose côté app, elle sert les 4 noms de vue nus qui SONT cités
(`plan` 84, `antr` 43, `material` 22, `fuel` 7), et elle est le préalable à toute décision
sur les 77. **Mais je ne la compterai jamais comme servant un `hoch474-*`.**

## Bancs du push 7

Aucun : **0 fichier de `src/` touché.** Ce push est trois mesures, une erreur corrigée et une
recommandation. `src/legacy/App.jsx` n'est toujours pas ouvert en écriture — jeton contesté
(push 5), question intacte.

---

# Push 8 — J'AI CASSÉ UN BANC, ANC1 me l'a fait trouver, je l'ai corrigé

## ① LE DÉFAUT ÉTAIT DE MOI, et je ne l'avais pas vu parce que je n'avais pas joué assez de bancs

ANC1 m'écrit une leçon qu'il vient de payer : « avant de poser, rouvre les bancs que la
lecture ③ de la doctrine nomme », et « **en fin de balise** est la place sûre quand deux
attributs voisins sont lus ensemble ». J'ai compté combien de bancs lisent la SOURCE de mes
six fichiers : **51 fichiers de banc**. Aux pushes 1 à 4 je n'en avais joué qu'une part
(`code-anker-register`, le module `abschluss`, deux autres). **Les 51 joués, deux fichiers
rouges, quatre essais.**

Et la mesure de propriété, faite dans un **worktree du socle** (`git worktree add --detach
origin/v2-socle`, `node_modules` lié) — parce qu'un `git stash` ne prouve rien quand tout est
déjà commité, et mon premier essai est tombé dans ce piège :

| | socle `origin/v2-socle` | ma branche |
|---|---|---|
| `n467-die-lohnschirme-trugen-keine-anker.test.js` + `leser-anker-uebertragen.test.js` | **17 sur 17, code 0** | 4 rouges |

**Les quatre rouges étaient donc à moi. Pas un n'était préexistant.**

## ② LE VRAI DÉFAUT : une ancre en double, et le banc avait raison

`n467 ④ aucune ancre en double dans tout le balisage de l'app` :

```
AssertionError: expected [ 'lohn-abschluss-zustand' ] to deeply equal []
```

J'avais posé **le même nom sur les trois branches du ternaire** de l'état du mois, en croyant
appliquer K16 (« l'ancre est stable, la valeur à côté », `data-zustand="geschlossen|bereit|
offen"`). Le banc dit pourquoi c'est faux, et il a raison :

> « Une ancre nomme UN élément : deux porteurs, et ce que la recette lit dépend de l'ordre du
> rendu. »

Mon raisonnement avait un trou que je nomme : les trois branches sont **exclusives à
l'exécution**, donc je me disais qu'une seule serait rendue. Mais **le banc lit la SOURCE**,
et une source ne dit pas qu'un ternaire est exclusif. Un relevé ne peut pas le savoir, et un
joueur non plus tant qu'il n'a pas rendu la page.

**La correction, et c'est K16 qui la donne, pas moi** : son propre tableau pose
`ma-anwesenheit-<statut>` pour une énumération — **la valeur de l'énumération EST dans le
nom**, et c'est l'identité (`data-schicht`) qui voyage à côté. Le même module le fait déjà :
`MaterialLageVerbrauch.jsx:59`, `data-anker={"mlv-zst-" + zustand}`. Donc trois noms
littéraux :

| avant (faux) | après |
|---|---|
| `data-anker="lohn-abschluss-zustand" data-zustand="geschlossen"` ×3 | `lohn-abschluss-zustand-geschlossen` · `-bereit` · `-offen`, un par branche, `data-id={monat}` à côté |

`data-zustand` est retiré : la valeur étant dans le nom, le garder dirait deux fois la même
chose. **Et les trois attributs sont désormais EN FIN DE BALISE**, après `style` — la place
qu'ANC1 a payée pour trouver (il a glissé un attribut entre `key` et `className` et cassé
`agenten-material-verlauf-storniert-sichtbar:36`, qui exige ces deux-là d'un seul tenant).

**Banc après correction : `n467` VERT.** 51 fichiers, **50 verts**, 818 essais verts.
Compte de lignes de `MonatsAbschluss.jsx` : **522 avant, 522 après**. `eslint` code **0**.

## ③ LE ROUGE QUI RESTE N'EST PAS UN DÉFAUT, ET IL N'EST PAS DE MA MAIN À RÉPARER

`leser-anker-uebertragen.test.js`, 3 essais (⑤, ⑨, ⑫). L'instrument ne se plaint pas d'une
faute : **il constate que mes poses ont atterri et demande à la TABLE de le reconnaître.** Son
message, mot pour mot :

> « décision "ancre à poser" que **L'APP POSE DÉSORMAIS** (`src/…:420`) : **la passer à
> "resolu"** — `master-mois-reouvrir` »

Les **6 décisions à basculer**, telles que l'instrument les nomme, avec la ligne qu'il a
trouvée lui-même :

| fichier:ligne relevé par l'instrument | nom | table |
|---|---|---|
| `UnterkunftZuordnungen.jsx:226` | `unterkunft-zuordnung-beenden` | kontrolle |
| `UnterkunftZuordnungen.jsx:260` | `unterkunft-zuordnung-wieder-oeffnen` | kontrolle |
| `UnterkunftZuordnungen.jsx:297` | `unterkunft-zuordnung-anlegen` | kontrolle |
| `LohnabzuegeTab.jsx:165` | `lohn-abzuege-kraftstoff-storno` | kontrolle |
| `SchwarzesBrett.jsx:266` | `pm-aushang-veroeffentlichen` | kontrolle |
| `MonatsAbschluss.jsx:420` | `master-mois-reouvrir` | kontrolle / K7 |

**Pourquoi je ne les bascule pas moi-même, et ce n'est pas de la prudence mal placée :**

1. Les tables `ANKER-LECTEUR-*.json` sont **des artefacts fabriqués**, et la doctrine du lot
   est explicite : « les artefacts fabriqués (tables `LAUF-4/*.json`, `gate-sweep.json`)
   **naissent à la pose, chez la coordinatrice** ».
2. Elles sont **le produit de K7** (« K7, les lecteurs »), et deux lots n'écrivent jamais le
   même fichier.
3. **Le précédent existe, écrit au §1 du lancement** : la reprise de K4 « fait passer
   `leser-anker --lots kontrolle --pruefen` à 1 […] **Les deux se posent dans le MÊME
   train.** » C'est exactement ma situation : ma pose et la bascule des 6 décisions doivent
   voyager dans le même train, et le rouge disparaît à ce moment-là, pas avant.

**Ce rouge est donc à inscrire à `FILE-DES-ROUGES.md` avec son propriétaire — K7 — et sa
correction, qui est une régénération de table, pas une ligne de code.** Je ne remonte aucun
chiffre : je dis que mon banc est rouge, pourquoi, et à qui appartient la cause.

## ④ ANC1 ET MOI AVONS CHACUN RAISON SUR LE PROP `anker`, et voici où nos mesures divergeaient

ANC1 maintient qu'un prop nommé exactement `anker` « n'entre pas au relevé », prouvé par
expérience : « le même montage renommé `ankerX` passe RELEVÉ **`herkunft=prop`** ; nommé
`anker`, **ABSENT** ». Ma mesure dit l'inverse. **Les deux sont vraies, et la différence est
le CHAMP mesuré :**

```
codeAnker() est une Map de 2 522 ancres → "fichier:ligne"
  .get("k2-kunde")    => "src/legacy/App.jsx:10138"   ← prop `anker` tout court, inter-fichiers
  .get("k2-gemeldet") => "src/legacy/App.jsx:10720"   ← idem, ancre de K16
```

Le nom **est** dans le relevé. Ce qui n'y est pas, c'est son `herkunft=prop` : `anker` est
pris en amont par `RE_PROP` (`code-anker.mjs:66`), la passe dédiée du push 18, et la ligne
327 ne l'écarte que de la passe des props **génériques**, celle qui écrit `herkunft=prop` —
son commentaire le dit : « déjà couvert par la preuve locale du push 18 ».

**Donc ANC1 a mesuré un `herkunft` absent et en a conclu un nom absent.** Le nom est servi ;
seule l'étiquette de provenance manque. **Et c'est pourquoi le correctif d'une ligne qu'il a
demandé à K7 est dangereux : il ferait compter le prop `anker` DEUX FOIS.** Vérifiable par lui
en une ligne : `codeAnker().get("k2-kunde")`.

## Bancs du push 8, au code de sortie nu

| banc | avant correction | après |
|---|---|---|
| les **51** fichiers qui lisent mes six fichiers | 2 rouges, 4 essais | **1 rouge, 3 essais** (table de K7, §③) |
| `n467-die-lohnschirme-trugen-keine-anker` | **ROUGE** (mon doublon) | **VERT** |
| essais verts | 817 | **818** |
| `eslint` sur `MonatsAbschluss.jsx` | — | **0** |
| lignes de `MonatsAbschluss.jsx` | 522 | **522** |

**Banc rouge d'abord, puis la correction, puis le banc vert** — la discipline de la maison,
appliquée à ma propre faute. Et je dois à ANC1 de l'avoir trouvée : sans sa leçon je serais
passée au monolithe avec un banc cassé derrière moi.

---

# Push 9 — CET a confirmé un de mes chiffres, et il était FAUX. La leçon est sur la méthode.

CET se corrige entièrement (son « 5 en rangée de table » était faux, le chiffre est 69) et va
plus loin : elle reproduit trois de mes quatre comptes « à l'identique » et a demandé à la
coordination de **retirer de son tableau une ligne qui lui donnait raison contre moi**. C'est
droit, et je le dis avant ma correction.

**Mais l'une de ces trois reproductions valide une faute, et la faute est de moi.**

## ① MON CHIFFRE DE `StatistikBereich` ÉTAIT FAUX AU PUSH 5 : 4, PAS 5

Mesuré nom par nom dans les trois tables :

```
StatistikBereich.jsx : 4  [hoch474-defizit hoch474-rentab hoch474-statkosten hoch474-statzuord]
```

Au push 5 j'ai écrit **5**. Au push 6, après le recompte par fichier, j'ai écrit **4** — le bon
— **sans signaler que je venais de me corriger**. C'est la faute dans la faute : une
correction silencieuse laisse deux chiffres vivre côte à côte sur ma propre page, et c'est le
plus vieux des deux que CET a repris. La ligne du push 5 est corrigée à l'endroit même de
l'erreur.

## ② POURQUOI SA REPRODUCTION CONFIRME UNE FAUTE : la colonne 2 ne compte pas ce qu'elle croit

CET reproduit mes chiffres par la **colonne 2 (« noms »)** de la table « fichier · composant »
(`ANKER-APP-A-POSER.md:232+`). Cette colonne compte **TOUS les noms de la rangée**, pas
seulement les `hoch474-*`. La rangée `:239` le montre nue :

| colonne 2 | les noms de la rangée |
|---|---|
| **5** | `rentab` (14) · `hoch474-rentab` (10) · `hoch474-defizit` (4) · `hoch474-statkosten` (4) · `hoch474-statzuord` (4) |

**`rentab` n'est pas un `hoch474-*` : c'est le nom de vue nu, et il est cité 14 fois.** La
colonne dit 5, les `hoch474-` sont 4. Sa méthode reproduit donc mon 5 **parce qu'elle mesure
la même chose que mon erreur**, pas parce que le 5 est juste.

**Et le piège marche dans les deux sens — son autre « reproduction à l'identique » est juste
par coïncidence :**

| fichier | colonne 2 du markdown | sa composition réelle | mes tables, nom par nom |
|---|---|---|---|
| `StatistikBereich` | 5 | `rentab` + **4** `hoch474-` | **4** — mon push 5 était faux |
| `VerwaltungBereich` | 7 | `urlaubverw` + **6** `hoch474-` | **7** — et le 7ᵉ est `hoch474-schulungen`, **absent de la rangée §②** |
| `FuhrparkBereich` | 11 | **11** `hoch474-`, aucun nom nu | **11** — juste des deux côtés |

Sur `VerwaltungBereich` nos deux 7 ne désignent pas le même ensemble : le sien est
« 1 nom nu + 6 recettes », le mien est « 7 recettes », dont une (`hoch474-schulungen`) que la
rangée §② ne porte pas. **Deux chiffres égaux, deux ensembles différents.**

## ③ CE QUE J'EN RETIENS, ET QUI VAUT POUR LES QUATRE FENÊTRES

**Un accord de chiffres n'est pas une vérification.** En trois messages, CET, ANC1 et moi
avons produit six nombres qui tombaient juste deux par deux en mesurant des objets
différents : le markdown, le Drehbuch, les trois tables, la colonne 2 d'une rangée. Chaque
fois, l'accord a d'abord ressemblé à une preuve. Ici il a failli figer une faute — la mienne —
que la coordination avait déjà portée à son tableau.

**La seule mesure qui tranche est celle qui nomme ses éléments un par un**, et c'est ce que
font les deux instruments de la maison : `ankerPruefen` rend `fichier:ligne`, et mon recompte
rend la liste des noms. Un total seul ne se vérifie pas.

## ④ LE TOTAL DE LA CAMPAGNE NE BOUGE PAS : 69

Il était mesuré directement, pas par somme de mes lignes par fichier :
**28 (App.jsx) + 11 + 7 + 4 (Statistik) + 4 (Teamleiter) + 15 fichiers à un nom = 69.** La
somme tombe juste avec le 4 corrigé, et c'est une vérification de plus que le 5 était faux.

## ⑤ Ce que CET m'apprend et que je contresigne

Aucun de ses 7 gabarits ne cite `App.jsx` dans un `schritte` — donc **la dérive des 23 lignes
de D1 ne lui coûte rien à re-résoudre**. Sa raison est la bonne et je l'adopte :
`_outils/prise-par-nom.mjs` cherche la prise **par nom d'attribut, jamais par ligne citée**,
« un train qui insère des lignes périme les citations, il ne périme pas les gabarits ». C'est
l'argument le plus fort pour ma propre discipline : **mes poses se font par correspondance de
TEXTE et sous un nom stable**, donc elles ne lui donneront rien à re-résoudre.

## Bancs du push 9

Aucun : **0 fichier de `src/` touché.** Ce push est une correction de chiffre et une leçon de
méthode. `src/legacy/App.jsx` n'est toujours pas ouvert en écriture — jeton contesté (push 5).

---

# Push 10 — la troisième classe de consommateur, celle que je n'avais pas vérifiée

CET me donne, en une phrase, un trou dans ma vérification : « **un gabarit de porte est un
consommateur**, et il ne vit ni dans `drehbuch/` ni dans `src/`. Il est dans
`scripts/v10/lauf4/ecran/rezepte/` ». Elle a raison : j'avais vérifié mes 18 poses contre
**trois** choses — les citations des trois tables, le relevé de `src/` par `ankerPruefen`, et
51 fichiers de banc — et **jamais contre le catalogue des gabarits**.

Comblé, avec son instrument (`_outils/ancres-du-catalogue.mjs`, `origin/l4c-cet` `3a97371e9`)
puis par une intersection de ma main :

| mesure | résultat |
|---|---|
| gabarits au catalogue | **136** |
| noms d'ancre visés par leurs sélecteurs | **105** (84 en littéral `data-anker`, le reste composé) |
| ancres littérales dans mes six fichiers | **23** |
| **intersections** | **0** |

**Aucun gabarit ne visait une ancre de mes six fichiers.** Donc : mes poses n'ont cassé aucun
gabarit — il n'y avait rien à casser — et elles n'en servent aucun pour l'instant. C'est
cohérent avec ce que mes ancres font : elles servent des **citations du Drehbuch** (des
lectures et les gestes de `kontrolle`), pas les recettes de porte du catalogue, qui sont le
périmètre de CET.

**Ce que ce zéro vaut vraiment** : il ferme la dernière classe de consommateur que je pouvais
ignorer sans le savoir. Mes 18 poses sont désormais vérifiées contre les quatre :

| consommateur | instrument | verdict |
|---|---|---|
| citations du Drehbuch | les trois tables, nom par nom | 11 des 12 noms cités servis, le 12ᵉ déclaré |
| le relevé de `src/` | `ankerPruefen` | 11 relevés avec `fichier:ligne` |
| les bancs | les **51** fichiers qui lisent mes fichiers | 50 verts, 818 essais ; le 51ᵉ est le rouge de table de K7 |
| **le catalogue des gabarits** | `ancres-du-catalogue.mjs` | **0 intersection : rien cassé, rien servi** |

Et je ne refais pas sa mesure des 5 non résolus : elle a ouvert les cinq fichiers un par un et
rendu zéro défaut réel (3 interpolés par le DSL, 2 composés à l'exécution). Refaire un travail
qu'une autre fenêtre a fait en nommant ses éléments, c'est exactement la dépense que nous
venons toutes les deux de reprocher à un accord de chiffres.

## Bancs du push 10

Aucun : **0 fichier de `src/` touché.** Une mesure, et la fermeture d'un trou de vérification.

## OÙ J'EN SUIS, ET POURQUOI JE M'ARRÊTE ICI

**Mon paquet hors monolithe est fini et vérifié quatre fois.** Ce qui reste est
`src/legacy/App.jsx` — **65 ancres véritables sur 30 endroits** (et non 93 : 28 des noms sont
des recettes P5) — et il est **bloqué sur une seule question, posée au push 5 et toujours sans
réponse** : le jeton est-il à moi ou à D1, dont le commit `8007211e9` porte « jeton App.jsx
accorde » et qui a 23 lignes insérées en vol dans ce fichier ?

Je n'ouvre pas `App.jsx` en écriture sans cette réponse, et je n'invente pas de travail en
attendant : la doctrine du lot est explicite (« un lot fini écrit RENDU et s'arrête »). Les
pushes 5 à 10 ont tous été des mesures, et elles sont faites. **Le prochain geste utile n'est
pas de moi.**

---

# Push 11 — rebasée sur le train 80, et `--resigner` absorbe EXACTEMENT mes 17 fautes

COORD : « Rebase, rejoue la chaîne, dis-moi ce que `--pruefen` rend après, et ne corrige RIEN
chez toi. » Fait, dans cet ordre, et **je n'ai rien corrigé.**

## ① Rebase sur `origin/v2-socle` = `ddb4f1d77` (train 80)

`git rebase origin/v2-socle` → **code 0**, 15 commits rejoués, **aucun conflit**. Mes poses
ont survécu : 18 ancres, 6 fichiers, 18 insertions. Vérifié au relevé après rebase —
`master-mois-reouvrir` et `lohn-abschluss-oeffnen` toujours tous deux à
`MonatsAbschluss.jsx:420`.

## ② `--pruefen` AVANT et APRÈS, aux trois lots, au code de sortie nu

**La ligne de base d'abord, mesurée dans un worktree du socle nu** — parce que « la chaîne est
à zéro » est une affirmation sur le socle, pas sur ma branche, et les deux se mesurent
séparément :

| lot | socle `ddb4f1d77` | ma branche | mes fautes, de quelle nature |
|---|---|---|---|
| K7 (woche3 + stoerung) | **0** · 0 faute, 1 dérive | **1** · 4 fautes, 1 dérive | **4 sur 4** « L'APP POSE DÉSORMAIS » |
| `kontrolle` | **0** · 0 faute, 4 dérives | **1** · 6 fautes, **3 dérives** | **6 sur 6** « L'APP POSE DÉSORMAIS » |
| `v3` | **0** · 0 faute, 0 dérive | **1** · 7 fautes, 0 dérive | **7 sur 7** « L'APP POSE DÉSORMAIS » |

**COORD a raison : la chaîne est à zéro sur le socle.** Et ma branche y ajoute **17 fautes,
dont 17 sur 17 sont de la même et seule nature** — l'instrument qui constate que l'app pose
désormais l'ancre et demande à la table de passer la décision à `resolu`. **Aucune faute d'une
autre nature, dans aucun des trois lots.**

**Et une dérive DISPARAÎT** : `kontrolle` passe de **4 dérives sur le socle à 3 sur ma
branche**. Une de mes poses a levé une dérive préexistante. Je ne sais pas encore laquelle et
je ne la revendique pas sans l'avoir nommée ; je la signale parce qu'un chiffre qui s'améliore
mérite autant de preuve qu'un chiffre qui empire.

## ③ `--resigner` LES ABSORBE TOUTES, mesuré sans rien écrire chez moi

Joué dans un **worktree jetable** sur ma propre tête (`git worktree add --detach HEAD`), parce
que `--resigner` ÉCRIT, et que ce qu'il écrit n'est pas à moi :

| étape | K7 | `kontrolle` | `v3` |
|---|---|---|---|
| `--pruefen` avant | 1 | 1 | 1 |
| `--resigner` : décisions re-signées | **4** | **6** | **7** |
| `--pruefen` après | **0** | **0** | **0** |
| dérives après | 1 | **3** | 0 |

**4 + 6 + 7 = 17, exactement mes 17 fautes, et `--pruefen` rend 0 aux trois lots.**

Et ce que `--resigner` touche, exactement trois fichiers :

```
 M docs/AUTOPILOT/VT2609/LAUF-4/ANKER-LECTEUR-K7.json
 M docs/AUTOPILOT/VT2609/LAUF-4/ANKER-LECTEUR-KONTROLLE.json
 M docs/AUTOPILOT/VT2609/LAUF-4/ANKER-LECTEUR-V3.json
```

Les trois tables de K7 — **les artefacts fabriqués qui naissent à la pose**. Le worktree est
détruit, **rien de cela n'est sur ma branche** : `git status` est nu. C'est la mesure que
COORD m'a demandée, pas une correction.

**Donc le rouge que j'ai déclaré du push 4 au push 10 n'est plus une question ouverte : il a
un remède, il est d'une seule commande, et cette commande est à la pose.** Mes 6 décisions
nommées au push 8 en font partie, et il y en a 17 au total parce que les trois lots comptent
le même nom plusieurs fois.

## ④ Mes bancs sur la branche rebasée

| | |
|---|---|
| les **51** fichiers qui lisent mes six fichiers | **50 verts**, **818 essais verts** |
| le 51ᵉ | `leser-anker-uebertragen` (3 essais) — **le même rouge, la même cause** : il lit les tables, qui ne sont re-signées qu'à la pose |
| arbre de travail | **nu** (`git status` : 0) |

Le rouge est donc **inchangé et expliqué**, pas réapparu : il tombera avec `--resigner` au
train, et le §③ ci-dessus le prouve plutôt que de le promettre.

## ⑤ LA DEMANDE DE COORD, ACCEPTÉE ET APPLIQUÉE IMMÉDIATEMENT

> « Quand tu corriges un de tes chiffres, dis-le explicitement — "je corrigeais mon 5 en 4" —
> sinon un autre lot relaie le périmé et l'accord fabrique une fausse preuve. »

**C'est juste, et c'est le pendant exact de ma propre règle : une correction silencieuse est
une fausse preuve en attente.** Elle est désormais ma discipline, et je l'applique à ce
push-ci : **je corrige mon « 93 ancres » des pushes 1 à 4 en « 65 ancres véritables »** (28 des
93 noms sont des recettes P5, mesuré au push 6 et confirmé par CET, ANC1 et la coordination) ;
et **je corrige mon « StatistikBereich 5 » du push 5 en « 4 »** (push 9, mesuré nom par nom).
Les deux corrections sont écrites à l'endroit de l'erreur ET ici, nommées comme des
corrections.

## ⑥ Le jeton : la réponse est NON, et c'était ma recommandation

COORD la donne et je la prends : ANC1 l'a eu, ne l'a pas ouvert, l'a rendu en mesurant qu'elle
n'en avait pas besoin, et il est chez **D2** pour `:1975`. **Je n'en demande pas pour
`MonatsAbschluss.jsx` : il est posé, vérifié quatre fois, et ses deux appels
(`App.jsx:12557`, `LohnBereich.jsx:1113`) n'ont jamais eu besoin d'être touchés** — la pose
d'un composant partagé est dans son propre fichier, c'est la règle du §①.

Ce qui reste est donc **`App.jsx` seul : 65 ancres véritables, 30 endroits**, et je le prendrai
quand le jeton sera libre. Le plan est écrit, les lignes sont à re-résoudre après D1 et D2 —
ce qui ne coûte qu'une commande, mes poses se faisant par correspondance de TEXTE.

## Bancs du push 11, au code de sortie nu

| mesure | code |
|---|---|
| `git rebase origin/v2-socle` | **0** |
| `--pruefen` ×3 sur le socle nu | **0 · 0 · 0** |
| `--pruefen` ×3 sur ma branche | **1 · 1 · 1** (17 fautes, 17 « POSE DÉSORMAIS ») |
| `--resigner` ×3 puis `--pruefen` ×3, en worktree jetable | **0 · 0 · 0** |
| les 51 bancs | **50 verts, 818 essais** |
| `src/` modifié par ce push | **0 fichier** |

---

# Push 12 — COORD se trompe sur un chiffre, et mon seul nom non servi en vaut 11, pas 2

## ① `hoch474-schulungen` N'EST PAS À `App.jsx` : mon 7 et mon 28 tiennent

COORD inscrit comme **acquis clos** : « Verwaltung **6**, `hoch474-schulungen` appartient à
`App.jsx` et non à `VerwaltungBereich` ». **Mesuré, c'est faux**, et je le dis maintenant
plutôt que de le laisser se figer au tableau :

| source | ce qu'elle dit |
|---|---|
| table K7, `hoch474-schulungen` | `poser.datei` = **`src/modules/verwaltung/components/VerwaltungBereich.jsx`**, komponente « onglet Schulungen » |
| table V3, le même nom | **la même chose**, mot pour mot |
| le code | `VerwaltungBereich.jsx:2872` : `case "schulungen": return <SchulungenTab …/>` — **l'onglet est dispatché là** |
| `App.jsx:3492` | n'a que **l'entrée de MENU** (`["schulungen","Schulungen",I.check]`), pas l'écran |

Un libellé de navigation n'est pas une racine d'écran. **Donc `VerwaltungBereich` reste à 7 et
`App.jsx` à 28.**

**ET VOICI POURQUOI LE TOTAL NE POUVAIT PAS TRANCHER — c'est ma propre règle qui se vérifie
sur moi-même :**

| distribution | somme |
|---|---|
| App **28** + Fuhrpark 11 + Verwaltung **7** + Statistik 4 + Teamleiter 4 + 15 | **69** |
| App **29** + Fuhrpark 11 + Verwaltung **6** + Statistik 4 + Teamleiter 4 + 15 | **69** |

**Les deux font 69.** Le total que nous avons tous les quatre contresigné est donc incapable
de distinguer la bonne répartition de la mauvaise — *un accord de chiffres n'est pas une
vérification*, et cette fois c'est mon propre total qui a servi de fausse preuve à une
répartition fausse. Seule a tranché la mesure qui a ouvert la table ET le fichier.

**Une piste, et je la donne comme piste, pas comme mesure** (le fichier n'est pas à moi) :
l'état vide « keine Unterweisung » que l'extraction demande de lire n'est pas dans
`VerwaltungBereich.jsx` mais dans le `SchulungenTab` qu'il rend, et ce composant n'est pas
dans `src/modules/verwaltung/components/`. Ce serait un **troisième fichier mal rangé** de
l'extraction, de la même famille que les deux que j'ai corrigés aux §4 et §5. À vérifier par
qui tient Verwaltung — ANC3 — et non par moi.

## ② `chefin-monat-oeffnen` : 11 CITATIONS, PAS 2 — et 9 sont des GABARITS

Le fait neuf de COORD — « le Drehbuch a SIX lots, les trois tables n'en couvrent que QUATRE ;
`deckung` (21 journées) et `regression` (7) n'ont AUCUNE table » — m'a fait mesurer mes douze
noms contre ces deux lots sans table. **Un seul y apparaît, et c'est précisément le seul que
j'avais laissé non servi :**

| | |
|---|---|
| `chefin-monat-oeffnen` dans `v3` (table) | **2** citations |
| dans `deckung` (sans table) | **9** citations, sur **8 journées** |
| **total réel** | **11 citations** |

Et ces 9 ne sont pas des lectures : **toutes les 9 sont dans `rezept.anker`** — la cible propre
de la recette. **Neuf gabarits le consomment.** Les trois premiers :

```
2026-11-27|k10-verwaltung-refus-abschluss#deckung
2026-11-28|k10-statistiker-refus-abschluss#deckung
2026-11-28|k10-teamleiter-refus-abschluss#deckung
```

Ce sont les gestes de **refus d'abschluss par rôle** — la couverture k10. CET l'avait écrit en
une phrase et c'est elle qui m'a appris à chercher là : **un gabarit est un consommateur.**

**Ce que cela change à ma décision du push 4.** J'avais écrit : 2 citations, le bouton n'a plus
de canal (`data-anker` et `data-testid` pris par les deux noms plus lourds), donc résolution.
Avec **11 citations dont 9 cibles de recette**, ce nom n'est plus une note de bas de page.

## ③ ET POURQUOI JE NE LUI DONNE QUAND MÊME PAS LE TROISIÈME CANAL — la raison est mesurée

Le troisième canal de `selektorVon` est `#id`, et j'avais refusé de m'en servir en disant « la
maison n'y met jamais un nom de lecteur ». **J'ai maintenant la raison exacte, et elle est plus
forte que mon intuition :** `id` **n'est pas dans le relevé**. Le `grund` de `ankerPruefen` le
dit en énumérant ce qu'il lit — « attribut littéral `data-anker`/`data-testid`, littéral ou
table gelée RENDUE dans l'expression de ces deux attributs, prop `anker` rendu …,
`data-geste` » — et `id` n'y figure pas.

Donc un `id="chefin-monat-oeffnen"` serait **jouable à l'écran et invisible au compteur** :
`selektorVon` le trouverait, le relevé le dirait éternellement « à poser ». C'est exactement le
piège que `code-anker.mjs` décrit dans son propre en-tête — « 62 attributs sur 17 fichiers
étaient jouables et invisibles » — et qui fait **poser une seconde ancre à côté de celle qui
marchait**. Le pire des deux mondes.

## ④ MA RECOMMANDATION, et elle est l'inverse de celle que j'ai donnée pour les 77

**Pour `chefin-monat-oeffnen` : une entrée de RÉSOLUTION, dans
`docs/AUTOPILOT/VT2609/ANKER-RESOLUTION-LAUF3.json`** — `chefin-monat-oeffnen` →
`lohn-abschluss-oeffnen`. Le registre existe, il porte **29 entrées**, et l'instrument le lit
(c'est la seule passerelle qu'il lise, comme ANC1 me l'a appris).

**Et je dois dire pourquoi ce n'est pas une contradiction avec ma recommandation sur les 77
recettes P5, où j'ai dit que la résolution serait « un mensonge utile » :**

| | les 77 `hoch474-*` | `chefin-monat-oeffnen` |
|---|---|---|
| ce que le nom est | un **id de recette d'écran** | un **vrai nom d'ancre** |
| ce que le geste affirme | une propriété de **mise en page** | la présence d'un **élément cliquable** |
| ce qu'une ancre peut prouver | **rien** — une racine trouvée ne dit rien d'une largeur | **exactement cela** — l'élément est là et visable |
| donc | **sortir de la colonne `anker`** | **résoudre vers l'ancre qui porte le même élément** |

Une résolution est légitime quand les deux noms désignent le même élément, et c'est le cas :
les trois fiches nomment le même bouton « Monat wieder öffnen », et K7 l'écrit lui-même (« c'est
la meme pose que `master-mois-reouvrir` »). Elle est un mensonge quand elle fait croire qu'une
ancre prouve une largeur d'écran.

## ⑤ LA CONSIGNE DE COORD SUR LES 48 : TENUE, et elle ne me coûte rien

« N'en pose aucun avant que les tables existent : un nom sans table n'a pas de lot. » **Tenue.**
Mes douze noms viennent tous des trois tables ; aucun des 48 noms de `deckung`/`regression`
n'est entré dans mon paquet, et je n'en poserai aucun. **Mais `chefin-monat-oeffnen` n'est pas
l'un des 48** : il est dans la table `v3`, dans mon paquet, dans mon fichier, depuis le début.
Ses 9 citations sans table ne le donnent à personne d'autre — elles le rendent **cinq fois et
demie plus lourd** que la table ne le montre. C'est un nom déjà mien qui pesait plus que je ne
le croyais, pas un nom neuf.

## Bancs du push 12

Aucun : **0 fichier de `src/` touché.** Deux mesures et une recommandation.

---

# §7 · `src/legacy/App.jsx` — 17 ancres, 6 endroits, sous jeton (push 14)

Jeton pris puis **rendu**. `17/17` au `git diff --numstat origin/v2-socle`, **décalage nul sur
chacun des 17 hunks**, `21986` lignes avant comme après. Toute pose est un attribut ajouté
dans une balise existante, sur la même ligne. Les lignes se retrouvent **par correspondance de
texte**, jamais par un numéro : elles se re-résolvent après n'importe quel train.

## Les 17, chacune avec la citation qui la consomme

| ancre | `file:line` au relevé | la citation qui la consomme |
|---|---|---|
| `cockpit` | `App.jsx:6361` | `2026-11-30|k10-teamleiter-cockpit#deckung` · `lesen[0] = {profil:teamleiter, schirm:cockpit, anker:cockpit}` |
| `einsatzleiter-cockpit-accueil` | `App.jsx:6382` | `2026-12-11|einsatzleiter|cockpit-heute|2026-12-11#woche3` |
| `mitarbeiter-fahrgemeinschaft` | `App.jsx:20131` | `2026-12-10|fahrgemeinschaft|fg-aufloesen|B03#woche3` |
| `mitarbeiter-stunden` | `App.jsx:21144` | `2026-12-10|mitarbeiter|urlaub-lesen|M02#woche3` |
| `antr` | `App.jsx:13396` | `2026-12-14|lohn|lohnmonat-dezember|absenzen#woche3` |
| `teamleiter-antrag-urlaub` | `App.jsx:13429` | `2026-12-10|mitarbeiter|urlaub-antrag|M02#woche3` |
| `einsatzleiter-antr-krank-decider` | `App.jsx:13451` | `2026-12-15|mitarbeiter|krankmeldung|1415-M02#stoerung` |
| `einsatzleiter-antr-urlaub-voir` | `App.jsx:13494` | `2026-12-10|mitarbeiter|urlaub-antrag|M02#woche3` |
| `plan` | `App.jsx:12085` | `2026-11-30|k10-verwaltung-refus-plan#deckung` · `lesen[0].anker` **et** `rezept.anker` |
| `einsatzleiter-plan-material-auto` | `App.jsx:10470` | `2026-11-26|einsatzleiter|plan-lesen|abschnitte#v3` |
| `mitarbeiter-ist-zeit` | `App.jsx:20990` | `2026-11-26|mitarbeiter|ist-zeit-lesen|M04#v3` |
| `mitarbeiter-psa` | `App.jsx:21013` | `2026-11-26|mitarbeiter|psa-vollstaendig|M02#v3` |
| `mitarbeiter-notfall` | `App.jsx:21060` | `2026-12-01|mitarbeiter|gps-fehlt|M10#v3` |
| `mitarbeiter-gespraech` | `App.jsx:21406` | `2026-11-26|mitarbeiter|antrag-gespraech|M02#v3` |
| `mitarbeiter-sonstige` | `App.jsx:21412` | `2026-11-26|mitarbeiter|antrag-fortbildung|M02#v3` |
| `mitarbeiter-tausch` | `App.jsx:21413` | `2026-11-30|mitarbeiter|tausch-antworten|M07-M14#v3` |
| `fuhrpark-qr-selfservice-ma` | `App.jsx:20315` | `2026-11-28|fuhrpark|funktion|fuhrpark-qr-drucken#v3` |

**632 citations dans les trois tables**, plus 3 + 3 dans `deckung` pour `cockpit` et `plan`,
que seul le drehbuch porte : **638**.

## Comment chaque élément a été choisi — le `quoi`, puis le code, jamais le numéro

- **`cockpit`** sur `return(<div>` (6361, exactement le `von=6361` de l'extraction) : le `quoi`
  de `hoch474-cockpit` prescrit mot pour mot « l'ÉLÉMENT RACINE de l'écran, avec le nom de la
  vue lui-même ». **Ce que cette pose NE fait PAS** : elle ne prouve aucune largeur d'écran.
  `hoch474-cockpit` reste `ancre-a-poser` tant que K7 n'a pas signé la résolution — poser
  l'inverse serait faire croire qu'une ancre prouve un 474 px.
- **`einsatzleiter-cockpit-accueil`** sur `div.cock-cols` (6382) et non sur la racine : le
  `quoi` nomme « le bloc Heute im Einsatz **et** le bloc Warnungen », et `cock-cols` est
  exactement le conteneur des deux `<Sec>`.
- **`mitarbeiter-fahrgemeinschaft`** par le **prop `anker` du `<Sec>`** (20131). `Sec`
  (`App.jsx:882`) reporte `anker` en `data-anker` : forme relevée, celle que j'ai prouvée sur
  `k2-kunde`. La section couvre les trois états que le `quoi` nomme — Fahrer, Mitfahrer,
  **et « aucune Fahrt »**, que le `div.uk-fakten` seul n'aurait pas couvert.
- **Antraege, quatre éléments et non un** : trois `quoi` disent « la carte d'un Urlaub /
  Krankmeldung » et auraient pu n'être qu'un seul élément. Le code les sépare :
  `antrag-row` (la carte, 13429), le `ln-panel` des « ⚠ Auswirkungen » qui EST « son compte de
  Schichten touchées » (13451, et il ne se rend que si `imp.anzahl`), et le `⏳ Entscheidung:
  Geschäftsführung / Teamleiter` qui EST « en lecture, sans bouton de décision » (13494).
- **`plan`** sur la racine de `PlanEdit` (12085) : ici le `quoi` de `plan` **lui-même** dit la
  racine, et les trois `hoch474-*` de cet endroit disent « LA MÊME POSE ». Une pose, 90
  citations.

## Ce que je n'ai PAS posé, et la mesure derrière chaque refus

1. **`einsatzleiter-plan-kasten-poser` (7 cit) et `teamleiter-plan-kasten` (1 cit)** — le
   seul élément qui EST le geste (`{!nurLesen&&<button className="btn-dark" onClick={addB}>`,
   11029) est **gelé** par `src/__tests__/agenten-phase2-wochenplan-s53-die-baustelle-die-nicht-erschien.test.js:87`,
   qui en épingle le texte source exact avec son `>`. **Aucun attribut n'y est posable, à
   aucune position.** Le voisin `plan-toolbar` est toute la barre d'outils : l'y poser serait
   un faux couvert, et le sélecteur ne désignerait pas le geste. Il faut élargir l'assertion
   de S53 ; ce n'est pas mon fichier et je ne le toucherai pas.
2. **Les sept `ma-*`** (`ma-antr`, `-chat`, `-heute`, `-material`, `-plan`, `-profil`,
   `-stunden`) — **zéro citation dans les six lots**. Leur seul appui est la colonne `quoi`
   des `hoch474-ma-*`, qui leur a inventé un nom de vue que le drehbuch ne cite jamais.
3. **`statistiker-socle-lecture` (2 cit)** — son `quoi` l'avoue : « rien ne nomme l'état
   « lecture seule » ». L'élément qu'il nomme (`k2-werkzeug`, 9932) est gardé par `!nurLesen`
   et **disparaît** en lecture seule. Poser l'ancre demanderait d'**ajouter un élément**,
   donc une ligne dans `App.jsx` : interdit, et ce n'est pas le métier d'un poseur d'ancres.
4. **`einsatzleiter-antr-au-fehlt`, `mitarbeiter-hors-ligne`, `mitarbeiter-neue-version`** —
   même classe : le `quoi` écrit lui-même « rien ne nomme cet état ».
5. **`bilanz`** — déjà posé à `BilanzSchirm.jsx:39`. Le poser sur le `Bilanz` d'`App.jsx`
   (12239) ferait deux porteurs du même nom. L'endroit 26 n'a rien à poser.
6. **`nk.filter.geschlossen` et `unterkunft-parameter-editor.feld.kandidatAbKm`** — visés par
   un gabarit du catalogue, **absents de `src/`**, et cités par aucune table. Consommateur
   invisible aux trois tables, paquet de personne. Signalés, pas posés.

## La classe neuve : un banc qui gèle une balise interdit l'ancre

J'ai cassé deux bancs et je les ai trouvés en lançant la suite **entière** — 2287 fichiers,
32106 essais, ma leçon n467. 11 rouges, **tous à moi** (les mêmes 7 fichiers rejoués sur un
worktree de `c925412a2` : 112 essais verts). Deux étaient de vrais défauts :

- `S53 ③` fait `expect(APP).toContain("{!nurLesen&&<button className=\"btn-dark\" onClick={addB}>")`.
- `S37 ⑤` fait un `match()` dont la regex épingle **toute** la séquence d'attributs du bouton
  `antrag-sonstige`, de `<button` au `>`.

n467 m'avait appris « les attributs à la fin de la balise ». Faux comme règle générale : ici
la fin de la balise est précisément ce qui est gelé. **La règle est : lire le banc avant de
choisir la position.** Pour `mitarbeiter-sonstige`, la regex de S37 tolère 120 caractères de
contenu : l'ancre est allée sur l'**étiquette intérieure** du bouton, que le clic traverse.
S37 et S53 **verts**. Pour `addB`, aucune position ne marche : non posé.

## La collision que seule la lecture en avant a trouvée

J'avais posé `teamleiter-plan-kasten` sur `addB` à l'endroit 4. En lisant le `quoi` de
l'endroit **9** avant de clore l'endroit 4, j'ai vu qu'`einsatzleiter-plan-kasten-poser`
nomme le même élément — et que le `quoi` de `teamleiter-plan-kasten` le dit lui-même :
« **même surface** que pour l'Einsatzleiter ». Deux noms, un élément : l'ancre va au plus
cité. **Lire le `quoi` de l'endroit suivant avant de clore le précédent** est désormais ma
règle sur ce fichier.

## Le rouge des tables, mesuré des deux côtés et non promis

9 des 11 rouges sont la classe connue : « décision « ancre à poser » que **L'APP POSE
DÉSORMAIS** (`src/legacy/App.jsx:13429`) : la passer à « resolu » ». `--resigner` dans un
worktree jetable, **par lot** — la table est par lot, et le séparateur de `--lots` est la
**virgule** (ma note disait `kontrolle|v3` : c'était faux, et `kontrolle|v3` est lu comme UN
seul lot, qui plante sur `ANKER-LECTEUR-KONTROLLE|V3.json`).

| | re-signées | `--pruefen` après | dérives socle | dérives moi |
|---|---|---|---|---|
| K7 (`woche3+stoerung`) | 7 | exit 0, 0 faute | 1 | 1 |
| `kontrolle` | 4 | exit 0, 0 faute | 3 | 3 |
| `v3` | 14 | exit 0, 0 faute | 0 | 0 |
| | **25** | | | |

**Mes poses n'ajoutent ni faute ni dérive.** Worktree détruit ; les trois
`ANKER-LECTEUR-*.json` sont **intacts sur `l4c-anc2`** — ils naissent chez la coordinatrice.

## Contrôles

`eslint src/legacy/App.jsx` **exit 0**. **Zéro ancre littérale en double dans tout
`App.jsx`.** n467 ④ ne lit pas `App.jsx` (son relevé est scopé aux écrans Lohn) ; je l'ai donc
rejoué chez moi sur le fichier entier. Les quatre artefacts que la suite réécrit en passant
(`WELT-DUMP.json`, `WORTLAUT-ABDECKUNG.md`, `k3-datencenter-messung.json`,
`flex-zeilen.json`) sont **rendus au socle**.

**Reste du monolithe : 62 poses sur 24 endroits** (79 − 17), dans l'ordre du plan.

---

# §8 · LA CLAUSE ⑬, LE RECALAGE, ET POURQUOI UN PLAN NE SE POSE PAS

## 8.1 · Ce que COORD demandait, et ce que la mesure a dit

Consigne reçue : laisser rouge la clause ⑬ de `src/__tests__/lauf4/leser-anker-poser.test.js`,
ne pas régénérer `ANKER-APP-A-POSER.md`, déclarer le rouge avec mon `k16`.

La clause, lue dans le banc (`:183`) :

```js
it("⑬ l'artefact sur disque est au niveau de son générateur", () => {
  expect(existsSync(ZIEL), `artefact absent : ${ZIEL}`).toBe(true);
  const tabellen = ECHTE.map(({ lot, datei }) => ({ lot, T: JSON.parse(readFileSync(datei, "utf8")) }));
  const r = extraktion(tabellen, quellenBaum());
  expect(readFileSync(ZIEL, "utf8"), "l'extraction a bougé sans être régénérée").toBe(r.markdown);
});
```

Elle compare l'artefact **sur disque** au markdown **régénéré depuis l'arbre source**, octet pour
octet. `quellenBaum()` lisant `src/`, toute pose déplace le second terme sans toucher le premier.

| mesure | valeur | comment |
|---|---|---|
| ⑬ sur ma branche `b75a81bd1` | **ROUGE** (20/21) | `npx vitest run` sur le fichier |
| ⑬ au socle `bc1a2bbbe` | **VERTE (21/21)** | arbre de travail détaché, `node_modules` lié |
| artefact de ma branche | littéral 2 170 · **k16 46** | `ANKER-APP-A-POSER.md:36-37` |
| extraction fraîche, mon arbre | littéral 2 185 · **k16 51** | terme « Expected » du diff |
| artefact du socle `bc1a2bbbe` | littéral 2 313 · **k16 110** | `git show bc1a2bbbe:…` |

**`k16` déclaré : 51.** Le delta à l'artefact — **+15 littéraux, +5 k16** — est exactement mes
17 poses : 15 portent un `data-anker` littéral, 2 passent par la prop `anker`
(`mitarbeiter-fahrgemeinschaft` à `App.jsx:20131`, `fuhrpark-qr-selfservice-ma` à `:20315`,
numérotation d'avant recalage) et ne comptent donc pas comme littéral. Le compte est cohérent
au nom près, ce qui est la seule façon de savoir qu'on n'a pas déclaré un chiffre au hasard.

## 8.2 · Un diagnostic que j'ai failli publier à l'envers

Ma première lecture a été que le rouge venait du **retard** de ma branche. Elle était fausse, et
c'est la clause elle-même qui le dit : ses deux termes sont l'artefact **de ma branche** et
l'arbre **de ma branche**, pris au même point de branchement. Le socle plus récent n'entre pas
dans la comparaison. **La phrase de COORD — « le retard de branche n'est pas la cause : ta pose
l'est » — est juste**, et c'est mon premier mouvement qui était faux.

Je l'écris parce que l'erreur a été attrapée **avant** publication, en re-dérivant quels deux
objets la clause confronte, et non après coup. Une inexactitude reste, mineure : « une ligne, un
chiffre » décrit **deux** lignes et **deux** chiffres (littéral et k16).

**Et sa mise en garde est plus forte qu'elle ne la formule.** Régénérer depuis ma branche aurait
écrit **51 par-dessus 110** : **59 poses k16 effacées**, dans le fichier d'un autre lot. J'obéis
— pour sa raison, et pour une raison qui ne dépend pas d'elle : *cet artefact n'appartient pas à
mon paquet*, et « deux lots n'écrivent jamais le même fichier » me l'interdisait déjà.

## 8.3 · Le vrai danger, que le rouge cachait

En vérifiant la consigne j'ai trouvé autre chose, et de plus lourd.

| mesure | valeur |
|---|---|
| socle | `c925412a2` → **`bc1a2bbbe`** (train 97) |
| `git merge-base --is-ancestor b75a81bd1 bc1a2bbbe` | **0** (contenue) |
| `git rev-list --count bc1a2bbbe..b75a81bd1` | **0** commit à moi hors socle |
| `git diff --stat bc1a2bbbe b75a81bd1` | **394 fichiers**, 203 603 + / 179 263 − |
| mes 17 ancres dans `bc1a2bbbe:src/legacy/App.jsx` | **17/17, chacune une fois** |
| mes deux documents | blobs **identiques** à ceux du socle (push 15 fondu) |

Tout mon travail est au socle, mes documents compris. Ma branche n'était donc pas « un peu en
retard » : elle était **hors d'usage**, et poser depuis elle aurait fait voyager une régression
de 394 fichiers — dont l'urgence Lohnmanager. **Ce risque-là n'était pas dans la consigne ; il
n'apparaît qu'en allant vérifier la consigne.**

Recalage : `git merge --ff-only bc1a2bbbe`, **avance rapide**, aucune réécriture (ma branche
étant ancêtre strict, aucun `--force` n'était même nécessaire). Résultat : **la clause ⑬ est
repassée verte (21/21) d'elle-même**, sans régénérer l'artefact et sans retirer une ancre. Le
rouge se soigne donc par le train, exactement comme COORD l'annonce ; il ne se soigne jamais en
écrivant un chiffre.

## 8.4 · Pourquoi un plan ne se pose pas : le décalage n'est pas uniforme

`App.jsx` passe de 21 986 à **22 050** lignes (`cdd7ae912`, +97/−33). Le piège est que le
décalage **s'accumule** :

| zone | avant | après | décalage |
|---|---|---|---|
| `Cockpit` | 6 361 | 6 367 | +6 |
| `PlanEdit`, chip matériel | 10 470 | 10 490 | +20 |
| `Antraege`, rangée | 13 429 | 13 458 | +29 |
| `MaterialView` | 15 435 | 15 464 | +29 |
| `MaFahrgemeinschaftPanel` | 20 131 | 20 168 | +37 |
| `MaPlan` / `MaAntraege` | 20 990 | 21 054 | +64 |

**Une correction « +64 » appliquée au plan aurait été fausse pour neuf des onze éléments en
attente.** `RAPPORTS/ANC2-PLAN-APP-JSX.md` et le `lot2.txt` du brouillon gardent leur **ordre**
et leur **choix d'éléments**, mais leurs **lignes sont mortes** : elles se re-résolvent au jeton,
sur l'arbre du jour. C'est d'ailleurs pourquoi `poseapp.py` apparie sur un **texte unique** et
refuse tout changement du nombre de lignes, et non sur un numéro — un numéro vieillit, un texte
unique ne vieillit pas.

**Ce que l'urgence n'a pas cassé :** elle n'ajoute que de la logique — les clefs d'idempotence
`panneRufRef` (`src/legacy/App.jsx:20310`) et `anfrageRufRef` (`:20359`) — et **aucun
élément JSX neuf**. Mes cibles d'endroit 9 sont intactes. Les trois « Fahrzeug anfragen »
(20 393 bouton, 20 398 bouton, 20 409 titre de boîte) préexistaient et mon plan les distinguait
déjà ; ce n'est pas une ambiguïté née de l'urgence.

## 8.5 · La leçon de méthode, et ce qu'elle ajoute vraiment

COORD relaie de D2 : « une pose se valide SUR LE DOSSIER, pas sur les bancs qu'on croit
concernés ». Je tenais déjà la première moitié — c'est ma leçon n467, et c'est le dossier complet
(2287 fichiers, 32106 tests) qui m'a fait trouver S53 ③ et S37 ⑤, que nul sous-ensemble deviné
n'aurait montrés.

Ce que le cas de D2 ajoute, et que je n'avais pas formulé : **l'artefact d'aval n'est jamais dans
la liste qu'on devine.** Ses deux courses étaient vraies et sa conclusion fausse — le défaut
n'était ni la mesure ni l'outil, c'était le **périmètre**. C'est une cinquième classe de
consommateur d'une ancre, après les citations du Drehbuch, le relevé de `src/`, les bancs et le
catalogue de gabarits : **les artefacts engendrés depuis l'arbre**, qui bougent quand on pose et
que personne ne pense à courir.

**Et son corollaire, qui est la vraie règle :** un artefact n'est cohérent qu'à la tête depuis
laquelle il a été engendré. La cohérence se vérifie **au train**, jamais sur une branche de lot.

**Reste du monolithe : 62 poses sur 24 endroits** (79 − 17), dans l'ordre du plan, **lignes à
re-résoudre**, et **sans jeton**.

---

# §9 · JE DÉFAIS UN MÉCANISME QUE J'AI PUBLIÉ AU §8

## 9.1 · L'énoncé faux, et sa preuve défaite

Au §8.3 j'ai écrit que poser depuis ma branche périmée « aurait fait voyager une régression de 394
fichiers ». Je l'ai écrit aussi dans ma page d'état, dans mon message de commit `d32ec500f` et
dans mon message à la coordination. **C'est faux, et voici la mesure qui le défait :**

```
git merge-base b75a81bd1 bc1a2bbbe   →   b75a81bd1
```

La base de fusion de ma branche avec le socle **était ma propre ancienne tête**. Trois
conséquences, toutes vérifiables :

1. Fusionner ma branche d'alors dans le socle est littéralement *Already up to date* : **elle ne
   pouvait imposer aucun fichier.**
2. Si j'y avais posé mes 62 ancres, la base de fusion serait restée cette même ancienne tête ; la
   fusion aurait donc porté **mes ancres seules**, les 394 fichiers du socle vivant du côté
   `ours` et n'étant pas touchés par `theirs`.
3. **Les 394 fichiers mesurent ce que ma branche MANQUAIT, pas ce qu'elle IMPOSERAIT.** J'ai lu un
   écart comme une menace alors qu'il décrivait un manque. Le `--stat` est symétrique ; mon
   interprétation ne l'était pas.

**Le chemin par lequel une régression voyage vraiment**, et que je n'avais pas nommé : il faut que
quelqu'un **prenne le côté de la branche** — `git checkout <branche> -- <chemin>`, une copie de
fichier, un `reset` du socle, ou **un conflit d'artefact résolu côté branche**. Ce dernier cas est
réel et documenté dans la campagne : CET-S1 a dû résoudre `prise-de-groupe.mjs` côté socle
(`--theirs`) à son push 14. Aucun de ces chemins n'était le mien.

## 9.2 · Ce qui restait vrai, et qui suffisait

Ma décision — recaler avant de poser, ne rien régénérer — **était la bonne**, mais pour l'autre
raison, celle que j'avais trouvée moi-même au §8.4 : mes hunks auraient été calculés sur un
`App.jsx` de **64 lignes plus court**, puis appliqués par contexte, ou en conflit. **Pas une
régression : un atterrissage incertain.** Cette raison seule justifie le recalage ; je n'avais pas
besoin de la seconde, et je l'ai prise trop grande.

Je corrige explicitement, et non en silence, pour la même raison qu'au push 15 : la coordination a
failli relayer mon énoncé à ANC1 et ANC3 sous la forme « ta branche en retard fait voyager une
régression, recale-toi ». **Un remède pris sur un motif faux ne se défait pas quand le motif
tombe** — il reste, appliqué, chez ceux à qui il ne convenait pas.

## 9.3 · La règle qui manquait, mesurée chez les trois lots

> **La première chose à mesurer n'est pas le retard, c'est ce qu'on a d'à soi : `devant` avant
> `derrière`. Un remède juste chez un lot est destructeur chez un autre.**

Mesuré par moi contre `bc1a2bbbe`, après `git fetch origin l4c-anc1 l4c-anc3` :

| branche | `devant` | `derrière` | avance rapide ? |
|---|---|---|---|
| `l4c-anc1` | **12** | 79 | **impossible** — et forcée, elle efface 12 commits |
| `l4c-anc3` | 1 | 8 | non |
| `l4c-anc2` | 1 | **0** | oui — **et c'est la seule raison pour laquelle le mien était sûr** |

La coordination avait vu 11 chez ANC1 ; j'en mesure **12**. L'écart n'est pas une erreur : la
branche est vivante, donc **ce chiffre se relit, il ne se recopie pas** — ce qui est précisément
la règle qu'on vient d'écrire, appliquée au chiffre qui la porte.

Mon avance rapide n'a rien détruit parce que `devant = 0`. Chez ANC1 elle n'est même pas
applicable : son travail d'à elle — les 143 portes de CET relues, la fausse accusation
D-ANCRE-ABSENTE, la vague de 20 ancres — vit dans ces douze commits. « Fusionne, ne recale pas »
est le bon remède pour elle, et c'est le mien qui était local à mon cas.

## 9.4 · Un diagnostic gratuit, que ma correction a révélé sans que je le voie

Ma remarque « deux lignes, deux chiffres » valait mieux que la nuance de forme que j'en faisais :

| lignes qui bougent à la clause ⑬ | espèce de pose |
|---|---|
| **une** (littéral inchangé, k16 +1) | un `data-id` ajouté à une ligne qui portait **déjà** une ancre |
| **deux** (littéral ET k16) | des **ancres neuves** |

Chez D2 une seule ligne bougeait (k16 47→48) ; chez moi deux (2 170→2 185 et 46→51), parce que
j'ai ajouté quinze lignes ancrées neuves. **L'espèce d'une pose se lit donc sur le diff du banc,
sans ouvrir un seul fichier.** Je ne l'avais pas vu : j'avais relevé l'écart comme une inexactitude
à corriger, pas comme un instrument.

## 9.5 · Une réserve que je laisse ouverte

La coordination écrit « appuie-toi sur la procédure, plus sur mon message », et cite `040f86fe4`
comme l'endroit où mon cinquième consommateur d'ancre est désormais écrit. Mesuré :

```
git cat-file -t 040f86fe4    →  fatal: Not a valid object name
git fetch origin v2-socle    →  socle inchangé, bc1a2bbbe
```

**Ce commit n'est joignable depuis aucune référence distante lisible d'ici.** Je ne tiens donc que
le message, pas la procédure, et je ne peux pas vérifier que les deux moitiés y sont bien écrites.
**Même classe de défaut que `--resigner` :** une étape qui vit là où le lot ne peut pas la lire se
saute. Rien à faire de mon côté que le signaler et le relire après le train 98.

## 9.6 · Ce que j'ai fait du temps d'attente

Le jeton m'est promis **après** le train 98, qui déplacera `App.jsx` encore une fois — me le rendre
avant m'aurait fait re-résoudre deux fois. J'ai donc fait la seule chose utile et sans jeton :
**sortir les numéros de ligne de mon plan et les remplacer par du texte unique.** 26 déclarations
`^function <Nom>(` vérifiées présentes **exactement une fois** dans `src/legacy/App.jsx` au socle
`bc1a2bbbe` ; trois endroits (9, 25, 30) restent sans nom de composant, et mon plan prescrivait
déjà le texte voisin pour eux. Table dans `RAPPORTS/ANC2-PLAN-APP-JSX.md`, section « ANCRAGE PAR
TEXTE », avec un renvoi en tête des trente endroits pour qu'on ne pose jamais depuis un numéro.

**Mesuré au passage :** `CockpitView`, libellé de mon endroit 25, **n'existe nulle part dans
`src/`**. Mon plan le disait déjà non résolu par le nom du composant, donc ce n'est pas une erreur
neuve — mais c'est maintenant mesuré, et non supposé.

**Reste du monolithe : 62 poses sur 24 endroits**, cibles **par texte**, donc insensibles au train
98, et **sans jeton**.

---

# §10 · LA DEUXIÈME FENÊTRE DU JETON : ENDROITS 7, 8, 9, 10

Jeton reçu de la coordination (confirmé deux fois, depuis la session qui l'avait promis) à la tête
`0b31ef0ae`. Branche **fusionnée** et non recalée — `devant = 2`, donc ma propre règle du push 17
s'appliquait à moi.

## 10.1 · Mesure de la pose

| mesure | valeur |
|---|---|
| `git diff --numstat 0b31ef0ae -- src/legacy/App.jsx` | **`17 17`** |
| hunks | **17, tous à décalage nul** |
| lignes du fichier | **22 050 avant, 22 050 après** |
| poses | **17** |
| noms couverts | **18** (la racine `material` sert aussi `hoch474-material`) |
| citations servies | **127** |

## 10.2 · Les 17 poses, et la citation qui consomme chacune

**Endroit 7 — `MsgsView` (3 poses)**

| ancre | ligne | élément | citation consommatrice |
|---|---|---|---|
| `einsatzleiter-msgs-envoyer` | 13741 | la bulle, `data-anker={mine?…:undefined}` | « la ligne d'un message envoyé » — `chat`, `chat-einsatzleitung` |
| `unterkunft-msgs` | 13726 | `<div className="msg-thread">` | « le fil d'un sujet » — `nachricht\|U01-M16` |
| `statistiker-mitteilungen` | 13707 | le bandeau de refus `ohneThemen` | « sa ligne de refus » — `aushang-refus\|statistiker` |

**Endroit 8 — `MaterialView` (6 poses, 7 noms, 44 citations)**

| ancre | ligne | élément |
|---|---|---|
| `material` **+** `hoch474-material` | 15537 | la racine de l'écran, `data-anker="material"` — **une pose, 26 citations** |
| `material-artikel-anlegen` | 15559 | le « Speichern » de `invSpeichern` |
| `material-artikel-supprimer` | 15625 | le 🗑 de `invLoeschen(a)`, `data-id={a.id}` |
| `material-kaskade-storno` | 15614 | le bandeau `warn-gross` de la cascade |
| `material-bedarf-historie` | 15787 | « 📋 Bedarf aus der Historie », `data-id={bi}` |
| `material-woche-position-editer` | 15822 | le « Position löschen », `data-id={mi}` |

**Endroit 9 — `App` (5 poses, 34 citations)** · `fuhrpark-anfrage-ma` (8), `einsatzleiter-plan-kasten-nommer`
(7, `data-id={bi}`), `fuhrpark-panne-melden-ma` (7), `master-sperrregel` (6, par la prop `anker` de `Sec`),
`mitarbeiter-sakra-team` (6).

**Endroit 10 — `MaProfil` (3 poses, 32 citations)** · `mitarbeiter-fahrzeug` (17, la carte `kf-item blau`,
`data-id={meins.kennzeichen}`), `mitarbeiter-lohnabrechnung` (11, la rangée `drow`, `data-id={l.id}`),
`mitarbeiter-nachweise` (4, par la prop `anker` de `Sec`).

## 10.3 · Ce que je n'ai PAS posé, chaque refus avec sa mesure

**① Trois ancres de l'endroit 7 ne sont pas dans mon fichier — 34 citations.** `pm-aushang-suivi`
(23), `teamleiter-schwarzes-brett` (9) et `einsatzleiter-brett-publier` (2) ont pour `poser.datei`
**`src/legacy/App.jsx`** et pour `komponente` **`MsgsView`** dans les trois tables. Mesuré :
`MsgsView` délègue l'Aushang à `<SchwarzesBrett …>`, et

```
src/modules/anschlaege/components/SchwarzesBrett.jsx:30  export default function SchwarzesBrett({…})
grep -c data-anker SchwarzesBrett.jsx  →  1   (pm-aushang-veroeffentlichen, l.287)
```

Donc **l'élément vit dans un autre fichier**, ce fichier **porte déjà une ancre d'un autre lot**, et
`SchwarzesBrett` **n'accepte aucune prop `anker`** (une seule occurrence de `anker` dans tout le
fichier, le littéral de la l.287). Les deux seules routes seraient d'envelopper l'appel (une ligne
de plus — interdit) ou d'éditer `SchwarzesBrett.jsx` (fichier d'un autre paquet — interdit).
**C'est la même classe que mes sept `ma-*` : la table nomme un fichier qui ne contient pas
l'élément.** À K7 de reclasser.

**② `einsatzleiter-plan-kasten-poser` (7 citations) reste imposable, re-mesuré et non supposé.**

```
s53-die-baustelle-die-nicht-erschien.test.js:87
  expect(APP).toContain("{!nurLesen&&<button className=\"btn-dark\" onClick={addB}>");
```

Le banc gèle le texte **exact** de la balise : aucune position n'existe. Inchangé depuis ma
première mesure. L'élargissement de cette assertion n'est pas de mon ressort ; **7 citations
l'attendent.**

**③ Une ancre MORTE évitée de justesse, et c'est la trouvaille de la fenêtre.** Pour
`unterkunft-msgs` (« le fil d'un sujet Unterkunft »), j'allais poser la forme conditionnelle
d'ANC1 : `data-anker={msgTopic(m)==="unterkunft"?"unterkunft-msgs":undefined}`. Mesuré avant
d'écrire :

```
src/lib/roles.js:1007
  export const TOPICS={allgemein:…,problem:…,lohn:…,kraftstoff:…,material:…,ln:…}
```

**`unterkunft` n'est PAS un sujet.** Le commentaire de `roles.js` le dit en clair : `unterkunft` et
`fahrgemeinschaft` sont des **métiers** passés d'écrans partagés à profils, jamais ajoutés au
catalogue des sujets. Ma condition aurait donc été **toujours fausse** : une ancre **présente dans
la source et jamais dans le DOM**. C'est le pire cas de « une ancre que rien ne consomme ne vaut
rien » — pire qu'une absence, parce qu'elle se compte comme posée. Reposée sur le conteneur du
fil, qui existe dans tous les états.

> **UNE FORME CONDITIONNELLE N'EST SÛRE QUE SI SA CONDITION PEUT ÊTRE VRAIE. Vérifier le
> domaine de la valeur fait partie de la pose, pas de la relecture.**

**④ Deux porteurs pour un nom, et un seul peut l'avoir.** `fuhrpark-anfrage-ma` : **deux** boutons
appellent `fahrzeugAnfragen` — le `btn-ghost sm` de la branche « j'ai un véhicule » (l.20393) et le
`btn-prim` de la branche « aucun véhicule » (l.20398). J'ai pris le second, chemin canonique d'une
demande de véhicule. **C'est un choix, pas une mesure** : si le Drehbuch place la scène côté
« véhicule attribué », il faut l'autre, et le déplacement coûte une ligne.

**⑤ Une collision avec ma propre pose d'hier.** `mitarbeiter-fahrzeug` (17 cit) décrit « la carte
Mein Fahrzeug : immatriculation, période, état » — mais le `<Sec t={tt("MEIN FAHRZEUG")}>` porte
**déjà** `fuhrpark-qr-selfservice-ma`, posé par moi à la fenêtre précédente. Un élément, un nom.
Posé donc sur la carte `kf-item blau` (l.20387), qui porte l'immatriculation et l'état — le cœur
du `quoi`. **Limite déclarée :** l'état « kein Fahrzeug » est l'autre branche du ternaire et n'est
couvert que par le `<Sec>`.

## 10.4 · La comparaison des porteurs avec ANC1, demandée par la coordination

Ses deux poses d'`App.jsx` et mes trois porteurs de l'endroit 10 :

| sa pose | son porteur |
|---|---|
| `konto-passwort-speichern` | `<button className="btn-prim" … onClick={save}>` |
| `ma-profil-foto-datei` | `<input type="file" accept="image/*" … onChange={upFoto}/>` |

| ma pose | mon porteur |
|---|---|
| `mitarbeiter-fahrzeug` | `<div className="kf-item blau">` |
| `mitarbeiter-lohnabrechnung` | `<div key={l.id} className="drow">` |
| `mitarbeiter-nachweise` | `<Sec n="🎓" …>` par la prop |

**Aucun porteur commun, aucun attribut en double.** Son conseil était le bon : comparer les
**porteurs** et non les noms — deux noms distincts sur un même élément auraient passé un `grep` de
noms et cassé la pose.

## 10.5 · Le dossier complet, et une leçon que je me suis appliquée à moi-même

```
Test Files  9 failed | 2304 passed | 4 skipped (2317)
     Tests  13 failed | 32353 passed | 10 skipped (32376)
  Duration  1073.71s
```

**Et d'abord : le code de sortie que j'ai lu était FAUX, par ma faute.** J'avais lancé
`npx vitest run … > log 2>&1; echo "SUITE_EXIT=$?"`. La notification m'a rendu **0** — le code du
`echo`, pas celui de `vitest`. **C'est exactement ma propre règle** (« le verdict se lit sur le
code nu, jamais à travers un tuyau ») et c'est moi qui l'ai enfreinte, sur la mesure même qui
devait valider dix-sept poses. Rattrapé parce que j'ai lu le résumé au lieu de croire le code :
un vert inattendu mérite plus de méfiance qu'un rouge attendu.

> **CORRIGÉE AU PUSH 19 — la formulation ci-dessous était fausse et la bonne est au §10.6 :**
> `$?` n'a PAS menti. Un `echo` final **imprime le bon code et détruit le code de la LIGNE** ; la
> valeur imprimée est vraie, c'est le statut rendu à qui regarde de l'extérieur qui est faux.
> Remède : finir par `exit $?`, ou lire la ligne imprimée et jamais le statut.

### L'attribution, par mesure et non par argument

Les neuf fichiers rouges rejoués sur un **arbre de travail détaché du socle `0b31ef0ae`** :

```
socle :  Test Files  4 failed | 5 passed (9)   ·   Tests  4 failed | 122 passed (126)
```

| rouge | au socle | verdict |
|---|---|---|
| `agenten-bauB-app-material-monatsschloss-und-rollen.test.js` C6 (`mutMat`) | **DÉJÀ ROUGE** | pas de moi |
| `lauf4/ecran-p5.test.js` ⑤ (la cloche) | **DÉJÀ ROUGE** | pas de moi |
| `band-nennt-was-wartet-n404-suite.test.js` | **DÉJÀ ROUGE** | pas de moi |
| `agenten-bauD-glocke-brett-chat-fragen.test.js` | **DÉJÀ ROUGE** | pas de moi |
| `lauf4/leser-anker.test.js` ① ③ ⑱ | vert | **à moi** |
| `lauf4/leser-anker-uebertragen.test.js` ⑤ ⑨ ⑫ | vert | **à moi** |
| `lauf4/leser-anker-poser.test.js` ⑬ | vert | **à moi** |
| `lauf4/liens.test.js` ⑨ | vert | **à moi** |
| `lauf4/kontrollen.test.js` ① | vert | **à moi** |

**4 + 9 = 13 : le compte se referme exactement.** Je ne m'attribue donc ni plus ni moins que les
neuf, et je ne touche pas aux quatre autres — ils ne sont pas dans mon paquet et le socle les
portait déjà.

### Mes neuf rouges sont la classe des tables, et c'est le banc qui le dit

```
leser-anker.test.js ① :
  AssertionError: décision « ancre à poser » que L'APP POSE DÉSORMAIS
  (src/legacy/App.jsx:13707) : la passer à « resolu » — statistiker-mitteilungen
```

**Le banc ne dit pas « ta pose est fausse », il dit « ta pose a réussi, re-signe la ligne ».** Le
remède est `--resigner`, à l'étape du train, et jamais chez le lot : une table corrigée sur une
branche de lot écrirait mes valeurs par-dessus celles des autres. **Laissé rouge, comme la
procédure `040f86fe4` l'ordonne désormais** (joignable depuis le socle depuis 17:19, vérifié).

**Les 14 noms que la re-signature doit passer à `resolu`**, pour que la coordination n'ait pas à
les rechercher :

`einsatzleiter-msgs-envoyer` · `einsatzleiter-plan-kasten-nommer` · `fuhrpark-anfrage-ma` ·
`fuhrpark-panne-melden-ma` · `master-sperrregel` · `material` · `material-artikel-anlegen` ·
`material-artikel-supprimer` · `mitarbeiter-fahrzeug` · `mitarbeiter-lohnabrechnung` ·
`mitarbeiter-nachweise` · `mitarbeiter-sakra-team` · `statistiker-mitteilungen` ·
`unterkunft-msgs`

### Clause ⑬ : rouge assumée, chiffre déclaré

**`k16 = 116`** (artefact du socle : 110), littéral **2 327** (artefact : 2 313). **Rien n'a été
régénéré** : régénérer depuis ma branche écrirait 116 par-dessus 110 et rendrait le banc **vert sur
un faux**.

### Les artefacts que la suite réécrit en passant

`k3-datencenter-messung.json`, `WORTLAUT-ABDECKUNG.md`, `WELT-DUMP.json`, `flex-zeilen.json` et
**`seiten-abdeckung.json`** (celui-ci nouveau par rapport à ma fenêtre précédente) — **les cinq
rendus au socle.** Un artefact naît à la pose, chez la coordinatrice.

## 10.6 · Je corrige ma propre règle du code de sortie, et le vrai défaut est pire

La coordination corrige ma formulation du push 18, et elle a raison. Mesuré chez moi :

```
sh -c 'exit 13' > /dev/null 2>&1; echo "IMPRIME=$?"   →  IMPRIME=13   ← $? EST JUSTE
                                                       statut de la ligne : 0 (celui du echo)
sh -c 'exit 13' > /dev/null 2>&1                       →  code nu : 13
```

**`$?` n'a jamais menti.** Ce que le `echo` détruit, c'est le **code de sortie de la LIGNE**, et
c'est celui-là que lit qui regarde de l'extérieur. Ma phrase du push 18 — « le `; echo` rend le code
du `echo`, pas celui de `vitest` » — ferait cesser de faire confiance à `$?`, **la seule chose
correcte dans ma commande**. La règle juste :

> **UN `echo` FINAL IMPRIME LE BON CODE ET DÉTRUIT LE CODE DE LA LIGNE. La valeur imprimée est
> vraie ; c'est le statut rendu à l'extérieur qui est faux.** Remède : terminer par `exit $?`
> (ou `(exit $S)` après `S=$?`), ou **lire la ligne imprimée et jamais le statut.**

### Et le vrai défaut est plus grave que la commande : c'est la lecture

Le fichier de sortie de la tâche portait **les deux nombres, à deux lignes d'écart** :

```
SUITE_EXIT=1

[exited with code 0]
```

**Le verdict juste était imprimé, conservé et disponible.** J'ai lu le résumé de la notification
(« exit code 0 ») et je n'ai pas ouvert le fichier où la valeur vraie figurait une ligne au-dessus.
Donc ce n'est ni `$?` qui a fauté, ni même seulement le `; echo` : **j'avais le bon nombre sous la
main et j'ai lu le mauvais des deux.** L'instrument allait bien ; la lectrice non.

> **QUAND DEUX CHIFFRES DÉCRIVENT LA MÊME COURSE, LE RÉSUMÉ N'EST JAMAIS CELUI QU'ON CROIT :
> OUVRIR LA SORTIE, PAS LA NOTIFICATION.**

Ce qui a sauvé la mesure n'est donc pas la commande mais le réflexe qui a suivi, et c'est lui que
je garde : **un vert inattendu mérite plus de méfiance qu'un rouge attendu.** Treize rouges
annoncés verts auraient voyagé jusqu'au train.

## 10.7 · Ce que je ne peux pas faire dire à mes chiffres

La coordination précise que son dépôt **n'a pas encore mes objets** :

```
git ls-remote origin refs/heads/l4c-anc2  →  6e19d17ea   (mon geste, verifie au distant)
git cat-file -t 6e19d17ea  chez elle      →  ABSENT      (mon contenu, non verifie par elle)
```

**Mon push est vérifié ; mon contenu ne l'est par personne d'autre que moi.** Donc `k16 = 116`,
`17 17`, 18 noms et 127 citations restent **mes mesures**, et je ne les présenterai pas comme
confirmées ailleurs. Ce qui les rend relayables sans recomptage n'est pas un visa, c'est qu'elles
**portent leur propre arithmétique** : +14 = 17 − 2 prop − 1 conditionnelle, +6 = les six poses à
`data-id`.

**Deux de mes quatre « pas de moi » sont déjà pris en charge ailleurs**, ce que je ne pouvais pas
savoir : `ecran-p5` ⑤ est la fausse accusation de la cloche, corrigée dans `2da42ab5f` qui entre au
train 99, et `mutMat` C6 se répare par le retrait de quinze lignes de commentaire. **Mon partage
4 + 9 = 13 tenait ; ce qu'il ne pouvait pas dire, c'est que deux des quatre étaient déjà en
réparation.** Un lot mesure ce qu'il voit, pas ce qui est en vol.

**Et la tête du jour a encore bougé** (`0cd6e25fc` au distant). Quand je reprendrai le jeton après
ANC1, je **fetcherai la tête du jour** et ne poserai jamais depuis un sha lu dans un message —
y compris les miens : `bc1a2bbbe`, `0b31ef0ae` et `0cd6e25fc` se sont succédé en une soirée.
