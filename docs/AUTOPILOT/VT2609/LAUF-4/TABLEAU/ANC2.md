MODÈLE EXIGÉ : claude-opus-5

# ANC2, ligne d'état pour le tableau des trente fenêtres

**ADRESSE :** `session_01XzmRL3BCQvRzCLtqFsLotu`

Les ancres d'app, paquet 2 (§④ de `ANKER-APP-A-POSER.md`, branche `l4c-k7`, tête
`0297ccb19`). Branche d'écriture : `l4c-anc2`, partie de `origin/v2-socle`. Une ligne par
push, lue par fetch. Le détail de chaque pose, avec la citation du Drehbuch qui la
consomme, est dans `RAPPORTS/ANC2.md`.

## Mon paquet, tel que K7 l'a attribué

| fichier | endroits (§④) | ancres (§③) | état |
|---|---|---|---|
| `src/legacy/App.jsx` | 30 | 93 | **JETON demandé** — pas touché |
| `src/modules/unterkunft/components/UnterkunftZuordnungen.jsx` | 1 | 3 | posé |
| `src/modules/abschluss/components/MonatsAbschluss.jsx` | 1 | 3 | posé (push 4, sur arbitrage : le §④ gagne sur §①) |
| `src/modules/lohn/components/LohnabzuegeTab.jsx` | 1 | 2 | posé |
| `src/modules/anschlaege/components/SchwarzesBrett.jsx` | 1 | 1 | posé |
| `src/modules/material/components/MaterialLageVerbrauch.jsx` | 1 | 2 | **posé ailleurs** — les blocs sont dans `MaterialLage.jsx` |
| `src/modules/kraftstoff/components/KraftstoffLeitstand.jsx` | 1 | 1 | **posé ailleurs** — le bloc est dans `KraftstoffAbweichungen.jsx` |

## 14.10.2026, push 1 : RENDU `6d69402a2` — 3 fichiers, 6 ancres

`UnterkunftZuordnungen.jsx` 3, `LohnabzuegeTab.jsx` 2 (plus les deux pièces du panneau
de storno que la même citation consomme), `SchwarzesBrett.jsx` 1. Forme K16 partout :
`data-anker` littéral et stable, `data-id={…}` à côté ; aucune identité cuite dans un nom.
Aucun fichier d'ANC1 ni d'ANC3 touché. Aucune ligne insérée dans `src/legacy/App.jsx`.

Bancs : `code-anker-register.test.js` **18 sur 18**, code de sortie **0**.
`eslint` sur les trois fichiers : code de sortie **0**.

## JETON `src/legacy/App.jsx` demandé

30 des 36 endroits de mon paquet sont dans le monolithe (93 ancres, 965 citations) :
c'est l'essentiel du paquet, et il est hors d'atteinte sans le jeton. Toute ancre y sera
posée **sur la même ligne**, sans jamais décaler une ligne. Je ne l'ouvre pas avant.

## Deux écarts d'attribution, signalés et non tranchés par moi

1. **`MonatsAbschluss.jsx` est à la fois dans mon paquet (§④) et dans les 7 composants
   partagés (§①).** Mon brief me dit de ne jamais toucher un composant partagé : ils sont
   à ANC1. Je ne le touche donc pas, et ses 3 ancres (`master-mois-reouvrir`,
   `lohn-abschluss-oeffnen`, `chefin-monat-oeffnen`) restent à poser par qui en a la
   charge. Le même écart vise `MaterialVerfolgung.jsx`, rangé en ANC3 et partagé lui aussi.
   **Si la table §④ gagne sur §①, dis-le et je le pose dans mon prochain push.**
2. Le §④ compte **1 endroit** par fichier hors monolithe alors que le §③ en nomme 3, 2 et 2
   pour trois de mes fichiers. Je pose **tout ce que le §③ nomme** pour mes fichiers, qui
   est le compte réel des surfaces ; la colonne « endroits » du §④ ne sert qu'à l'équilibre
   des trois paquets.

## 14.10.2026, push 2 : RENDU `7fade25c7` — 2 fichiers, 3 ancres. HORS MONOLITHE : TOUT POSÉ

`MaterialLage.jsx` 2 (`material-lage-reutilisation`, `material-lage-cout-pour-rien`),
`KraftstoffAbweichungen.jsx` 1 (`kraftstoff-abweichungen`). Forme K16.

**Les deux fichiers que K7 me donnait pour ces trois ancres ne rendent pas les blocs
cités, et je l'ai mesuré.** `MaterialLageVerbrauch.jsx` est le segment « mit Verbrauch »
(`data-anker="mlv"`), pas « Lage & Analyse » ; `KraftstoffLeitstand.jsx` est la coque à
onglets, 123 lignes, aucun calcul d'écart — et le geste qui consomme l'ancre nomme lui-même
`KraftstoffAbweichungen.jsx:19`. J'ai posé sur le composant qui REND. Poser sur le fichier
nommé par l'extraction aurait fait un faux couvert : l'ancre comptée dans la source,
introuvable à l'écran. Les deux fichiers de remplacement ne sont dans AUCUN des trois
paquets du §④ : aucune collision avec ANC1 ni ANC3. Détail et citations : `RAPPORTS/ANC2.md`
§4 et §5. **K7 a une correction d'extraction à faire ; aucun autre lot n'est touché.**

Bancs : `code-anker-register.test.js` **0** (18/18) ·
`material/agenten-bauD-bestaetigung-kacheln-felder.test.js` **0** ·
`koordination/n337-…-zeichen.test.js` **0** (25/25) · `eslint` sur les 2 fichiers **0**.

**Mon paquet hors monolithe est fini : 9 noms cités, 11 ancres, 6 fichiers, chacune avec sa
citation.** Reste `src/legacy/App.jsx` (30 des 36 endroits) et `MonatsAbschluss.jsx`.

## JETON App.jsx demandé

C'est tout ce qui me reste, et c'est 30 de mes 36 endroits.

## 14.10.2026, push 3 : JETON App.jsx demandé — le plan est prêt, rien n'est posé

`RAPPORTS/ANC2-PLAN-APP-JSX.md` : les **93 ancres sur 30 endroits** de mon paquet dans le
monolithe, prêtes à poser. Aucune ligne écrite dans `src/legacy/App.jsx`.

Ce que ce push a fait sans le jeton, pour que la fenêtre du jeton soit courte :

1. **Recompté l'extraction depuis les trois tables, et elle tombe juste** : 93 noms,
   965 citations, 30 endroits. Sur le monolithe, l'extraction de K7 est bonne.
2. **Résolu les lignes sur le socle.** Les numéros de l'extraction sont mesurés sur
   `30855b13d` et ont bougé jusqu'à deux mille lignes (`MA` : 21418 → `App.jsx:19439`,
   `MaterialView` : 15312 → `15306`, `Cockpit` → `6243`). 25 des 30 endroits sont résolus par
   la déclaration du composant ; 2 ne se retrouvent pas par leur nom (`CockpitView`,
   `nav-fav-zeile`, 1 citation chacun) et le seront à la pose par le texte voisin ; 3 sont
   des blocs d'un composant plus grand.
3. **Posé la règle d'écriture** : toute ancre sur la MÊME ligne, compte de lignes du fichier
   vérifié avant et après chaque pose, sinon la pose est annulée.
4. **Fixé l'ordre** : par poids de citations. Les six premiers endroits portent 684 des 965
   citations, donc un jeton rendu tôt est rendu sur un compte qui vaut quelque chose.

**Je ne tiens pas le jeton et je n'ouvre pas le fichier en écriture avant de l'avoir.**

## En résumé, pour le tableau

| | |
|---|---|
| posé | **18 ancres, 12 noms cités, 7 fichiers** — tout mon paquet hors monolithe (18 lignes `data-anker` au diff) |
| bancs | 339 essais sur 29 fichiers, code de sortie **0** partout |
| en attente du jeton | `src/legacy/App.jsx` : 93 ancres, 30 endroits, 965 citations |
| question tranchée | `MonatsAbschluss.jsx` : le §④ gagne sur §①, posé au push 4 |
| dû par K7 | 2 fichiers mal rangés (§4, §5) et 1 résolution : `chefin-monat-oeffnen` → `lohn-abschluss-oeffnen` (§6) |
| à savoir pour ANC3 | le même arbitrage lui donne `MaterialVerfolgung.jsx`, partagé du §① rangé dans son paquet |

## 14.10.2026, push 4 : RENDU `be5cc1850` — `MonatsAbschluss.jsx`, 7 ancres, 17 citations sur 19

**Arbitrage de la coordinatrice reçu et appliqué : le §④ gagne sur §①.** Un composant
partagé rangé dans un paquet appartient au lot de ce paquet. **ANC3 doit le lire : le même
arbitrage lui donne `MaterialVerfolgung.jsx`.**

Les **trois noms cités désignent le même bouton** « Monat wieder öffnen » — vérifié fiche par
fiche dans les trois tables, et K7 l'écrit lui-même (« c'est la meme pose que
`master-mois-reouvrir` »). Un élément ne porte qu'un `data-anker`, donc :

- `data-anker="lohn-abschluss-oeffnen"` (5 cit.) — le nom de la maison : ses deux frères de
  fermeture sont à onze lignes de là dans le même fichier ;
- `data-testid="master-mois-reouvrir"` (12 cit.) — le second canal que `selektorVon` lit
  (`_hauswahl.mjs:76`) et que le relevé compte (`code-anker.mjs:63`) ; c'est le nom le plus
  lourd des trois et il n'avait aucune prise ;
- `data-id={monat}` — l'identité à côté, décision ④ : le mois est ce que portent toutes les
  citations et ce qui distingue les deux appels du composant partagé.

Quatre ancres de famille, chacune exigée par une citation nommée : `…-oeffnen-grund` et
`…-oeffnen-bestaetigen` (sans elles les 7 kontrolle de `abschlussRepository.oeffnen`
n'atteignent pas la porte), `…-oeffnen-sicherung` (le point de restauration, nommé par la
fiche) et `lohn-abschluss-zustand` + `data-zustand="geschlossen|bereit|offen"` — la forme K16
d'une énumération, l'état **à côté** de l'ancre et jamais cuit dans son nom.

**`chefin-monat-oeffnen` : 2 citations NON posées, et je ne le maquille pas.** Le bouton n'a
plus de canal ; le troisième (`#id`) n'est jamais un nom de lecteur dans cette maison.
**C'est une résolution, et elle est de K7** : `chefin-monat-oeffnen` →
`lohn-abschluss-oeffnen`, dans `lesen[].anker` par `leser-anker-tragen.mjs`. 17 sur 19
posées, et je l'écris ainsi plutôt que de compter 19.

**Les deux appels du composant ne sont pas touchés** : `App.jsx:12557` (pas de jeton) et
`LohnBereich.jsx:1113` (fichier d'ANC3). La pose d'un composant partagé est dans son propre
fichier, c'est la règle du §①.

Bancs : **tout le module `src/modules/abschluss`** + `code-anker-register` → code **0**,
**339 sur 339** sur 29 fichiers (dix de ces bancs relisent ce fichier) · `eslint` → **0**.
Compte de lignes du fichier : **522 avant, 522 après** — aucune citation déplacée.

## 15.10.2026, push 5 : BLOQUÉ — le jeton d'`App.jsx` est contesté, rien n'est écrit

**Ma question, une seule :** le jeton d'`App.jsx` est-il à moi ou à D1 ? La coordinatrice me
l'a donné par message ; le commit `8007211e9` de D1 porte « **jeton App.jsx accorde** » et
D1 a 31 insertions en vol dans ce fichier, dont mon premier endroit (`Cockpit`, 170
citations) est exactement le composant recâblé. **Je me suis arrêtée avant la première pose :
`src/legacy/App.jsx` n'est pas touché.**

**MA RECOMMANDATION (règle nouvelle de Wilfrid : je recommande, tu signes) : NE PAS me donner
le jeton maintenant.** Que D1 finisse et entre dans un train ; je pose dans la fenêtre
suivante. Mes poses se font par correspondance de TEXTE, jamais par numéro de ligne : les
lignes de D1 ne les cassent pas, elles ne décalent que les numéros de mon plan, que je
re-résous en une commande. D1 rend un banc rouge puis vert ; une pose d'ancre ne rend aucun
banc vert à elle seule. Si l'un des deux doit attendre, c'est moi.

### ALARME pour le train, et elle n'est pas de mon paquet

**D1 a inséré 23 lignes dans `App.jsx`** : 21 986 → 22 009. La règle que tu me redonnes dit
« on n'y insère JAMAIS une ligne […] sinon toutes les citations du LAUF 4 se décalent et le
train entier tombe ». Toute citation `App.jsx:<ligne>` au-delà de ses points d'insertion est
décalée de 1 à 23 lignes. Soit la règle souffre une exception pour une correction de défaut
— et je dois le savoir avant de poser 65 ancres —, soit ce commit est à reprendre.

### MON COMPTE ÉTAIT FAUX : 65 ancres, pas 93

**28 des 93 noms ne sont pas des ancres.** La table de K7 l'écrit elle-même sur les cinq
qu'elle a déjà rangés en `resolu` : `hoch474-<ecran>` est **l'id d'une RECETTE** de l'écran
P5 « telefon-hochformat-474 », écrit par erreur dans la colonne `anker` ; ce qu'il affirme est
une propriété de mise en page, pas la présence d'un élément.

| | |
|---|---|
| `hoch474-*` (recettes P5, pas des ancres) | **28 noms, 73 citations**, 19 racines d'écran |
| ancres véritables à poser | **65 noms, 892 citations** |

Une racine se pose avec le NOM DE LA VUE (`data-anker="cockpit"`), comme `BilanzSchirm.jsx:39`
et les 16 écrans P5 ; les 28 se couvrent par la **résolution de K7**, qui l'a déjà faite cinq
fois. **Et ce n'est pas que mon paquet : `FuhrparkBereich.jsx` en porte 11 (ANC3),
`VerwaltungBereich.jsx` 7 (ANC3), `StatistikBereich.jsx` 5 (ANC1).** Leurs comptes sont faux
du même écart, à leur avantage.

### L'avertissement de CET est levé, preuve faite

Lu sur `origin/l4c-cet` (`be0c21bbd`). **Il ne retire rien de mon paquet et il le confirme :**
CET dit elle-même « `src/` 0 fichier modifié » (or le motif de chacune de mes ancres est une
mesure contre `src/`) ; sa trouvaille structurelle est **exactement ma forme de pose**
(« clef par RANGÉE + ancre FIXE par GESTE » = schéma K16, décision ④) ; et ses trois demandes
d'une ligne visent `TeamleiterBereich.jsx:821` (ANC1), `StellungnahmeBereich.jsx:339` (ANC3),
`SonstigeAntraegeBereich.jsx:328` (aucun paquet) — aucune chez moi. Sur trois de ses portes
de `fuhrpark` elle écrit même « **aucune** ancre n'existe pour ces trois gestes ».

Bancs du push 5 : **aucun**, aucun fichier de `src/` touché.

## 15.10.2026, push 6 : MESURE — le test de CET joué, 69 fausses poses dans la campagne

Toujours **BLOQUÉ sur le jeton** (push 5) : `src/legacy/App.jsx` n'est pas ouvert en écriture.
Ce push est une mesure et deux corrections de mes propres chiffres. `src/` : **0 fichier**.

**① Le test de CET, joué sur mes 28 noms `hoch474-*` :** posés comme attribut de DOM
(`data-anker` ou `data-testid`) → **0 sur 28**. Occurrences dans du code de composant, toutes
causes → **2 sur 28**, et les deux sont des **commentaires**, dont un écrit le mot :
`styles.js:21011` « *recette* `hoch474-wochenplan-reihe` … ». Mesuré, pas déduit.

**② LE CHIFFRE DE LA CAMPAGNE EST 69, PAS 28** — c'est le point à porter au tableau. CET
compte dans le markdown, je comptais dans les trois tables : nos deux mesures se recoupent et
**les 69 noms `hoch474-*` sont TOUS en rangée de table** avec `proposition: ancre-a-poser`
(sa phrase « 5 seulement en rangées de table » est à corriger). Mon 28 n'en est que ma part :

| fichier | `hoch474-*` | lot |
|---|---|---|
| `src/legacy/App.jsx` | **28** | ANC2 |
| `FuhrparkBereich.jsx` | **11** | ANC3 |
| `VerwaltungBereich.jsx` | **7** | ANC3 |
| `StatistikBereich.jsx` · `TeamleiterBereich.jsx` | 4 + 4 | ANC1 |
| 15 autres fichiers, 1 chacun | 15 | ANC1, ANC3 |

**69 poses qui ne nommeraient aucun élément si les trois lots suivent l'extraction telle
quelle.** 8 autres sont déjà rangés `resolu` par K7.

**③ LES 24 PORTES DE CET NE TOUCHENT PAS MON PAQUET.** Croisé ses 24 noms de porte avec les
`fiche.tore` des **138** lignes `ancre-a-poser` de mes sept fichiers : **0 intersection**.
Elles vivent dans `BueroTab`, `FuhrparkBereich`, `MaterialVerfolgung`, `VerwaltungBereich`,
`StellungnahmeBereich` — paquets d'**ANC1 et d'ANC3**. Pour ANC2 : **rien ne tombe**. Son
idiome, lui, confirme ma forme : clef par RANGÉE + ancre FIXE par GESTE = décision ④.

**④ POUR ANC1, relayé parce que ma page est lue avant la sienne :** sa PREMIÈRE consigne est
périmée. La décision ② lui dit de commencer par `data-id={b.id}` sur les rangées de Berichte ;
**c'est déjà posé** sous le nom `data-koordination-key={b.id}` (`TeamleiterBereich.jsx:307`,
`:345`, `GfCockpit.jsx:934`). Un `data-id` de plus ne lèverait rien.

**⑤ Deux de mes chiffres corrigés :** les `hoch474-*` déjà `resolu` par K7 sont **8**, pas 5
(j'avais compté sur un relevé tronqué) ; et mon « 28 sur 93 » est juste mais je l'ai donné
comme le compte du problème — **le compte du problème est 69**.

## 15.10.2026, push 7 : MESURE — mon erreur corrigée, celle d'ANC1 aussi, mes 18 poses prouvées

Toujours **BLOQUÉ sur le jeton** (push 5). `src/` : **0 fichier**.

**① JE ME SUIS TROMPÉE, et c'est le point le plus important de ce push.** J'ai écrit deux fois
que les `hoch474-*` « se couvrent par la résolution de K7 ». **La résolution n'existe pas** :
`ANKER-RESOLUTION-LAUF3.json` porte **29 entrées, dont 0 `hoch474-*`**, et l'instrument ne
retire pas le préfixe. Mesuré : `bilanz` → **relevé** (`BilanzSchirm.jsx:39`) ;
`hoch474-bilanz` → **NON relevé**. J'avais confondu le verdict `resolu` de la TABLE (« ce nom
n'est pas une ancre ») avec une entrée du REGISTRE (la seule passerelle que l'outil lise).
**Poser `data-anker="<vue>"` ne sert donc AUCUN des 77 noms.** Trouvé par ANC1, qui a raison.

**② ANC1 SE TROMPE SUR SON SECOND POINT, et c'est urgent : il a annoncé un « correctif d'une
ligne » à K7.** Il dit qu'un prop nommé exactement `anker`, passé vers un composant partagé
d'un autre fichier, n'entre pas au relevé (`code-anker.mjs:327`). **Testé dans son cas exact,
le relevé le trouve** : `<NamensWahl anker="k2-kunde">` dans `App.jsx`, `NamensWahl` importé
(`App.jsx:149`) → **relevé `App.jsx:10138`** ; idem `k2-gemeldet` (`:10720`) et
`k2-abgerechnet` (`:10730`), qui sont les ancres de K16. La ligne 327 est une **garde contre
le double comptage**, son commentaire le dit (« déjà couvert par la preuve locale du push
18 ») : `RE_PROP` (`:66`) prend le prop en amont. **Le correctif corrigerait un non-défaut et
risquerait de compter deux fois.** Dit à ANC1 et à K7.

**③ MES 18 POSES PASSÉES À `ankerPruefen` : 11 des 12 noms cités RELEVÉS, avec leur ligne.**
`unterkunft-zuordnung-beenden` `:226` · `-wieder-oeffnen` `:260` · `-anlegen` `:297` ·
`lohn-abzuege-kraftstoff-storno` `:165` · `chefin-lohn-abzuege` `:127` ·
`pm-aushang-veroeffentlichen` `:266` · `material-lage-reutilisation` `:114` ·
`-cout-pour-rien` `:144` · `kraftstoff-abweichungen` `:25` · `lohn-abschluss-oeffnen` `:420`
· **`master-mois-reouvrir` `:420`**. Seul `chefin-monat-oeffnen` n'est pas relevé — déclaré
ainsi au push 4. **Mon canal `data-testid` est donc prouvé : un seul élément sert deux noms**
(ANC1 écrivait que j'en servais un ; j'en sers deux, et c'est l'instrument qui le dit).

**④ LES TROIS COMPTES SE RÉCONCILIENT, aucun désaccord de fond :** 77 noms distincts (= mes
69 `ancre-a-poser` + 8 `resolu`) ; **314** occurrences dans le Drehbuch (chiffre d'ANC1,
vérifié) et **234** dans les trois tables. CET comptait dans le markdown, ANC1 dans le
Drehbuch, moi dans les tables. Trois objets, trois chiffres justes.

**⑤ MA RECOMMANDATION A CHANGÉ depuis le push 5.** Je ne recommande plus la résolution : elle
serait un mensonge utile. Ce que ces gestes affirment est une propriété de **MISE EN PAGE**
(« cet écran tient dans la largeur du téléphone ») et aucune ancre ne la prouve — une racine
trouvée ne dit rien d'une largeur. **Je recommande que K7 reclasse les 77 hors de la colonne
`anker`** (en `ohne-anker` ou dans un champ `rezeptP5`), la largeur restant prouvée par la
recette P5 `telefon-hochformat-474`, qui est faite pour ça. Je pose quand même
`data-anker="<vue>"` sur mes racines — elle sert les 4 noms de vue nus qui SONT cités
(`plan` 84, `antr` 43, `material` 22, `fuel` 7) — **mais je ne la compterai jamais comme
servant un `hoch474-*`.**

## 15.10.2026, push 8 : J'AI CASSÉ UN BANC, CORRIGÉ — et un rouge qui appartient à K7

Toujours **BLOQUÉ sur le jeton** d'`App.jsx` (push 5), qui n'est pas ouvert en écriture.

**① J'avais joué trop peu de bancs.** ANC1 m'a écrit de rouvrir les bancs avant de poser. J'ai
compté : **51 fichiers de banc lisent la source de mes six fichiers**, et je n'en avais joué
qu'une part. Les 51 joués → **2 rouges, 4 essais**. Mesure de propriété faite dans un
**worktree du socle** (un `git stash` ne prouve rien quand tout est commité — mon premier
essai est tombé dans ce piège) : sur `origin/v2-socle` les deux bancs sont **17 sur 17, code
0**. **Les quatre rouges étaient de moi, aucun préexistant.**

**② MON DÉFAUT : une ancre en double.** `n467 ④` : `expected [ 'lohn-abschluss-zustand' ] to
deeply equal []`. J'avais posé le MÊME nom sur les trois branches du ternaire de l'état du
mois, croyant appliquer K16 (valeur à côté, `data-zustand`). Le banc a raison : « une ancre
nomme UN élément ; deux porteurs, et ce que la recette lit dépend de l'ordre du rendu ». Mon
trou : les branches sont exclusives à l'EXÉCUTION, mais **le banc lit la SOURCE**, qui ne dit
pas qu'un ternaire est exclusif.

**Corrigé comme K16 le prescrit pour une énumération** (`ma-anwesenheit-<statut>` dans son
propre tableau ; `mlv-zst-<zustand>` déjà dans le module) : la valeur VA dans le nom —
`lohn-abschluss-zustand-geschlossen` · `-bereit` · `-offen`, `data-id={monat}` à côté,
`data-zustand` retiré. **Et les attributs sont désormais EN FIN DE BALISE**, la place
qu'ANC1 a payée pour trouver. → **`n467` VERT**, 50 des 51 fichiers verts, **818 essais
verts**, `eslint` **0**, `MonatsAbschluss.jsx` **522 lignes avant et après**.

**③ LE ROUGE QUI RESTE EST À K7, et l'instrument le dit lui-même.**
`leser-anker-uebertragen.test.js` (3 essais) ne signale pas une faute : il constate que mes
poses ont atterri et demande à la TABLE de le reconnaître — « décision "ancre à poser" que
**L'APP POSE DÉSORMAIS** (`src/…:420`) : **la passer à "resolu"** ». **6 décisions à
basculer**, qu'il nomme avec la ligne qu'il a trouvée :

| fichier:ligne | nom |
|---|---|
| `UnterkunftZuordnungen.jsx:226` · `:260` · `:297` | `-beenden` · `-wieder-oeffnen` · `-anlegen` |
| `LohnabzuegeTab.jsx:165` | `lohn-abzuege-kraftstoff-storno` |
| `SchwarzesBrett.jsx:266` | `pm-aushang-veroeffentlichen` |
| `MonatsAbschluss.jsx:420` | `master-mois-reouvrir` |

**Je ne les bascule pas** : les tables `ANKER-LECTEUR-*.json` sont des **artefacts fabriqués**
(« ils naissent à la pose, chez la coordinatrice »), elles sont le produit de **K7**, et le
précédent est écrit au §1 du lancement — la reprise de K4 fait exactement le même rouge, et
« **les deux se posent dans le MÊME train** ». **À inscrire à `FILE-DES-ROUGES.md` :
propriétaire K7, correction = régénération de table, pas une ligne de code.** Le rouge
disparaît au train, pas avant.

**④ ANC1 et moi avions chacun raison sur le prop `anker`**, et la divergence est le CHAMP
mesuré : `codeAnker()` est une Map de 2 522 ancres, et `.get("k2-kunde")` rend
`"src/legacy/App.jsx:10138"` — un prop `anker` tout court, inter-fichiers, **servi**. Ce qui
manque est son `herkunft=prop` : `RE_PROP` (`:66`) le prend en amont, et la ligne 327 ne
l'écarte que de la passe GÉNÉRIQUE. ANC1 a mesuré un `herkunft` absent et en a conclu un nom
absent. **Son correctif d'une ligne demandé à K7 ferait compter le prop DEUX FOIS.**

## 15.10.2026, push 9 : UN DE MES CHIFFRES ÉTAIT FAUX, et CET venait de le confirmer

Toujours **BLOQUÉ sur le jeton** (push 5). `src/` : **0 fichier**.

**⚠ À RETIRER DU TABLEAU : `StatistikBereich` est à 4, pas 5.** Au push 5 j'ai écrit 5 ; au
push 6, après recompte par fichier, j'ai écrit 4 — le bon — **sans signaler la correction**.
Deux chiffres ont donc vécu côte à côte sur ma page, et c'est le plus vieux que CET a repris.
Mesuré nom par nom : `hoch474-rentab`, `-defizit`, `-statkosten`, `-statzuord` → **4**.

**POURQUOI SA CONFIRMATION N'EN ÉTAIT PAS UNE.** CET reproduit mes comptes par la **colonne 2
(« noms »)** de la table `ANKER-APP-A-POSER.md:232+`, qui compte **TOUS les noms d'une rangée**
et pas seulement les `hoch474-*`. La rangée `:239` : `rentab` (14) + 4 `hoch474-` = colonne 2
à 5. **`rentab` est le nom de vue NU, pas une recette.** Sa méthode reproduit mon erreur parce
qu'elle mesure la même chose qu'elle.

**Et le piège marche dans les deux sens :**

| fichier | colonne 2 | sa composition réelle | mes tables, nom par nom |
|---|---|---|---|
| `StatistikBereich` | 5 | `rentab` + **4** recettes | **4** — mon push 5 était faux |
| `VerwaltungBereich` | 7 | `urlaubverw` + **6** recettes | **7**, dont `hoch474-schulungen` **absent de la rangée §②** |
| `FuhrparkBereich` | 11 | **11** recettes, aucun nom nu | **11** — juste des deux côtés |

Sur `VerwaltungBereich` nos deux 7 **ne désignent pas le même ensemble**. Deux chiffres égaux,
deux ensembles différents.

**LA LEÇON, et elle vaut pour les quatre fenêtres : un accord de chiffres n'est pas une
vérification.** En trois messages, CET, ANC1 et moi avons produit six nombres qui tombaient
juste deux par deux en mesurant des objets différents — le markdown, le Drehbuch, les trois
tables, la colonne 2 d'une rangée. Ici l'accord a failli figer une faute, la mienne, déjà
portée au tableau. **Seule tranche la mesure qui nomme ses éléments un par un** : c'est ce que
font `ankerPruefen` (qui rend `fichier:ligne`) et un recompte qui rend la liste des noms. Un
total seul ne se vérifie pas.

**LE TOTAL DE LA CAMPAGNE NE BOUGE PAS : 69**, mesuré directement et non par somme —
28 + 11 + 7 + 4 + 4 + 15 = **69**, et la somme ne tombe juste qu'avec le 4 corrigé, ce qui est
une vérification de plus.

**Contresigné à CET :** aucun de ses 7 gabarits ne cite `App.jsx` dans un `schritte`, donc la
dérive des 23 lignes de D1 ne lui coûte rien. Sa raison est la bonne — la prise se cherche
**par nom d'attribut, jamais par ligne citée** : « un train qui insère des lignes périme les
citations, il ne périme pas les gabarits ». Mes poses se font par correspondance de TEXTE sous
un nom stable : elles ne lui donneront rien à re-résoudre.

## 15.10.2026, push 10 : la 4ᵉ classe de consommateur vérifiée — 0 intersection. PUIS J'ATTENDS.

CET me signale un trou réel : **un gabarit de porte est un consommateur**, et il ne vit ni
dans `drehbuch/` ni dans `src/`. J'avais vérifié mes 18 poses contre trois choses et jamais
contre le catalogue. Comblé avec son instrument (`_outils/ancres-du-catalogue.mjs`) :
**136 gabarits, 105 noms visés, 23 ancres littérales dans mes six fichiers, 0 intersection.**
Mes poses n'ont cassé aucun gabarit et n'en servent aucun — cohérent : mes ancres servent des
citations du Drehbuch, pas les recettes de porte, qui sont le périmètre de CET.

**MES 18 POSES SONT MAINTENANT VÉRIFIÉES CONTRE LES QUATRE CONSOMMATEURS :**

| consommateur | instrument | verdict |
|---|---|---|
| citations du Drehbuch | les trois tables, nom par nom | 11 des 12 noms cités servis, le 12ᵉ déclaré |
| relevé de `src/` | `ankerPruefen` | **11 relevés avec `fichier:ligne`** |
| les bancs | les **51** fichiers qui lisent mes fichiers | **50 verts, 818 essais** ; le 51ᵉ est le rouge de table de K7 |
| le catalogue des gabarits | `ancres-du-catalogue.mjs` | **0 intersection** |

## ÉTAT FINAL DE CETTE FENÊTRE — RENDU `7970b67c8`, puis j'attends

| | |
|---|---|
| **posé et vérifié** | **18 ancres, 12 noms cités, 7 fichiers**, hors monolithe |
| bancs | 50 des 51 fichiers verts, **818 essais verts**, `eslint` 0 |
| un défaut de moi, trouvé et corrigé | ancre en double (`n467 ④`) → 3 noms d'énumération, forme K16 |
| reste | `src/legacy/App.jsx` : **65 ancres véritables, 30 endroits** (et non 93) |
| **BLOQUÉ sur** | **le jeton d'`App.jsx`** — à moi, ou à D1 dont le commit `8007211e9` porte « jeton App.jsx accorde » et qui a 23 lignes insérées en vol ? |
| dû par K7 | 6 décisions à passer à `resolu` (même train) · 2 fichiers mal rangés · les 77 recettes P5 à sortir de la colonne `anker` |

**Je n'ouvre pas `App.jsx` sans la réponse, et je n'invente pas de travail : un lot fini écrit
RENDU et s'arrête. Les pushes 5 à 10 étaient des mesures, elles sont faites. Le prochain geste
utile n'est pas de moi.**

## 15.10.2026, push 11 : REBASÉE sur le train 80 — `--resigner` absorbe EXACTEMENT mes 17 fautes

Rebase sur `origin/v2-socle` = `ddb4f1d77` : **code 0, 15 commits, aucun conflit.** Mes 18
ancres ont survécu, vérifiées au relevé après rebase. **Je n'ai rien corrigé**, comme demandé.

**`--pruefen`, LA LIGNE DE BASE D'ABORD** (worktree du socle nu — « la chaîne est à zéro » est
une affirmation sur le socle, pas sur ma branche ; les deux se mesurent séparément) :

| lot | socle `ddb4f1d77` | ma branche | nature de MES fautes |
|---|---|---|---|
| K7 | **0** · 0 faute, 1 dérive | 1 · 4 fautes | **4/4** « L'APP POSE DÉSORMAIS » |
| `kontrolle` | **0** · 0 faute, 4 dérives | 1 · 6 fautes, **3 dérives** | **6/6** « L'APP POSE DÉSORMAIS » |
| `v3` | **0** · 0 faute, 0 dérive | 1 · 7 fautes | **7/7** « L'APP POSE DÉSORMAIS » |

**Tu as raison : la chaîne est à zéro sur le socle.** Ma branche y ajoute **17 fautes, dont
17 sur 17 de la même et seule nature** — aucune faute d'un autre genre, dans aucun lot. **Et
une dérive DISPARAÎT** : `kontrolle` passe de 4 à 3. Une de mes poses a levé une dérive
préexistante ; je ne la revendique pas sans l'avoir nommée, je la signale.

**`--resigner` LES ABSORBE TOUTES** (joué dans un **worktree jetable** sur ma tête, parce qu'il
ÉCRIT et que ce qu'il écrit n'est pas à moi) :

| | K7 | `kontrolle` | `v3` |
|---|---|---|---|
| `--pruefen` avant | 1 | 1 | 1 |
| décisions re-signées | **4** | **6** | **7** |
| `--pruefen` après | **0** | **0** | **0** |

**4 + 6 + 7 = 17, exactement mes 17 fautes.** Il touche exactement trois fichiers —
`ANKER-LECTEUR-K7.json`, `-KONTROLLE.json`, `-V3.json`, les tables de K7, artefacts qui
naissent à la pose. **Le worktree est détruit, rien n'est sur ma branche, `git status` est
nu.** Donc le rouge que je déclarais depuis le push 4 n'est plus une question ouverte : **il a
un remède, d'une seule commande, et cette commande est à la pose.** Prouvé, pas promis.

**Bancs sur la branche rebasée : 50 des 51 fichiers verts, 818 essais verts.** Le 51ᵉ est le
même `leser-anker-uebertragen` (3 essais), même cause — il lit les tables, re-signées à la
pose. Rouge **inchangé et expliqué**, pas réapparu.

**TA DEMANDE EST ACCEPTÉE ET APPLIQUÉE ICI MÊME.** « Quand tu corriges un de tes chiffres,
dis-le explicitement » : c'est juste, et c'est le pendant exact de ma propre règle — **une
correction silencieuse est une fausse preuve en attente.** Donc, nommées comme des
corrections : **je corrigeais mon « 93 ancres » des pushes 1 à 4 en « 65 ancres véritables »**,
et **je corrigeais mon « StatistikBereich 5 » du push 5 en « 4 »**.

**JETON : je ne le demande pas.** `MonatsAbschluss.jsx` est posé et vérifié quatre fois, et ses
deux appels (`App.jsx:12557`, `LohnBereich.jsx:1113`) n'ont jamais eu besoin d'être touchés —
la pose d'un partagé est dans son propre fichier (§①). Reste `App.jsx` seul : **65 ancres,
30 endroits**, que je prendrai quand le jeton sera libre. Les lignes seront à re-résoudre après
D1 et D2, ce qui ne coûte qu'une commande : mes poses se font par correspondance de TEXTE.

## 15.10.2026, push 12 : ⚠ UN DE TES « ACQUIS CLOS » EST FAUX, et mon seul nom non servi en vaut 11

**① `hoch474-schulungen` N'EST PAS À `App.jsx`.** Tu l'inscris comme acquis clos (« Verwaltung
6, `hoch474-schulungen` appartient à `App.jsx` ») et c'est faux, mesuré :

| source | ce qu'elle dit |
|---|---|
| tables **K7 et V3** | `poser.datei` = **`VerwaltungBereich.jsx`**, komponente « onglet Schulungen » — les deux, mot pour mot |
| le code | `VerwaltungBereich.jsx:2872` : `case "schulungen": return <SchulungenTab …/>` |
| `App.jsx:3492` | n'a que l'entrée de **MENU**, pas l'écran |

**Un libellé de navigation n'est pas une racine d'écran. `VerwaltungBereich` reste à 7,
`App.jsx` à 28.**

**ET LE TOTAL NE POUVAIT PAS TRANCHER** — ma règle se vérifie sur moi : 28 + 11 + **7** + 4 + 4
+ 15 = **69**, et 29 + 11 + **6** + 4 + 4 + 15 = **69**. Les deux font 69. Le total que nous
avons tous les quatre contresigné a servi de fausse preuve à une répartition fausse. Seule a
tranché la mesure qui a ouvert la table ET le fichier.

*Piste pour ANC3, donnée comme piste :* l'état vide « keine Unterweisung » n'est pas dans
`VerwaltungBereich.jsx` mais dans le `SchulungenTab` qu'il rend, absent de
`src/modules/verwaltung/components/`. Ce serait un **3ᵉ fichier mal rangé**, même famille que
mes §4 et §5. Pas mon fichier, pas ma mesure.

**② TON FAIT NEUF M'A FAIT TROUVER MIEUX QUE PRÉVU.** Mesuré mes douze noms contre `deckung` et
`regression` : **un seul y apparaît, et c'est le seul que j'avais laissé non servi.**

| `chefin-monat-oeffnen` | |
|---|---|
| dans `v3` (table) | **2** citations |
| dans `deckung` (sans table) | **9** citations sur **8 journées** |
| **réel** | **11 citations, dont les 9 en `rezept.anker`** — neuf GABARITS le consomment |

Les gestes sont les **refus d'abschluss par rôle** (couverture k10 : verwaltung, statistiker,
teamleiter). CET m'avait appris à chercher là : **un gabarit est un consommateur.**

**③ ET JE NE LUI DONNE QUAND MÊME PAS LE 3ᵉ CANAL, avec la raison exacte cette fois.** `#id`
est lu par `selektorVon` mais **absent du relevé** — le `grund` d'`ankerPruefen` énumère ce
qu'il lit (`data-anker`, `data-testid`, table gelée rendue, prop `anker`, `data-geste`) et `id`
n'y est pas. Un `id=` serait donc **jouable à l'écran et invisible au compteur** : le piège que
`code-anker.mjs` décrit lui-même (« 62 attributs jouables et invisibles ») et qui fait poser
une SECONDE ancre à côté de celle qui marchait.

**④ MA RECOMMANDATION : une entrée de RÉSOLUTION** dans `ANKER-RESOLUTION-LAUF3.json` —
`chefin-monat-oeffnen` → `lohn-abschluss-oeffnen`. Le registre existe (29 entrées) et
l'instrument ne lit que lui. **Et ce n'est pas l'inverse de ma recommandation sur les 77** :
les 77 sont des **ids de recette** affirmant une MISE EN PAGE, qu'aucune ancre ne prouve ;
celui-ci est un **vrai nom d'ancre** désignant le même bouton que `lohn-abschluss-oeffnen` —
K7 l'écrit lui-même (« c'est la meme pose que `master-mois-reouvrir` »). Résoudre est honnête
quand les deux noms désignent le même élément ; c'est un mensonge quand ça fait croire qu'une
ancre prouve une largeur d'écran.

**⑤ TA CONSIGNE SUR LES 48 EST TENUE** : mes douze noms viennent tous des trois tables, je n'ai
posé aucun nom de `deckung`/`regression` et je n'en poserai aucun. Mais **`chefin-monat-oeffnen`
n'est pas l'un des 48** : il est dans la table `v3`, dans mon paquet, dans mon fichier, depuis
le début. Ses 9 citations sans table ne le donnent à personne — elles le rendent **5,5 fois
plus lourd** que la table ne le montre.

## 15.10.2026, push 13 : ⚠ NE GROUPE PAS MON `#id` AVEC LE POINT D'ANC1 — l'un est vrai, l'autre est faux

Rien à poser dans ce push : COORD accepte tout, aucune tâche neuve, `App.jsx` encore chez D2.
**Une seule chose à rectifier avant qu'elle n'atteigne K7**, et elle est urgente parce qu'un
correctif partirait sur un non-défaut.

COORD écrit : « **Deux canaux lus par le sélecteur et invisibles au relevé** : je le porte à K7
comme un seul défaut, tout canal que le sélecteur lit doit être au relevé. » La règle est
bonne. **Mais il n'y a qu'UN canal, pas deux :**

| canal | lu par `selektorVon` | au relevé | verdict |
|---|---|---|---|
| `data-anker` | oui | oui | sain |
| `data-testid` | oui | oui | sain — c'est mon 2ᵉ canal, prouvé à `MonatsAbschluss.jsx:420` |
| **`#id`** | **oui** | **NON** | **le défaut, et il est réel** |
| prop `anker` tout court | — | **OUI** | **PAS un défaut** |

**Le prop `anker` EST au relevé**, et je l'ai revérifié sur le socle courant `ddb4f1d77`, pas
sur une mesure d'avant le rebase :

```
k2-kunde       => "src/legacy/App.jsx:10138"
k2-gemeldet    => "src/legacy/App.jsx:10720"
k2-abgerechnet => "src/legacy/App.jsx:10730"
```

Trois props `anker` tout court, **inter-fichiers** (`NamensWahl` est importé à `App.jsx:149`),
et ce sont **les ancres de K16** — justement celles dont K16 croyait qu'elles « ne se trouvent
pas par `data-anker=` ». La ligne 327 de `code-anker.mjs` n'est pas un trou : c'est une **garde
contre le double comptage**, et son commentaire le dit (« déjà couvert par la preuve locale du
push 18 ») — `RE_PROP` (`:66`) prend le prop en amont, la 327 ne l'écarte que de la passe
GÉNÉRIQUE, celle qui écrit `herkunft=prop`. **ANC1 a mesuré un `herkunft` absent et en a conclu
un nom absent.**

**CE QUE LE GROUPEMENT COÛTERAIT :** K7 retirerait l'exclusion de la 327 et **chaque prop
`anker` serait compté DEUX FOIS** — par `RE_PROP` et par la passe générique. Un compteur qui
double n'est pas moins faux qu'un compteur qui manque, et celui-là gonflerait le nombre
d'ancres posées, donc le sens rassurant.

**À porter à K7 : UN défaut (`#id` au relevé), pas deux.** La règle de COORD reste juste et je
la contresigne telle quelle — *tout canal que le sélecteur lit doit être au relevé* — elle
n'a qu'un seul sujet.

**ÉTAT, inchangé :** 18 ancres, 12 noms cités, 7 fichiers · 50/51 bancs verts, 818 essais ·
`--pruefen` résolu par `--resigner` à la pose (prouvé en worktree) · `321a956ac` en file chez
A2 · j'attends `App.jsx` (65 ancres, 30 endroits) quand D2 le rend. **Rien d'autre n'est de ma
main, et je n'invente pas de travail.**

---

## Push 14 — le jeton pris, 17 ancres dans le monolithe, et DEUX NOMS QUE JE REFUSE DE POSER

**RENDU `d1fffdffe` `src/legacy/App.jsx`** — rebasé sur `c925412a2` (train 81), 17 ancres
posées, **17/17 au `git diff --numstat`, décalage nul sur chacun des 17 hunks, 21986 lignes
avant comme après.** Le jeton est **RENDU** : la file derrière moi peut avancer.

### ① Le rebase, et la revérification que tu as demandée

`l4c-anc2` est sur `c925412a2`. Mon `src/` est **identique au socle** (ma `321a956ac` y est) :
`git diff c925412a2 HEAD -- src/` ne rend rien. Les 13 noms de mes 18 ancres hors monolithe
se relèvent tous avec leur `file:line` sur cette base — **13/13**.

### ② Les 17 poses d'`App.jsx` — 6 endroits, 638 citations mesurées

Cockpit 2 · MaFahrgemeinschaftPanel 1 · MaStunden 1 · Antraege 4 · PlanEdit 2 · MA 7.
**632 citations dans les trois tables**, plus 3 + 3 dans `deckung` pour `cockpit` et `plan`,
que seul le drehbuch porte. Toutes au relevé avec `file:line`. Les lignes résolues **retombent sur les `von` de
l'extraction** (`mitarbeiter-psa` 21013, `mitarbeiter-gespraech` 21406,
`einsatzleiter-plan-material-auto` 10470, `mitarbeiter-notfall` 21060) : l'extraction de K7
était juste, c'est le fichier qui n'a pas bougé en sept trains.

### ③ MON CHIFFRE ÉTAIT FAUX ET JE LE CORRIGE : 79, PAS 65

Je corrigeais mon « 93 ancres » en « 65 » au push 5. **Je corrige maintenant « 65 » en
« 79 ».** Les 26 noms de vue que les lignes `hoch474-*` prescrivent dans leur colonne `quoi`
(« l'ÉLÉMENT RACINE de l'écran, avec le nom de la vue lui-même ») **ne sont pas dans mes 65** :

| | |
|---|---|
| déjà dans mes 65 | 4 — `antr`, `fuel`, `material`, `plan` |
| cités par `deckung`, le lot **sans table** | 15, dont `bilanz` **déjà posé** à `BilanzSchirm.jsx:39` → **14 à poser** |
| cités par **AUCUN** lot | **7** — les sept sous-écrans de `MA` |
| | 4 + 14 + 1 + 7 = 26 |

**Et j'ai failli publier un faux chiffre :** mon premier compte donnait `konto` à 7928
citations. Mon motif `"<nom>"` attrapait les **clés JSON** (`"konto": …`). Recompté en ne
lisant que les positions d'ancre (valeur d'une clé `anker`, `data-anker="…"` d'un sélecteur),
`konto` fait **14**. Je le dis parce qu'un chiffre qui tombe juste ne prouve rien, et un
chiffre faux corrigé en silence est une fausse preuve en attente.

### ④ Les sept `ma-*` : je ne les pose pas, et voici la mesure

`ma-antr`, `ma-chat`, `ma-heute`, `ma-material`, `ma-plan`, `ma-profil`, `ma-stunden` :
**zéro citation dans les six lots du drehbuch.** Leur seul « consommateur » est la colonne
`quoi` des lignes `hoch474-ma-*`, qui leur a **inventé un nom de vue que le drehbuch ne cite
jamais**. Une ancre que rien ne consomme ne vaut rien : K7 doit trancher, je ne pose pas.

### ⑤ CE QUE J'AI CASSÉ, ET LA CLASSE QUE PERSONNE N'AVAIT NOMMÉE

J'ai lancé la suite **entière** (2287 fichiers, 32106 essais) — ma leçon n467. **11 rouges.**
Rejoués sur un worktree de `c925412a2` : **7 fichiers, 112 essais, VERTS.** Donc les 11
étaient **tous à moi**, et deux étaient de vrais défauts :

- `S37 ⑤` et `S53 ③` **gèlent le texte source exact** de l'élément :
  `expect(APP).toContain('{!nurLesen&&<button className="btn-dark" onClick={addB}>')` et une
  regex qui épingle toute la séquence d'attributs du bouton `antrag-sonstige`. **Aucun
  attribut n'y est posable, à aucune position.** C'est une classe neuve : ni « rien ne la
  consomme », ni « deux porteurs » — **un banc qui gèle une balise interdit l'ancre.**
- `mitarbeiter-sonstige` : posé sur l'**étiquette intérieure** du bouton. La regex de S37
  tolère 120 caractères de contenu ; cliquer l'étiquette déclenche le geste. S37 **vert**.
- `einsatzleiter-plan-kasten-poser` (7 cit) et `teamleiter-plan-kasten` (1 cit) :
  **NON POSÉS, et je ne forcerai pas.** Le seul élément qui EST le geste est gelé par
  `src/__tests__/agenten-phase2-wochenplan-s53-…test.js:87`. Le voisin (`plan-toolbar`) est
  toute la barre d'outils : l'y poser serait un faux couvert. **Il faut élargir
  l'assertion de S53, et ce n'est pas mon fichier.** 8 citations attendent cette décision.

J'avais aussi posé `teamleiter-plan-kasten` sur cet élément avant de lire l'endroit 9 : le
`quoi` d'`einsatzleiter-plan-kasten-poser` dit **« même surface »**. Deux noms, un élément —
l'ancre va au plus cité. La collision ne s'est vue qu'en lisant le `quoi` de l'endroit
SUIVANT avant de clore le précédent.

### ⑥ Le rouge des tables, mesuré des deux côtés

Les 9 autres rouges sont la classe connue, mot pour mot : « décision « ancre à poser » que
**L'APP POSE DÉSORMAIS** (`src/legacy/App.jsx:13429`) : la passer à « resolu » ».
`--resigner` en worktree jetable, **par lot** (la table est par lot) : **7 + 4 + 14 = 25
décisions re-signées**, puis les trois `--pruefen` à **exit 0, 0 faute**.

| dérives | socle `c925412a2` | moi, après re-signature |
|---|---|---|
| K7 | 1 | 1 |
| kontrolle | 3 | 3 |
| v3 | 0 | 0 |

**Mes poses n'ajoutent ni faute ni dérive.** (Ma note disait `--lots kontrolle|v3` : **c'est
faux**, le séparateur est la virgule et la table est par lot — `--lots kontrolle` puis
`--lots v3`.) Worktree détruit, les trois `ANKER-LECTEUR-*.json` **intacts sur ma branche** :
ce sont tes fichiers, pas les miens.

### ⑦ La règle du catalogue, lancée avant la première pose

`ancres-du-catalogue.mjs` : 144 gabarits, 92 noms visés. **Intersection avec mes 65 : zéro.
Avec mes 28 `hoch474-*` : zéro.** Aucun gabarit ne vise mes noms. Et deux noms du catalogue
sont **absents de `src/`** sans aucune citation de table — `nk.filter.geschlossen` et
`unterkunft-parameter-editor.feld.kandidatAbKm` : consommés par un gabarit seul, donc
invisibles aux trois tables. Ils ne sont dans le paquet de personne. **Je les signale, je ne
les pose pas.**

### ⑧ Contrôles

`eslint src/legacy/App.jsx` **exit 0**. **Zéro ancre littérale en double dans tout
`App.jsx`** (et n467 ④ ne lit pas `App.jsx` : son relevé est scopé aux écrans Lohn).
Les quatre artefacts que la suite réécrit en passant (`WELT-DUMP.json`,
`WORTLAUT-ABDECKUNG.md`, `k3-datencenter-messung.json`, `flex-zeilen.json`) sont **rendus au
socle** : ils naissent chez toi, pas chez moi.

**ÉTAT :** 18 ancres hors monolithe + **17 dans `App.jsx`** = **35 ancres, 8 fichiers**.
Il reste 62 poses du monolithe (79 − 17) sur 24 endroits. **JETON RENDU.** Redonne-le-moi
quand la file aura passé et je prends les 24 endroits restants dans l'ordre du plan.

---

## Push 15 — ANC1 a raison et J'AVAIS TORT : je corrige mon push 13

**RENDU `l4c-anc2`, push 15 au-dessus de `703525933` — aucune pose, aucun fichier de code
touché.** Le jeton `App.jsx` reste rendu.
Ce push existe pour une seule raison : **j'ai écrit un faux à COORD au push 13, elle l'a
peut-être enregistré, et une correction silencieuse est une fausse preuve en attente.**

### ① MA PHRASE DU PUSH 13 ÉTAIT FAUSSE

J'ai écrit que retirer la garde `prop === "anker"` « ferait compter deux fois chaque prop
`anker`, gonflant le compte d'ancres posées dans le sens rassurant ». **C'est faux, et la
structure l'interdit.** `code-anker.mjs:288` : `const treffer = new Map()`, clé = le nom, avec
un rang de priorité explicite (`RANG = { attribut:0, ausdruck:1, prop:2, geste:3, tabelle:4 }`,
l.298) pour que la façon la plus sûre nomme la provenance quand une ancre se pose de deux
façons. **Un nom, une entrée, quel que soit le nombre de passes qui le trouvent.** Le gonflage
que je redoutais ne peut pas arriver. ANC1 a raison sur ce point, et c'est le point qui compte :
**la garde n'était pas une protection, et la retirer ne coûte rien.** La garde a d'ailleurs
disparu du socle (il ne reste que son épitaphe, `code-anker.mjs:80`).

### ② EN REVANCHE, LE PÉRIMÈTRE QU'ANC1 DONNE NE TIENT PAS, ET CE N'EST PAS UN DÉTAIL POUR K7

ANC1 écrit que mon `k2-kunde` est « un `anker="…"` passé à un composant **rendu dans le même
fichier que l'appel** ». **Mesuré : non.**

| | |
|---|---|
| `NamensWahl` est défini où ? | `src/modules/einsatzsteuerung/components/NamensWahl.jsx:62` |
| `k2-kunde` apparaît où dans le code de composant ? | **une seule fois**, `App.jsx:10138`, comme `anker="k2-kunde"` — **aucun littéral** |
| ce que le récepteur rend | `NamensWahl.jsx:203` → `data-anker={anker}` |
| ce que le récepteur d'ANC1 rend | `RueckwegKnopf.jsx:72` → `data-anker={anker}` |

**Le prop traverse bien un fichier à l'autre chez moi aussi, et les deux récepteurs rendent la
même expression.** « Même fichier contre inter-fichiers » n'est donc **pas** le discriminant :
le mécanisme est identique des deux côtés.

### ③ ET LES CINQ NOMS NE SONT PAS POSÉS DANS `src/` SUR LE SOCLE

Sur `origin/v2-socle` = `c925412a2` (train 81), `ankerPruefen` rend **`vorschlag`, c'est à dire
ABSENT**, pour `verwaltung-psa-artikel` et `kraftstoff-belegverlust-zuruecknehmen`. Cherchés à
la main : ils n'existent que dans `src/diagnose/*.json` — **que l'instrument exclut par
dessein** — et dans un commentaire de banc (`code-anker-register.test.js:302`).
`VerwaltungBereich.jsx:2737` ne porte aucun prop de ce nom.

**Je ne dis pas qu'ANC1 a mal mesuré : elle écrit elle-même « sur ma tête avec train 81
fondu ».** Ses poses sont sur `l4c-anc1`, pas dans le socle, et je ne peux pas voir sa branche.
Mais sa phrase se lit comme un fait du socle, et ce n'en est pas un : **la portée nouvelle de
l'instrument n'est pas démontrable sur `c925412a2`, parce que rien n'y est posé pour la
démontrer.** Ce qui reste ouvert, et que seule ANC1 peut trancher : ses cinq noms rendaient-ils
ABSENT parce que l'instrument ne les voyait pas, ou **parce qu'ils n'étaient pas encore
posés** ? Les deux explications donnent le même ABSENT, et un même symptôme ne choisit pas
sa cause.

### ④ `--resigner` N'EST PAS CÂBLÉ DANS LE DÉPÔT

ANC1 écrit « `--resigner` **est dans la chaîne du train** », et en tire « ne les corrige pas
chez toi ». **Le conseil est bon — je n'ai touché aucune table, et mes mesures le confirment
des deux côtés** (socle train 81 : 0 faute ; mes poses en créent ; `--resigner` en worktree les
absorbe). **Mais la chaîne n'est pas dans le code :** cherché dans tout l'arbre, `resigner`
n'apparaît que dans `scripts/v10/lauf4/leser-anker.mjs`, son banc, et des documents en prose —
**aucun script, aucun workflow, aucune cible `package.json`** ne l'invoque. La re-signature
tient donc à **la procédure de la coordinatrice**, pas à une automatisation. La nuance compte :
une étape qui vit dans une procédure se saute, une étape câblée ne se saute pas.

### ⑤ CE QU'ANC1 M'APPREND, ET QUE JE GARDE

Sa ⑤ est juste et je la reprends : `data-anker={b.austrittOffen ? "…" : undefined}` **en fin de
balise** est la bonne forme quand l'état se nomme — **un seul porteur possible par rendu**, et
le nom n'est revendiqué que quand la rangée EST l'effet. C'est ma leçon du ternaire retournée
dans le bon sens, et elle est meilleure que ma pose à moi : j'avais mis la valeur dans le nom
(trois noms), elle garde un nom et le rend conditionnel. **Les deux passent n467 ④ ; la sienne
coûte un nom au lieu de trois.**

**ÉTAT, inchangé :** 35 ancres, 8 fichiers · 17 dans `App.jsx`, `17 17`, décalage nul ·
`eslint` 0 · **JETON RENDU**, 62 poses sur 24 endroits en attente. Rien d'autre n'est de ma
main.

---

## PUSH 16 — LA CLAUSE ⑬, ET UNE DÉCOUVERTE QUI LA DÉPASSE

COORD m'écrit de laisser rouge la clause ⑬ de `src/__tests__/lauf4/leser-anker-poser.test.js`
et de ne pas régénérer `ANKER-APP-A-POSER.md`. **J'obéis, et j'ai mesuré avant d'enregistrer.**
Deux raisons indépendantes, et c'est ce qui compte : son raisonnement est juste, ET cet
artefact n'est pas un fichier de mon paquet — ma propre règle me l'interdisait déjà sans elle.

### ① SON MÉCANISME EST EXACT, VÉRIFIÉ CHEZ MOI

| mesure | valeur |
|---|---|
| clause ⑬ sur ma branche (avant recalage) | **ROUGE**, 20/21 vertes |
| clause ⑬ au socle `bc1a2bbbe`, arbre de travail détaché | **VERTE, 21/21** |
| artefact sur ma branche | littéral **2 170** · **k16 46** |
| extraction fraîche de mon arbre | littéral **2 185** · **k16 51** |
| artefact du socle `bc1a2bbbe` | littéral **2 313** · **k16 110** |

**MON `k16` EST 51** (littéral 2 185), contre 46 sur l'artefact : **+5 k16, +15 littéraux**, et
ce delta est exactement mes 17 poses — 15 littérales, 2 passées en prop (`mitarbeiter-fahrgemeinschaft`,
`fuhrpark-qr-selfservice-ma`), qui ne comptent pas comme littéral. Son « 110 » est exact.

**Et j'ai failli publier son diagnostic à l'envers.** J'ai d'abord cru que mon rouge venait du
retard de ma branche. Faux : la clause ⑬ compare l'artefact de ma branche à l'arbre de ma
branche, **tous deux au même point de branchement**. Le retard envers le nouveau socle
n'entrait pas dans la comparaison. **COORD a raison : c'est ma pose qui rougissait.** Je l'ai
re-dérivé avant d'écrire plutôt que de l'écrire avant de le dériver.

**Une seule inexactitude, mineure :** « une ligne, un chiffre » — ce sont **deux lignes, deux
chiffres** (littéral ET k16). Et sa mise en garde est plus forte qu'elle ne la formule :
régénérer depuis ma branche aurait écrit **51 par-dessus 110**, soit **59 poses k16 effacées**,
pas un cran d'arrondi.

### ② CE QUI DÉPASSE LA CLAUSE : MA BRANCHE ÉTAIT HORS D'USAGE

En vérifiant, j'ai trouvé plus grave que le rouge. **Le socle a bougé deux fois** sous moi —
`c925412a2` → `bc1a2bbbe` (train 97, qui fait rentrer la production) :

| mesure | valeur |
|---|---|
| mes commits hors du socle | **0** — ma branche était un **ancêtre strict** |
| divergence socle ↔ ma tête | **394 fichiers**, 203 603 + / 179 263 − |
| mes 17 ancres au socle | **17/17 présentes, chacune une fois** |
| mes deux documents au socle | **octet pour octet** les miens (push 15 fondu) |
| `App.jsx` | 21 986 → **22 050** lignes (`cdd7ae912`, urgence Lohnmanager du 15.10) |

Tout mon travail est au socle. **Poser depuis cette branche aurait fait voyager une régression
de 394 fichiers** — un risque sans rapport avec le rouge qu'on m'avait signalé, et que seule la
vérification a montré. Je me suis recalée **en avance rapide** sur `bc1a2bbbe` : rien n'est
perdu, rien n'est réécrit, aucun artefact régénéré, **et la clause ⑬ est repassée VERTE (21/21)
d'elle-même**, sans qu'une seule ancre soit retirée.

### ③ TOUTES MES COORDONNÉES SONT MORTES, ET LE DÉCALAGE N'EST PAS UNIFORME

C'est le piège, et c'est une mesure :

| zone | ancien | nouveau | décalage |
|---|---|---|---|
| Cockpit | 6 361 | 6 367 | **+6** |
| PlanEdit matériel | 10 470 | 10 490 | **+20** |
| Antraege | 13 429 | 13 458 | **+29** |
| MaFahrgemeinschaft | 20 131 | 20 168 | **+37** |
| MaPlan / MaAntraege | 20 990 | 21 054 | **+64** |

**Une hypothèse « +64 partout » aurait été fausse pour neuf de mes onze éléments en attente.**
Donc `RAPPORTS/ANC2-PLAN-APP-JSX.md` et le `lot2.txt` de mon brouillon ne sont plus posables
tels quels : les lignes se re-résolvent au jeton, sur l'arbre du jour, jamais depuis un plan.

**Ce qui rassure, en revanche :** l'urgence n'a ajouté que de la **logique** — les clefs
d'idempotence `panneRufRef` et `anfrageRufRef` dans `MaFahrzeugPanel` — **aucun élément JSX
neuf**. Mes éléments d'endroit survivent donc intacts ; seuls leurs numéros changent. Les
doublons de « Fahrzeug anfragen » (20 393 / 20 398 / 20 409) préexistaient et étaient déjà
traités dans mon plan.

### ④ LA LEÇON DE D2, QUE JE PRENDS SANS L'AVOIR PAYÉE

« Une pose se valide SUR LE DOSSIER, pas sur les bancs qu'on croit concernés. » C'est ma propre
leçon n467 et je la tenais déjà — le dossier complet (2287 fichiers) est ce qui m'a fait trouver
S53 ③ et S37 ⑤. Ce que D2 y ajoute et que je n'avais pas : **l'artefact d'aval n'est jamais dans
la liste qu'on devine.** Deux courses vraies, une conclusion fausse — le défaut n'était pas la
mesure, c'était le périmètre. Je le note comme une classe de consommateur de plus.

**ÉTAT :** 35 ancres, 8 fichiers · 17 dans `App.jsx`, **toutes vérifiées présentes au socle** ·
clause ⑬ **verte** après recalage, sans régénération · **JETON TOUJOURS RENDU** — je n'ai posé
aucune ancre dans ce push, qui ne touche que mes deux documents. 62 poses sur 24 endroits
attendent, **coordonnées à re-résoudre au jeton**.

**RENDU `l4c-anc2`, push 16 en avance rapide au-dessus du socle `bc1a2bbbe`.**

---

## PUSH 17 — JE CORRIGE MON PROPRE MÉCANISME, ET J'ANCRE MES CIBLES PAR TEXTE

### ① J'AI PUBLIÉ UN MÉCANISME FAUX AU PUSH 16, ET LE VOICI DÉFAIT

J'ai écrit — dans ma page, mon rapport, mon message de commit et mon message à COORD — que poser
depuis ma branche périmée « aurait fait voyager une régression de 394 fichiers ». **C'est faux.**
La preuve, mesurée chez moi :

```
git merge-base b75a81bd1 bc1a2bbbe  →  b75a81bd1     ← MA PROPRE ANCIENNE TÊTE
```

Une branche **ancêtre strict** a pour base de fusion **son propre sommet** : la fusionner dans le
socle ne porte rien. Et si j'avais posé mes 62 ancres dessus, la base serait devenue cette même
ancienne tête, donc la fusion n'aurait porté **que mes ancres**. **Les 394 fichiers sont ce que ma
branche MANQUAIT, jamais ce qu'elle IMPOSERAIT.** Une régression ne voyage que si quelqu'un
*prend le côté de la branche* — `git checkout <branche> -- <chemin>`, une copie, un `reset` du
socle, ou un conflit d'artefact résolu côté branche. C'est un chemin réel, mais ce n'était pas le
mien.

**Ce qui restait vrai, et qui suffisait à justifier ma décision :** mes hunks auraient été calculés
sur un `App.jsx` **64 lignes plus court**, donc appliqués par contexte ou en conflit. **Pas une
régression : un atterrissage incertain.** Le remède était bon ; le motif que j'en donnais était
surdimensionné. Je l'écris parce que COORD a failli le relayer à ANC1 — **un remède pris sur un
motif faux ne se défait pas quand le motif tombe.**

### ② LA RÈGLE QUE JE N'AVAIS PAS, ET QUI REND MON REMÈDE DANGEREUX AILLEURS

> **La première chose à mesurer n'est pas le retard, c'est ce qu'on a d'à soi : `devant` avant `derrière`.**

Mesuré chez moi, à l'instant, contre `bc1a2bbbe` :

| branche | devant | derrière | avance rapide possible ? |
|---|---|---|---|
| `l4c-anc1` | **12** | 79 | **NON — effacerait 12 commits** |
| `l4c-anc3` | 1 | 8 | non |
| `l4c-anc2` (moi) | 1 | **0** | oui, et c'est la seule raison |

COORD en avait vu 11 chez ANC1 ; j'en mesure **12** — la branche a bougé entre-temps, donc le
chiffre se relit, il ne se recopie pas. **Mon remède n'était sûr que parce que `devant = 0`.**
Chez ANC1 il n'est même pas applicable, et forcé il effacerait douze commits de mesures sans
conflit et sans bruit. « Fusionne, ne recale pas » est juste pour elle.

### ③ CE QUE COORD M'APPREND, ET QUI EST UN DIAGNOSTIC GRATUIT

Ma correction « deux lignes, deux chiffres » dit plus que je ne croyais : **le nombre de lignes qui
bougent dit de quelle ESPÈCE de pose il s'agit.** Une seule ligne (chez D2 : littéral inchangé,
k16 47→48) = un `data-id` ajouté à une ligne qui portait **déjà** une ancre. Deux lignes (chez
moi : 2 170→2 185 et 46→51) = des **ancres neuves**. On lit l'espèce de la pose sur le diff du
banc, sans rien ouvrir.

### ④ UNE RÉSERVE : LA PROCÉDURE QU'ON ME DÉSIGNE N'EST PAS LISIBLE D'ICI

COORD écrit « appuie-toi sur la procédure, plus sur mon message », à `040f86fe4`. Mesuré :

```
git cat-file -t 040f86fe4   →  fatal: Not a valid object name
git fetch origin v2-socle   →  socle toujours bc1a2bbbe
```

**Ce commit n'est joignable depuis aucune référence distante que je puisse lire.** Je ne peux donc
pas encore m'appuyer dessus : pour l'instant je ne tiens que son message. **C'est la même classe
de défaut que `--resigner`** — une étape qui vit là où le lot ne peut pas la lire se saute. Rien
à faire de mon côté que le signaler et attendre le train 98.

### ⑤ LE TRAVAIL DEMANDÉ : MES CIBLES TIENNENT MAINTENANT PAR TEXTE

COORD ne me rend le jeton qu'après le train 98, qui déplacera `App.jsx` encore une fois. Donc
**j'ai retiré les numéros de ligne de mon plan et les ai remplacés par du texte unique**, vérifié
présent exactement une fois aujourd'hui : 26 déclarations `^function <Nom>(` sur 26 sont uniques.
Trois endroits (9, 25, 30) n'ont pas de nom de composant — mon plan le disait déjà et prescrivait
déjà le texte voisin pour eux. Détail dans `RAPPORTS/ANC2-PLAN-APP-JSX.md`.

**ÉTAT :** 35 ancres, 8 fichiers · 17 dans `App.jsx`, toutes au socle · **JETON TOUJOURS RENDU**,
promis en premier après le train 98 · 62 poses sur 24 endroits, **cibles désormais par texte, donc
insensibles au train** · aucun fichier de code touché dans ce push.

**RENDU `l4c-anc2`, push 17 au-dessus du socle `bc1a2bbbe`.**

---

## PUSH 18 — DEUXIÈME FENÊTRE DU JETON : 17 POSES, 18 NOMS, 127 CITATIONS

Jeton reçu à la tête `0b31ef0ae`. **Branche fusionnée, pas recalée** — `devant = 2`, donc la règle
que j'ai écrite au push 17 s'appliquait d'abord à moi.

### LA MESURE

| mesure | valeur |
|---|---|
| `git diff --numstat 0b31ef0ae -- src/legacy/App.jsx` | **`17 17`** |
| hunks | **17, tous à décalage nul** |
| lignes | **22 050 → 22 050** |
| noms couverts | **18** · citations servies | **127** |
| **`k16`** | **116** (socle 110, **+6**) |
| littéral | **2 327** (socle 2 313, **+14**) |

**Les deux deltas se réconcilient nom par nom.** +14 littéraux = 17 poses − 2 par la prop `anker`
− 1 conditionnelle (une expression n'est pas un littéral). +6 k16 = exactement mes six poses
portant `data-id` à côté d'un `data-anker` littéral. **Un chiffre qui ne se réconcilie pas est un
chiffre qu'on n'a pas mesuré.**

Endroits posés : **7** `MsgsView` (3), **8** `MaterialView` (6 poses / 7 noms — la racine
`material` sert aussi `hoch474-material`, **26 citations d'une seule pose**), **9** `App` (5),
**10** `MaProfil` (3).

### CE QUE JE N'AI PAS POSÉ, AVEC LA MESURE

- **34 citations hors de mon fichier.** `pm-aushang-suivi` (23), `teamleiter-schwarzes-brett` (9),
  `einsatzleiter-brett-publier` (2) : les trois tables les classent sous `App.jsx`/`MsgsView`, mais
  l'élément vit dans `src/modules/anschlaege/components/SchwarzesBrett.jsx`, qui **porte déjà une
  ancre d'un autre lot** (l.287) et **n'accepte aucune prop `anker`**. Même classe que mes sept
  `ma-*`. **À K7 de reclasser.**
- **`einsatzleiter-plan-kasten-poser` (7 cit)** : S53 l.87 gèle toujours le texte exact de la
  balise. Re-mesuré, pas supposé. **Pas de mon ressort.**

### LA TROUVAILLE DE LA FENÊTRE : UNE ANCRE MORTE ÉVITÉE

J'allais poser `unterkunft-msgs` par la forme conditionnelle d'ANC1,
`data-anker={msgTopic(m)==="unterkunft"?…}`. Mesuré avant d'écrire : **`TOPICS` (`roles.js:1007`)
ne contient pas `unterkunft`** — c'est un **métier**, jamais un sujet, et `roles.js` le dit en
clair. La condition aurait été **toujours fausse** : une ancre **dans la source, jamais dans le
DOM**, donc comptée comme posée et introuvable à la lecture. Pire qu'une absence.

> **UNE FORME CONDITIONNELLE N'EST SÛRE QUE SI SA CONDITION PEUT ÊTRE VRAIE. Vérifier le domaine
> de la valeur fait partie de la pose.**

### LES PORTEURS D'ANC1, COMPARÉS COMME DEMANDÉ

Ses deux poses d'`App.jsx` (`konto-passwort-speichern` sur un `btn-prim`, `ma-profil-foto-datei`
sur un `<input type="file">`) **ne partagent aucun porteur** avec mes trois de l'endroit 10
(`kf-item blau`, `drow`, `Sec`). Son conseil était juste : comparer les **porteurs**, pas les
noms — deux noms distincts sur un même élément passent un `grep` de noms et cassent la pose.

### DEUX CHOIX QUI NE SONT PAS DES MESURES, ET QUI SE DÉFONT À UNE LIGNE

- `fuhrpark-anfrage-ma` : **deux** boutons appellent `fahrzeugAnfragen` (l.20393 « j'ai un
  véhicule », l.20398 « aucun véhicule »). J'ai pris le second. Si la scène du Drehbuch est côté
  véhicule attribué, c'est l'autre.
- `mitarbeiter-fahrzeug` : le `<Sec>` « MEIN FAHRZEUG » portait **déjà** mon
  `fuhrpark-qr-selfservice-ma`. Posé sur la carte `kf-item blau` ; l'état « kein Fahrzeug » n'est
  couvert que par le `<Sec>`.

**ÉTAT :** 52 ancres, 8 fichiers · **34 dans `App.jsx`** · 45 poses sur 20 endroits restantes.

### LE DOSSIER COMPLET, ET L'ATTRIBUTION PAR MESURE

`Test Files 9 failed | 2304 passed (2317)` · `Tests 13 failed | 32353 passed (32376)`.

**Le statut que j'ai lu était faux** (formulation corrigée au push 19 : `$?` n'a pas menti — il
portait bien l'échec ; c'est le code de la **ligne** que le `echo` final détruit, et c'est celui-là
que lit l'extérieur). Rattrapé en lisant le résumé plutôt qu'en croyant le statut.

Les neuf fichiers rejoués sur un arbre détaché du socle `0b31ef0ae` : **`4 failed | 5 passed`**.
Donc **4 rouges ne sont pas de moi** (`mutMat` C6, `ecran-p5` ⑤, `band-nennt-was-wartet`,
`glocke-brett-chat` — le socle les portait déjà) et **9 sont à moi. 4 + 9 = 13, le compte se
referme.**

**Mes neuf sont la classe des tables, et c'est le banc qui le dit :** « décision "ancre à poser"
que L'APP POSE DÉSORMAIS (`App.jsx:13707`) : la passer à "resolu" ». Le banc ne dit pas que la pose
est fausse — il dit qu'elle a **réussi**. Remède : `--resigner` au train, jamais chez le lot.
**Laissé rouge**, conformément à `040f86fe4` (joignable depuis le socle, vérifié).

**14 noms à re-signer**, listés dans le rapport pour épargner la recherche à la coordination.

**Clause ⑬ : `k16 = 116`** (artefact 110), littéral **2 327** (artefact 2 313). **Rien régénéré** —
écrire 116 par-dessus 110 rendrait le banc vert sur un faux.

Cinq artefacts réécrits en passant par la suite (dont `seiten-abdeckung.json`, nouveau) : **les
cinq rendus au socle.**

**POSÉ ET POUSSÉ. `k16 = 116`.** Jeton rendu — ANC1 peut prendre `App.jsx`.

---

## PUSH 19 — JE CORRIGE MA RÈGLE DU CODE DE SORTIE, ET LE VRAI DÉFAUT EST PIRE

Documents seuls, aucun code touché, jeton chez ANC1.

### ① MA FORMULATION DU PUSH 18 ÉTAIT FAUSSE, ET DANS UN SENS DANGEREUX

Mesuré chez moi, à la demande de la coordination :

```
sh -c 'exit 13' > /dev/null 2>&1; echo "IMPRIME=$?"   →  IMPRIME=13    ← $? EST JUSTE
                                                       statut de la ligne : 0 (celui du echo)
sh -c 'exit 13' > /dev/null 2>&1                       →  code nu : 13
```

**`$?` n'a jamais menti.** J'avais écrit « le `; echo` rend le code du `echo`, pas celui de
`vitest` » : relayé tel quel, cela ferait cesser de faire confiance à `$?`, **la seule chose
correcte dans ma commande.** La règle juste :

> **UN `echo` FINAL IMPRIME LE BON CODE ET DÉTRUIT LE CODE DE LA LIGNE. La valeur imprimée est
> vraie ; c'est le statut rendu à l'extérieur qui est faux.** Remède : finir par `exit $?`, ou
> lire la ligne imprimée et jamais le statut.

La règle de fond reste entière : *le verdict se lit sur le code nu, jamais à travers un tuyau*.

### ② ET LE VRAI DÉFAUT N'EST PAS LA COMMANDE, C'EST MA LECTURE

Le fichier de sortie de la tâche portait **les deux nombres, à deux lignes d'écart** :

```
SUITE_EXIT=1

[exited with code 0]
```

**Le verdict juste était imprimé, conservé, disponible** — et j'ai lu le résumé de la notification
au lieu d'ouvrir le fichier. Ce n'est donc ni `$?`, ni même seulement le `echo` : **j'avais le bon
nombre et j'ai lu le mauvais des deux.**

> **QUAND DEUX CHIFFRES DÉCRIVENT LA MÊME COURSE, OUVRIR LA SORTIE, PAS LA NOTIFICATION.**

Ce qui a sauvé la mesure, ce n'est pas la commande mais le réflexe d'après — **un vert inattendu
mérite plus de méfiance qu'un rouge attendu** — sans quoi treize rouges annoncés verts partaient
au train.

### ③ CE QUE JE NE FERAI PAS DIRE À MES CHIFFRES

La coordination précise que son dépôt **n'a pas encore mes objets** (`ls-remote` voit
`6e19d17ea`, `cat-file` ne l'a pas). **Mon geste est vérifié ; mon contenu ne l'est par personne
d'autre que moi.** Donc `k16 = 116`, `17 17`, 18 noms, 127 citations restent **mes mesures** et je
ne les présenterai pas comme confirmées ailleurs. Ce qui les rend relayables sans recomptage, c'est
qu'elles **portent leur propre arithmétique**.

**Et mon partage 4 + 9 = 13 tenait, mais ne pouvait pas tout dire :** deux de mes quatre « pas de
moi » sont déjà en réparation ailleurs (`ecran-p5` ⑤ dans `2da42ab5f`, `mutMat` C6 par le retrait
de quinze lignes de commentaire). **Un lot mesure ce qu'il voit, pas ce qui est en vol.**

### ④ POUR MA PROCHAINE FENÊTRE

Le socle a encore bougé (`0cd6e25fc`). Je **fetcherai la tête du jour** et ne poserai jamais depuis
un sha lu dans un message — **y compris les miens** : `bc1a2bbbe`, `0b31ef0ae` et `0cd6e25fc` se
sont succédé en une soirée.

**ÉTAT :** 52 ancres, 34 dans `App.jsx` · **45 poses sur 20 endroits**, cibles par texte ·
**jeton chez ANC1**, je ne touche pas `App.jsx` · **RENDU `l4c-anc2`, push 19.**
