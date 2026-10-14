# LAUF 4 · Phase B · Les exclusions motivées (lot K1, les liens)

**Ce que Wilfrid signe ici** : que les fonctions nommées plus bas n'ont ni amont ni aval
PARCE QUE LE CODE N'EN PORTE PAS, et non parce que le relevé les a manquées. Chaque ligne
porte le fait qui le dit, mesuré, et chaque exclusion se périme toute seule le jour où ce
fait change (voir « La garde »).

Mesuré le **14.10.2026** (Europe/Berlin), socle `4f70dd84c`, branche `l4c-k1`.
Le contrôle : `node scripts/v10/lauf4/liens.mjs --porteB` (il n'écrit rien, il rend 0
quand aucune fonction n'est ouverte).

## Ce que la porte B demande, et les trois issues

Chaque fonction de la Seitenabdeckung sans amont ou sans aval doit avoir reçu l'une de
trois choses :

1. **un lien**, et elle n'est plus vide ;
2. **un geste du Drehbuch qui la NOMME** (le champ `funktion` d'un geste) : elle est jouée ;
3. **une ligne motivée ici**.

## L'état, mesuré

| Mesure | Nombre |
|---|---|
| Fonctions de la Seitenabdeckung | 765 |
| Sans amont ou sans aval | 368 |
| Jouées par un geste du Drehbuch | 125 |
| Exclues par ce document | 243 |
| **Ouvertes** | **0** |

## Ce que la mesure a fermé AVANT d'exclure quoi que ce soit

Une exclusion n'a de valeur que si l'on a d'abord cherché le lien. Trois faits le disent :

- **Aucune des fonctions sans aval n'atteint une porte d'écriture.** C'est le fait le plus
  fort du relevé : si une seule atteignait une porte, son aval vide serait un trou de la
  remontée, et il faudrait le corriger, non l'excuser. La classe
  `ecrit-sans-lecteur-ailleurs` est **vide**, et le contrôle la rendrait ouverte.
- **Deux fonctions ont reçu leur amont le 14.10**, par une correction de la remontée et non
  par une exclusion : `BE|einsatzleiter|einsatzleiter-plan-equipe-affecter` et
  `BE|einsatzleiter|einsatzleiter-plan-jour-desactiver`, trois liens métier chacune. Leur
  cause : l'amont ne retenait un lien que si un LECTEUR RELEVÉ tombait dans une unité de la
  fonction, alors qu'un lien entre dès que le FAIT y est lu (le lecteur nommé étant le
  hook, dont l'objet arrive ensuite par une prop).
- **Quatre fonctions ne se sont PAS fermées ainsi, et c'est dit plutôt que caché** : leurs
  unités ne lisent que des faits collecteurs — `kv:state:eventlog`, le journal, où toute
  porte écrit. Les attacher aurait donné 384, 359 et 358 liens d'amont à trois d'entre
  elles : une borne large, et non un amont. Elles sont exclues sous la famille
  « lit, mais aucun lien métier n'entre », avec le nombre de liens écartés.

## Pourquoi chaque famille est vide par construction

**`n-ecrit-aucun-fait`** — la fonction n'atteint aucune porte d'écriture. Elle n'écrit
rien, donc rien de ce qu'elle fait ne peut être lu ailleurs : un aval est impossible, et
l'exiger reviendrait à exiger qu'un écran de consultation écrive. Le geste qui la couvre
est la LECTURE de son écran, qui relève de la Seitenabdeckung et de l'écran, pas d'un lien.

**`ne-lit-aucun-fait`** — symétrique : ses unités ne lisent aucun fait, de personne. Rien
n'entre, donc aucun amont. Ce sont des fonctions de présentation, ou qui reçoivent leurs
données en argument.

**`n-ecrit-aucun-fait` + `ne-lit-aucun-fait`** — la ligne ne touche aucun fait de la
maison, dans aucun sens. Un lien étant un fait écrit par un module et lu par un autre,
elle ne peut en porter aucun. C'est la famille de la mise en page : navigation,
affichage d'un document, bannières, et les lignes du téléphone en portrait.

**`lit-sans-lien-entrant`** — ses unités lisent des faits, mais aucun n'est écrit hors de
ses modules par un lien métier ; le fait est interne à son module, ou écrit par personne,
ou c'est un fait collecteur dont les liens seraient une borne large.

**`sans-site`** — la fiche du 05.09 ne cite plus rien qui existe. Aucune fonction n'est
dans ce cas aujourd'hui : les quatre qui y étaient ont retrouvé un lieu par les mots de
leur ancre (rapport K1, §4).

## La garde : une exclusion qui ne décrit plus sa fonction ne l'excuse plus

La deuxième colonne de chaque ligne porte les classes mesurées le jour où la ligne a été
écrite. `--porteB` les recompare à la mesure du jour : si le code change au point que la
fonction n'est plus dans sa classe — par exemple si elle se met à atteindre une porte
d'écriture — **l'exclusion est périmée et la fonction redevient OUVERTE**. Ce document ne
peut donc pas devenir le tapis sous lequel on glisse les cas suivants : il ne couvre que
ce qu'il décrit, et il le dit à chaque train.

## Ce qui n'est pas réglé ici, et chez qui c'est

- `U|telefon-hochformat-474|hoch474-wochenplan-reihe` et `-woche` sont exclues ci-dessous
  sur leur fait de lien, mais elles portent par ailleurs les **deux trous d'inventaire
  d'ancres dépêchés à K7** (mandat §3). Mon exclusion ne touche pas ce sujet.
- Les lignes du Seitenabdeckung sans `szenario` ne sont pas des fonctions et n'entrent dans
  aucun compte : elles sont rendues dans `quellen.seitenAbdeckung.lignesSansId` pour leur
  producteur, `src/__tests__/seiten-abdeckung.test.js`.

## Les lignes

### lit, mais aucun lien métier n'entre — 1 fonction(s)

| Fonction | Classes mesurées | Le fait mesuré |
|---|---|---|
| `BE|master|master-einladen` | amont : lit-sans-lien-entrant | lit 1 fait(s), aucun écrit hors de ses modules par un lien métier — 5 site(s), 5 unité(s), 384 lien(s) de fait collecteur écartés |

### lit, mais aucun lien métier n'entre + n'écrit aucun fait — 3 fonction(s)

| Fonction | Classes mesurées | Le fait mesuré |
|---|---|---|
| `BE|mitarbeiter|mitarbeiter-foto` | aval : n-ecrit-aucun-fait ; amont : lit-sans-lien-entrant | n'atteint aucune porte d'écriture : elle n'écrit rien ; lit 1 fait(s), aucun écrit hors de ses modules par un lien métier — 3 site(s), 2 unité(s) |
| `U|telefon-hochformat-474|hoch474-wochenplan-reihe` | aval : n-ecrit-aucun-fait ; amont : lit-sans-lien-entrant | n'atteint aucune porte d'écriture : elle n'écrit rien ; lit 1 fait(s), aucun écrit hors de ses modules par un lien métier — 10 site(s), 10 unité(s) |
| `U|telefon-hochformat-474|hoch474-wochenplan-woche` | aval : n-ecrit-aucun-fait ; amont : lit-sans-lien-entrant | n'atteint aucune porte d'écriture : elle n'écrit rien ; lit 1 fait(s), aucun écrit hors de ses modules par un lien métier — 2 site(s), 2 unité(s) |

### n'écrit aucun fait — 42 fonction(s)

| Fonction | Classes mesurées | Le fait mesuré |
|---|---|---|
| `BE|einsatzleiter|einsatzleiter-cockpit-accueil` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 5 site(s), 5 unité(s) |
| `BE|einsatzleiter|einsatzleiter-plan-stellungnahme-banner` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 2 site(s), 2 unité(s) |
| `BE|gf|chefin-kosten-zuordnung · H2|gf|chefin-kosten-zuordnung` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 4 site(s), 4 unité(s) |
| `BE|gf|chefin-ma-ansicht` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 7 site(s), 7 unité(s) |
| `BE|kraftstoff|kraftstoff-abweichungen` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 2 site(s), 2 unité(s) |
| `BE|kraftstoff|kraftstoff-auswertung-berechnen` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 5 site(s), 4 unité(s) |
| `BE|kraftstoff|kraftstoff-bericht` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 4 site(s), 4 unité(s) |
| `BE|master|master-lupe-sentinelle` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 3 site(s), 3 unité(s) |
| `BE|master|master-lupe-warteschlange` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 5 site(s), 2 unité(s) |
| `BE|mitarbeiter|mitarbeiter-chat-dispo` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 3 site(s), 2 unité(s) |
| `BE|mitarbeiter|mitarbeiter-hors-ligne` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 5 site(s), 1 unité(s) |
| `BE|mitarbeiter|mitarbeiter-meine-daten` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 2 site(s), 2 unité(s) |
| `BE|mitarbeiter|mitarbeiter-neue-version` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 2 site(s), 2 unité(s) |
| `BE|mitarbeiter|mitarbeiter-passwort` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 1 site(s), 1 unité(s) |
| `BE|mitarbeiter|mitarbeiter-problem-melden` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 4 site(s), 3 unité(s) |
| `BE|mitarbeiter|mitarbeiter-sans-fiche · H2|mitarbeiter|mitarbeiter-sans-fiche` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 3 site(s), 3 unité(s) |
| `BE|mitarbeiter|mitarbeiter-sprache-notfall` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 1 site(s), 1 unité(s) |
| `BE|mitarbeiter|mitarbeiter-stunden` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 2 site(s), 2 unité(s) |
| `BE|mitarbeiter|mitarbeiter-verfuegbarkeit` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 1 site(s), 1 unité(s) |
| `BE|verwaltung|verwaltung-bestaetigungen` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 5 site(s), 3 unité(s) |
| `U|akte|akte-r1` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 2 site(s), 2 unité(s) |
| `U|akte|akte-r10` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 2 site(s), 2 unité(s) |
| `U|akte|akte-r11` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 4 site(s), 4 unité(s) |
| `U|akte|akte-r2` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 2 site(s), 2 unité(s) |
| `U|akte|akte-r3` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 2 site(s), 2 unité(s) |
| `U|akte|akte-r4` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 3 site(s), 3 unité(s) |
| `U|akte|akte-r5` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 5 site(s), 5 unité(s) |
| `U|akte|akte-r6` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 2 site(s), 2 unité(s) |
| `U|akte|akte-r7` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 2 site(s), 2 unité(s) |
| `U|akte|akte-r8` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 3 site(s), 3 unité(s) |
| `U|akte|akte-r9` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 3 site(s), 3 unité(s) |
| `U|datencenter-nachweis-paket|dcnp-r2` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 3 site(s), 3 unité(s) |
| `U|datencenter-zu-klaeren|dcz-r3` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 4 site(s), 4 unité(s) |
| `U|kraftstoff-anfrage-motiv|kfa-r1` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 4 site(s), 4 unité(s) |
| `U|kraftstoff-anfrage-motiv|kfa-r2` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 2 site(s), 2 unité(s) |
| `U|kraftstoff-meine-woche|kfm-r1` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 3 site(s), 3 unité(s) |
| `U|nav-lupe|lupe-r3` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 3 site(s), 2 unité(s) |
| `U|nk-register|nk-r1` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 5 site(s), 5 unité(s) |
| `U|nk-register|nk-r2` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 13 site(s), 13 unité(s) |
| `U|nk-register|nk-r3` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 4 site(s), 4 unité(s) |
| `U|nk-register|nk-r4` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 5 site(s), 5 unité(s) |
| `U|nk-register|nk-r5` | aval : n-ecrit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien — 8 site(s), 8 unité(s) |

### n'écrit aucun fait + ne lit aucun fait — 183 fonction(s)

| Fonction | Classes mesurées | Le fait mesuré |
|---|---|---|
| `BE|einsatzleiter|einsatzleiter-plan-semaine-naviguer` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `BE|einsatzleiter|einsatzleiter-quartal-bilanz-lecture` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 4 site(s), 4 unité(s) |
| `BE|gf|chefin-ueberwachung` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `BE|kraftstoff|kraftstoff-whatsapp-bericht` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `BE|master|master-passwort-reset` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 1 site(s), 1 unité(s) |
| `BE|master|master-rollen-editer` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `BE|master|master-schreibrecht-case · H2|master|master-schreibrecht-case` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 5 site(s), 5 unité(s) |
| `BE|material|material-engpass-avant-einsatz` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 1 site(s), 1 unité(s) |
| `BE|material|material-lage-bestandslage` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 4 site(s), 4 unité(s) |
| `BE|material|material-lage-cout-pour-rien` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `BE|material|material-lage-reutilisation` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `BE|mitarbeiter|mitarbeiter-anwesenheit` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 1 site(s), 1 unité(s) |
| `BE|mitarbeiter|mitarbeiter-connexion` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `BE|mitarbeiter|mitarbeiter-erstlogin · H2|mitarbeiter|mitarbeiter-erstlogin` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `BE|mitarbeiter|mitarbeiter-notfall` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 1 site(s), 1 unité(s) |
| `BE|mitarbeiter|mitarbeiter-psa` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 1 site(s), 1 unité(s) |
| `BE|mitarbeiter|mitarbeiter-wecker` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `BE|statistiker|statistiker-bilanz` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `BE|unterkunft|unterkunft-msgs` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 1 site(s), 1 unité(s) |
| `U|assistent-befehl|befehl-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 5 site(s), 5 unité(s) |
| `U|assistent-heute|heute-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 7 site(s), 7 unité(s) |
| `U|baustellen-checkliste|baustellen-checkliste-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|baustellen-checkliste|baustellen-checkliste-r2` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|baustellen-checkliste|baustellen-checkliste-r3` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 4 site(s), 4 unité(s) |
| `U|baustellen-checkliste|baustellen-checkliste-r4` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|baustellen-checkliste|baustellen-checkliste-r5` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|baustellen-checkliste|baustellen-checkliste-r6` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|baustellen-checkliste|baustellen-checkliste-r8` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|bericht-leser|bl-r3` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 5 site(s), 5 unité(s) |
| `U|bericht-leser|bl-r4` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 4 site(s), 4 unité(s) |
| `U|bilanz-listen|bilanz-listen-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 4 site(s), 4 unité(s) |
| `U|bilanz|bilanz-r2` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 4 site(s), 3 unité(s) |
| `U|datencenter-dossiers|dcd-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 4 site(s), 4 unité(s) |
| `U|datencenter-dossiers|dcd-r2` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|datencenter-fiche|dcf-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 8 site(s), 8 unité(s) |
| `U|dokument-ansicht|dokument-ansicht-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|dokument-ansicht|dokument-ansicht-r11` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|dokument-ansicht|dokument-ansicht-r13` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 4 site(s), 4 unité(s) |
| `U|dokument-ansicht|dokument-ansicht-r16` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|dokument-ansicht|dokument-ansicht-r17` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|dokument-ansicht|dokument-ansicht-r18` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 4 site(s), 4 unité(s) |
| `U|dokument-ansicht|dokument-ansicht-r2` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|dokument-ansicht|dokument-ansicht-r23` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|dokument-ansicht|dokument-ansicht-r25` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|dokument-ansicht|dokument-ansicht-r3` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|dokument-ansicht|dokument-ansicht-r4` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|dokument-ansicht|dokument-ansicht-r5` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|dokument-ansicht|dokument-ansicht-r6` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|dokument-ansicht|dokument-ansicht-r7` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|import-vorschau|iv-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 6 site(s), 6 unité(s) |
| `U|import-vorschau|iv-r2` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|import-vorschau|iv-r3` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|josan-tiroir|tiroir-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 6 site(s), 6 unité(s) |
| `U|josan-tiroir|tiroir-r2` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|kontrolle-vorbereiten|kontrolle-vorbereiten-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|kontrolle-vorbereiten|kontrolle-vorbereiten-r2` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|kontrolle-vorbereiten|kontrolle-vorbereiten-r3` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|kontrolle-vorbereiten|kontrolle-vorbereiten-r4` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 5 site(s), 5 unité(s) |
| `U|kontrolle-vorbereiten|kontrolle-vorbereiten-r5` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|kontrolle-vorbereiten|kontrolle-vorbereiten-r6` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|kontrolle-vorbereiten|kontrolle-vorbereiten-r7` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|kontrolle-vorbereiten|kontrolle-vorbereiten-r8` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 5 site(s), 5 unité(s) |
| `U|kontrolle-vorbereiten|kontrolle-vorbereiten-r9` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|kunden|kunden-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|kunden|kunden-r2` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|kunden|kunden-r3` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|kunden|kunden-r4` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|kunden|kunden-r5` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|kunden|kunden-r6` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 5 site(s), 5 unité(s) |
| `U|kunden|kunden-r7` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|lage|lage-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 6 site(s), 6 unité(s) |
| `U|lage|lage-r2` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 5 site(s), 5 unité(s) |
| `U|lage|lage-r3` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 4 site(s), 4 unité(s) |
| `U|ln-unterwegs|uw-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 2 unité(s) |
| `U|ln-unterwegs|uw-r2` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 4 site(s), 3 unité(s) |
| `U|ln-unterwegs|uw-r5` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 2 unité(s) |
| `U|ln-unterwegs|uw-r6` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 5 site(s), 4 unité(s) |
| `U|ma-dokument|mad-r2` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 5 site(s), 4 unité(s) |
| `U|menue|menue-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 5 site(s), 4 unité(s) |
| `U|menue|menue-r2` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 1 unité(s) |
| `U|menue|menue-r3` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 2 unité(s) |
| `U|nachweis-panel|nw-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|nachweis-panel|nw-r2` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 4 site(s), 4 unité(s) |
| `U|nachweis-panel|nw-r3` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 4 site(s), 4 unité(s) |
| `U|nachweis-panel|nw-r4` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|nav-favoriten|fav-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 4 site(s), 3 unité(s) |
| `U|nav-favoriten|fav-r2` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 2 unité(s) |
| `U|nav-lupe|lupe-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 1 unité(s) |
| `U|nav-lupe|lupe-r2` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 1 unité(s) |
| `U|nav-tasten|tasten-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 2 unité(s) |
| `U|nav-tasten|tasten-r2` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 1 unité(s) |
| `U|navigation|faden-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 1 unité(s) |
| `U|navigation|faden-r2` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 1 unité(s) |
| `U|navigation|faden-r3` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 1 unité(s) |
| `U|navigation|nav-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 1 unité(s) |
| `U|navigation|nav-r2` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 1 unité(s) |
| `U|navigation|nav-r3` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 1 unité(s) |
| `U|pflichten-deckung|pfl-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 4 site(s), 4 unité(s) |
| `U|pflichten-deckung|pfl-r2` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|pflichten-deckung|pfl-r3` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 4 site(s), 4 unité(s) |
| `U|qm-uebersicht|qm-ue-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 7 site(s), 7 unité(s) |
| `U|qm-uebersicht|qm-ue-r2` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 6 site(s), 6 unité(s) |
| `U|qm-uebersicht|qm-ue-r3` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 5 site(s), 5 unité(s) |
| `U|qm-uebersicht|qm-ue-r4` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 5 site(s), 5 unité(s) |
| `U|qm-uebersicht|qm-ue-r5` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 5 site(s), 5 unité(s) |
| `U|qm-uebersicht|qm-ue-r6` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|sakra-mappe|sm-r2` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 2 unité(s) |
| `U|sakra-mappe|sm-r3` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 2 site(s), 1 unité(s) |
| `U|schicht-detail|sd-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 4 site(s), 4 unité(s) |
| `U|schicht-detail|sd-r2` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|schicht-detail|sd-r3` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|schicht-detail|sd-r4` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|stammdaten-kombinationen|ko-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 4 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-abweichungen` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-abwesenheiten` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-antr` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-assistent` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-auditmappe` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-berichte` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-bestaetigungen` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-bilanz` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-cockpit` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-datencenter` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-defizit` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-diagnose` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-dokumentation` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-dokumente` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-durchfuehrung` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-entscheidungen` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-fahrgemeinschaft` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-finanzen` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-fuel` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-fzadac` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-fzereignis` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-fzfahrten` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-fzfuehrerschein` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-fzkosten` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-fzliste` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-fzpostfach` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-fzprotokoll` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-fzversicherung` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-fzwartung` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-fzzuord` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-gfcockpit` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-konto` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-koord` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-kosten` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-lage` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-ln` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-loehne` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-lohn` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-lohnauto` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-lohnmonat` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-material` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-matverfolgung` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-medizinisch` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-monat` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-msgs` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-notation` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-plan` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-postfach` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-projekte` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-psakleidung` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-qmcockpit` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-quartal` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-rentab` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-schulungen` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-showroom` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-speicher` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-stamm` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-statkosten` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-statzuord` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-todos` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-todosall` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-ueberwachung` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-unbest` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-unterkunft` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-urlaubverw` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-verlauf` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-wa` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|telefon-hochformat-474|hoch474-ziele` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 3 unité(s) |
| `U|wochenplan-material|ma-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 3 site(s), 2 unité(s) |
| `U|wochenplan-zelle-zusatz|wp-r1` | aval : n-ecrit-aucun-fait ; amont : ne-lit-aucun-fait | n'atteint aucune porte d'écriture : elle n'écrit rien ; ses unités ne lisent aucun fait — 4 site(s), 3 unité(s) |

### ne lit aucun fait — 14 fonction(s)

| Fonction | Classes mesurées | Le fait mesuré |
|---|---|---|
| `BE|fahrgemeinschaft|fg-nicht-optimiert` | amont : ne-lit-aucun-fait | ses unités ne lisent aucun fait — 4 site(s), 4 unité(s) |
| `BE|gf|chefin-schreibrechte` | amont : ne-lit-aucun-fait | ses unités ne lisent aucun fait — 7 site(s), 7 unité(s) |
| `BE|master|master-aktivieren-deaktivieren` | amont : ne-lit-aucun-fait | ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `BE|master|master-compte-supprimer` | amont : ne-lit-aucun-fait | ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `BE|master|master-mitarbeiter-crud · H2|master|master-mitarbeiter-crud` | amont : ne-lit-aucun-fait | ses unités ne lisent aucun fait — 5 site(s), 3 unité(s) |
| `BE|material|material-nachbestell-radar` | amont : ne-lit-aucun-fait | ses unités ne lisent aucun fait — 4 site(s), 3 unité(s) |
| `BE|material|material-qr-scannen` | amont : ne-lit-aucun-fait | ses unités ne lisent aucun fait — 5 site(s), 5 unité(s) |
| `BE|mitarbeiter|mitarbeiter-push` | amont : ne-lit-aucun-fait | ses unités ne lisent aucun fait — 2 site(s), 1 unité(s) |
| `BE|statistiker|statistiker-mitteilungen` | amont : ne-lit-aucun-fait | ses unités ne lisent aucun fait — 2 site(s), 1 unité(s) |
| `BE|teamleiter|teamleiter-schreibrechte` | amont : ne-lit-aucun-fait | ses unités ne lisent aucun fait — 10 site(s), 10 unité(s) |
| `BE|verwaltung|verwaltung-sperrregel · H2|verwaltung|verwaltung-sperrregel` | amont : ne-lit-aucun-fait | ses unités ne lisent aucun fait — 8 site(s), 7 unité(s) |
| `BE|verwaltung|verwaltung-stamm-nouveau-mitarbeiter` | amont : ne-lit-aucun-fait | ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |
| `U|ma-dokument|mad-r4` | amont : ne-lit-aucun-fait | ses unités ne lisent aucun fait — 7 site(s), 6 unité(s) |
| `U|unterkunft-haeuser|uh-r1` | amont : ne-lit-aucun-fait | ses unités ne lisent aucun fait — 2 site(s), 2 unité(s) |

---

**Signature de Wilfrid** :

_(Tant que cette ligne est vide, `--porteB` rend « PAS ENCORE SIGNÉ ». La signature ne
tient pas la porte : une ligne motivée ferme l'ouvert, la signature l'arrête. Faire
dépendre un code de sortie d'une main humaine fabriquerait un rouge que personne ne peut
corriger.)_
