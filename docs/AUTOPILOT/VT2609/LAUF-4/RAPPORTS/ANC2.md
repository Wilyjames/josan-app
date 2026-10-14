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
