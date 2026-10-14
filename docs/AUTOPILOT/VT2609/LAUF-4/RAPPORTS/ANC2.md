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
