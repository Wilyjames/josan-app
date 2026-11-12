# RAPPORT L03 — la bibliotheque de la paie, des justificatifs et du plan

Branche : `bugs947/l03-lib-paie-plan` · base : `origin/bugs947/base` (audit `76b259d1c`)

## Le compte

| | Lot L03 | Routes par d autres lots | Total |
|---|---|---|---|
| CORRIGE | 63 | 5 | **68** |
| REJETE (avec preuve) | 1 | 2 | **3** |
| NON FAIT | 0 | 0 | **0** |
| **Total** | **64** | **7** | **71** |

Lot L03 : 64 defauts annonces (C-SUR 5, MEDIUM 31, LOW 28) — les 64 sont traites,
aucun reste. Les 7 defauts routes viennent des lots L16 (4), L10 (1) et L05 (2).

**Bancs de ce lot** : 36 fichiers, 266 tests, dans `src/__tests__/bugs947/l03/`.
Tous verts sous `TZ=Europe/Berlin` ET sous `TZ=UTC`. Chaque banc de correction a
ete verifie ROUGE sur le code precedent avant d etre retenu ; les bancs qui
CONSTATENT un refus sont nommes comme tels.

**Lint** : `npx eslint` sur mes fichiers et sur `src/__tests__/bugs947` → 0.
`npm run lint` en entier rend 23 problemes (20 erreurs, 3 avertissements), tous
ANTERIEURS a ce lot et tous dans des fichiers HORS de mon perimetre (`src/__tests__/lauf4/*`,
`src/lib/dokument/__tests__/*`, et cinq composants/bancs de `src/modules/*`). Aucun n a
ete touche : faire taire un lint dans le fichier d un autre lot est interdit.

**Bancs existants** : `src/lib/__tests__` (254 fichiers), `src/modules/einsatzsteuerung`,
`src/modules/verwaltung`, `src/modules/bestaetigung`, `src/modules/ln`,
`src/modules/durchfuehrung`, `src/modules/lohn`, `src/__tests__/s1.nachweis-modell` —
verts sous `TZ=Europe/Berlin`. La suite complete n a pas ete lancee (consigne).

## Les 64 defauts du lot

| Id | Severite | Fichier | CORRIGE / REJETE / NON FAIT | commit ou motif | test ajoute |
|---|---|---|---|---|---|
| JOSAN-V2-R01 | C-SUR | `—` | CORRIGE | `332217c3f` | `JOSAN-V2-R01` |
| JOSAN-V2-R06 | C-SUR | `—` | CORRIGE | `332217c3f` | `JOSAN-V2-R06`, `S032-3` |
| JOSAN-V2-R14 | C-SUR | `—` | CORRIGE | `332217c3f` | `JOSAN-V2-R14` |
| JOSAN-V2-R16 | C-SUR | `—` | CORRIGE | `332217c3f` | `JOSAN-V2-R16` |
| JOSAN-V2-R17 | C-SUR | `—` | CORRIGE | `332217c3f` | `JOSAN-V2-R17` |
| S032-3 | MEDIUM | `arbzg.js` | CORRIGE | `c131909ce` | `S032-3` |
| S046-3 | MEDIUM | `checkliste.js` | CORRIGE | `5ee6af19e` | `S046-3-S074-3` |
| S046-7 | MEDIUM | `checkliste.js` | CORRIGE | `5ee6af19e` | `S046-7-S046-8-S047-1` |
| S046-8 | MEDIUM | `checkliste.js` | CORRIGE | `5ee6af19e` | `S046-7-S046-8-S047-1` |
| S047-1 | MEDIUM | `checkliste.js` | CORRIGE | `5ee6af19e` | `S046-7-S046-8-S047-1` |
| S068-1 | MEDIUM | `konsequenzen.js` | CORRIGE | `c131909ce` | `S068-1-S068-2-S068-3` |
| S068-3 | MEDIUM | `konsequenzen.js` | CORRIGE | `c131909ce` | `S068-1-S068-2-S068-3` |
| S069-1 | MEDIUM | `kontrolle.js` | CORRIGE | `5ee6af19e` | `S069-1-S069-2-S069-3` |
| S069-2 | MEDIUM | `kontrolle.js` | CORRIGE | `5ee6af19e` | `S069-1-S069-2-S069-3` |
| S069-3 | MEDIUM | `kontrolle.js` | CORRIGE | `5ee6af19e` | `S069-1-S069-2-S069-3` |
| S069-4 | MEDIUM | `kontrolle.js` | CORRIGE | `5ee6af19e` | `S069-4` |
| S070-4 | MEDIUM | `lnw.js` | CORRIGE | `07f567f04` | `S070-4-S070-5` |
| S070-5 | MEDIUM | `lnw.js` | CORRIGE | `07f567f04` | `S070-4-S070-5` |
| S071-3 | MEDIUM | `lnwMaterial.js` | CORRIGE | `5ee6af19e` | `S071-3-S071-4-S075-4` |
| S071-4 | MEDIUM | `lnwMaterial.js` | CORRIGE | `5ee6af19e` | `S071-3-S071-4-S075-4` |
| S072-1 | MEDIUM | `lnwMaterial.js` | CORRIGE | `07f567f04` | `S072-1-S071-8` |
| S072-2 | MEDIUM | `lnwMaterial.js` | CORRIGE | `07f567f04` | `S072-2-S072-3-S072-4` |
| S072-3 | MEDIUM | `lnwMaterial.js` | CORRIGE | `07f567f04` | `S072-2-S072-3-S072-4` |
| S072-4 | MEDIUM | `lnwMaterial.js` | CORRIGE | `07f567f04` | `S072-2-S072-3-S072-4` |
| S073-1 | MEDIUM | `lnwVordruck.js` | CORRIGE | `07f567f04` | `S073-1-S073-2` |
| S073-3 | MEDIUM | `lohn.js` | CORRIGE | `5ee6af19e` | `S073-3` |
| S073-5 | MEDIUM | `lohn.js` | CORRIGE | `5ee6af19e` | `S073-5-S073-7` |
| S073-7 | MEDIUM | `lohn.js` | CORRIGE | `5ee6af19e` | `S073-5-S073-7` |
| S074-3 | MEDIUM | `lohn.js` | CORRIGE | `5ee6af19e` | `S046-3-S074-3` |
| S075-3 | MEDIUM | `nachweis.js` | CORRIGE | `07f567f04` | `S075-3`, `S124-7` |
| S075-4 | MEDIUM | `nachweis.js` | CORRIGE | `5ee6af19e` | `S071-3-S071-4-S075-4` |
| S077-2 | MEDIUM | `planMerge.js` | CORRIGE | `234a5899d` | `S077-1-S077-2` |
| S078-1 | MEDIUM | `planungsAssistent.js` | CORRIGE | `234a5899d` | `S078-1` |
| S078-4 | MEDIUM | `planungsVorschlaege.js` | CORRIGE | `234a5899d` | `S078-3-S078-4` |
| S085-1 | MEDIUM | `sollBesetzung.js` | CORRIGE | `c131909ce` | `S085-1` |
| S088-4 | MEDIUM | `zustaendigkeit.js` | CORRIGE | `c131909ce` | `S088-4` |
| S032-4 | LOW | `arbzg.js` | CORRIGE | `c131909ce` | `S032-3` |
| S046-4 | LOW | `checkliste.js` | CORRIGE | `5ee6af19e` | — |
| S046-5 | LOW | `checkliste.js` | CORRIGE | `5ee6af19e` | — |
| S061-3 | LOW | `entscheidungen.js` | CORRIGE | `332217c3f` | `JOSAN-V2-R14` |
| S066-2 | LOW | `impakt.js` | CORRIGE | `c131909ce`, puis **resserre par `285cc060f`** — voir « Mes propres angles morts » | `S066-2` |
| S068-2 | LOW | `konsequenzen.js` | CORRIGE | `c131909ce` | `S068-1-S068-2-S068-3` |
| S069-5 | LOW | `kontrolle.js` | CORRIGE | `5ee6af19e` | `S069-5-S069-6-S069-7-S069-8` |
| S069-6 | LOW | `kontrolle.js` | CORRIGE | `5ee6af19e` | `S069-5-S069-6-S069-7-S069-8` |
| S069-7 | LOW | `kontrolle.js` | CORRIGE | `5ee6af19e` | `S069-5-S069-6-S069-7-S069-8` |
| S069-8 | LOW | `kontrolle.js` | CORRIGE | `5ee6af19e` | `S069-5-S069-6-S069-7-S069-8` |
| S071-1 | LOW | `lnwMaterial.js` | CORRIGE | `07f567f04` | `S071-1-S071-2-S071-6-S071-7` |
| S071-2 | LOW | `lnwMaterial.js` | CORRIGE | `07f567f04` | `S071-1-S071-2-S071-6-S071-7` |
| S071-6 | LOW | `lnwMaterial.js` | CORRIGE | `07f567f04` | `S124-7`, `S071-1-S071-2-S071-6-S071-7` |
| S071-7 | LOW | `lnwMaterial.js` | CORRIGE | `07f567f04` | `S071-1-S071-2-S071-6-S071-7` |
| S071-8 | LOW | `lnwMaterial.js` | CORRIGE | `07f567f04` | `S072-1-S071-8` |
| S072-6 | LOW | `lnwStand.js` | CORRIGE | `07f567f04` | `S072-6-S072-7-S072-8` |
| S072-7 | LOW | `lnwStand.js` | CORRIGE | `07f567f04` | `S072-6-S072-7-S072-8` |
| S072-8 | LOW | `lnwStand.js` | CORRIGE | `07f567f04` | `S072-6-S072-7-S072-8` |
| S073-2 | LOW | `lnwVordruck.js` | CORRIGE | `07f567f04` | `S073-1-S073-2` |
| S073-6 | LOW | `lohn.js` | CORRIGE | `5ee6af19e` | — |
| S073-8 | LOW | `lohn.js` | CORRIGE | `5ee6af19e` | — |
| S074-1 | LOW | `lohn.js` | CORRIGE | `5ee6af19e` | — |
| S074-2 | LOW | `lohn.js` | CORRIGE | `5ee6af19e` | — |
| S076-5 | LOW | `planBild.js` | CORRIGE | `e5d96ef23` | `S076-5-S076-6-S077-3` |
| S076-6 | LOW | `planBild.js` | **REJETE** | voir « Les refus », motif complet dans le code (`planBild.js`) et au banc | `S076-5-S076-6-S077-3` (constat) |
| S077-1 | LOW | `planMerge.js` | CORRIGE | `234a5899d` | `S077-1-S077-2` |
| S077-3 | LOW | `planNachricht.js` | CORRIGE | `e5d96ef23` | `S076-5-S076-6-S077-3` |
| S078-3 | LOW | `planungsVorschlaege.js` | CORRIGE | `234a5899d` | `S078-3-S078-4` |

## Les 5 defauts routes par d autres lots

| Id | Vient de | Fichier | Etat | commit ou motif | test |
|---|---|---|---|---|---|
| 50 | L16 | `lohn.js:66` (`statusWirkung`) | CORRIGE | `c131909ce` | `L16-50` |
| 29 | L16 | `planungsAssistent.js` (`arbzgMap`) + `arbzg.js` | CORRIGE | `c131909ce` | `L16-29` |
| A.2 / L192-193 | L16 | `lohn.js:752` (`normSd`) | CORRIGE | `5ee6af19e` — c est le MEME defaut que S074-2 et S074-3 de mon lot : les replis `\|\|` qui nient un zero voulu (`istToleranz`, `urlaubTage`, `verbrauch`, `preis`, `zielStunden`) | `S046-3-S074-3` |
| A.2 / LL480-L4186 | L16 | `lohn.js:624` (`istEinsatz`) | **REJETE** | voir « Les refus » ③ | `L16-A2-istEinsatz` (constat) |
| S124-7 | L10 | `nachweis.js` (`gemeldetSetzen`) | **REJETE** | voir « Les refus » ② | `S124-7` (constat) |
| creux de repos a un seul bord | L05 | `arbzg.js` (`ruheLuecken`) + `planungsAssistent.js` (`arbzgMap`) | CORRIGE | `682bd0f4c` | `L05-ruheLuecken-zwei-raender` |
| le fantome de JOSAN-V2-R06 (revele a la fusion) | L05 | `arbzg.js` + `planungsAssistent.js` | CORRIGE | `0d0f98283` | `L05-doppelte-schicht-kein-ueberlapp` |

### Le fantome de R06 — ma regression, trouvee par la fusion

Le banc S084-6 de L05, vert chez lui, tombait des que ma branche fondait. Ce
n etait PAS les deux bords du creux : `vonTag` est un champ AJOUTE, et
l assertion qui tombait ne lit que `tag`. C etait **JOSAN-V2-R06**, de mon
premier lot de commits.

R06 est juste — un ecart negatif entre deux services veut dire qu ils se
chevauchent, et l ancien code le jetait. Mais `weekEinsaetze` fabrique un
Einsatz par (Kasten, JOUR, LIGNE D EQUIPE) et lit les bornes sur le JOUR
(`woche.js:780`) : une personne nommee deux fois dans une liste d equipe donne
donc deux Einsaetze aux memes bornes PAR CONSTRUCTION. R06 y lisait un
chevauchement. Mesure sur un Kasten lundi 07:00-23:00 / mardi 06:00-14:00, une
seule ligne en double :

| | equipe saine | une ligne en double (AVANT) |
|---|---|---|
| creux | `[420]` | `[0, 420, 0]` — deux faux manquements au repos |
| `jeTag` | `{0:900, 1:450}` | `{0:1800, 1:900}` — « >10h » sur un mardi de 7 h 30 |

Trois infractions inventees pour une faute de saisie banale, et cela grandit
avec le nombre de jours de la ligne.

**Le discriminant est la CELLULE, pas les horaires.** Deux ecritures de la meme
cellule sont une vacation ; la clef ne regarde aucun horaire, donc elle ne peut
pas confondre une ligne en double avec un vrai chevauchement. Une clef sur des
bornes EGALES confondrait, elle, une ligne en double avec un homme promis a
deux chantiers a la meme heure, et tairait la pire des infractions. S y ajoute
l identite POSEE (`sid`) pour la meme Schicht ecrite dans deux Kaesten.

**La jumelle portait le meme fantome** — `arbzgMap` doublait les minutes du
jour ET sortait le creux de zero. Le banc G2 ne pouvait pas le voir : deux
instruments faux de la meme facon se valident l un l autre. La meme reunion y
est posee.

**Deux routes vers le doublon, et la maison n en surveille qu une.** La
pastille « Doppel: 2× » compte sur `gemeldet` SEUL (`App.jsx:7762`) ; le nom
retenu par la mesure vient d `effektiveZelle`, ou `abgerechnet` GAGNE. Un
REMPLACEMENT — ligne 0 `gemeldet` Adel, ligne 1 `gemeldet` Sinan mais
`abgerechnet` Adel — ne declenchait AUCUNE pastille et sortait quand meme deux
manquements au repos. Le quotidien du metier produisait une infraction que rien
a l ecran n expliquait. Les deux routes sont gardees au banc.

**Ce que la correction ne fait pas**, et c est ecrit dans les deux fichiers :
qu une personne soit DECOMPTEE deux fois sur la meme case reste un probleme de
PAIE, intact. On repare la lecture de la loi du repos et du plafond ; on ne
touche ni au decompte, ni a la pastille, ni a la saisie.

**Fusion d essai**, banc de L05 non modifie, sa branche + la mienne : 36
fichiers / 260 tests verts. Mon cote seul fait deja passer l assertion que la
fusion signalait ; les trois autres echecs de son banc attendent SON correctif
de `verbunden.js`, qui n est pas sur ma branche.

### Le defaut de L05, et ce qui a tranche

`ruheLuecken` ne portait que le jour de la vacation d ARRIVEE : un repos
manquant entre le samedi soir et le dimanche matin n etait nomme que par le
dimanche, et la cellule du samedi — la Schicht qu il faudrait raccourcir — ne
portait aucune marque.

Ce qui a tranche n est pas un avis : **la maison nomme DEJA les deux bords
ailleurs.** `ruheVerstoesse` (`lib/woche.js`, lot L04), l AUTRE loi du repos,
rend `vonE` ET `zuE` depuis toujours, et le texte de la maison nomme lui-meme
les deux cotes — « Weniger als elf Stunden Ruhe ZWISCHEN ZWEI SCHICHTEN »
(`ARBZG_TEXT.ruhe`). C est donc ma mesure qui etait en retard sur sa jumelle,
et le defaut n°177 a deja coute cher pour deux lectures de la meme loi qui ne
s accordaient pas. Le banc APPELLE `ruheVerstoesse` pour comparer les deux lois
au lieu de recopier sa forme.

Le creux porte maintenant `vonTag` a cote de `tag` (`null` + `vonVorwoche:
true` quand le bord de depart est dans la semaine precedente : il n a pas de
jour dans le repere de celle-ci, et on ne l invente pas). Nouvel export
`ruheLueckenAmTag(messung, tag)` : les creux qui touchent un jour par l un ou
l autre bord, repondu a un seul endroit (doctrine n°321) au lieu de chez chaque
lecteur. Et `arbzgMap` pose « <11h Ruhe » sur les DEUX jours.

**A.2/ruheVerstoesse n est PAS chez moi** : le rapport de L16 le route a **L04**
(`lib/woche.js`, table de routage). Son defaut est que `gap >= 0 && gap < 11`
ecarte un chevauchement en silence ; mon cote le compte deja pour zero minute
de repos (JOSAN-V2-R06), donc sur un chevauchement l ecran marque et le radar
se tait. **C est la derniere divergence entre les deux lois du repos, et elle
est du cote L04.**

### Les trois bancs de L16 a RETOURNER a la fusion — mesure, pas prediction

Les trois gardes de L16 passent PARCE QUE le defaut est encore la ; mes
corrections les font rougir, et c est la preuve de la reparation. Je ne peux pas
les retourner moi-meme : `src/__tests__/bugs947/l16/l16-vivants.test.js`
**n existe pas sur `bugs947/base`** — il ne vit que sur
`origin/bugs947/l16-ancienne-main`. Les importer serait prendre le travail d un
autre lot dans ma branche.

J ai donc MESURE le fait au lieu de l annoncer : fichier sorti transitoirement de
la branche L16, suite lancee sur mon code, fichier retire, arbre verifie propre.
Resultat sous `TZ=Europe/Berlin` :

```
× A#50 — « storniert » en minuscules compte comme paye, facturable et carburant
× A#29 — un poste court intercale masque un repos reel d'une heure
× A.2/normSd — une tolerance Ist de 0 minute devient 15
  Tests  3 failed | 12 passed (15)
```

Exactement ces trois-la rougissent ; les douze autres du fichier restent vertes.
A la coordination de les retourner ou de les retirer (lignes 72, 159 et 216 du
fichier).

## Les refus

Un refus sans motif n existe pas. Chacun des trois porte son motif DANS LE CODE,
a cote de la fonction concernee, et un banc qui le CONSTATE — pour qu une
relecture future ne reprenne pas la decision pour un oubli.

### ① S076-6 — la route absente de l image est une decision, pas un oubli

`src/lib/planBild.js`, rubrique du lieu · banc `S076-5-S076-6-S077-3`

L audit demande `paar(T("Route"), e.route)` dans `kartenRubriken` : le message
WhatsApp ecrit « ➡️ Route: … » et la carte s arretait au Treffpunkt.

L omission est VOULUE. Decision de le propriétaire du 12.10.2026 — « un texte lunaire qui
n a rien a voir » : les routes en longues URL noyaient l image. Le banc
`src/lib/__tests__/plan-als-bild.test.js` (13.10.2026) la tient mot pour mot :
« ni l image ni sa legende ne portent d URL », et il interdit jusqu au LIBELLE
« Route » sur la carte. Le lien vit dans le TEXTE, ou il est cliquable ; sur une
image il ne le serait pas. La correction prescrite rend ce banc rouge — mesure,
pas supposition — et faire taire un banc pour verdir est interdit.

L audit porte « lecture » comme preuve pour ce defaut : il a ete lu, jamais
mesure, et son auteur ne connaissait pas la decision.

### ② S124-7 (L10) — la cle d article est la forme du document, pas une erreur

`src/lib/nachweis.js`, `gemeldetSetzen` · banc `S124-7`

L10 demande une cle de LIGNE au lieu d une cle d ARTICLE, pour qu un article
planifie deux fois le meme jour puisse etre declare deux fois. Trois mesures le
refusent :

1. **Le formulaire n a qu UNE case par article et par jour.** La colonne se
   choisit sur `art.spalte[gabarit]` — l ARTICLE, jamais la ligne de plan
   (`spaltenAmTag`, `lnwMaterial.js`). Une SECONDE ligne du meme article le meme
   jour part deja dans la remarque avec le motif `spalte_belegt`. Une Meldung par
   ligne n aurait nulle part a s imprimer.
2. **Une ligne de materiel n a PAS d identite stable.**
   `materialZeileNormalisieren` ne pose aucun id, et `materialSetzen` comme
   `materialEntfernen` travaillent par INDEX, que `splice` decale. Ranger
   `lnw.gemeldet` sous l index rattacherait en silence une declaration a un AUTRE
   article des la premiere suppression — la faute exacte de la famille que ce lot
   repare.
3. **La perte n en est plus une au document.** `gemeldetTabelle` ADDITIONNE
   desormais les lignes du meme article (S071-6, corrige dans ce lot), et c est
   cette somme que la colonne ET la remarque lisent. Une cle de ligne ne
   changerait pas un chiffre du document imprime.

**Ce qu il faudrait**, le jour ou la maison voudra une declaration par ligne : un
`id` STABLE sur la ligne de materiel, pose a la creation et migre pour les
Nachweise deja stockes, puis le panneau qui le passe et le relit —
`src/modules/einsatzsteuerung/components/NachweisPanel.jsx:561,571`, seul appelant
et seul lecteur en production, HORS du perimetre L03. C est une decision de
modele de donnees avec migration, pas un correctif de bibliotheque.

### ③ A.2 / LL480-L4186 (L16) — le releve ne traverse pas d une personne a l autre

`src/lib/lohn.js`, `istEinsatz` · banc `L16-A2-istEinsatz`

L16 demande une garde sur le NOM : `istEinsatz` applique `istRec` sans verifier
qu il appartient a cette personne. Trois mesures le refusent :

1. **Le releve ne traverse jamais d une personne a l autre.** `istFuer`
   (`src/modules/zeitbefund/leser.js:154`) est la SEULE porte qui fournit `istRec`
   en production — tous les appelants de `lohnVoll` passent par elle. Elle range
   par CASE (`e.id`, repli `eKey(weekTag, block, tag, pi)`), la case d UNE
   personne, et l identite du Befund porte `p:<personne>` (`zeitbefundId`), vide
   sans personne. Mesure : le releve de la ligne 0 rend `null` pour la ligne 1 de
   la meme Schicht le meme jour.
2. **Une ligne sans nom est payee zero par construction.** `lohnVoll` lit
   `lohnStamm(sd, e.name)` : sans nom, pas de taux, donc `grund = 0`, et
   `zuschlaegeFuer` rend une liste vide (`!rate`). Les heures d une ligne anonyme
   n achetent rien.
3. **La garde serait inerte aujourd hui et un piege demain.** Le releve rendu par
   la porte ne porte AUCUN champ `name` — L16 le mesure lui-meme
   (`legacy/App.jsx:20564` n en ecrit pas). Une garde sur `istRec.name` ne ferait
   donc rien, et le jour ou un nom y serait ecrit, une simple variante de graphie
   ferait SILENCIEUSEMENT tomber une Abrechnung reelle au profit du plan : une
   perte d argent sans erreur, la famille exacte que ce lot repare.

**La moitie L01 du defaut reste entiere** : `lib/woche.js:795` fabrique encore un
id POSITIONNEL (`${week.tag}_${bi}_${d}_${pi}`), et c est la que le defaut de
L16 vit vraiment. Un `sid` persistant existe au niveau du JOUR
(`lib/schichtId.js`) ; ni `ist` ni `e.id` ne s en servent. Si la coordination veut
fermer la position, c est `e.id` et la clef de `state:ist` qu il faut porter sur
le `sid`, des deux cotes a la fois — `lib/woche.js` est hors de mon perimetre
(L04), et un changement d un seul cote perdrait tous les releves deja ecrits.

## Mes propres angles morts, cherches et trouves

Le fantome de R06 m a appris une regle que j ai ensuite appliquee a MES
soixante-quatre corrections : **quand une correction ELARGIT ce qu une mesure
accepte, il faut nommer ce qu elle doit continuer a REFUSER.** R06 disait « un
chevauchement compte » et oubliait « une ligne en double n est pas un
chevauchement ». J ai donc relu tous mes elargissements. Un seul autre avait le
meme defaut, et il etait a deux fichiers de la.

### S066-2 — mon elargissement acceptait un trajet REFUSE (`285cc060f`)

Ma premiere ecriture remplaçait `f.status === "Bestätigt"` par
`clean(f.status) !== "Storniert"`, en empruntant le vocabulaire des SCHICHTEN
de la ligne 55 du meme fichier. Or **« Storniert » n est pas un statut de
Fahrgemeinschaft** : le vocabulaire est `FG_STATUS` — Vorschlag, Bestätigt,
Abgelehnt, « Änderung erforderlich », Problem, Beendet
(`modules/fahrgemeinschaft/logic.js:598`). Mon filtre acceptait donc TOUT, y
compris un trajet **REFUSE** et un trajet **DEJA CLOS** : le conducteur d un
trajet refuse se declarait malade, et l ecran annonçait des passagers a pied
pour une course qui n aurait jamais lieu.

Et **mon banc testait la meme fiction** — il verifiait « Geplant » et
« Storniert », deux statuts qui n existent pas pour un trajet. Un banc qui
invente son vocabulaire ne garde rien.

Resserre sur les deux statuts qui veulent dire « ce trajet n aura pas lieu »,
Abgelehnt et Beendet — la regle que `fgAktualitaet` applique deja. Le banc lit
maintenant `FG_STATUS` DEPUIS la maison et tranche chaque statut : si la maison
en ajoute un, il force une decision. Il est rouge des deux cotes : 4 echecs sur
la base (le defaut d origine) et 2 sur ma premiere ecriture (l elargissement de
trop).

### Les autres elargissements, verifies et sains

- **S032-3** (repos avant le premier service) : une `vorwoche` absente ne
  fabrique rien, et passer la MEME semaine comme `vorwoche` donne un ecart
  enorme, donc aucun faux constat.
- **L16 #29** (le repos depuis la DERNIERE fin) : prendre la fin maximale ne
  peut que rapprocher du vrai repos.
- **S071-6** (`gemeldetTabelle` additionne au lieu d ecraser) : deux entrees du
  meme article sont deux quantites du meme article — c est le fait, et
  `gemeldetSetzen` n en pose qu une.
- **L16 #50** (`statusWirkung` insensible a la casse) : seule la casse change,
  aucune chaine nouvelle ne correspond.
- **S070-5** (la ligne Sakra non imprimee) : le constat est garde par
  `materialVorhanden`, il ne sort pas sur un jour sans materiel.
- **S078-4** (l avertissement « Kein Sakra ») : deja resserre pendant le lot
  sur `belegt` seul, pour ne pas crier un faux manque quand une carte
  precedente propose deja la personne.

### La question de L02 — un oubli d etat pose « par symetrie » ? MESURE

L02 a trouve chez lui une regression qu il avait introduite lui-meme : deux
lignes d oubli d etat (`setWelt(null)`, `weltRef.current = null`) ajoutees
**par symetrie** avec trois voisines, la ou la porte venait justement d ecrire
cet etat — et un compte sans droit Disposition passait de REFUSE a ADMIS en
silence. La leçon : **la symetrie apparente est un mauvais guide.**

J ai rejoue, pas relu. Toutes les lignes AJOUTEES de mon lot qui ressemblent a
une remise a zero (`git diff origin/bugs947/base...HEAD -- src/lib/`,
13 occurrences) sont des **declarations d accumulateur** en tete de fonction
pure — `const out = []`, `const index = new Map()`, `let gedruckt = 0`,
`const perDay = {}` : rien n y est ecrit avant, il n y a pas d etat a oublier.
Mon lot ne touche aucun composant React, aucun `useState`, aucun `ref`.

**Une seule de mes lignes a la forme exacte du piege de L02** : un effacement
pose JUSTE APRES une ecriture, dans `kastenSchluessels` (`planMerge.js:167`) —

```js
let k = kastenSchluessel(b);          // <- l ecriture
if (istAbgeleiteteSid(k)) k = "";     // <- mon effacement
```

et l ecriture est de moi aussi : S077-1 venait d apprendre a `kastenSchluessel`
a se rabattre sur le sid de pont. Le soupçon etait donc legitime : est-ce que
j efface ce que je viens de produire ?

Mesure, les deux etats joues sur les quatre bancs qui lisent ce chemin
(mes `S077-1-S077-2`, `JOSAN-V2-R16`, `JOSAN-V2-R17` et le banc maison
`src/lib/__tests__/w2-planmerge-drei-wege.test.js`) :

| | avec mon effacement | sans |
|---|---|---|
| total | **45 verts** | 43 verts, **2 rouges** |
| `la modification du serveur reste sur SON chantier` | vert | `expected '07:00-15:00' to be '08:00-16:00'` |
| `une insertion du SERVEUR ne decale pas ma modification` | vert | `expected '07:00-15:00' to be '09:00-17:00'` |

Les deux rouges sont le defaut S077-1 lui-meme : mon horaire repose sur le
Kasten d un autre chantier. Et **aucun autre banc ne change de verdict** : les
43 autres sont verts des deux cotes, donc l effacement ne detruit rien dont
quelqu un avait besoin. Les deux lignes ne se contredisent pas, elles se
completent : le repli sur le pont sert quand un Kasten a une identite PARTIELLE
(lundi sur le pont, mercredi avec un vrai sid — le vrai sid gagne), l
effacement ne frappe que le Kasten dont TOUTES les cellules sont sur le pont,
qui n a pas d identite du tout et se rapproche par son contenu.

Reponse : **non** — aucun oubli d etat pose par symetrie. Le seul effacement
de cette forme est porteur, et mesure dans les deux etats.

### La question de L08 — un identifiant a umlaut ? MESURE

Scan des 19 fichiers de `src/lib/` et des 35 bancs que j ai ecrits, apres
retrait des commentaires et de TOUS les litteraux de chaine (guillemets simples,
doubles et gabarits, les trous `${}` etant re-analyses recursivement, car c est
du code) : **un seul caractere non-ASCII subsiste hors chaine**, et c est
`src/lib/lnwMaterial.js:157`, le separateur `·` d un litteral de REGEX —
pre-existant (ligne 210 de la base), pas de moi, et pas un identifiant.

Tout le reste de mes non-ASCII est du TEXTE : titres de bancs en français et
libelles allemands (`Bestätigt`, `Einsätze`, `zu ergänzen`, `bitte prüfen`).

Reponse : **non** — aucun identifiant accentue ni a umlaut introduit par L03.

### Une observation adjacente, MESUREE et NON changee

S046-3 rend l equipe de la checkliste coherente avec ses Einsaetze : les deux
ecartent desormais un `Storniert`. Mais les DEUX s arretent a ce seul statut,
la ou la maison a une autorite ecrite et testee, `niemandVorOrt`, qui couvre
« Storniert ET les trois Ausfall » — et le depot documente deja cette etroitesse
comme une famille de defauts (`modules/fahrgemeinschaft/logic.js:565`, mot pour
mot : « le filtre comparait la chaîne à UN seul statut là où la règle métier
existe »). Mesure sur une grappe d un Kasten, le mardi marque :

| statut du mardi | `niemandVorOrt` | dans `team` | dans `einsaetze` |
|---|---|---|---|
| (aucun) | non | oui | oui |
| `Storniert` | oui | **non** | **non** |
| `Ausfallschicht bezahlt` | oui | oui | oui |
| `Ausfallschicht unbezahlt` | oui | oui | oui |

Donc la checkliste — un document qui PART AU CLIENT — nomme un homme comme
present un jour ou `niemandVorOrt` dit que personne n y etait. Je ne l ai PAS
change : la ligne du seul statut porte une decision numerotee (n°116), ce
n est pas un de mes 64 defauts, et surtout **rien dans le depot n enonce ce que
la checkliste doit faire d un Ausfall paye** — l annexe Personal a peut-etre
besoin de l y voir. Changer en silence ce qu un document client affirme serait
exactement ce que ce lot combat. C est une question pour le propriétaire, comme la
seconde moitie de S032-3.

## A ROUTER — ce que je n ai pas pu faire dans mon perimetre

### ① `arbzgMessung` a un troisieme parametre : trois appelants doivent le passer

S032-3 a ajoute un parametre OPTIONNEL `vorwoche` a
`arbzgMessung(woche, name, vorwoche = null)` : sans la semaine precedente, le
repos entre le dimanche soir et le lundi matin n est pas mesurable, et une
infraction de 11 h se taisait au bord de chaque semaine.

Le parametre est optionnel, donc **aucun appelant n est casse**. Mais trois
appelants ne mesureront le bord de semaine que le jour ou ils le passeront, et
tous trois sont hors de mon perimetre (lots L05 / L14) :

- `src/lib/smart/verbunden.js:526`
- `src/lib/smart/beifahrerPlan.js:184`
- `src/lib/assistent/faktenraum.js:436-437`

### ② Un libelle allemand neuf dans `checkliste.js` — L02 doit le traduire

S046-8 a introduit un texte neuf dans `src/lib/checkliste.js` :
`" + N ohne Menge (zu ergänzen)"`, dans `sollText`. Il n est traduit dans aucune
des cinq autres langues. La consigne interdit d ajouter une clef a `src/i18n.js`
hors du lot L02 : **a L02 d ajouter la clef, ou de nommer un libelle existant a
reutiliser**. En attendant, la phrase s affiche en allemand pour tout le monde —
ce qui est le cas de la plupart des libelles de ce fichier.

### ③ S124-7 : l identite stable d une ligne de materiel

Voir « Les refus » ②. Si la coordination veut la declaration par ligne, il faut un
`id` sur la ligne de materiel (pose a la creation, migre pour le stock), puis
`src/modules/einsatzsteuerung/components/NachweisPanel.jsx:561,571` — hors
perimetre.

### ④ A.2 / LL480-L4186 : l id positionnel de l Einsatz

Voir « Les refus » ③. `src/lib/woche.js:795` (lot L04) et
`src/legacy/App.jsx:20533` (lot L01) portent la moitie vivante du defaut.

### ⑤ Le predicat « ce trajet n aura pas lieu » est recopie

`src/lib/impakt.js` nomme desormais `["Abgelehnt", "Beendet"]` a la main, parce
que `modules/fahrgemeinschaft/logic.js` n exporte aucun predicat et appartient a
un autre lot. `fgAktualitaet` y applique la MEME regle (l.1121). Deux copies
d une regle divergeront : a la coordination de les reunir apres la fusion, en
exportant le predicat depuis le module et en l appelant ici.

### ⑥ La derniere divergence des deux lois du repos est chez L04

Voir « Le defaut de L05 » ci-dessus. Apres ma correction, les deux lois nomment
les memes deux bords ; il reste UN desaccord, et il n est pas de mon cote :
`ruheVerstoesse` (`lib/woche.js:1112`, lot L04) filtre `gap >= 0`, donc un
CHEVAUCHEMENT de deux services — le pire manquement au repos qui soit — sort de
son filtre en silence. `arbzgMessung` et `arbzgMap` le comptent pour zero
minute depuis JOSAN-V2-R06. C est exactement A.2/ruheVerstoesse, que le rapport
de L16 route a L04.

**CLOS le 16.10.2026, et ce n est pas ma mesure** — la coordinatrice cloud a lu
les deux blobs git et me l a rapporte : sur `origin/bugs947/base`,
`if(gap>=0&&gap<11&&…)` ; sur `origin/bugs947/integration`, `if(gap<11&&…)`
avec `ueberschneidung: gap<0` ajoute au resultat et un commentaire neuf qui
nomme le cas (« deux postes 06-14 et 10-18 le meme jour »). L16 et L04 le
confirment separement comme repare. Les deux lois du repos ont donc converge :
cette divergence-la n a plus rien a router. Je la laisse ecrite parce qu elle
dit ce que la fusion doit retrouver, pas ce qu elle doit faire.

### ⑦ Deux copies de `zahlVon`, et trois noms d export pris deux fois

Observation faite en appliquant le piege que L10 a signale (« avant d exporter un
nom, cherche-le dans tout le depot »). Mes TROIS seuls exports neufs,
`deutscheFeiertage`, `feiertageFuerJahr` (`lohn.js`) et `ruheLueckenAmTag`
(`arbzg.js`), sont uniques dans le depot — verifie avant chaque export. Mais trois noms de ma bibliotheque etaient DEJA pris deux fois,
AVANT ce lot :

| Nom | Les deux definitions | Risque |
|---|---|---|
| `zahlVon` | `nachweis.js:200` et `lnwMaterial.js:385` | **deux copies de la MEME regle** |
| `sollText` | `sollBesetzung.js:64` (« 1 × 150 SA ») et `checkliste.js:856` (le SOLL d un groupe de lignes de materiel) | deux sens differents |
| `kastenSchluessel` | `planMerge.js:133` (un bloc → ses clefs) et `checkliste.js:232` (kasten + semaine → ses clefs) | deux sens differents |

Le cas `zahlVon` est le plus couteux et il m a coute du travail en double : les
defauts S071-3, S071-4 et S075-4 sont **la meme faute, ecrite deux fois** (le
point des milliers allemands), et j ai du la corriger dans les deux fichiers.
Les deux copies sont aujourd hui IDENTIQUES, caractere pour caractere — je l ai
verifie. Elles divergeront a la premiere correction qui n en voit qu une : c est
la doctrine n°321 de la maison, « la clef se fabrique a un seul endroit ».
Les reunir touche des lecteurs de plusieurs lots, donc je ne l ai pas fait :
**a la coordination de trancher apres la fusion.** Les deux autres noms sont des
pieges muets pour qui ecrira un `import` de memoire.

### ⑧ `lohn.js` ligne 651 (544 sur la base) — la seconde moitie de S164-7, MESUREE et NON changee

La tranche vient de **L12**, pas de moi, et elle est a le propriétaire : un `proz` VIDE
sur une regle de Zuschlag **cochee active** doit-il valoir le STANDARD de la
regle — ce que fait `setNachweisSatz` dans SON ecran (« leeres Feld =
Standard ») — ou rester 0 EUR ? Sa mesure : **une nuit de dimanche sortait a
0,00 EUR de Zuschlag avec une regle active en face.** Sa moitie a lui est
posee ; la mienne est la ligne

```js
if(!r||!r.aktiv||!(+r.proz))continue;   // src/lib/lohn.js:651
```

Je n ai RIEN change : c est un chiffre de paie, et rien dans le depot n enonce
ce qu une regle active au taux vide doit payer. J ai mesure, parce que c est ce
qui manquait au dossier. Banc temporaire, joue puis **retire** — aucun banc ne
fige une decision qui n est pas prise. Repere calcule a la main : nuit du
dimanche 09.08.2026, 22:00-06:00, 480 min nettes, 18,00 EUR/h — NZ 25 % sur
8 h = **36,00** ; SZ 50 % sur les 2 h de dimanche (22:00-24:00) = **18,00** ;
total **54,00**. La mesure rend exactement cela.

| `proz` de la regle active | aujourd hui | sans la garde |
|---|---|---|
| `50` | SZ 18,00 · total 54,00 | identique |
| `""` (champ efface) | **regle sautee, ligne ABSENTE, total 36,00** | `+""` vaut 0 : **ligne a 0,00 EUR presente**, total 36,00 — PAS de NaN |
| `0` pose expres | regle sautee, **ligne absente**, total 36,00 | ligne a 0,00 presente |
| absent (`delete proz`) | regle sautee, total 36,00 | **total NaN** |
| `"12,5"` (virgule allemande) | **regle sautee en silence**, total 36,00 | **total NaN** |
| `"12.5"` / `"50"` (point, chaine) | 4,50 / 18,00 — passent | identique |

**Trois faits pour la fenetre, qu aucune relecture ne donne :**

1. **Ce que la garde protege n est PAS le champ vide.** `+""` vaut 0, donc le
   cas de L12 ne produit aucun NaN : la garde n y gagne qu une ligne a 0,00 EUR
   en moins. Ce qu elle protege vraiment, c est `proz` ABSENT ou **non
   numerique** : sans elle, `eur` vaut NaN, **le total du mois devient NaN et
   emporte avec lui le Nachtzuschlag SAIN de 36,00 EUR**. Mesure. C est la
   meme famille que S073-8 (une entree `null` dans `regeln`, « config abimee,
   import ancien ») : une regle illisible ne doit pas emporter les autres.
   Une correction qui retire la garde doit donc garder un refus explicite du
   non-numerique — l enonce de ce lot : **quand une mesure s elargit, nommer ce
   qu elle doit continuer a refuser.**
2. **Un troisieme cas, de l argent, que personne n a encore nomme :
   `"12,5"` a l allemande rend NaN, donc la regle est sautee EN SILENCE** — une
   regle active, au taux visiblement renseigne, qui paie 0,00 EUR. L ecran
   (`LohnBereich.jsx:2056`, `type="number"` + `+e.target.value`) ne peut pas
   l ecrire, mais un import ancien ou une config migree, si — c est par cette
   porte exacte que S073-8 est entre. Et ma bibliotheque sait deja lire un
   nombre allemand (`zahlVon`, S046-7/S071-3) : la regle existe, elle n est
   simplement pas appliquee ici.
3. **« vide = standard » n est PAS implementable ici pour toutes les regles.**
   Le « standard » de `setNachweisSatz` est une table ECRITE EN DUR,
   `{nz:25, sz:50, fz:125}` (`LohnBereich.jsx:1788`) — trois clefs. Dans
   `lib/lohn.js`, au moment du calcul, le seul standard retrouvable est
   `ZUSCHLAG_DEF.regeln` par `id` : `{z-nacht:25, z-so:50, z-fei:125, z-sa:20}`
   — les QUATRE regles livrees, et **rien pour une regle que l utilisateur a
   creee** (mesure : une `z-winter` a `proz:""` rend 0 et n a aucun standard a
   retrouver). Le taux vit dans `r.proz` et nulle part ailleurs : une fois le
   champ efface, l ancienne valeur est perdue. Aligner `lib/lohn.js` sur
   l ecran couvrirait donc les regles livrees et laisserait les regles maison
   exactement ou elles sont — ce qui est peut-etre acceptable, mais doit etre
   DIT, pas decouvert apres coup sur un bulletin.

Je n ai pas de mesure qui CONTREDISE L12 : son fait est juste, et son
incoherence entre les deux ecrans est reelle. J ajoute ce que la garde protege,
le cas de la virgule, et la limite du mot « standard ».

## Les deux tranches rendues par le propriétaire le 16.10.2026, et posees

Elles me reviennent par la coordinatrice cloud, qui porte la parole de la
fenetre de bureau. Les deux etaient dans « Ce que je n ai PAS change » : je les
avais mesurees, nommees, et refuse de les trancher seul. Elles sont faites, avec
leur motif ECRIT dans le code — c etait la condition posee : « ce n est plus une
invention si elle est documentee et assumee ». **Banc commun
`Q1-Q3-tranches-du-16-10` (10 tests), ROUGE sur le code precedent par trois
assertions, verifie sous `TZ=Europe/Berlin` et `TZ=UTC`.**

### Q1 — `arbzgPruefung` juge desormais LES DEUX bords d un creux de repos

`src/lib/arbzg.js`, section ③ de `arbzgPruefung` · **une ligne**, celle que
j avais annoncee : `if (l.tag !== tag) continue` devient
`for (const l of ruheLueckenAmTag(messung, tag))`.

Mesure : lundi 14:00-22:00 puis mardi 06:00-14:00, creux de 480 minutes (huit
heures, trois de moins que onze). AVANT, seul le mardi refusait ; le lundi
sortait **`frei`** — un jour qui est la MOITIE de l infraction. APRES, les deux
refusent, avec le meme `gemessen: 480`.

MOTIF : le texte de la maison dit lui-meme « Ruhe ZWISCHEN ZWEI Schichten », et
`ruheVerstoesse` (`woche.js`) nomme ses deux bords depuis toujours. Ce que la
tranche COUTE est assume et ecrit a cote de la ligne : la porte peut maintenant
refuser une journee a cause d une Schicht POSTERIEURE. Elle ne pouvait se poser
sans danger que parce qu `arbzgPruefung` **n a aucun appelant en production** —
c est ce fait, mesure pendant le lot, qui a rendu la decision bon marche. Et les
deux instruments de la maison disent desormais la meme chose : `arbzgMap`
(`planungsAssistent.js`) marque les deux bords depuis la correction du creux a
un seul bord de L05.

### Q3 — les minutes d un poste qui franchit minuit sont celles du jour ou il COMMENCE

`src/lib/arbzg.js`, au-dessus de `jeTag` · **aucun changement de comportement :
la regle est ECRITE, et un banc l epingle.** C est la seconde moitie de S032-3,
que l audit decrivait sans la prescrire. Je refusais de trancher parce que rien
dans le depot n enonçait la regle ; la fenetre m a rendu la main en demandant la
tranche ET son motif.

Le motif est une MESURE, pas une opinion — couper les minutes a 00:00 rend un
poste long INVISIBLE au plafond de dix heures (`net` retranche la pause de la
maison : 30 min des 5 h, 45 des 9 h, 60 des 10 h) :

| cas | jour de debut (la regle posee) | coupe a minuit |
|---|---|---|
| lundi 20:00-08:00, un SEUL service de 12 h (net 660) | lundi 660 → **REFUS** | 240 et 480 : aucune moitie au-dessus de 600 → **rien** |
| lundi 06:00-14:00 + lundi 22:00-06:00 (450 + 450) | lundi 900 → **REFUS** | lundi 570, mardi 330 → **rien** |
| lundi 22:00-06:00 puis mardi 06:00-14:00 | lundi 450, mardi 450 | mardi 780 → refus |

Les deux premiers cas sont des manquements REELS que la coupe tait, et le
premier est un service UNIQUE de douze heures qu aucune autre regle ne
rattraperait. Le troisieme est le seul ou la coupe voit plus loin, et il est
**deja refuse** par la regle des onze heures (le creux y vaut zero minute, et
depuis Q1 il refuse les deux jours). Une regle qui ne manque rien bat une regle
qui manque un service de douze heures.

Et la maison ne se contredit pas : `zuschlaegeFuer` (`lohn.js`) compte bien EN
JOURS DU CALENDRIER (« Wortlaut 455 »), et c est juste — une majoration est due
pour les heures qui TOMBENT un dimanche, un fait de calendrier. Le plafond, lui,
mesure une DUREE D AFFILEE. Deux questions, deux unites, chacune ecrite a son
endroit.

### Et une faute A MOI, trouvee par le banc de Q1 — `Number(null)` vaut LUNDI

La plus instructive des trois reponses. Mon helper `ruheLueckenAmTag`, pose
pendant le lot, commençait par `const d = Number(tag)`. Or **`Number(null)` vaut
0, et 0 est lundi** — comme `Number("")`, `Number([])` et `Number(false)`. Tant
que personne ne l appelait, cela ne coutait rien. La tranche Q1 l a branche sur
`arbzgPruefung`, **dont le parametre `tag` vaut `null` PAR DEFAUT** : une porte
legale appelee sans jour se serait vu refuser le lundi d un creux qu elle n a
jamais nomme. Un faux chiffre parfaitement plausible, pose par mon propre
elargissement.

Corrige le meme jour : un jour est un **entier de 0 a 6**, rien d autre — ni
`null`, ni `""`, ni `"1"`, ni 1.5. C est ce que l ancien `l.tag !== tag`
refusait par comparaison stricte, et **elargir la LECTURE ne doit pas elargir ce
qu elle ACCEPTE** : mon propre enonce, retourne contre moi pour la deuxieme fois
de ce lot. Le banc epingle les douze valeurs refusees et la porte appelee sans
jour.

## Ce que je n ai PAS change, et pourquoi

### Le VERDICT de `arbzgPruefung` sur le jour de depart du creux — TRANCHE

**Resolu le 16.10.2026.** Je l avais laisse en l etat parce que refuser aussi le
jour de depart refuse une Schicht a cause d une Schicht POSTERIEURE, et que
c est un choix de politique, pas une lecture. le propriétaire l a tranche et la ligne
est posee : voir « Les deux tranches rendues par le propriétaire », Q1.

### Le quatrieme piege de L05 ne s applique pas a mes fichiers

L ordre d une alternance d expression reguliere (`^(R|RE|NR|BELEG|LN)-?`
s arrete au premier membre qui colle, donc « RE-0112 » matche « R »). Verifie
mecaniquement sur mes dix-neuf fichiers : **ils ne contiennent AUCUNE alternance
d expression reguliere**, donc aucun piege de cette famille. Le site reel est
`src/lib/dokument/suche.js:51,103,151` — un sous-dossier de `src/lib/`, donc le
perimetre de L05/L14, qui l a trouve chez lui.

### La seconde moitie de S032-3 — les minutes imputees au jour de debut — TRANCHE

**Resolu le 16.10.2026.** Je refusais d inventer une regle legale en silence ;
la fenetre m a rendu la main en demandant la tranche ET son motif ecrit. La
regle est desormais ECRITE dans le code, avec sa mesure : voir « Les deux
tranches rendues par le propriétaire », Q3. Le comportement ne change pas — ce qui
change, c est qu il est enonce et garde par un banc.

### Un banc rouge sur la base, qui n est PAS un defaut de code

`src/modules/lohn/__tests__/e2b-octets-ohne-kondition.test.js` — 4 tests rouges
sous `TZ=UTC`, les 6 VERTS sous `TZ=Europe/Berlin`, et c est vrai AVANT comme
APRES mes corrections (verifie sur la base nue puis sur ma branche). C est un
artefact de fuseau du conteneur, pas un defaut : le depot suppose Europe/Berlin,
le conteneur cloud tourne en UTC. Rien a corriger ici ; le banc se lance avec son
fuseau.

## La methode, pour que la fusion puisse me contredire

Pour CHAQUE correction : lecture du texte a la ligne citee avant toute
modification (les numeros de l audit sont ceux de `76b259d1c`, donc exacts) →
correction → banc ecrit → `TZ=Europe/Berlin` ET `TZ=UTC` → le fichier corrige est
remis a son etat precedent (`git stash` ou `git checkout origin/bugs947/base --`)
→ le banc est relance pour le voir ROUGE → le fichier est restaure. Un banc qui
ne rougit pas sur l ancien code ne prouve rien et n a pas ete retenu.

Deux regles de ce lot, tenues partout :

- **un faux chiffre plausible passe tous les controles** : chaque resultat
  attendu d un calcul est compte A LA MAIN dans le banc, avec son calcul ecrit
  en commentaire, jamais releve en relisant le code. Une erreur de ma part
  (`6 × 1440` ecrit 9020 au lieu de 8640, dans le premier banc S032-3) a ete
  trouvee exactement comme cela ;
- **une heure de Berlin codee en dur est fausse six mois sur douze** : aucun
  decalage fixe nulle part. Les conversions jour → instant passent par
  `Intl.DateTimeFormat` avec `timeZone: "Europe/Berlin"`
  (`entscheidungen.js`) ou par les aides de la maison (`berlinTag`,
  `berlinTagPlus`, `dates.js`). Verifie identique sous UTC, Europe/Berlin et
  America/Los_Angeles — une correction qui n est juste que parce que le fuseau
  ambiant vaut Berlin n est pas une correction.
- **un banc appelle le vrai code** : il ne recopie jamais la formule qu il
  surveille. Le banc S078-3 interroge `darfEingeplantWerden` lui-meme et exige
  que la carte porte SA reponse ; le banc S073-3 compare la liste calculee des
  jours feries a celle que la maison a ECRITE pour 2026.

## Interdits respectes

Aucun deploiement, aucun `wrangler`, aucun `npm run test:db`, aucun script qui
ecrit ou remet a zero, aucun plafond ni seuil de banc releve, aucune fusion dans
`v2-socle`, aucun `push --force`, aucune PR, aucun fichier hors perimetre
modifie, aucune clef ajoutee a `src/i18n.js`, aucune reecriture d historique.
