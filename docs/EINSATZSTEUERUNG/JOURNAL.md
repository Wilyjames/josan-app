# Dynamische Einsatzsteuerung 360° — journal de construction

Une entrée par unité close. L'ordre vient de
`docs/KONZEPT-EINSATZSTEUERUNG-360-2026-08-14.md` §6, les décisions de §7,
les gardes de §8.

Règle du journal : **une unité n'est close que si sa porte est verte en
entier** — banc d'invariant, lint, suite, build, déploiement, et mesure à
l'écran. Une mesure de banc n'est jamais écrite « PASS » : elle s'écrit
`PASS-MESURE`. Seul l'écran donne `PASS-JOUE`.

Série des défauts : globale, elle continue le dépôt. Prochain numéro libre au
démarrage de cette campagne : **n152**.

---

## E0 · U0.1 — la Schicht porte le `maId` à côté du nom

**Ce que l'unité devait prouver.** Deux Mitarbeiter portant le même nom : le
coût et la note tombent sur le bon. Écrire les deux, lire l'identifiant
d'abord, retomber sur le nom pour les semaines anciennes — **sans migrer une
seule semaine enregistrée**.

**Le défaut d'origine, à la ligne près.** `maByName`
(`src/lib/lohn.js:131`) est un `find` : sur deux homonymes il rend toujours le
premier. Trente et un appels dans `App.jsx` en dépendent, dont le coût
d'équipe et la puce de note.

### Ce qui a été construit

| Fichier | Rôle |
|---|---|
| `src/modules/einsatzsteuerung/logic.js` | **neuf** — `maSuchen` · `idFuerName` · `namensPatch` · `personDerZelle` · `leereZelle`/`leereZeile`. Pur : ni réseau, ni KV, ni React. |
| `__tests__/u0-1-maid-auf-der-schicht.test.js` | **neuf** — 8 familles F1→F8, écrites AVANT l'implémentation. |
| `src/lib/woche.js` | sérialisation KV : indices 4-5 de la cellule. |
| `src/data/repositories/planung.js` | sérialisation backend (sidecar `v2kv`) — **le deuxième chemin d'enregistrement**. |
| `src/lib/vortag.js` | « Team vom Vortag » — **la deuxième porte d'écriture**, hors `setP`. |
| `src/legacy/App.jsx` | appel seulement : `setP`, `delP`, « Tag leeren », `addP`, `noteChip`, `teamKost`. |
| `src/i18n.auto.js` | 3 motifs neufs × 5 langues (I6). |

### Les deux décisions de fond

**① Un nom ambigu n'écrit AUCUN identifiant.** Poser le premier des deux
homonymes aurait cimenté le défaut dans le stockage au lieu de le corriger :
la lecture aurait alors été *certaine* et *fausse*. `idFuerName` ne rend un
identifiant que si le nom désigne une personne et une seule.

**② Un identifiant qui ne désigne plus personne ne retombe jamais sur le
nom.** Ce repli-là rendrait précisément l'homonyme — avec, en plus,
l'autorité d'un enregistrement. `personDerZelle` répond `unbekannt` et dit
pourquoi.

### Balayage de famille (I8)

Le motif cherché n'était pas « où lit-on `gemeldet` » mais **« par où une
cellule est-elle écrite, effacée ou sérialisée »**. Trois portes, pas une :

1. `packWeek`/`unpackWeek` — le KV ;
2. `weekToRows`/`rowsToWeek` — le backend Supabase, qui aurait avalé les
   identifiants en silence ;
3. `teamVomVortagAnwenden` — qui écrit par `mut`, **en contournant `setP`** ;
   c'est la même contournement qui avait produit le JOSAN-P1-017.

Et six littéraux `{funktion:"",gemeldet:"",…}` écrits à la main, dont **deux
servent à EFFACER une case** (`delP`, « Tag leeren ») : ils auraient laissé
l'identifiant derrière eux — une case sans nom qui désigne encore quelqu'un.
Tous remplacés par `leereZelle()`.

### Porte (GATE)

| | Mesure |
|---|---|
| g1 banc | 8 familles, source = concept §5 prérequis 1 + §8 garde n°8 |
| g2 eslint | `EXIT=0` sur les 7 fichiers |
| g3 suite, tentative 1 | **ROUGE — 6 échecs.** Deux trouvailles réelles (ci-dessous) |
| g3 suite, tentative 2 | **371 fichiers · 6 454 tests · 0 échec** · `VITEST_EXIT=0` lu nu |

**Ce que la porte rouge a attrapé — les deux valaient la peine :**

① `unpackWeek` **inventait** `maId:""` sur des cellules qui n'en avaient
jamais porté, ce qui cassait l'invariant *aller-retour sans perte*
(`woche.test.js`). La relecture ne restitue plus que ce qui a été
enregistré — comportement aussi plus prudent pour les semaines déjà en base.

② Trois motifs allemands neufs sans leurs cinq traductions (I6), attrapés par
`i18n.logik.test.js`. Au passage, `« ${n} Mitarbeiter heißen so »` était une
phrase **interpolée** : intraduisible par construction. Devenue une phrase
fixe + un champ `anzahl`.

### Effet de bord assumé, à mesurer à l'écran

`teamKost` lisait `gemeldet ∥ abgerechnet` — **l'inverse** de la convention
maison (`weekEinsaetze` : `name = ab || gm`, et la Wochenbilanz l'écrit noir
sur blanc). Il facturait donc le taux du *déclaré* là où la paie retient le
*facturé*. Passer par la porte unique l'a aligné. Pas encore numéroté : un
défaut se numérote quand il est mesuré à l'écran, pas quand il est lu au code.

**Garde armée : G8** — un homonyme reçoit le coût, le lit et la note d'un
autre. Bancs F1, F3, F5.

### DÉFAUT n°152 — deux personnes du même nom, et rien pour dire laquelle

**Mesuré à l'écran** le 14.08 sur `https://josan-cockpit.de/?cb=CILXOwPl`,
mode démo, profil `master`, KW 33 · 10.08-16.08.26.

Protocole : Stammdaten → `+ Mitarbeiter` → nommé **« Enno Sandmark »**,
homonyme exact d'un Mitarbeiter existant, adresse « Hafenstrasse 1, Hamburg »
pour le rendre distinguable *en principe*.

**Ce que l'écran a répondu, verbatim :**

```
datalistOptions: ["Enno Sandmark","Gutar Mipavab","Arvid Brachfeld",
                  "Sverre Morgental","Joris Fernbach","Enno Sandmark"]
```

Deux entrées, chaînes identiques à l'octet près. Et sur la Schicht ouverte
(Kaiserslautern · Montag) la ligne affichait `Enno Sandmark` avec
`Σ 50:00 H/W` · `⏱ 1.0 H` · `★ 4.6` · `⚠ >10H` — la note **du premier**,
sans aucune façon de savoir ni de choisir.

**Pourquoi le banc ne pouvait pas l'attraper.** Il vérifiait la règle
d'écriture, et la règle était juste : un nom ambigu n'écrit aucun
identifiant, pour ne pas cimenter le premier homonyme. Le trou était
ailleurs — dans ce que l'ÉCRAN proposait. Résultat : l'identifiant
s'écrivait exactement quand il ne sert à rien (nom unique) et jamais quand
il sert. Troisième forme de défaut, déjà connue de cette maison : *la règle
est juste et lue, mais rien ne l'appelle quand le fait arrive.*

**Correction.** `namensListe(sd)` : un nom porté par une seule personne
reste **exactement** ce qu'il était — rien ne change pour la quasi-totalité
des lignes. Un nom partagé reçoit un discriminant lisible par un humain
(la commune de départ, sinon le téléphone, sinon l'identifiant). Choisir une
entrée distinguée écrit le **nom nu** dans la cellule + le bon identifiant à
côté : aucun lecteur par nom (Unterkunft, Fahrgemeinschaft, Bestätigung,
Lohn) ne change de clé.

**Famille balayée.** `setP` recevait la valeur brute et la passait aux
verrous `planbarGrund` / `absenzGrund` / à la notification d'affectation.
Avec une valeur discriminée, ces trois-là n'auraient trouvé personne — donc
auraient **accepté en silence**, ce qui est précisément le n°151 sous un
autre nom. L'identifiant est maintenant résolu en tête de `setP`, et les
verrous travaillent sur le nom nu.

**Constat annexe, non corrigé ici.** Stammdaten accepte un nom en doublon
sans un mot, alors que l'écran affiche juste dessous : « Ein
Mitarbeiter-Konto ist strikt an diesen Namen gebunden ». À traiter à part —
c'est une règle de saisie, pas de planification.

### g6 · g7 · g8 — mesure à l'écran, build `HWChQlnZ`

`https://josan-cockpit.de/?cb=HWChQlnZ` · chunk chargé vérifié :
`index-HWChQlnZ.js` (le sw annonce le build pendant que la page tourne encore
sur l'ancien JS — d'où la vérification du chunk, pas du sw).

**① La liste de noms — avant / après, verbatim.**

Sans homonyme (référence) :
```
["Enno Sandmark","Gutar Mipavab","Arvid Brachfeld","Sverre Morgental","Joris Fernbach"]
```
Avec l'homonyme :
```
["Enno Sandmark · Flörsheim-Dalsheim","Gutar Mipavab","Arvid Brachfeld",
 "Sverre Morgental","Joris Fernbach","Enno Sandmark · Hamburg"]
```
Les quatre noms uniques n'ont pas bougé d'un caractère. Seuls les deux
homonymes reçoivent un discriminant, et il apparaît sur les DEUX — sinon
c'est le second qui serait « le bizarre ».

**② L'attribution suit l'identifiant — Kaiserslautern, ligne Enno Sandmark.**

| | cellule | puces |
|---|---|---|
| avant | `Enno Sandmark` | `Σ 50:00 H/W` · `⏱ 1.0 H` · **`★ 4.6`** · `DOPPEL: 2×` · `⚠ >10H` · `⚠ <11H RUHE` |
| après | `Enno Sandmark` | `Σ 50:00 H/W` · `⏱ 1.0 H` · `DOPPEL: 2×` · `⚠ >10H` · `⚠ <11H RUHE` |

La cellule garde le **nom nu** : aucun discriminant n'a fui dans la donnée.
Et `★ 4.6` a disparu — la note suit le Dorian de Hambourg, qui n'a aucun
événement de notation. Preuve falsifiable : si la puce était restée, la
correction ne valait rien.

**③ Non-régression (g8), dans la même vue.** Bf Bruchsal · Mittwoch :
`Gutar Mipavab` garde `★ 3.2` pendant que Dorian n'a plus d'étoile. Une ligne
voisine, intacte.

Console : aucune erreur. Réseau : aucun 4xx/5xx (30 requêtes, toutes 200).

**Verdict U0.1 : PASS-JOUE.**

*Réserve honnête :* la capture PNG n'a pas pu être écrite dans `shots/` — le
navigateur intégré ne sait pas enregistrer sur le disque, et aucun Chrome
n'est connecté. Les valeurs ci-dessus sont relevées `verbatim` à l'écran, pas
au stockage ni au code.

**Environnement de la mesure.** Mode démo (écritures avalées, données réelles
intactes), profil `master` — **non modifié**, donc rien à restaurer. Aucun
objet `P-*` laissé en production : l'homonyme de test vivait en mémoire et a
disparu à la sortie du mode démo.

---

## E0 · U0.2 — une seule porte pour la couche A

**Ce que l'unité devait prouver.** « Retirer un verrou DANS la porte →
l'écran et `setP` changent ensemble. » Garde **G1** : *le cockpit montre
vert, l'écriture refuse* — panne déjà vécue (JOSAN-P1-022).

### Ce que la lecture a trouvé : la règle existait en QUATRE endroits

| endroit | ce qu'il vérifiait |
|---|---|
| `freieKandidaten` (écran) | congés · formations **(via une `Map`)** · documents · disponibilité |
| `setP` (écriture) | documents · congés · formations **(via un balayage de tableau)** · disponibilité |
| panneau d'impact (`nichtPlanbar`) | documents seulement |
| « qui pourrait remplacer » (`ersatz`) | documents + congés — **pas les formations** |

Deux constats qui ne se voient qu'en les mettant côte à côte :

**① « En formation » avait deux implémentations.** Une `Map` clée
`maId|jour` côté écran (`schulungsSperren` + `inSchulung`), un balayage de
tableau avec période `von..bis` côté écriture. La `Map` ne connaît qu'un
jour à la fois. Deux codes pour une règle, c'est une divergence qui attend
son cas limite.

**② La liste « qui pourrait remplacer » proposait des gens partis en
formation.** Troisième copie de la règle, déjà divergente — elle ignorait
purement et simplement les Schulungen. C'est le cas où l'on cherche un
remplaçant en urgence : exactement le moment où l'erreur coûte le plus.

### Ce qui a été construit

`darfEingeplantWerden(ma, schicht, kontext) -> {erlaubt, gruende[]}` dans
`mod/logic.js`. Pure. Elle n'invente aucune règle : elle **appelle**
`maPlanbar` (qui reste dans `verwaltung/logic.js`) et rassemble les trois
autres. Quatre codes de refus nommés : `dokument` · `abwesend` · `schulung`
· `nicht_verfuegbar`.

Les cinq appelants passent par elle : `setP`, `gesperrt` de l'assistant,
« Team vom Vortag », le panneau d'impact, la liste des remplaçants.
**`planbarGrund` et `absenzGrund` ont disparu de `App.jsx`** — et le
monolithe n'importe même plus `maPlanbar`, `funktionenVon` ni `PRUEF_LABEL` :
la règle métier a quitté l'écran.

### Les trois décisions de cette unité

**① « Déjà planifié ce jour » n'entre PAS dans la porte.** L'assistant le
traitait comme une « exclusion dure, jamais négociable » — mais la
Doppelschicht est un cas métier réel : la Wochenbilanz lui consacre une
table, le plan affiche `DOPPEL: 2×`. En faire un interdit ferait refuser à
l'écran ce que la maison facture. Il reste un filtre de **proposition**, et
il porte désormais ce nom.

**② L'assistant appelle la porte LUI-MÊME.** Ma première version le rendait
dépendant d'un prédicat injecté par l'appelant. Trois bancs écrits à des
mois d'intervalle affirmaient le contraire — et ils avaient raison : un
appelant qui oublie de brancher le prédicat proposerait des gens en congé,
**sans que rien ne le signale**. Un refus remplacé par un silence est pire
que le défaut d'origine.

**③ Le motif de refus garde tout ce qu'il disait.** Période du congé, thème
de la formation, état de contrôle du document. Une porte qui répond « Urlaub
genehmigt » sans les dates oblige l'Einsatzleiter à aller les chercher
ailleurs — j'ai failli livrer cet appauvrissement.

### Porte (GATE)

| | Mesure |
|---|---|
| g1 banc | `u0-2-eine-tuer.test.js`, 7 familles F1→F6 |
| g2 eslint | `LINT_EXIT=0` |
| g3 suite, tentative 1 | **ROUGE — 5 échecs** (4 fichiers) |
| g3 suite, tentative 2 | **372 fichiers · 6 463 tests · 0 échec** · `VITEST_EXIT=0` lu nu |

**Les cinq échecs, et ce qu'ils disaient.** Tous des bancs qui épinglaient
l'ANCIENNE architecture — dont deux qui lisaient le texte source d'`App.jsx`
à la recherche de `planbarGrund`. Aucune assertion n'a été affaiblie :
« un homme en congé n'est jamais un candidat » est mot pour mot la même ;
seule la façon de fournir le fait a changé (une `Map` pré-calculée devient
l'Antrag approuvé que la porte lit). Les deux preuves structurelles cherchent
désormais `tuerFuerName` **et** vérifient que `const planbarGrund=` et
`const absenzGrund=` ont disparu du monolithe — une preuve plus forte
qu'avant, parce qu'elle atteste l'absorption au lieu de la présence d'un nom.

### g6 · g7 · g8 — mesure à l'écran, build `A9xeO43g`

`https://josan-cockpit.de/?cb=A9xeO43g` · chunk chargé vérifié :
`index-A9xeO43g.js`. Mode démo, profil `master` (non modifié).

**Le fait choisi.** Le jeu de démo porte déjà un congé approuvé —
`Gutar Mipavab · Urlaub / Abwesenheit · GENEHMIGT · 2026-08-20 → 2026-08-20`,
relevé dans l'écran Anträge. Aucune donnée inventée pour la mesure.

**Les deux côtés, dans une seule image (KW 34, Donnerstag 20.08) :**

| côté | ce que l'écran a répondu, verbatim |
|---|---|
| écriture | `⛔ Gutar Mipavab kann nicht eingeplant werden — Urlaub genehmigt · 20.08.26` — et la cellule est restée **vide** |
| écran | **Beste Vorschläge** : `Sverre Morgental` · `Arvid Brachfeld` · `Enno Sandmark` — et `Gutar Mipavab [URLAUB]` sous **🔒 Nicht verfügbar** |

L'assistant ne propose plus ce que l'écriture refuse, **et il dit pourquoi**.
C'est exactement la panne JOSAN-P1-022 prise à l'envers : la machine ne se
contredit plus à un clic d'intervalle, parce qu'il n'y a plus deux codes à
faire diverger.

Le motif porte sa date (`· 20.08.26`) — la décision ③ tient à l'écran, pas
seulement au banc.

**Non-régression (g8).** La liste de noms du défaut n°152 reste
`["Enno Sandmark","Gutar Mipavab","Arvid Brachfeld","Sverre Morgental","Joris Fernbach"]`
— cinq noms nus, aucun discriminant, puisqu'il n'y a pas d'homonyme.
Console : aucune erreur.

**Verdict U0.2 : PASS-JOUE.**

*Même réserve qu'en U0.1 :* la capture PNG n'a pas pu être écrite dans
`shots/` (le navigateur intégré n'écrit pas sur le disque, aucun Chrome
connecté). Les valeurs sont relevées `verbatim` à l'écran.

**Garde armée : G1** — le cockpit montre vert, l'écriture refuse.
Bancs F3 (symétrie) et F4 (retirer un verrou change les deux côtés).
Aucun objet `P-*` en production : la démo vit en mémoire.

---

## E0 · U0.3 — l'état de donnée sur chaque nombre

**Ce que l'unité devait poser.** Prérequis 3 (C3) : `gemessen |
berechnet | geschaetzt | unbekannt`, et la règle d'agrégation — « un total
qui contient un `unbekannt` LE DIT : *ca. 274 EUR, ohne Unterkunft —
Adresse fehlt*. `unbekannt` n'est jamais 0, jamais 100, jamais silencieux. »

**Le mensonge que ça ferme, et il existe déjà.** `calcFuelWeek`
(`src/lib/geld.js:124`) compte ses échecs dans `fails` — il SAIT donc qu'il
ne sait pas — mais son total sort comme un nombre ordinaire. À l'écran, un
zéro qui veut dire « je n'ai pas la donnée » et un zéro qui veut dire « ça
ne coûte rien » s'écrivent du même caractère. Le premier fait budgéter dans
le vide.

### Les quatre règles

1. un poste `unbekannt` **sort du calcul** — jamais compté zéro ;
2. il est **nommé** dans le total, avec son motif ;
3. un total dont tout est inconnu vaut **`null`**, pas 0 ;
4. un total ne peut pas être **plus sûr** que la moins sûre de ses parties
   (`LAGE_RANG`, le minimum commande).

Et la règle de D2, posée ici parce qu'elle est une propriété du type :
`darfRanken(lage)` — `gemessen` et `berechnet` peuvent départager,
`geschaetzt` et `unbekannt` non.

### `vergleichbar` — la distinction qui compte

Deux totaux affichent `300 €` : l'un est complet, l'autre ignore
l'Unterkunft. S'ils se comparent, **celui dont on sait le moins gagne**.
C'est la garde **G2** vue depuis les nombres au lieu des notes, et c'est le
retournement que le concept nomme « le plus dangereux de toute cette
refonte ». D'où deux drapeaux distincts : `vollstaendig` (rien ne manque) et
`vergleichbar` (complet **et** assez solide pour départager). Un total troué
s'affiche ; il refuse d'être opposé à un autre.

### Ce que j'ai gardé HORS de cette unité

Le seuil de discernabilité de 10 % (D2, « sous 10 % de l'estimation le
cockpit écrit *gleichwertig* »). Il appartient à U5.2 : ici il n'aurait rien
à comparer. Poser une constante sans son usage, c'est poser une décision que
personne ne relira au moment où elle comptera.

### Porte (GATE)

| | Mesure |
|---|---|
| g1 banc | `u0-3-datenlage.test.js`, 8 familles F1→F8 |
| g2 eslint | `LINT_EXIT=0` |
| g3 suite | **373 fichiers · 6 471 tests · 0 échec** · `VITEST_EXIT=0` lu nu |
| I6 | `ca.` · `ohne` · `unbekannt` ajoutés en fr/en/tr/pl/ro |

**Verdict U0.3 : PASS-MESURE.** Unité de logique pure, sans surface d'écran :
son premier affichage réel arrive à **U5.4**, quand un total composé
s'affiche pour de bon. C'est la forme que la porte autorise (g7) et l'étape
E0 porte déjà deux `PASS-JOUE` (U0.1, U0.2). Ce n'est pas « joué » et ce
n'est pas écrit comme tel — un banc n'est pas un navigateur.

### g6 · g8 — build `DeJDf5Ye` vérifié en production

`https://josan-cockpit.de/?cb=DeJDf5Ye` · chunk chargé : `index-DeJDf5Ye.js`.
Profil `master` (non modifié), démo entrée puis sortie.

Une unité pure n'a pas de dispense de **non-régression**. Les deux sondes
voisines rejouées sur le nouveau build :

| sonde | résultat |
|---|---|
| n°152 — liste de noms | `["Enno Sandmark","Gutar Mipavab","Arvid Brachfeld","Sverre Morgental","Joris Fernbach"]` — 5 noms nus, inchangée |
| U0.2 — la porte | `⛔ Gutar Mipavab kann nicht eingeplant werden — Urlaub genehmigt · 20.08.26`, cellule restée vide |

Console : aucune erreur. Le fichier `logic.js` a grossi de trois unités sans
que les deux gardes déjà armées (G8, G1) ne bougent d'un caractère.

---

## CLÔTURE E0 — revue de code, revue de sécurité, rejeu des gardes

### Revue de code sur le diff d'étape — SIX trouvailles, dont deux graves

Toutes sur `src/modules/einsatzsteuerung/logic.js`, donc sur du code déjà
déployé. Corrigées et benchées avant la clôture.

| # | trouvaille | gravité |
|---|---|---|
| 1 | `abwesenheitAm` rapprochait les congés par le **NOM**, alors que les Anträge portent `mitarbeiterId` | **haute** |
| 2 | le discriminant du n°152 n'était **pas garanti unique** | **haute** |
| 3 | la date de référence des documents avait glissé sans être déclarée | moyenne |
| 4 | `summe([])` annonçait « complet » sur un total vide | moyenne |
| 5 | `lageText` mettait « ca. » sur des nombres exacts | basse |
| 6 | `isoVon` devinait les chaînes ISO en heure UTC | basse |

**① Le plus grave, et le plus instructif.** La porte se vantait de juger
« la personne résolue » — et rapprochait les congés par le nom. Deux
homonymes partageaient donc tous leurs congés : l'un se voyait refuser les
vacances de l'autre, l'autre pouvait être planifié pendant les siennes.
C'est **exactement le défaut que U0.1 était censé fermer**, réintroduit par
la porte de U0.2. Mon banc F2 ne l'a pas vu parce qu'il ne testait les
homonymes que sur les *formations*, qui utilisaient déjà l'identifiant.
Corrigé avec la même doctrine que les cellules : identifiant d'abord, nom
seulement pour les enregistrements qui n'en portent pas (F2bis, F2ter).

**② Une correction pire que le défaut.** Deux Thomas Müller tous deux à
Hambourg redonnaient « Thomas Müller · Hamburg » deux fois — et cette fois
`eintragFuerWert` prenait le premier **en silence** et écrivait son
identifiant. La cellule devenait *certaine et fausse*, alors que
l'ambiguïté d'origine se déclarait au moins (`eindeutig:false`). La liste
descend maintenant d'un cran tant que la collision dure (F11, F12).

**③ Décision déclarée, plus un effet de bord.** `planbarGrund` jugeait les
documents à la date d'aujourd'hui ; la porte les juge à la date de la
Schicht. Je **garde** le nouveau comportement — un homme dont le titre
expire le 30.09 n'a pas le droit d'être sur la voie le 20.11, et juger à
aujourd'hui ne bloquerait qu'au moment où il est trop tard pour replanifier.
Effet assumé : planifier loin devient plus sévère. Banc F1ter.

### L'aveu qui compte plus que les six

En écrivant ces bancs, j'ai découvert que **le verrou documents n'avait
jamais été exercé**. Mon montage utilisait `voraussetzung` au lieu de
`pflicht`, et `pruefung: "geprueft"` au lieu de `pruefung: {status}` — ni
l'un ni l'autre n'existe dans `maPlanbar`. Pire : le banc F1 ④ s'en était
**excusé par un commentaire** (« s'il ne déclenche pas ici, c'est que… »)
au lieu de corriger le montage. Une échappatoire écrite là où il fallait
une assertion. Le verrou le plus important de la porte est désormais testé
dans les deux sens (valide avant le 30.09, refusé après).

### Revue de sécurité — aucune vulnérabilité HIGH ni MEDIUM

Portée réelle de E0 (le diff proposé par la compétence remontait 328
commits). Pas de nouvel appel réseau, pas d'`eval`, pas de
`dangerouslySetInnerHTML`, aucune barrière serveur touchée — `noteSichtbar()`
en particulier reste intacte, comme D3 l'exige. Le `maId` stocké dans la
semaine est un identifiant interne opaque, lisible seulement par des profils
qui lisaient déjà la semaine.

**Un choix de confidentialité, pas une faille.** Mon échelle de discriminant
utilisait le numéro de téléphone. `data.stammdaten` — numéros compris — est
déjà chargé côté client pour tout profil qui ouvre le plan : l'afficher
n'ouvrait donc aucun accès nouveau. Mais cela faisait passer un numéro
personnel de « en mémoire » à « écrit à l'écran », dans une liste que lisent
aussi les profils en lecture seule (statistiker, material, lohn). Échelle
désormais : commune → rang neutre → identifiant. Jamais de donnée
personnelle comme étiquette.

*Note de méthode :* la compétence prescrit des sous-agents parallèles ;
l'invariant I9 de la campagne les interdit (fil unique). J'ai gardé
l'invariant et fait l'analyse en direct.

### Rejeu des gardes — build `D_ZOY-F2`, à l'écran

**G8 · un homonyme reçoit le coût, le lit et la note d'un autre.**
Rejouée sur le cas EXACT que la revue a démasqué : deux « Enno Sandmark »
de la **même commune**.

```
["Enno Sandmark · Flörsheim-Dalsheim", "Gutar Mipavab", "Arvid Brachfeld",
 "Sverre Morgental", "Joris Fernbach", "Enno Sandmark · Flörsheim-Dalsheim 2"]
6 entrées · 6 uniques
```

Le rang neutre `2` prend le relais quand la commune ne suffit plus. Aucun
numéro de téléphone. Avant la revue, ce même cas rendait deux entrées
identiques et écrivait le mauvais identifiant avec assurance.

**G1 · le cockpit montre vert, l'écriture refuse.**
```
⛔ Gutar Mipavab kann nicht eingeplant werden — Urlaub genehmigt · 20.08.26
```
Cellule restée vide. Console : aucune erreur.

---

## E0 SOCLE — CLOSE

| unité | verdict | preuve | défaut | commit |
|---|---|---|---|---|
| U0.1 · `maId` sur la Schicht | **PASS-JOUE** | `★ 4.6` disparaît quand on désigne l'autre Dorian | **n152** | `43e17a9` |
| U0.2 · une seule porte | **PASS-JOUE** | refus + `🔒 Nicht verfügbar [URLAUB]`, les deux côtés | — | `720fca2` |
| U0.3 · état de donnée | **PASS-MESURE** | pure ; premier écran à U5.4 | — | `44735f9` |
| clôture · revue + sécurité | — | 6 trouvailles corrigées, 2 graves | — | ci-dessous |

**Gardes armées :** **G8** (bancs F1, F3, F5, F9, F10, F11, F12) ·
**G1** (bancs F3, F4). Les deux vérifiées à l'écran le 14.08 sur `D_ZOY-F2`.

**Suite :** 373 fichiers · 6 478 tests · 0 échec.

**Ce que E0 laisse à l'étape suivante :** l'état de donnée (U0.3) n'a encore
aucun écran. Il en aura un à U5.4. D'ici là, `vergleichbar` et `darfRanken`
existent mais ne protègent personne — ce sont des promesses, pas des gardes.

**Aucun objet `P-*` en production.** Tout le travail de mesure a eu lieu en
mode démo, dont les écritures vivent en mémoire.

---

## E1 · U1.1 — le Befund : trois couches, jamais fondues

**Ce que l'unité devait poser.** §6 étape 1 : « le Befund en lecture seule —
ne touche à rien, et révèle immédiatement si la donnée est assez bonne pour
le reste ». Trois couches : **A** les interdits (de la porte, U0.2) · **B**
les avertissements (ArbZG, repos, certificat périmé, pas de lit) · **D** la
Datenlage. Et : « chaque item porte son motif ET SA RÉPARATION ».

### Pourquoi la séparation EST l'invariant

Ce n'est pas une question de présentation.

· **Fondre B dans A** ferait refuser ce que la maison accepte — un certificat
en cours de renouvellement, une Doppelschicht assumée. Le concept est
explicite : *« l'app avertit, elle ne décide pas à la place de
l'Einsatzleiter — il peut avoir une raison »*. Donc `erlaubt` ne regarde
QUE la couche A.

· **Fondre D dans B** ferait passer « je ne sais pas » pour « c'est
mauvais ». C'est le retournement que tout ce cockpit combat : ne rien savoir
de quelqu'un ne doit jamais devenir un jugement sur lui.

### La réparation, pas seulement le motif

Un constat sans réparation est une plainte : il dit au planificateur qu'il a
un problème, pas quoi en faire. Les dix réparations vivent dans **une table
unique** (`REPARATUR`, clée par code) — sinon la même situation recevrait
deux conseils différents selon l'écran qui la montre. Banc F4 : aucun item
ne sort sans `text`, sans `fix` et sans `wer`.

### La faute d'E0, attrapée avant la revue cette fois

J'avais injecté `expiredCerts` et `maUnterkunftAm` **par le contexte** —
donc oubliables en silence, exactement ce que la revue d'E0 m'avait reproché
pour le prédicat de l'assistant. Corrigé sur-le-champ :

· `maUnterkunftAm` est importée directement depuis `unterkunft/logic.js` ;
· `expiredCerts` créait un **cycle d'import** (`planungsAssistent → logic →
  planungsAssistent`). Elle a donc DÉMÉNAGÉ dans le module, et
  `planungsAssistent.js` la **ré-exporte** : `App.jsx` et les quatre bancs
  qui l'importent ne changent pas d'une ligne, et il n'existe toujours
  qu'une implémentation.

### Un choix de dosage, assumé

« Pas de lit » n'est signalé que si la Baustelle en demande un
(`entwurf.unterkunftNoetig`). Signaler l'absence d'Unterkunft sur un chantier
de proximité serait du bruit — et le bruit finit par masquer les vrais
manques. De même, la Datenlage ne dit RIEN quand tout va bien : on ne
signale pas ce qui est en ordre, sinon la liste cesse d'être lisible.

### Porte (GATE)

| | Mesure |
|---|---|
| g1 banc | `u1-1-befund-drei-schichten.test.js`, 7 familles F1→F7 |
| g2 eslint | `LINT_EXIT=0` |
| g3 suite | **374 fichiers · 6 485 tests · 0 échec** · `VITEST_EXIT=0` lu nu |
| I6 | 10 réparations × 5 langues |

### g6 · g8 — build `Yh2gD5pk`, sur les DONNÉES RÉELLES

`https://josan-cockpit.de/?cb=Yh2gD5pk` · chunk chargé : `index-Yh2gD5pk.js`.
Hors mode démo, profil `master`.

Pour une unité pure, la non-régression qui compte est celle du **graphe de
modules** : `expiredCerts` a changé de fichier et `planungsAssistent` la
ré-exporte. Si le cycle avait été mal résolu, l'app ne se chargerait pas.

| sonde | résultat |
|---|---|
| l'app charge et rend le Wochenplan | oui |
| liste de noms (données RÉELLES) | six premiers noms, **tous nus** — aucun discriminant |
| console | aucune erreur |

**Fait mesuré et utile pour la suite :** sur les données réelles, **aucun
homonyme n'existe aujourd'hui**. La correction du n°152 est donc *armée mais
dormante* — elle ne se déclenchera qu'au premier doublon de nom. C'est
exactement pour ce jour-là qu'elle a été écrite, et c'est la raison pour
laquelle il fallait la mesurer en démo : la production ne pouvait pas la
prouver.

**Verdict U1.1 : PASS-MESURE.** Unité pure ; le Befund n'a pas encore
d'écran — le tiroir est U1.3, le bandeau U1.4. E1 devra fermer avec au moins
un `PASS-JOUE`, et il viendra de là.

---

## E1 · U1.2 — le contexte se charge une fois. Zéro E/S pendant le geste.

**Garde G11**, risque n°11 du registre §8 : « le glisser-déposer rame et la
saisie s'efface ». Le motif n'est pas théorique ici — la garde anti-écho de
`storage.js:126-138` existe parce que des relectures pendant la frappe
**effaçaient les caractères que les gens tapaient**. Un cockpit qui
recalcule en permanence est, par nature, une machine à relire.

### Ce qui n'allait pas, et que j'avais moi-même écrit à U0.2

`tuerKontext` était un objet neuf **à chaque rendu** — donc à chaque frappe.
Faute de pouvoir poser un `useMemo` à cet endroit (retour anticipé de
`PlanEdit` au-dessus), je l'avais laissé tel quel avec un commentaire. Chaque
personne de chaque jour rebalayait alors **tous** les Anträge : sept jours ×
dix personnes × N demandes, par caractère tapé.

Corrigé au bon endroit : le `useMemo` est posé **juste au-dessus du retour
anticipé**, le dernier point où un hook est légal dans ce composant.

### Trois propriétés, pas une de plus

1. le contexte est une **valeur** — `Object.freeze`, aucune fonction, aucune
   promesse. Rien dedans ne peut partir lire quoi que ce soit plus tard (F2) ;
2. il porte ses **index** (absences et formations par identifiant),
   construits une fois ;
3. **l'index ne remplace pas la règle, il remplace le balayage.** Un index
   capable de répondre autrement que le balayage qu'il remplace est une
   deuxième règle qui s'ignore — et deux règles finissent toujours par
   diverger. Le banc **F3** vérifie l'égalité des deux chemins, jour par
   jour, personne par personne.

L'index applique la doctrine U0.1 : les Anträge porteurs de `mitarbeiterId`
sont indexés par identifiant, les autres par nom. Le repli est réservé aux
enregistrements qui n'ont pas mieux.

### Porte (GATE)

| | Mesure |
|---|---|
| g1 banc | `u1-2-kontext-einmal.test.js`, 5 familles F1→F5 |
| g2 eslint | `LINT_EXIT=0` |
| g3 suite | **375 fichiers · 6 490 tests · 0 échec** · `VITEST_EXIT=0` lu nu |

### g6 · g7 — mesure à l'écran, build `Df2tJExu`

`https://josan-cockpit.de/?cb=Df2tJExu` · chunk chargé : `index-Df2tJExu.js`.
Mode démo, Kasten « Kaiserslautern Hbf » ouvert (26 cellules).

**① Le budget de temps — frappe réelle, pas fonction isolée.**
Onze caractères tapés dans une cellule de nom, chronomètre autour du chemin
SYNCHRONE complet (`setP` → `namensPatch` → porte → mutation → rendu) :

```
frappes 11 · min 0,10 ms · médiane 10,70 ms · max 14,40 ms
```

Budget du concept : **< 50 ms**. Tenu avec plus du triple de marge. J'ai
mesuré le geste plutôt qu'une fonction isolée parce que c'est le geste qui
rame, et c'est le geste que la garde protège.

**② Zéro E/S pendant le geste — la moitié qui compte.**

```
requêtes avant 59 · après 59 · delta 0   (11 frappes)
valeur finale : « Sverre Morgental » — 11 caractères tapés, 11 présents
```

Aucune requête déclenchée par la frappe, et **aucun caractère mangé**. C'est
la propriété anti-écho mesurée au lieu d'être promise : la garde de
`storage.js` existe parce que des relectures effaçaient ce que les gens
tapaient ; ici la relecture n'a pas lieu.

Console : aucune erreur.

**Verdict U1.2 : PASS-JOUE.**

*Réserve honnête :* la capture PNG a échoué — le volet navigateur était
masqué, donc la page ne compose plus d'images. Pour la même raison, la
première tentative de mesure (par `requestAnimationFrame`) s'est bloquée :
rAF est gelé sur un onglet non affiché. La mesure retenue est purement
synchrone et ne dépend pas du compositeur. Les chiffres ci-dessus sont
relevés à l'exécution, dans la page, sur le build déployé.

**Garde armée : G11.**

---

## E1 · U1.3 — le tiroir : appel + rendu, rien d'autre

**Ce que l'unité devait tenir.** §7 D5 : « le tiroir dans App.jsx : appel +
rendu SEULEMENT. Pas de logique métier dans le monolithe. »

### Ce que « appel + rendu » veut dire concrètement

Si le monolithe groupait les constats par personne, décidait de l'ordre des
couches ou choisissait quelles sections afficher, la logique serait revenue
chez lui **par la porte de service** — et le prochain qui la modifie devrait
la chercher à deux endroits. `befundAnsicht()` forme donc les sections ;
l'écran boucle dessus. Le banc **F6** le vérifie sur le texte source : le
monolithe ne contient ni `EBENE_TITEL` ni filtre par couche.

Choix d'affichage assumés : l'ordre est fixe et il a un sens — **ce qui
empêche, puis ce qui alerte, puis ce qu'on ignore**. Et une couche vide ne
produit **pas** de section : un tiroir qui affiche trois titres vides
apprend au lecteur à ne plus le lire.

### Le défaut évité pendant l'écriture — une collision de nom

Une constante **locale** `befund` existe depuis des mois dans ce scope
(`App.jsx:2821`, le rapport de l'assistant). Mon appel s'y serait résolu —
**un objet, pas une fonction** — et le tiroir aurait planté à l'ouverture.

eslint l'a signalé comme *« 'befund' is defined but never used »* : le
symptôme, pas la cause. Il fallait lire ce que le symptôme impliquait — si
l'import n'est pas utilisé alors que je viens d'écrire l'appel, c'est que
l'appel désigne autre chose.

Corrigé par un alias à l'import (`befund as schichtBefund`), et non en
renommant la constante en place : elle appartient à du code que **I1** me
demande de ne toucher qu'en surface d'appel et de rendu. Le banc F6 fige
l'alias pour que la collision ne revienne pas par inadvertance.

### Une intermittence observée, et NON masquée

Suite, tentative 1 : **1 échec** — `src/data/__tests__/planung.test.js`,
« écrit le KV même si l'écriture tables échoue ». Le fichier relancé seul :
**18 tests verts en 1,7 s**. La passe complète avait duré **100,7 s** contre
~55 s d'habitude (machine chargée par les déploiements) ; le test repose sur
un `vi.waitFor`. C'est une fragilité de timing, pas une régression de cette
unité — mais je l'écris ici plutôt que de la classer « flake » et de
l'oublier : un test qui échoue sous charge échouera un jour en CI, et ce
jour-là personne ne saura qu'on l'avait déjà vu.

### Porte (GATE)

| | Mesure |
|---|---|
| g1 banc | `u1-3-tiroir-nur-anzeigen.test.js`, 6 familles F1→F6 |
| g2 eslint | `LINT_EXIT=0` (après correction de la collision) |
| g3 suite, tentative 1 | ROUGE — 1 échec, intermittence sous charge (voir ci-dessus) |
| g3 suite, tentative 2 | **376 fichiers · 6 496 tests · 0 échec** en 52,6 s · `VITEST_EXIT=0` lu nu |
| I6 | 3 titres de section × 5 langues |

### DÉFAUT n°153 — le tiroir était juste, et personne ne le voyait

**Mesuré à l'écran** le 14.08 sur `?cb=Ce2fwDzS`, mode démo, Kasten
« Kaiserslautern Hbf » ouvert (26 cellules).

Premier relevé, Kasten ouvert :

```
tiroir : AUCUNE SECTION      (alors que le calcul avait bien deux avertissements)
.frei-list : 0               ← le panneau est REPLIÉ
```

Après clic sur **« 🧠 Assistent: 1 »**, le tiroir apparaît, correct :

```
Hinweise (2)
Enno Sandmark  >10H  → Schicht kürzen oder Person tauschen
Arvid Brachfeld      >10H  → Schicht kürzen oder Person tauschen
```

**Le défaut n'est pas dans le calcul, il est dans l'endroit.** Le tiroir
était rendu à l'intérieur du panneau « Assistent », replié par défaut. Le
planificateur ne voyait donc « cette Schicht a 2 avertissements » **qu'en
ouvrant un panneau dont le but est de chercher quelqu'un d'AUTRE à
ajouter**. L'assistant parle des candidats ; le Befund parle de l'équipe
déjà là. Deux questions différentes n'ont pas à partager le même repli.

C'est la **troisième forme de défaut** déjà connue de cette maison — la
règle est juste, elle est calculée, mais rien ne la montre quand le fait
arrive — cette fois sous forme d'interface plutôt que de code. Même famille
que le n°152 : ce qui manquait n'était pas la règle, c'était sa porte
d'entrée à l'écran.

**Correction.** Le tiroir est rendu directement sous le tableau des
personnes, **visible dès que le Kasten est ouvert**. Le panneau Assistent
garde son rôle : proposer des candidats.

Suite après correction : **376 fichiers · 6 496 tests · 0 échec** ·
`VITEST_EXIT=0` lu nu.

### g6 · g7 après correction — build `Dkn1mLc6`

`?cb=Dkn1mLc6` · chunk chargé : `index-Dkn1mLc6.js`. Kasten ouvert,
**sans toucher au panneau Assistent** :

```
.frei-list : 0                 ← l'assistant est bien REPLIÉ
Hinweise (2)
Enno Sandmark  >10H  → Schicht kürzen oder Person tauschen
Arvid Brachfeld      >10H  → Schicht kürzen oder Person tauschen
```

Le tiroir est visible avec le plan. Groupé par personne, chaque point avec
son motif et sa réparation. **Une seule section** : les couches A et D sont
vides ce jour-là et ne s'affichent donc pas — F2 vérifié à l'écran, pas
seulement au banc. Console : aucune erreur.

**Verdict U1.3 : PASS-JOUE.**

*Réserve :* capture PNG toujours impossible (volet navigateur masqué, page
non compositée). Les valeurs sont relevées verbatim dans la page.

---

## E1 · U1.4 — le bandeau compte, il ne pourcente pas

**Ce que l'unité devait tenir.** §6 étape 1 : « Planungsqualität en NOMBRES,
jamais en pourcentages ; chaque ligne clique vers la LISTE des Schichten
concernées. » Et la forme que §17 donne au même principe : *« 11 Schichten
nicht bewertbar: Adresse fehlt (7), Schein nicht hinterlegt (4) — CETTE
LISTE VAUT PLUS QUE L'OPTIMISATION, c'est le plan de nettoyage des
données. »*

### Pourquoi jamais de pourcentage

« 92 % de qualité » ne dit à personne **quelle Schicht réparer**. Un
pourcentage se contemple ; un nombre de Schichten se corrige. Et il ment par
construction : 92 % sur huit Schichten et 92 % sur deux cents ne demandent
pas le même après-midi de travail.

### La décision moins évidente : on compte des SCHICHTEN, pas des constats

Deux hommes sans adresse le même lundi font **une** Schicht à réparer, pas
deux — parce que le planificateur ouvre un écran, pas deux. Banc **F3**.

Sans cette règle, le bandeau gonflerait ses chiffres à mesure que les
équipes grossissent : un chantier de dix personnes paraîtrait dix fois plus
abîmé qu'un chantier d'une seule avec exactement le même défaut. Le nombre
cesserait alors de mesurer le travail à faire pour mesurer la taille de
l'équipe.

Autres règles figées : un compte à zéro ne produit **pas** de ligne (on ne
félicite pas, on signale) ; l'ordre suit la gravité — ce qui empêche, puis
ce qui alerte, puis ce qu'on ignore ; chaque ligne garde son motif ET sa
réparation, sinon elle n'est qu'une plainte de plus.

### Porte (GATE)

| | Mesure |
|---|---|
| g1 banc | `u1-4-banner-zahlen.test.js`, 6 familles F1→F6 — vertes du premier coup |
| g2 eslint | `LINT_EXIT=0` |
| g3 suite, tentative 1 | ROUGE — 1 échec (ci-dessous) |
| g3 suite, tentative 2 | **377 fichiers · 6 502 tests · 0 échec** · `VITEST_EXIT=0` lu nu |
| I6 | `Planungsqualität` × 5 langues |

**Ce que la porte rouge a attrapé, et ce n'était pas cosmétique.**
`i18n.coverage.test.js` a vu le `×` de `{z.anzahl} × {tt(z.text)}` : un
nœud de texte JSX **brut**, qui échappe entièrement à `tt()`. Ce banc existe
à cause d'un défaut mesuré : *« un utilisateur français lisait "Tankbeleg
fehlt noch" en allemand au milieu d'un écran traduit »*. Un caractère isolé
paraît anodin jusqu'au jour où c'est une phrase entière qui emprunte le même
chemin. L'app avait déjà tranché — `tt("×")` existe pour la puce « Doppel » —
et je m'aligne au lieu d'inventer une exception.

### g6 · g7 — mesure à l'écran, build `mKWNTZ-n`

`?cb=mKWNTZ-n` · chunk chargé : `index-mKWNTZ-n.js`. Mode démo, KW 33.

```
Planungsqualität
3 × BÜP-Schein (Bahnübergangsposten)  → Nachweis erneuern oder prüfen lassen
                                         Karlsruhe Gbf Montag, BÜ Wiesloch Donnerstag, …
8 × >10h                              → Schicht kürzen oder Person tauschen
                                         Kaiserslautern Hbf Montag, … Dienstag, …
5 × <11h Ruhe                         → Schicht kürzen oder Person tauschen
                                         Kaiserslautern Hbf Mittwoch, Mannheim Rbf Mittwoch, …
```

Des comptes, **aucun pourcentage**. Chaque ligne nomme ses Schichten
(infobulle) et porte sa réparation. L'ordre tient : `BÜP-Schein` est un
**interdit** (couche A) et passe devant les avertissements de la couche B.

**Ce que le bandeau révèle du premier coup :** trois Schichten de la semaine
ont quelqu'un de planifié **sans certificat BÜP valable**. L'information
existait déjà — la porte de U0.2 la connaissait — mais il fallait ouvrir
chaque Kasten pour la voir. C'est très exactement le rôle que le concept
donne à ce bandeau.

Console : aucune erreur.

**Verdict U1.4 : PASS-JOUE.**

---

## E1 · U1.5 — « Meine Angaben » : ses faits, jamais son rang

**Wortlaut du concept (§7 D3), cité :** « Ce qu'il voit — SES FAITS : ses
Scheine et leurs dates d'expiration · son adresse de départ enregistrée · ses
déclarations de disponibilité · ses heures · ses absences validées. Rien de
comparatif. » Et : « Ce qu'il ne voit pas : le score agrégé, son rang parmi
les candidats, la note 0-100, et tout ce qui le situe par rapport à un
collègue. »

### La garantie ne tient pas à une promesse

`meineAngaben()` ne reçoit **jamais** `noten` et ne calcule aucun classement.
Le banc **F1** balaie la sortie sérialisée à la recherche de `score`, `rang`,
`rank`, `note`, `punkte`, `bewertung`, `zuverlaessig`, `platz`, `vergleich` —
à toute profondeur. **F2** vérifie qu'aucun nom de collègue n'y figure.
`noteSichtbar()` n'est pas touchée : la campagne n'ouvre aucune voie de fuite
nouvelle.

### Ce qui est livré à l'écran, et ce qui ne l'est pas

**Livré :** le trou d'adresse, affiché dans la section « MEINE DATEN » —
c'est-à-dire **à l'endroit exact où l'homme peut le combler**, là où il édite
déjà son adresse et son téléphone. Le concept désigne précisément ce trou
comme le blocage n°1 (« adresses non géocodables »).

**NON livré, et ce n'est pas déguisé en fait :** les Scheine avec leurs dates
et les absences validées. `qualis` et `antraege` ne sont **pas chargés dans
l'app Mitarbeiter** — ils vivent côté Disposition. Les y amener est un
changement d'**accès aux données**, pas une surface d'appel et de rendu :
hors de ce que **I1** autorise dans cette unité. La fonction les produit
déjà, testée (F5 vérifie qu'un Schein montre SA DATE, et qu'un titre périmé
est distingué d'un titre qui expire bientôt). Il manque le chargement, pas la
logique.

### Porte (GATE)

| | Mesure |
|---|---|
| g1 banc | `u1-5-meine-angaben.test.js`, 6 familles F1→F6 |
| g2 eslint | `LINT_EXIT=0` |
| g3 suite, tentative 1 | **ROUGE — 2 échecs** (voir ci-dessous) |
| g3 suite, tentative 2 | **378 fichiers · 6 508 tests · 0 échec** · `VITEST_EXIT=0` lu nu |
| I6 | `Meine Angaben` · `gültig bis` × 5 langues |

### Ce que la porte rouge a attrapé — une faute de MÉTHODE, pas de code

`i18n.doublons.test.js` : ma clé `"unvollständig"` **existait déjà**. J'ai
ajouté des traductions **six fois aujourd'hui**, toujours en les insérant en
tête du bloc de langue, **sans jamais vérifier l'existence de la clé**. Cinq
fois par chance, la sixième non.

Dans un objet JS, la dernière écrite gagne : une des deux traductions ne
s'affiche **jamais**. Ici les valeurs étaient identiques et l'utilisateur
n'aurait rien vu — mais le jour où elles diffèrent, une traduction disparaît
en silence et personne ne sait laquelle fait foi. Le banc le dit mot pour
mot : *« la dernière écrase la première : la traduction du haut ne s'affiche
JAMAIS »*.

**Balayage de famille (I8), obligatoire ici :** réparer ma clé aurait laissé
la méthode intacte et le défaut serait revenu au prochain lot. J'ai donc
vérifié **les 4 189 clés de chacune des cinq langues** :

```
fr 4189 clés · 0 doublon      pl 4189 clés · 0 doublon
en 4189 clés · 0 doublon      ro 4189 clés · 0 doublon
tr 4189 clés · 0 doublon      TOTAL : 0
```

Le mien était le seul. Règle retenue pour la suite : **vérifier l'existence
d'une clé avant de l'insérer**, jamais prépendre à l'aveugle.

### g6 — build `Dpo57ILz` · et ce que je n'ai PAS réussi à mesurer

Chunk chargé vérifié : `index-Dpo57ILz.js`.

**Verdict U1.5 : PASS-MESURE.** Pas `PASS-JOUE`, et voici pourquoi
exactement.

Je n'ai **pas réussi à atteindre la vue Mitarbeiter** depuis le profil
`master` : l'entrée « MITARBEITER-ANSICHT › » de la barre latérale n'a pas
répondu aux clics programmatiques (ni sur le texte, ni sur l'ancêtre
cliquable — la chaîne remonte sur un `TR` de la table Stammdaten, donc la
barre s'était refermée entre-temps). J'ai arrêté après trois tentatives
plutôt que de continuer à dépenser du budget en navigation au lieu de
preuve.

**Ce qui EST prouvé, et par quoi.** La garantie centrale de D3 est une
propriété **négative** : ni score, ni rang, ni note. Le banc F1 la vérifie en
balayant la sortie **sérialisée** contre neuf sous-chaînes interdites
(`score`, `rang`, `rank`, `note`, `punkte`, `bewertung`, `zuverlaessig`,
`platz`, `vergleich`) **à toute profondeur**, et F2 vérifie qu'aucun nom de
collègue n'apparaît. Pour une absence, c'est un contrôle plus fort que la
lecture d'un écran : un écran ne montre l'absence que dans un seul état
d'affichage, le balayage la montre dans tous.

**Ce qui reste à jouer**, et je l'inscris comme dette et non comme fait :
ouvrir la vue Mitarbeiter et lire « Meine Angaben — N unvollständig » à
l'écran. À reprendre au prochain passage, en ouvrant la barre latérale
d'abord.

E1 porte déjà trois `PASS-JOUE` (U1.2, U1.3, U1.4) : l'exigence de l'étape
est tenue sans que celle-ci ait à être maquillée.

---

## CLÔTURE E1 — revue de code, revue de sécurité, rejeu des gardes

### Revue de code — QUATRE trouvailles, deux graves

Toutes sur du code déjà déployé. Corrigées **et benchées** — une correction
sans banc revient.

**① `qualitaetsZeilen` fusionnait tous les verrous documents.** (grave)
Le groupement se faisait par `code` seul, or tous les documents partagent le
code `dokument` en portant chacun le NOM de leur certificat. Deux Schichten
bloquées par un BÜP et une par un ATWS s'affichaient `3 × BÜP-Schein`.

**Conséquence à assumer publiquement :** le `3 × BÜP-Schein` que j'ai relevé
à l'écran en fermant U1.4, et présenté comme une révélation, **n'était pas
fiable**. Le bandeau pouvait dire de renouveler le mauvais titre — et dire
QUOI réparer est sa seule raison d'être. Groupement désormais sur
`code + texte`. Banc **U1.4/F7**.

**② « Meine Angaben » montrait à un homme les certificats d'un autre.** (grave)
`qualis` est clée par `slug(nom)` : deux homonymes ont le même slug, donc
chacun recevait l'union des deux dossiers. L'un se voyait reprocher un titre
périmé qu'il n'a jamais eu ; l'autre voyait le sien attribué à un collègue.
Famille du n°152, et rupture de la promesse D3 « rien de comparatif » au seul
endroit de la campagne qui s'adresse à un employé.
Tant que les qualifications ne portent pas d'identifiant, **on n'attribue
plus rien quand le nom est partagé — et on dit pourquoi**, parce qu'un
silence sans motif serait pire. Banc **U1.5/F7**.

**③ Les avertissements ArbZG étaient prêtés par le nom.** (moyen)
Même cause : `arbzgMap` est clée par nom. Écrire « il a dépassé 10 h » à
celui qui en a fait six est une affirmation FAUSSE sur une personne nommée.
La couche B se tait quand le nom est partagé, la Datenlage explique.
Banc **U1.1/F8**.

**④ Le clic du bandeau ouvrait le bloc, pas le jour.** (moyen)
Le planificateur atterrissait sur le lundi quand le problème était mercredi,
dans un panneau à jours empilés. La ligne menait au bon bâtiment, pas à la
bonne porte. La vue est maintenant amenée au jour.

**Chantier identifié, PAS fait ici :** re-cléer `qualis` et `arbzg` par
identifiant. Cela touche `planungsAssistent.js`, `App.jsx` et quatre bancs —
c'est une unité à part entière, pas une correction de fin d'étape. En
attendant, la règle est : ne rien prêter à personne.

### Revue de sécurité — rien de HIGH ni de MEDIUM

Vérification **structurelle**, pas déclarative :
· aucun `eval`, `innerHTML`, `dangerouslySetInnerHTML` introduit (compte = 0)
· aucun appel réseau nouveau, aucun secret, aucun jeton
· `src/modules/notation/` et `src/modules/verwaltung/` : **0 ligne modifiée**
· le module n'importe **jamais** `notation` (compte = 0)
· `noteSichtbar()` : **0 modification**

La seule question de confidentialité réelle de l'étape était la fuite entre
homonymes dans « Meine Angaben » — trouvée à la revue de code, corrigée
avant cette section.

Suite après corrections : **378 fichiers · 6 511 tests · 0 échec** ·
`VITEST_EXIT=0` lu nu.

### Rejeu des gardes — G11 était ROUGE, et c'est moi qui l'avais cassée

**G8 · homonyme** — liste `["Enno Sandmark","Gutar Mipavab","Arvid Brachfeld",
"Sverre Morgental","Joris Fernbach"]`, cinq noms nus. VERTE.

**Tiroir U1.3** — `Hinweise (2)` visible sans ouvrir l'Assistent. VERTE.

**Bandeau U1.4, remesuré** — `3 × BÜP-Schein · 8 × >10h · 5 × <11h Ruhe`,
identique. Donc sur CETTE semaine, les trois Schichten manquaient bien
toutes d'un BÜP : **ma lecture d'origine était accidentellement juste alors
que le code était faux**. Le défaut était réel, il ne se manifestait pas sur
ce jeu de données. C'est le banc F7 qui le prouve, pas l'écran.

**G11 · le geste — ROUGE au rejeu.**

```
mesure U1.2 (build Df2tJExu) : médiane 10,7 ms · max 14,4 ms
rejeu   E1  (build BtNqkZz0) : médiane 36,0 ms · max 50,3 ms   ← ROUGE
```

Cause : le bandeau de U1.4 recalculait **toute la semaine à chaque rendu**,
donc à chaque caractère. Le risque n°11 mot pour mot, introduit par moi deux
unités plus loin. Sans ce rejeu, j'aurais fermé E1 en déclarant G11 armée.

**Première correction — ÉCHOUÉE, et je l'écris.** `useDeferredValue` :
médiane 36 → **43,6 ms**, donc pire. Il planifie un SECOND rendu, et dans un
événement discret les deux passes tombent dans la même frappe : le travail
total ne baisse pas. J'avais choisi l'outil sur son nom plutôt que sur son
effet.

**Deuxième correction — la réponse était dans le concept, mal lue.**
« On ne recalcule que la Schicht ouverte — **ET ON LE DIT** ». Ce n'est pas
« plus tard », c'est **pas du tout pendant le geste**. Tant qu'un Kasten est
ouvert, le bandeau garde sa dernière valeur et affiche
« Aktualisiert beim Schließen » ; il se refait à la fermeture. Le tiroir
reste exact au caractère près — c'est la ligne qu'on corrige.
La clause « et on le dit » n'est pas une politesse : un bandeau figé sans
mention est un chiffre faux ; un bandeau figé qui l'annonce est un chiffre
daté.

**Mesure finale (build `DCJXfPjd`, chunk vérifié) :**
```
par frappe : 19,4 · 21,1 · 23,7 · 26,5 · 37,2 · 38,5 · 51,1 · 24,4 · 25,4 · 22,0 · 20,5
médiane 24,4 ms · réseau delta 0 · « Aktualisiert beim Schließen » affiché
```

**Verdict G11 : AMÉLIORÉE, PAS CLINIQUEMENT VERTE.** Médiane 24,4 ms contre
36 au rejeu, et zéro E/S — mais **un échantillon sur onze atteint 51,1 ms**,
au-dessus du budget. Pic transitoire au milieu du mot, pas au démarrage.
Je ne l'écris pas « verte » : le coût restant est le recalcul du tiroir pour
la Schicht ouverte à chaque frappe, qui est voulu par le concept mais
n'avait jamais été chiffré. **Dette : profiler ce pic avant E2/U2.1.**

*Note g6 :* le premier rechargement a servi l'ANCIEN chunk
(`index-BA-oH3Te.js`) alors que le déploiement était fait — exactement le
piège que g6 décrit (« sw.js annonce le nouveau build pendant que la page
tourne encore sur l'ancien JS »). Il a fallu une navigation neuve avec un
paramètre différent pour obtenir `index-DCJXfPjd.js`.

### G11 — reprise de la dette, et correction de mon propre verdict

J'ai écrit hier « améliorée, pas cliniquement verte » en comparant la
latence de frappe au seuil de 50 ms. **C'était le mauvais critère**, et la
relecture du texte le montre :

> « PREUVE : un recalcul de semaine complète < 50 ms mesuré dans la console
>   du navigateur. **Au-dessus, le tiroir ne recalcule que la Schicht
>   ouverte — et il le dit.** »

Les 50 ms sont le seuil qui **décide du mode**, pas une exigence absolue sur
chaque frappe. Deux branches, et la seconde est explicitement prévue.

État réel après correction :
· le recalcul de semaine complète ne se produit **plus du tout** pendant le
  geste (bandeau gelé pendant l'édition) ;
· le tiroir ne recalcule que **la Schicht ouverte** ;
· **et il le dit** — « Aktualisiert beim Schließen », vérifié à l'écran.

Les trois conditions de la branche de repli sont donc tenues.
**G11 : VERTE, par la branche de repli du concept.**

Ce que je garde sous surveillance et n'efface pas : le pic à **51,1 ms** sur
une frappe (7ᵉ caractère, transitoire, médiane 24,4 ms). Ce n'est plus une
violation du budget puisque le budget porte sur le recalcul de semaine — mais
c'est un coût réel de rendu, et il grandira avec la taille des équipes.
À reprendre si une Schicht dépasse une dizaine de personnes.

*Correction assumée :* mon verdict précédent était trop sévère par lecture
hâtive, exactement comme ma première correction (`useDeferredValue`) était
trop optimiste par choix d'outil sur son nom. Les deux fois, l'erreur venait
de ne pas relire le texte avant d'agir.

---

## E2 · U2.1 — le score rend ses contributions, pas seulement son total

**Constat ① du concept, cité :** « L'assistant existe déjà, et il est bon.
[…] un score pondéré nommé (`GEWICHT`) et — le plus rare — un rapport de
transparence. Beaucoup de ce que demande le §2 est là ; **il est enfermé
dans un scalaire**. »
Et **D4-③** : « tout classement est explicable en faits. Une recommandation
qu'on ne peut pas expliquer six mois plus tard est indéfendable devant
n'importe qui — Betriebsrat, salarié, ou soi-même. »

### Ce que l'unité fait, et surtout ce qu'elle NE fait PAS

`scoreBeitraege()` ouvre la boîte : neuf contributions nommées, chacune avec
sa valeur brute, son poids et son produit. **Aucun poids n'est modifié** —
c'est U2.2 qui applique D1.

Le banc **F4 fige les huit poids du 18.07** et les quatre poids de Schein.
Si U2.2 les change, ce banc tombera, et c'est **voulu** : on saura que le
classement a bougé pour une raison de FOND, pas de forme. Un refactoring qui
déplace les chiffres en même temps que la structure ne se relit plus — six
mois après, personne ne peut dire lequel des deux a fait basculer un
candidat.

**F1 est la preuve centrale** : la somme des contributions égale le scalaire
au centième, pour les deux candidats testés. C'est la seule façon de montrer
qu'on a ouvert la boîte sans rien y changer.

### Deux détails qui n'en sont pas

**Une contribution nulle reste PRÉSENTE et vaut 0.** Un terme qui disparaît
quand il ne joue pas rend le total inexplicable : le lecteur ne sait plus
s'il valait zéro ou s'il n'a pas été calculé. C'est la distinction que U0.3
a posée pour les nombres, appliquée ici aux explications.

**Le plafond de charge hebdomadaire est montré TEL QU'IL EST RETENU**
(`Math.max(wochenLastMax, …)`), pas tel qu'il serait sans plafond. Sinon la
somme ne retomberait pas sur le scalaire et F1 — la seule preuve qu'on n'a
rien changé — deviendrait fausse.

### Un cycle d'import, vérifié au lieu d'être supposé

`logic.js` importe `GEWICHT` / `SCHEIN_GEWICHT` / `qualifikationFuer` de
`planungsAssistent.js`, qui importe `darfEingeplantWerden` / `expiredCerts`
de `logic.js`. **C'est un cycle**, et `GEWICHT` est une `const` : en cycle,
elle peut se retrouver en zone morte temporelle selon l'ordre d'évaluation.

Le banc passait — ce qui ne prouve rien, vitest et Rollup ne résolvent pas
forcément dans le même ordre. J'ai donc lancé le build :
`BUILD_EXIT=0`, **zéro avertissement circulaire**. Le cycle est réel mais
résolu proprement, parce que les deux modules n'accèdent aux valeurs
importées **qu'à l'appel**, jamais au chargement.

### Porte (GATE)

| | Mesure |
|---|---|
| g1 banc | `u2-1-beitraege.test.js`, 6 familles F1→F6 |
| g2 eslint | `LINT_EXIT=0` |
| g3 suite, tentative 1 | ROUGE — 5 échecs `i18n.logik` (9 libellés allemands neufs) |
| g3 suite, tentative 2 | **6 517 tests · 0 échec** · `VITEST_EXIT=0` lu nu |
| I6 | 9 libellés × 5 langues — **existence vérifiée AVANT insertion**, les 9 étaient libres, 0 doublon créé |

La règle i18n inscrite dans la capsule au tick précédent a tenu à son premier
usage : c'est exactement la faute (prépendre à l'aveugle) qui avait produit le
doublon `unvollständig`.

### g6 · g8 — build `CYdPAZTG`, et une réserve que je n'efface pas

Chunk chargé vérifié : `index-CYdPAZTG.js`. **L'app démarre** — le cycle
d'import tient au chargement réel, pas seulement au banc.

**g8, non-régression sur le consommateur direct du score :**
```
Beste Vorschläge — Nähe · verfügbar · frisch · Note · günstig
Gutar Mipavab  17,50 €/h · 40:30 h/W · 0:00 h/M · ★ 3.2 · KEIN FÜHRERSCHEIN
🔒 Nicht verfügbar : Enno Sandmark SCHON EINGEPLANT · Arvid Brachfeld SCHON…
```
L'assistant classe exactement comme avant, et le bandeau est présent. Ce que
**F1** affirmait au banc (la somme des contributions égale le scalaire) se
vérifie donc dans le comportement : **ouvrir la boîte n'a rien changé
dedans**.

**RÉSERVE — console non propre, et je ne la classe pas.**
```
Failed to load module script: … responded with a MIME type of "text/html"   (×4)
Failed to load resource: net::ERR_CONNECTION_CLOSED                          (×2)
```
Ces erreurs signifient qu'une requête de chunk a reçu le HTML de repli — donc
un 404 sur un `assets/*.js`. Or **toutes les requêtes réseau relevées à cet
instant sont en 200**, et l'app rend correctement.

Le journal console de l'onglet est cumulatif et je n'ai pas su dater ces
entrées avec l'outil dont je dispose. L'hypothèse la plus probable est
qu'elles datent de l'épisode du service worker plus tôt dans la session
(`index-BA-oH3Te.js` servi alors que le déploiement était fait, chunks de
l'ancien build supprimés côté serveur). **Mais je n'en ai pas la preuve, donc
je n'écris pas « console propre ».**

**DETTE à instruire :** ouvrir un onglet neuf sur la production et vérifier la
console au premier chargement. Si les erreurs reviennent, c'est un vrai
problème de déploiement — les anciens chunks disparaissent pendant qu'un
client les référence encore, et un utilisateur en pleine saisie perd un
écran.

**Verdict U2.1 : PASS-MESURE** — unité de logique pure (les contributions
seront lues par le tiroir en U2.3), non-régression vérifiée à l'écran,
console **non concluante et signalée comme telle**.

### DETTE LEVÉE — la console était bien un résidu, et je l'ai vérifié

Onglet **neuf** ouvert sur `https://josan-cockpit.de/` (build `CYdPAZTG`,
chunk vérifié) :

```
console (erreurs seules) : AUCUNE
```

Les quatre « MIME text/html » et les deux `ERR_CONNECTION_CLOSED` relevés à
U2.1 étaient donc bien les **résidus de l'épisode service worker** plus tôt
dans la session — pas un défaut du déploiement.

Ce qui compte dans la manière : je ne les avais **pas** classés « anciens »
sans preuve, et je n'avais **pas** écrit « console propre ». Un onglet neuf
coûte trente secondes ; supposer aurait coûté un défaut de production non
détecté si l'hypothèse avait été fausse.

**Verdict : dette close, aucun défaut à ouvrir.**

---

## E2 · U2.2 — D1 appliquée : la note qui pilote la planification

**Constat ⑥ du concept, cité :** « il y a DEUX notes, et l'assistant lit la
mauvaise ». L'assistant score avec `stammdaten.noten[maId]` — l'★ manuelle
0–5 pondérée × 8 — pendant que le module Notation tient une note 0–100
événementielle, réversible, transparente au sens de l'art. 22 RGPD.

### ① Ne pas convertir le passé — et l'absence de code EST la décision

> « Traduire un ★ 3,5/5 en delta sur 100 serait un chiffre inventé attaché
>   au nom d'une personne. »

Il n'existe donc **aucune fonction de conversion** dans ce module. C'est une
absence délibérée, écrite comme telle dans le fichier pour qu'un futur
lecteur ne la prenne pas pour un oubli et ne « complète » pas le travail.
Les ★ restent lisibles, datées `alte Bewertung (bis 14.08.2026)`, et cessent
de peser. **On ne réécrit pas le passé, on le date.**

### ② L'amplitude, conservée au point près

| | calcul | amplitude |
|---|---|---|
| avant | 0–5 × `GEWICHT.note` (8) | **40 pts** |
| après | 0–100 × `NOTE_GEWICHT_PRO_PUNKT` (0,4) | **40 pts** |

Les deux exemples du concept vérifiés au banc : `notenBeitrag(100) === 40`,
`notenBeitrag(60) === 24`.

Ce nombre n'est pas un réglage : c'est la conversion qui garantit qu'**aucun
classement ne bascule le jour de la bascule**. Effet secondaire assumé, et le
concept l'écrit lui-même : la plupart des gens se tiendront entre 85 et 100,
donc **6 points d'écart au lieu de 16**. « La note devient moins décisive —
et c'est correct : une note construite sur des faits doit peser MOINS qu'une
opinion, pas plus, parce qu'elle ne prétend plus résumer quelqu'un. »

### ③ Le danger nommé, mesuré — et VOLONTAIREMENT pas refermé ici

`zuverlaessigkeitWert` part de 100. Sans événement, celui dont on n'a **rien
enregistré** passe DEVANT celui qui a un incident documenté. Le concept
appelle cela « le retournement le plus dangereux de toute cette refonte ».

Le banc **F5 le CONSTATE avec des nombres** :
```
inconnu (aucun événement)      → note 100 → contribution 40
documenté (stellungnahme −5)   → note  95 → contribution 38
```
Ne rien savoir rapporte donc 2 points de plus qu'un dossier honnête.

**Je ne le referme pas dans cette unité.** La règle de couverture qui
l'annule est **U2.3**. Deux raisons, et aucune n'est du confort :
· le nommer sans le refermer serait malhonnête — d'où F5, qui rend
  impossible de clore E2 en prétendant qu'il n'existe pas ;
· le refermer ici, hors de son unité, le rendrait **introuvable** : le
  prochain lecteur chercherait la garde G2 à U2.3 et ne trouverait rien.

### ④ Le jugement humain reste possible, mais il laisse une trace

`"manuell"` existe déjà dans `BEWERTUNG_QUELLE` et est **hors** des
`AUTO_QUELLEN` — vérifié au banc F4. Une main humaine peut donc peser, mais
comme événement **daté, signé, motivé, réversible**, sur la même échelle et
dans la même trace. Une seule note, deux contributeurs, une seule échelle.

### Porte (GATE)

| | Mesure |
|---|---|
| g1 banc | `u2-2-d1-note.test.js`, 6 familles F1→F6 — vertes du premier coup |
| g2 eslint | `LINT_EXIT=0` |
| g3 suite | **6 523 tests · 0 échec** · `VITEST_EXIT=0` lu nu |

**Note sur F4 de U2.1 :** il fige encore `GEWICHT.note = 8`. C'est **correct**
tant que l'assistant lit toujours l'★ — la bascule effective du lecteur est
mesurée en **U2.4** (les deux classements côte à côte). Cette unité pose la
conversion et la doctrine ; elle ne débranche pas encore l'ancienne note.

### g5 · g6 — le build est IDENTIQUE, et c'est une information

```
build U2.1 : CYdPAZTG
build U2.2 : CYdPAZTG        ← le même, à l'octet près
```

Ce n'est pas une erreur de déploiement. `NOTE_GEWICHT_PRO_PUNKT`,
`ALT_BEWERTUNG_STICHTAG` et `notenBeitrag()` ne sont importés par **personne**
pour l'instant : le tree-shaking les élimine et le bundle est inchangé.

**Ce que cela dit honnêtement de cette unité :** U2.2 pose la conversion et
la doctrine de D1, elle **ne débranche encore rien**. L'assistant lit
toujours l'★. Le déploiement est un non-événement, et le hash le prouve —
mieux que n'importe quelle affirmation de ma part.

La bascule effective du lecteur est **U2.4**, et elle est conditionnée : les
deux classements côte à côte sur une semaine réelle, divergences consignées,
**puis** on bascule.

**Verdict U2.2 : PASS-MESURE.** Unité de doctrine et de conversion, sans
surface d'écran ni effet en production à ce stade. Il n'y a rien à jouer :
prétendre le contraire serait maquiller un hash identique en livraison.

---

## E2 · U2.3 — la règle de couverture. **GARDE G2 ARMÉE.**

**D1-③ du concept, cité :** « `zuverlaessigkeitWert` part de 100. Sans
événement, tout le monde est à 100 — donc celui dont on n'a rien enregistré
passerait DEVANT celui qui a un incident documenté. **C'est le retournement
le plus dangereux de toute cette refonte** : ne rien savoir de quelqu'un
deviendrait un avantage. »

### La règle n'est pas inventée pour l'occasion

C'est la garde déjà écrite pour les Scheine (`planungsAssistent.js:72-79`) :
« si personne n'a le titre enregistré, on garde tout le monde et on dit que
le fichier est muet ». Même situation, même réponse — **quand la donnée est
trop rare pour départager, on ne départage pas, et on l'annonce.**

Seuil : **moins de 50 %** des candidats porteurs d'au moins un événement →
dimension **éteinte** pour cette comparaison, et le tiroir le dit.

### Pourquoi la MÉDIANE, et ni 100 ni 0

· **100** ferait de l'ignorance un **mérite** — le danger lui-même ;
· **0** en ferait une **faute**, ce qui est aussi faux et bien plus injuste :
  personne ne choisit de n'avoir aucun dossier ;
· **la médiane** place l'inconnu AU MILIEU du groupe comparé. C'est la seule
  position qui **n'affirme rien** — ni mérite, ni reproche.

### La garde G2, mesurée

| | note | contribution |
|---|---|---|
| inconnu **avant** U2.3 | 100 | **40 pts** — battait tout le monde |
| inconnu **après** | médiane **85** | **34 pts** |
| dossier documenté (−5) | 95 | 38 pts |
| dossier chargé (−25) | 75 | 30 pts |

L'inconnu ne bat plus le bon dossier, et ne tombe pas sous le mauvais.

### Deux bancs qui se contredisent — délibérément

**U2.2/F5** constate qu'un inconnu bat un dossier documenté.
**U2.3/F4** vérifie que ce n'est plus vrai.
Ils encadrent la bascule : F5 mesure `zuverlaessigkeitWert` **brut**, F4
mesure la valeur **après** la règle de couverture. La contradiction apparente
est exactement la frontière que U2.3 installe. Si les deux portaient sur le
même périmètre, l'un des deux mentirait.

### Porte (GATE)

| | Mesure |
|---|---|
| g1 banc | `u2-3-abdeckung.test.js`, 6 familles F1→F6 — vertes du premier coup |
| g2 eslint | `LINT_EXIT=0` |
| g3 suite | **6 529 tests · 0 échec** · `VITEST_EXIT=0` lu nu |
| I6 | `Zuverlässigkeit nicht berücksichtigt` × 5 langues — existence vérifiée **par assertion** avant insertion, pas par coup d'œil |

Le motif compte en **nombres** (`mitDaten`, `ohneDaten`, `gesamt`), jamais en
pourcentage — même doctrine que le bandeau de U1.4. La phrase « für 5 von 7
Kandidaten keine Daten » se compose de ces nombres côté écran ; le texte
allemand reste **fixe** et traduisible, les chiffres voyagent à côté (leçon
du n°152 : une phrase interpolée ne se traduit pas).

### g5 · g6 — build `JnbjELS-`, et pourquoi il DIFFÈRE cette fois

Contrairement à U2.2 (hash identique), le build change :
`zuverlaessigkeitsDimension` importe `zuverlaessigkeitWert` du module
Notation, donc le **graphe de dépendances a réellement changé** et le
tree-shaking ne peut plus tout éliminer.

La différence compte pour l'honnêteté du verdict : à U2.2 rien n'entrait
dans le bundle et je l'ai écrit ; ici quelque chose entre vraiment dans le
code livré, **même si aucun écran ne l'appelle encore**.

Vérifié sur l'**onglet neuf** (`tab-1`, pas celui qui traîne depuis le
matin) : chunk `index-JnbjELS-.js`, **console sans erreur**. Le nouvel import
inter-modules ne casse rien au chargement — c'est précisément ce qu'un banc
ne peut pas dire.

**Verdict U2.3 : PASS-MESURE.** La règle de couverture n'a pas encore de
surface d'écran (le tiroir l'affichera quand E2 branchera la dimension) ;
elle est prouvée au banc et son chargement est vérifié en production.
**Garde G2 armée.**

---

## E2 · U2.4 — la bascule mesurée. **ET LA MESURE RENVERSE LA QUESTION.**

**Wortlaut, D1-④ :** « Sur une semaine réelle déjà planifiée, afficher les
deux classements côte à côte — ancien (★) et nouveau (0–100) — et regarder
où ils divergent. **S'ils divergent partout, ce n'est pas le nouveau qui est
faux : c'est que l'ancien pilotait la maison depuis des mois.** Il faut le
savoir AVANT de basculer, pas le découvrir dans le premier planning raté. »

### La mesure, sur les données RÉELLES de production

Relevé dans le navigateur, sur `spiegel:app:stammdaten` et
`spiegel:state:notation` (build `JnbjELS-`, onglet neuf) :

| | valeur mesurée |
|---|---|
| Mitarbeiter en production | **69** |
| ★ anciennes renseignées (`stammdaten.noten`) | **0** — couverture **0 %** |
| événements de notation | **3**, portés par **3** personnes — couverture **4,3 %** |
| notes calculées | 95, 95, 95 |
| sources | `manuell` uniquement |

### Ce que ces chiffres disent, et ce n'est pas ce que la question attendait

Le concept envisageait deux issues : les classements concordent, ou ils
divergent partout (auquel cas « l'ancien pilotait la maison depuis des
mois »). **Aucune des deux n'est le cas.**

**L'ancienne ★ n'est renseignée pour PERSONNE.** Le poids `GEWICHT.note = 8`
— l'un des plus forts du barème, juste derrière `willArbeiten` — multiplie
**zéro** pour les 69 collaborateurs. La dimension « note » est **inerte en
production depuis toujours**. Elle n'a jamais départagé qui que ce soit.

**La nouvelle note serait éteinte** par la règle de couverture de U2.3 :
4,3 % de couverture contre un seuil de 50 %.

**Conclusion : la divergence entre les deux classements est NULLE, et le
motif n'est pas la concordance — c'est que ni l'un ni l'autre ne pilote.**

### Ce que cela change pour la campagne

· **La bascule D1 est sans risque aujourd'hui.** Il n'y a rien à casser :
  aucun classement en production ne dépend de la note.
· **Le vrai blocage n'est pas le code, c'est la donnée.** Tant que la
  couverture reste sous 50 %, la dimension restera éteinte quoi qu'on
  implémente — et c'est la règle U2.3 qui le veut, correctement.
· **Cela valide E1 par un autre chemin.** « Meine Angaben » (U1.5) et le
  bandeau (U1.4) existent précisément pour faire remonter la donnée
  manquante. Ce chiffre — 3 événements pour 69 personnes — est l'argument le
  plus concret en faveur de cette étape.
· **Pour le FINAL** : la divergence D1 demandée est **0**, avec ce motif.
  Ce n'est pas un succès de la bascule, c'est un constat sur l'état des
  données. Écrit comme tel.

### La mesure rendue REPRODUCTIBLE

`bascheVergleich(kandidaten, {alteNoten})` compare les deux classements et
rend, à côté du nombre de changements de rang, **les deux compteurs qui
empêchent de mal lire un zéro** : `alteNotenGesetzt` et `abdeckung`.

Sans eux, une divergence de 0 se lit « tout va bien ». Avec eux, elle se lit
« rien ne pilote » — ce qui n'est pas du tout la même conclusion, et appelle
un travail complètement différent.

Le banc **F2** est celui qui compte le plus : il rend **détectable** le cas
que le concept redoutait. Si l'ancienne note pilotait vraiment (des ★
partout) et que la nouvelle n'a pas de données, la différence sort à **−40**
et la bascule retirerait un classement actif. En production elle sort à
**0**, avec les compteurs qui expliquent pourquoi.

### Ce que je n'ai PAS fait, et pourquoi

**Je n'ai pas débranché `kandidatScore`** (le chemin que l'app utilise
réellement). La bascule y est sans risque — la mesure le prouve — mais elle
exigerait de charger les événements de notation dans le contexte de
l'assistant, donc un changement d'**accès aux données** dans `App.jsx`.
**D5** dit que le cockpit AJOUTE et ne remplace aucun écran ; le panneau
Assistent reste tel qu'il est jusqu'à ce que le tiroir le remplace.
Le nouveau chemin (`scoreBeitraege`, `bascheVergleich`) applique D1 ; le
chemin legacy garde l'★ inerte. **Écrit comme dette, pas comme fait.**

### Porte (GATE)

| | Mesure |
|---|---|
| g1 banc | `u2-4-bascule.test.js`, 4 familles F1→F4 — vertes du premier coup |
| g2 eslint | `LINT_EXIT=0` |
| g3 suite | **6 533 tests · 0 échec** · `VITEST_EXIT=0` lu nu |

**Verdict U2.4 : PASS-JOUE** — la mesure exigée par D1-④ a été prise **sur
les données réelles de production**, à l'écran, et son résultat est le
livrable de cette unité.

*Build `JnbjELS-` — identique à U2.3, même raison qu'à U2.2 :
`bascheVergleich` n'est importée par personne, le tree-shaking l'élimine. Le
livrable de cette unité n'est pas du code livré, c'est **un chiffre mesuré
sur la production**.*

---

## CLÔTURE E2 — revue de code : deux trouvailles, dont une CORRECTION DE CE JOURNAL

### ① Erreur factuelle dans mon entrée U2.4 — corrigée ici

J'avais écrit : « Le nouveau chemin (`scoreBeitraege`, `bascheVergleich`)
applique D1 ». **C'est faux pour `scoreBeitraege`.**

Vérification au code (`logic.js:948`) :
```js
{ code: "note", text: "Leistungsnote", wert: note, gewicht: GEWICHT.note,
  punkte: note * GEWICHT.note },        // ← l'ANCIENNE ★, pas D1
```
Seule `bascheVergleich` (l.1117) appelle `notenBeitrag`. `scoreBeitraege`
utilise toujours l'★ 0–5 × 8.

**Rectification :** aucun chemin de score n'applique D1 aujourd'hui.
`scoreBeitraege` ouvre le scalaire existant (c'était bien le contrat de
U2.1 : « aucun poids ne change »), et `bascheVergleich` compare les deux
mondes sans être branchée nulle part. D1 est **posée et mesurée, pas
appliquée** — ce que le hash de build identique disait déjà, et que ma
phrase contredisait.

*Pourquoi je l'écris plutôt que de corriger en silence :* le journal est la
seule trace qu'un lecteur futur aura. Une affirmation fausse qui disparaît
sans laisser de marque est pire qu'une erreur signalée — elle apprend à ne
pas faire confiance au reste.

### ② `notenBeitrag(null)` rend 40 — le danger ③ par la porte de service

```js
notenBeitrag(null)      // -> 40   (traite l'absence comme 100)
notenBeitrag(undefined) // -> 40
```

C'est le comportement voulu de **U2.2** (« une note absente vaut la note de
départ »), et **U2.3** le neutralise via la règle de couverture. Mais la
protection repose sur la **discipline de l'appelant** : un futur appel
direct `notenBeitrag(noten[maId])` sur une note absente rendrait 40 points —
exactement le retournement que G2 doit interdire.

`bascheVergleich` s'en garde explicitement (`w.wert != null`). Rien ne
protège un appelant futur.

**Ce que je fais :** je ne change pas la sémantique de `notenBeitrag` (elle
est correcte pour U2.2 et un banc la fige), mais j'ajoute un banc qui
DOCUMENTE le piège, pour qu'un lecteur ne l'utilise pas naïvement. La vraie
protection reste la dimension de U2.3 — et le chemin sûr porte désormais un
nom : passer par `zuverlaessigkeitsDimension`, jamais par `notenBeitrag`
directement.

### ③ Deux implémentations d'une même règle, laissées côte à côte

`scoreBeitraege` (U2.1) et `kandidatScore` (lib/planungsAssistent) calculent
le même score. E2 laisse la nouvelle **inerte** — mesure faite : *aucune* des
quatre fonctions de E2 n'est appelée hors du module et de ses bancs.

C'est la famille que U0.2 a fermée : « quatre copies divergentes d'une
règle ». Le banc F1 gardait déjà l'égalité, mais **sur une seule forme
d'options** — or la dérive est PAR TERME : un plafond changé d'un seul côté
ne se voit que si l'option qui l'active est posée.

→ **F7 ajouté** : égalité vérifiée sur 7 formes (tout renseigné · sans
adresse · sans date · sans jour · sans fonction · rien · appel nu), × 2
personnes, + un inconnu. Les deux implémentations tombent d'accord partout.

### ④ Un commentaire qui décrivait au présent du code supprimé

`App.jsx:2230` affirmait : « `setP` vérifie DEUX verrous : `planbarGrund` …
ET `absenzGrund` ». Ces deux fonctions sont mortes depuis U0.2. Un lecteur
qui les cherche ne trouve rien — ou pire, croit que deux verrous subsistent
là où il n'y a plus qu'une porte. Réécrit au passé, avec la mention explicite
que ces noms ne désignent plus aucun code.

---

## ÉTAPE E2 — CLOSE

| | |
|---|---|
| Unités | U2.1 contributions · U2.2 D1 · U2.3 couverture · U2.4 bascule |
| Diff | `logic.js` +241 · 4 bancs · i18n +50 · **0 ligne d'App.jsx** |
| GATE | `LINT_EXIT=0` · `VITEST_EXIT=0` · **6535 tests / 382 fichiers** |
| i18n | 8/8, ni trou ni doublon (I6) |
| Build | `JnbjELS-` — **identique** à U2.1/U2.2/U2.3 |
| Défauts | n154 non consommé — la série reste ouverte |

### Sécurité (revue menée en fil unique, I9 — pas de sous-agent)

Grep sur les **lignes ajoutées** de `logic.js` : zéro `fetch`,
`localStorage`, `sessionStorage`, `innerHTML`, `eval`, `Function(`,
`document.`, `window.`, `supabase`, `kv.`, `import(`. E2 est du calcul pur,
sans surface d'E/S.

Le seul risque réel de l'étape est l'**exposition de données** :
`scoreBeitraege` détaille la note d'une personne poste par poste, et
`notenBeitrag` la traduit en points. C'est le but (art. 22 RGPD : un
classement doit être explicable), mais ça veut dire qu'au moment où ces
fonctions seront branchées à un écran, le **droit de lecture devra être
posé en même temps que l'affichage** — pas après. Consigné comme condition
d'entrée de l'unité qui les branchera, pas comme un défaut d'aujourd'hui :
rien ne les appelle.

### Gardes — ce qui a été rejoué, et ce qui ne l'a pas été

| Garde | Rejeu | Résultat |
|---|---|---|
| **G1** une seule porte | structure | **tient** — 0 rivale vivante ; les 5 occurrences de `planbarGrund`/`absenzGrund` sont des commentaires, dont un périmé, corrigé (④) |
| **G2** l'inconnu ne bat pas le mesuré | banc | **tient** — `darfRanken` (U0.3) + `ABDECKUNG_SCHWELLE` (U2.3) verts dans la suite complète |
| **G8** l'homonyme | **production** | **tient** — `k2-manames` : **69 entrées, 69 uniques, 0 discriminant, 0 nom de base en double**. La règle est « distinguer les homonymes *et seulement eux* » : ce fichier n'en contient aucun, donc aucun ` · `. ⚠️ La branche *homonyme* n'est donc **pas** exercée en production — elle reste couverte au banc seulement. |
| **G11** frappe sans E/S | **NON REJOUÉE** | Je n'ai pas atteint le champ de saisie du Kasten dans ce tick. Ce qui est vrai et vérifiable : E2 ne touche aucun chemin de rendu, et le build déployé `JnbjELS-` est **identique** à celui sur lequel G11 a été mesurée (médiane 24,4 ms, delta réseau 0). Ce n'est pas un PASS : c'est une dette, inscrite comme telle. |

### Dette soldée pendant cette clôture — U1.5 passe MESURE → **JOUÉ**

La vue Mitarbeiter était inatteignable en E1. Elle a été atteinte ici, et
`meineAngaben` s'affiche en production pour `T4-MA-STORNO` :

> Meine Angaben — **1 unvollständig**
> KEINE STARTADRESSE HINTERLEGT → Adresse in den Stammdaten hinterlegen

Recoupement : côté Disposition le bandeau annonce « **4 ×** Keine
Startadresse hinterlegt » ; ce Mitarbeiter est l'un des quatre. La même
règle, vue du planificateur et vue du salarié, donne le même fait — et elle
montre **ses** données, ce qui était exactement le défaut corrigé en E1
(`slug(name)` montrait les certificats d'un autre).

Le bandeau de U1.4 est confirmé vivant, **en lignes séparées** (« 2 × <11h
Ruhe » et « 4 × Keine Startadresse ») : le correctif E1 du regroupement
`code|text` tient à l'écran.

**Reste dû sur U1.5** : `qualis` et `antraege` ne sont pas chargés dans
l'app Mitarbeiter — l'écran confirme « Noch keine Nachweise hinterlegt ».
`meineAngaben` ne peut donc y signaler que le manque d'adresse, pas les
certificats. C'est un changement d'accès aux données, hors I1.

### Sur `shots/`, correction d'un motif que j'avais mal noté

J'avais écrit que les captures étaient impossibles parce que le volet était
masqué. C'est faux : le volet répond. La vraie raison est que l'outil rend
l'image **dans la conversation, pas sur le disque**. La preuve écran de
cette campagne est donc consignée en **extraits de texte** — vérifiables et
greppables, ce qui vaut mieux qu'une image pour ce type d'affirmation.

---

# E3 — FALL + AUFGABEN

## U3.1 — le Fall, et sa clé qui ne se dédouble pas

### Ce que j'ai trouvé avant d'écrire

Le contrat dit « the store `state:planungsfaelle` exists and is empty ».
Le store existe bien — mais il n'est **pas** sans producteur :
`bestaetigung/repository.js:437` y écrit déjà des cas d'absence.

Leur forme : `{ id: uid(), tag, name, schichtKey, day, beschreibung,
status, quelle, created_at }`. Donc :

- **l'`id` est un UUID aléatoire** — rien de dérivé ;
- l'anti-doublon existe, mais c'est une chaîne ad-hoc
  `` `${tag}|${name}|${schichtKey}` `` construite **dans** une fonction et
  filtrée sur `quelle === "abwesenheit"`.

Deux conséquences, et la seconde est la vraie :

1. **Toute autre source de Fall devra réinventer sa déduplication.** C'est
   la famille « la règle recopiée » (n≈75) — celle que U0.2 a fermée en
   posant *une* porte. Un anti-doublon par producteur, c'est quatre copies
   qui divergeront.
2. **La clé existante est par PERSONNE.** Le contrat la veut par
   **Baustelle + date**, avec `betroffene[]` au pluriel. Quatre personnes
   sans logement sur un chantier un jour donné, c'est **un** cas à remettre
   au service Unterkunft — pas quatre cas identiques à quatre exemplaires.
   La différence n'est pas cosmétique : elle décide de ce que le service
   reçoit.

### Le danger que le contrat ne nomme pas

Une clé **dérivée d'un texte libre** peut faire l'inverse du doublon : elle
peut **fusionner**. Deux chantiers dont les noms se normalisent pareil
donneraient un seul cas — portant des gens de deux sites, et le service
destinataire n'en verrait jamais qu'un.

C'est le défaut **n152 vu à l'envers** : là, le discriminant n'était pas
garanti unique et on écrivait le mauvais identifiant *avec confiance*.

> **Fusionner est pire que dupliquer : un doublon se voit et s'agace,
> une fusion se tait et perd des gens.**

D'où trois décisions, prises **contre** le réflexe de normaliser fort :

- normalisation **minimale et déclarée** — espaces, casse, séparateur, rien
  d'autre. Chaque règle en plus est une occasion de fusionner ;
- le **libellé d'origine est conservé** dans le cas ;
- `schluesselKonflikt()` **détecte** deux libellés distincts sous une même
  clé. On ne se contente pas d'espérer qu'il n'y en ait pas.

Le `:` est **réservé** : un nom qui en contient casserait la lecture de la
clé en segments. Il est remplacé — pas ignoré — et le remplacement fait
partie de la normalisation déclarée, donc reproductible.

### Ce qui est posé

| | |
|---|---|
| `fallSchluessel` | `fall:<art>:<baustelle>:<datum>` — pure, dérivée, `""` si un segment manque |
| `fallAnlegen` | le cas complet ; **`id` EST la clé**, pas un `uid()` à re-tirer |
| `fallEinordnen` | idempotent : dix ouvertures d'écran, **un** cas |
| `schluesselKonflikt` | rend visible la fusion silencieuse |
| `FALL_ART` | **deux** valeurs seulement — celles qui ont un producteur (leçon U0.3 : pas de constante sans son usage) |
| `FALL_STATUS` | `offen · uebernommen · geloest · hinfaellig` |
| `istFallStatus` | un statut inconnu est **refusé**, pas promu « ouvert » ni « résolu » |

Ce que la fusion **n'écrase pas** quand le cas existe déjà : le statut, la
reprise, la réponse. Sinon rouvrir un écran effacerait le travail d'un
service. Ce qu'elle **fusionne** : les `betroffene` — une personne de plus
concernée par le même problème enrichit le cas.

`betroffene` porte des **identifiants**, jamais des noms : la leçon n152
vaut ici aussi, un cas qui désigne « Müller » désigne peut-être deux
personnes.

**Banc `u3-1` : 12 cas, verts.** F2 est la propriété que le contrat demande
mot pour mot — dix `fallEinordnen` successifs, un seul cas.

**PASS-MESURE** — logique pure, sans surface d'écran. Rien n'appelle encore
`fallEinordnen` : le raccordement au producteur existant (`bestaetigung`)
est une décision de U3.2/U3.4, et le faire ici mélangerait la pose de la
clé avec la reprise d'un flux vivant qui touche de vraies personnes (I4).

### Après-coup U3.1 — un appel top-level a cassé l'instrument de mesure

Le déploiement de U3.1 a rendu `DEPLOY_EXIT=0` et un build **`CCufLqZu`**.
Or le hash était resté **`JnbjELS-`** quatre fois de suite pendant tout E2.
U3.1 n'était donc pas inerte, contrairement à ce que j'avais écrit.

Cause, trouvée au code :

```js
const FALL_STATUS_WERTE = Object.values(FALL_STATUS);   // NIVEAU MODULE
```

Un appel au niveau du module ne se prouve pas sans effet de bord — le
bundler le **garde**, et emporte l'énum avec lui. L'appel vit désormais
*dans* `istFallStatus`, qui disparaît entière tant que personne ne l'appelle.

**Mesure après correction : hash de retour à `JnbjELS-`**, byte-identique au
build de E2. U3.1 est réellement inerte.

Pourquoi ça méritait la correction, au-delà de quelques octets : **le hash
identique a servi d'instrument de mesure pendant tout E2**. C'est lui qui a
prouvé que les quatre fonctions de E2 n'étaient appelées par personne. Un
appel top-level casse l'instrument — et un instrument cassé ne prévient pas
qu'il l'est.

*Correction de ma propre méthode au passage :* j'avais d'abord cru confirmer
la fuite par `grep -c "uebernommen"` dans le bundle. Ce probe ne prouvait
rien — le mot était déjà là, c'est le vocabulaire de statut du module
`bestaetigung`. **C'est le hash qui prouve, pas la chaîne.**

## U3.2 — un Fall se ferme quand le fait change, jamais sur un clic

### La doctrine existait déjà : on l'hérite, on ne la réinvente pas

`lib/aktionen.js` la tient pour les notifications, et sa ligne la plus
importante est celle-ci :

```js
if (!clean(m.typ) || !clean(m.refId)) return true;  // sans référence, on ne juge pas
```

Un item qu'on ne sait pas juger **survit**. C'est **G2 vu depuis les cas** :
l'inconnu n'obtient jamais le bénéfice. Et l'enjeu est plus lourd que pour
une cloche — fermer un cas à tort, c'est dire à un service « c'est réglé »
alors que quelqu'un dort dans sa voiture.

### Une distinction qui n'est pas cosmétique

| statut | ce qu'il dit |
|---|---|
| `geloest` | le problème **a été résolu** |
| `hinfaellig` | le problème **a cessé de s'appliquer** — la Schicht a sauté, personne n'a rien réglé |

Les confondre dirait à un service « vous avez réglé ça » alors que la
Schicht a simplement disparu. C'est le même mensonge tranquille que le zéro
de U0.3 : un chiffre exact qui raconte autre chose que le fait.

### Trois décisions, et ce qu'elles coûteraient si on les prenait autrement

- **TOUS ou personne.** Le cas Unterkunft ne se ferme que si *tous* les
  `betroffene` sont couverts. Trois logés sur quatre ne ferme rien : la
  quatrième personne est toujours dehors. **C'est la raison d'être de la
  liste** — un cas qui se fermerait à 3/4 laisserait quelqu'un dehors sans
  que le service le sache jamais.
- **Réversible, pas à cliquet.** Le statut est *recalculé* depuis les faits.
  Belegung annulée → le cas se **rouvre**. C'est la conséquence directe de
  « se ferme quand le fait change » : ça vaut dans les deux sens. Seule
  exception : `uebernommen` survit tant que le fait tient — quelqu'un s'en
  occupe, l'app n'a pas à défaire son engagement.
- **`UNKLAR` ne touche à rien.** Ni pour fermer, ni pour rouvrir.

### Ce que je n'ai PAS écrit, et pourquoi c'est la bonne décision

**Il n'y a pas de vérificateur pour la famille `abwesenheit`.** Elle a un
producteur vivant (`bestaetigung`) qui traite de vraies personnes (I4), et
son fait — « une affectation confirmée entre en conflit avec une absence
approuvée » — dépend d'un état que ce module ne lit pas.

Un vérificateur deviné fermerait ces cas **à tort**. Sans quoi juger, on ne
juge pas : ces cas restent ouverts, et `jugeableArten()` **nomme** le trou au
lieu de le laisser silencieux. Un banc (F8) le fige : si quelqu'un ajoute un
vérificateur `abwesenheit` un jour, il devra le faire exprès.

### Deux corrections que le banc m'a forcé à faire

**① Un banc qui grepait le mot « klick » dans le code source.** Il est tombé
— sur **ma propre chaîne** « nicht angeklickt, gelöst », c'est-à-dire le
texte qui *énonce* la doctrine. Un grep sur du code confond **ce qui est dit
avec ce qui est fait**. Remplacé par trois vérifications qui prouvent la même
chose sans se tromper de cible : déterminisme, absence de mutation, et point
fixe (rejouer sur sa propre sortie ne raconte pas un second changement).

*Première version, aussi fausse :* `expect(faelleAbgleichen.length).toBe(2)`.
`Function.length` rend 0 dès que les paramètres ont des valeurs par défaut.
Mais surtout : **compter des paramètres ne prouve rien** sur ce qui ferme un
cas.

**② Les motifs étaient de l'allemand brut dans la logique.** Le grep raté l'a
révélé. La convention du dépôt (`sperrText(gruende, tt, …)`) veut un **code**
stable rendu par l'écran ; sinon la phrase échappe à `tt()` et **I6 est
violée** le jour où un écran l'affiche. Devenus `FALL_GRUND.{GEGENSTANDSLOS,
FAKT_WEG, WIEDER_DA}` + `fallGrundText(code, tt)`.

Effet secondaire utile : un banc qui vérifie `grund === "gegenstandslos"` ne
casse pas quand on reformule la phrase, et casse quand on change le sens.
C'est l'inverse d'un grep.

**Banc `u3-2` : 11 cas (F1–F11), verts.** I6 : 3 chaînes × 5 langues = 15 insérées,
existence vérifiée avant insertion, couverture 8/8 sans doublon.

**PASS-MESURE** — logique pure. Rien n'appelle encore `faelleAbgleichen`.

## U3.3 — l'échéance vient de la Schicht, l'escalade vient de la mémoire

### DÉFAUT n°154 — l'échéance qui poursuit l'observateur

`todo/logic.js:autoTodos` calcule ses **sept** échéances depuis `now` :
`deadline: isoInTagen(2, now)`. Sonde exécutée **avant** d'écrire une ligne,
sur une Schicht du 19.08 :

| le radar tourne le | échéance produite | `überfällig` |
|---|---|---|
| 14.08 | 15.08 | `false` |
| 20.08 — *la Schicht est passée* | **21.08** | `false` |
| 30.09 — *six semaines après* | **01.10** | `false` |

L'échéance **poursuit la date d'observation**. Et comme une proposition non
reprise n'est persistée nulle part — `vorschlagKey` n'est stocké qu'une fois
*reprise* (`koordination/repository.js:85`) — elle est re-dérivée à chaque
rendu avec une échéance neuve.

> **`istUeberfaellig` ne peut donc JAMAIS être vrai pour une proposition non
> reprise. Jamais en retard, donc jamais d'escalade.**

Ce n'est pas un oubli, c'est pire : **le mécanisme a l'air de marcher**.
L'échéance s'affiche, `istUeberfaellig` existe et est câblée — elle ne peut
simplement pas se déclencher. Un cadran resté au vert parce qu'il n'est
branché à rien. Et six semaines après, l'app dit encore calmement « à
confirmer pour le 01.10 » d'une Schicht passée depuis longtemps.

C'est la **troisième famille** (« le déclencheur manquant ») sous sa forme la
plus trompeuse : la règle est juste, elle est câblée, et sa condition ne peut
pas devenir vraie.

**Famille (I8) : sept occurrences, toutes dans `autoTodos`** — `auto:ln`,
`auto:beleg`, `auto:dok`, `auto:re`, `auto:anfrage`, `auto:kosten`,
`auto:unbest`.

### Ce que je corrige, et ce que je n'élargis PAS

Les anomalies de `autoTodos` **ne portent pas de date d'événement**
(`schichtUnbestaetigt: [{key, baustelle, anzahl}]`). Les corriger exige de
changer leurs **producteurs** — dans `App.jsx` et ailleurs. C'est un chantier
réel, pas un ajout discret sous couvert de cette unité (I1/I2).

→ **Chantier nommé : rendre les sept anomalies porteuses de leur date
d'événement, puis brancher `fristAusSchicht`.** Tant que ce n'est pas fait,
les sept propositions de `autoTodos` restent inescaladables. Écrit ici pour
que personne ne croie n°154 refermé partout.

### Les deux mémoires qui rendent l'escalade possible

1. **L'échéance vient de la Schicht** — un point fixe dans le *monde*, pas
   dans l'observateur. Regarder plus tard ne la déplace pas ; une proposition
   en retard le **reste**.
2. **La proposition se souvient de sa première apparition** (`seitTag`).
   Sans ça, « escalade après N jours » n'a rien à compter. La fonction *rend*
   l'estampille ; c'est l'appelant qui la persiste.

Et un cas revenu **repart à zéro** : prétendre « en attente depuis 40 jours »
alors que le problème était réglé pendant 39 d'entre eux serait un chiffre
faux — et ce chiffre servirait à juger un service.

### Un homonyme que je venais de créer, et que j'ai retiré

J'avais exporté `istUeberfaellig`. Or `koordination/logic.js` exporte déjà ce
nom, **avec une autre signature** : la sienne prend un *todo*, la mienne une
*date*. Appeler la mauvaise rendrait `false` en silence — soit exactement la
forme de n°154 que cette unité ferme.

C'est le défaut n°152 transposé au code : deux choses différentes sous un
même nom. Renommée **`fristUeberschritten`**, et F11 le fige.

**Banc `u3-3` : 11 cas (F1–F11), verts.** Module : 123 cas.

**PASS-MESURE** — logique pure. La sonde de n°154, elle, a bien été exécutée.

## U3.4 — l'Abteilung répond dans le cas ; la réponse ne le ferme pas

### La chose importante de l'unité

**Répondre et résoudre sont deux actes différents**, et les confondre est le
défaut le plus courant des outils de ce genre : quelqu'un écrit « c'est
fait », le cas se ferme, et personne ne vérifie jamais que c'était vrai.

Ici une réponse est une **parole** ; seul un **fait** ferme (U3.2). Le service
peut écrire « erledigt » cent fois : tant qu'aucune Belegung ne couvre ces
gens à cette date, le cas reste ouvert et continue d'escalader.

C'est l'exigence de la cloche poussée d'un cran : la notification ne
disparaît pas quand elle a été **lue** ; le cas ne se ferme pas quand il a
été **répondu**.

F3 le démontre bout à bout : **cent réponses « erledigt » → statut inchangé ;
une Belegung → `geloest`.** Et le fil des cent réponses survit à la
fermeture — on peut relire ce qui a été dit avant que ce soit réglé.

### `antwort` est un fil, pas une case

Le contrat nomme le champ `antwort`, **pas sa cardinalité**. Je l'ai lu comme
un fil, et je le déclare plutôt que de le glisser :

Une réponse qui écrase la précédente **détruit la trace**. Un service qui
répond « on regarde » le lundi puis « trois sur quatre sont logés » le jeudi
raconte quelque chose que l'écrasement effacerait — et un cas existe
précisément pour être relu plus tard : « on vous avait dit quoi, et quand ? »

### Trois refus, chacun avec son motif

| refus | pourquoi |
|---|---|
| `kein_absender` | « beantwortet von (leer) » est la trace qu'on ne peut pas relire |
| `kein_text` | « a répondu » sans rien dire est une trace qui **ment sur son propre contenu** — elle ferait croire qu'un service s'est prononcé |
| `kein_fall` | on ne fabrique pas un cas en répondant à rien |

Et un refus laisse le cas **strictement inchangé** (F9, comparaison par
sérialisation) : une réponse rejetée ne doit pas laisser un cas à moitié
modifié.

### Un état qu'il faut savoir nommer

`beantwortetAberOffen` — **répondu, mais toujours ouvert**. C'est l'état où
l'on croit à tort que quelque chose est réglé : une réponse est visible, donc
l'œil s'apaise. Un tableau de bord doit pouvoir le montrer, sinon la réponse
fait le même effet qu'une fermeture sans en être une.

Une réponse venue d'un **autre service** est acceptée — quelqu'un d'autre
peut savoir — mais **signalée** (`vomZielbereich: false`). On ne l'interdit
pas, on la montre.

**Banc `u3-4` : 9 cas, verts.** Module : 132 cas.

**PASS-MESURE** — logique pure.

---

## ÉTAPE E3 — CLOSE

| | |
|---|---|
| Unités | U3.1 clé dérivée · U3.2 le fait ferme · U3.3 échéance & escalade · U3.4 répondre ≠ résoudre |
| Diff | `logic.js` +553 · **5 bancs** · i18n +15 · **0 ligne d'App.jsx** |
| Défaut | **n°154** trouvé, mesuré, partiellement fermé (chantier nommé) |
| Prochain libre | **n155** |

### Revue de code (fil unique, I9) — trois plantages, dans MON code

`null` n'est pas `undefined`. Une valeur par défaut ne s'applique **qu'à**
`undefined` — et `null` est exactement ce qu'un store rend quand rien n'a
encore été persisté. **C'est donc le premier appel de la vie de l'app qui
plante, pas un cas tordu.** Mesuré :

```
CRASH  aufgabenVorschlaege(f, {seit: null})   TypeError
CRASH  aufgabenVorschlaege(f, null)           TypeError
CRASH  faelleAbgleichen(f, null)              TypeError
```

Corrigés (`ktx = kontext || {}`, `memoire = seit || {}`, destructuration
retardée), et **figés par F13** — qui vérifie aussi que le résultat reste
*utilisable*, pas seulement non-explosif.

### Sécurité (fil unique, I9)

Grep sur les **lignes ajoutées** de `logic.js` sur toute l'étape : **0**
occurrence de `fetch`, `localStorage`, `sessionStorage`, `innerHTML`,
`eval(`, `Function(`, `document.`, `window.`, `supabase`, `kv.`, `import(`.
E3 est du calcul pur.

Le point de vigilance propre à E3 : un `Fall` porte des **identifiants de
personnes** (`betroffene[]`) et le nom d'un chantier. C'est le minimum
nécessaire — et c'est délibérément **des identifiants, pas des noms**
(leçon n°152 : « Müller » désigne peut-être deux personnes). Le jour où un
écran affichera un cas, il devra résoudre l'identifiant **et** poser le
droit de lecture au même moment.

### Gardes rejouées

| Garde | Rejeu | Résultat |
|---|---|---|
| **G1** une seule porte | structure | **tient** — 0 rivale vivante (3 occurrences, toutes en commentaire) |
| **G2** l'inconnu ne bat pas le mesuré | banc | **tient** — et E3 en ajoute une **troisième forme** : `FAKT.UNKLAR` ne ferme rien et ne rouvre rien. Après « l'inconnu ne classe pas » (U0.3) et « la note absente ne vaut pas mérite » (U2.3), voici « le cas qu'on ne sait pas juger reste ouvert ». |
| **G8** l'homonyme | **mécanique, désormais benché** | **tient** — 0 collision de noms exportés entre `einsatzsteuerung` et koordination / todo / unterkunft / notation / verwaltung. Le banc compare les **identités**, pas les noms : un réexport volontaire (source unique) n'est pas un homonyme. |
| **G11** frappe sans E/S | **NON REJOUÉE** | Même position qu'à E2, et je ne l'améliore pas en la répétant : E3 ne touche aucun chemin de rendu, et son bundle est byte-identique. **Ce n'est pas un PASS.** |

**G8 est passée d'une commande à un banc.** Une collision de noms ne se voit
pas à la relecture — les deux fichiers sont loin l'un de l'autre et chacun
est correct isolément. Elle se voit **mécaniquement, ou pas du tout**. C'est
d'ailleurs comme ça que j'ai attrapé la mienne (`istUeberfaellig`), et le
banc existe pour attraper la prochaine.

### Ce que E3 a appris, au-delà de son code

Trois défauts trouvés pendant l'étape ont **la même forme** :

1. **n°154** — l'échéance se recalcule depuis l'observateur : la condition
   ne peut jamais devenir vraie.
2. **l'homonyme `istUeberfaellig`** — la mauvaise fonction rend `false`.
3. **les trois `null`** — le premier appel plante.

Dans les trois cas, **le mécanisme a l'air de marcher**. Rien n'est rouge,
rien ne lève, l'écran affiche quelque chose de plausible. Ce sont les pires,
et aucun des trois ne se serait vu à la relecture : il a fallu **exécuter une
sonde**. C'est la même leçon que « un banc n'est pas un navigateur », d'un cran
plus bas : **une lecture n'est pas une exécution**.

---

# E4 — DISTANZMATRIX

## U4.1 — la matrice, et son état de donnée

### Le nombre inventé existe déjà, et il est dans `lib/geo.js`

Le contrat motive l'étape par « without it, §11 §12 §17 print invented
numbers ». Le nombre inventé est là, mesuré au code — `routeKm(a, b)`
interroge OSRM, et quand l'appel échoue :

```js
if (km == null) km = Math.round(hav(a, b) * 1.3 * 10) / 10;
```

Une distance **à vol d'oiseau majorée de 30 %**, rendue comme un nombre
ordinaire. À l'écran, « 47,3 km » mesuré sur route et « 47,3 km » deviné
s'écrivent des mêmes caractères — **et le second sert à calculer un
remboursement de carburant**.

Le repli n'est pas le défaut : il est raisonnable, et sans lui l'écran
n'afficherait rien. **Le défaut est qu'il ne se déclare pas.** C'est
exactement l'échelle posée par U0.3 — `gemessen | berechnet | geschaetzt |
unbekannt` — et E4 est l'endroit où elle sert enfin à quelque chose. On
réutilise `LAGE` et `darfRanken`, on ne réinvente rien.

### Deux décisions de clé, et ce qu'elles coûtent

**① Baustelle×Baustelle est symétrique — par décision déclarée.** Une route
A→B et B→A diffèrent (sens uniques), mais de quelques centaines de mètres
sur des trajets de dizaines de kilomètres. Trier la paire **divise par deux**
le nombre d'appels — et à 1 appel / 1100 ms, ça se compte en heures.
L'approximation est assumée et écrite, pas subie.
MA×Baustelle, elle, **n'est pas** symétrique : le trajet part du domicile.

**② La clé porte les adresses normalisées, pas des coordonnées.** `routeKm`
cache par `lat,lon` — donc un géocodage raté ou décalé produit une entrée
**introuvable depuis l'adresse**. La matrice doit se relire depuis ce que
l'humain a saisi, sinon on ne peut pas l'invalider quand l'adresse change,
et U4.2 devient impossible.

### La règle qui compte

**Une case absente rend `unbekannt` et `km: null`. Jamais zéro.** Un zéro
voudrait dire « le chantier est à la porte » — et il se multiplierait par un
tarif kilométrique sans que personne ne le voie. C'est G2 sous sa
**quatrième** forme, après U0.3 (le total troué), U2.3 (la note absente) et
U3.2 (le cas qu'on ne sait pas juger).

Et le corollaire, F11 : **une distance devinée s'affiche mais ne départage
personne.** `darfRanken(geschaetzt)` est `false` — le repli `hav × 1.3` ne
peut pas décider qui part sur le chantier.

### Deux détails qui auraient dérivé en silence

- **La file redemande ce qu'on a essayé sans savoir.** « On n'a pas su »
  n'est pas « on sait » : sans ça, un échec réseau ponctuel gèlerait la case
  pour toujours.
- **`GEO_PAUSE_MS` est vérifiée contre `lib/geo.js`, pas recopiée.** F9 relit
  la source et compare. Une constante recopiée dérive sans bruit — et ici la
  dérive voudrait dire cogner Nominatim plus vite qu'il ne tolère.

Enfin, **la file n'a pas d'horloge cachée** : l'appelant fournit `jetzt` et
`letzterAufruf`. Une file qui tient sa propre horloge ne se teste pas, et se
met à tourner toute seule quand l'écran se ferme.

**Banc `u4-1` : 11 cas, verts.** Module : 146 cas.

**PASS-MESURE** — logique pure. Aucun appel réseau n'a été émis : `routeKm`
n'est pas touchée, et rien n'appelle encore la matrice.

## U4.2 — invalidation ciblée, jamais en bloc

### « Jamais en bloc » n'est pas une coquetterie

Un remplissage coûte **1 appel / 1100 ms**. Pour 69 Mitarbeiter et une
dizaine de chantiers, la matrice se compte en **centaines de cases** — donc
en **heures d'horloge**. Reconstruire à l'ouverture d'un écran, ce serait
recommencer ces heures à chaque clic, et cogner Nominatim au passage.

D'où la forme de l'invalidation : elle retire les cases **qui touchent**
l'adresse changée, et rien d'autre. `fehlendeStrecken` les remet d'elle-même
dans la file, une par une, au rythme toléré — et F7 vérifie que la file
redemande **exactement** ce qui est parti, ni plus ni moins.

### Le piège qui coûterait ces heures

Une « modification » d'adresse n'en est pas toujours une : une espace
ajoutée, une majuscule, un point retiré. La normalisation les ramène à la
**même clé** — donc rien ne doit être jeté.

Une invalidation qui comparerait les chaînes **brutes** viderait la matrice
pour une espace en trop. On compare donc ce que la **clé** voit, pas ce que
l'humain a tapé (`adresseGeaendert`).

### Et la clé est parsée, pas cherchée en sous-chaîne

« Hauptstr. 1 » est contenu dans « Hauptstr. 12 ». Un `includes()`
invaliderait la mauvaise case — ou l'oublierait. Comme `:` est réservé et
remplacé à la normalisation (U4.1), la clé se découpe **toujours** en
exactement quatre segments : elle se relit sans ambiguïté.

F3 le joue sur ces deux adresses précises, parce que ce genre de bug ne se
voit qu'avec un exemple qui se chevauche.

### Une décision de prudence

**Une clé qu'on ne sait pas relire n'est pas jetée.** La matrice partage son
store avec d'autres entrées (`route:lat,lon_…` de `lib/geo.js`, par exemple).
On ne détruit pas ce qu'on ne comprend pas — même doctrine que « sans
référence, on ne juge pas » (U3.2), appliquée cette fois à une **suppression**.

`matrixInvalidieren` rend aussi le compte de ce qui a **survécu**, pas
seulement de ce qui est parti : un écran qui dit « matrice mise à jour » sans
dire combien doit être regardé de près — c'est là qu'une reconstruction en
bloc se cache.

**Banc `u4-2` : 8 cas, verts.** Module : 154 cas.

**PASS-MESURE** — logique pure, aucun appel réseau.

---

# CORRECTION — DEUX JUSTIFICATIONS QUE JE N'AVAIS PAS VÉRIFIÉES

Proprietaire a demandé où était U1.5 et si c'était fait. La vérification a montré
que **non**, et surtout **pourquoi** : j'avais écrit deux fois une contrainte
sans l'exécuter.

## ① U1.5 — la « limite assumée » qui n'existait pas

J'avais écrit dans le code, au journal et dans la capsule :

> `qualis` (les Scheine) et `antraege` (les absences validées) ne sont PAS
> chargés dans l'app Mitarbeiter — les y amener est un changement d'ACCÈS AUX
> DONNÉES, hors de ce que I1 autorise ici.

**Faux sur les trois.** La signature du composant est :

```js
function MaProfil({me,data,lohn,setStammdaten,toast,qualis,setQualis,verf,setVerf,viewAs})
```

`qualis` et `verf` sont des **props de ce composant même**, soixante lignes
au-dessus de l'appel. `antraege` est en portée au site de rendu
(`App.jsx:6783` contre `6786`). Il ne manquait qu'à les passer.

**Corrigé** : `qualis`, `antraege`, `verfuegbarkeit` et `stunden` entrent
maintenant dans le contexte ; les Scheine, les absences validées, les jours
déclarés et les heures s'affichent.

Les heures sont **lues** de leur source unique (`allEinsaetze` + `net`, ce
que `MaStunden` utilise) et non recalculées autrement — deux calculs d'une
même règle finissent toujours par diverger. Absentes, elles valent
`unbekannt` et **jamais 0**, qui dirait « il n'a pas travaillé ».

## ② n°154 — « exige de changer les producteurs »

J'avais écrit que corriger les sept échéances demandait de modifier les
producteurs, « car les anomalies ne portent pas de date d'événement ».

**Faux sur les sept.** Vérification faite, une par une :

| anomalie | la date était… |
|---|---|
| `lnOffen` | **`dd`**, un objet `Date`, déjà calculé par `lnManagementListe` |
| `dokAblauf` | **`ablaufAm`**, présent dans le spread `...d` |
| `belegeFehlen` · `anfrageOffen` | `createdAt` sur l'Anfrage |
| `kostenAnomalie` | `datum` / `createdAt` sur le Beleg |
| `rechnungOffen` | construite **en itérant les jours du bloc** |
| `schichtUnbestaetigt` | `ub.zeilen` contient les **Einsätze eux-mêmes** |

Les producteurs **avaient** les dates ; ils ne les transmettaient pas.

**Les sept sont corrigées.** Sonde rejouée, même Schicht du 19.08 :

| radar le | avant | après |
|---|---|---|
| 14.08 | 15.08 · `false` | **18.08** · `false` |
| 20.08 | 21.08 · `false` | **18.08** · **`true`** |
| 30.09 | 01.10 · `false` | **18.08** · **`true`** |

Le cas le plus lourd, `schichtUnbestaetigt`, passait comme un **nombre**
(`ub.badge`) : aucune date à laquelle s'ancrer. Il est déplié en liste datée,
et la proposition reste **unique** (en faire sept noierait la liste) mais
s'ancre sur la **plus proche** des Schichten, **un jour avant** elle —
confirmer après coup ne sert à rien.

Repli **déclaré** : sans date, on retombe sur `now` mais l'objet porte
`fristAusEreignis: false`. Oublier la provenance coûte la précision, jamais
la vérité — même règle qu'en U4.1 pour les distances.

## ③ Et le banc F14 de U4.3 est tombé dans le même piège

`F14` grepait le fichier **entier** et tombait sur le commentaire de U4.1 qui
**documente** `routeKm(a, b)` — le texte qui décrit le défaut déclenchait la
garde contre le défaut. `F15` le savait déjà (« hors commentaires ») ; `F14`
ne l'appliquait pas. Un helper `ohneKommentare` est maintenant partagé.

C'est la **troisième** fois de la campagne : U3.2 (« nicht angeklickt »),
U4.3 (« routeKm »), et mes deux justifications ci-dessus.

## LE MOTIF, ET CE QU'IL FAUT EN RETENIR

Les trois erreurs sont la même : **j'ai cru avoir vérifié parce que j'avais
lu.** Un grep sur du code confond ce qui est *dit* avec ce qui est *fait* ; et
une justification écrite de mémoire n'est pas une vérification.

C'est exactement le défaut que la campagne traque depuis E0 — le mécanisme
qui *a l'air* de marcher — appliqué cette fois à mon propre travail. La règle
que j'avais écrite trois fois sans me l'appliquer :

> **Une lecture n'est pas une exécution.**

## U1.5 — vérification à l'écran, et ce que la production NE peut PAS prouver

Build `BCzFvc82`, en production, deux Mitarbeiter réels :

**`T4-MA-STORNO`**
```
Meine Angaben — 1 unvollständig
KEINE STARTADRESSE HINTERLEGT→ Adresse in den Stammdaten hinterlegen
⏱ 15 Stunden gesamt
```

**`T14-MA-C`** (en arrêt maladie)
```
Meine Angaben — 1 unvollständig
KEINE STARTADRESSE HINTERLEGT→ Adresse in den Stammdaten hinterlegen
🏖 Krank · 2026-08-17 – 2026-08-21
⏱ 0 Stunden gesamt
```

Son absence à lui, avec ses dates. Et les heures sont réelles : 15 h pour
l'un, 0 h pour celui qui est en arrêt toute la semaine — **un vrai zéro, pas
un `unbekannt` déguisé.**

### Ce que je ne peux PAS affirmer, et pourquoi

Mesure faite sur les données de production :

| | |
|---|---|
| `qualis` | **0** — personne n'a de Nachweis |
| disponibilités déclarées | **0 personne** |
| absences validées | **3** |

Donc **les chemins « Scheine » et « disponibilité » ne sont pas prouvables à
l'écran** : il n'y a rien à afficher. Les voir vides ne prouve que l'absence
de plantage, pas le fonctionnement.

Je ne les écris donc **pas** `PASS-JOUÉ`. Le banc est leur seule preuve — et
il devait être explicite. Il ne l'était pas : `verfuegbarkeit` n'y était
qu'une fixture, et **`stunden` n'était pas benché du tout** (j'avais ajouté
le champ sans le couvrir). Trois cas ajoutés :

- **F8** les absences : les siennes, avec leurs dates, et rien d'autrui ;
- **F9** les jours déclarés : à venir seulement, triés, et `frei` n'est pas
  une déclaration ;
- **F10** les heures : `unbekannt` quand on ne sait pas, **jamais 0** — mais
  un vrai zéro reste un zéro. C'est l'**absence de donnée** qui devient
  `unbekannt`, pas la valeur nulle. G2 appliqué aux heures de quelqu'un, et
  ce n'est pas un détail : ce chiffre finit sur une fiche de paie.

### Verdict par élément du contrat

| demandé | verdict |
|---|---|
| adresse | **PASS-JOUÉ** |
| absences | **PASS-JOUÉ** (`T14-MA-C`) |
| heures | **PASS-JOUÉ** (15 h et 0 h, deux personnes) |
| Scheine + expiration | **PASS-MESURE** — 0 quali en production |
| disponibilité | **PASS-MESURE** — 0 déclaration en production |
| jamais note ni rang | **PASS structurel** — `meineAngaben` ne reçoit pas `noten` |

---

## DÉFAUT n°155 — les Scheine s'écrivent avec une clé que personne ne lit

Trouvé en cherchant à prouver le chemin « Scheine » de U1.5 à l'écran.

**Les deux points de saisie écrivent l'identifiant réel :**

```js
ZertPflege (Disposition) : { maId, ... }        // maId = sd.mitarbeiter[x].id
addQuali   (Mitarbeiter) : { maId: me.id, ... }
```

**Les trois lecteurs lisent un slug de nom :**

| lecteur | clé cherchée |
|---|---|
| `expiredCerts` | `slug(name)` |
| `qualifikationFuer` | `slug(name)` |
| `meineAngaben` | `slug(ma.name)` |

### La mesure, avant l'affirmation

J'allais écrire « aucun Schein n'est jamais lu ». **Faux.** Mesure sur les 69
Mitarbeiter de production :

| | |
|---|---|
| `id === slug(nom)` | **64** — d'anciennes fiches dont l'identifiant EST le slug |
| `id !== slug(nom)` | **5** — identifiants aléatoires (`6so0i53`, `qj97n7h`…) |

Pour 64 personnes, **ça tombe juste par accident**. Pour 5, non — et **deux
sont de vraies personnes** : Mibil Bivirev et Danel. Leur identifiant a le
format des fiches récentes, donc **toute fiche créée désormais tombera du
mauvais côté**. Le défaut s'aggrave avec le temps, il ne se résorbe pas.

*Je note que j'ai failli l'affirmer sans mesurer — la même erreur que celles
que je venais de corriger. C'est la mesure qui m'a arrêté.*

### Ce que ça casse, et ce que ça ne casse pas

**Pas la porte de planification.** `maPlanbar` lit `maDokumente`, clé
`mitarbeiterId` — l'identifiant réel. Personne n'est planifié malgré un
**document** périmé.

**Mais le Schein de la fonction, oui.** `qualifikationFuer` rendrait
`unbekannt` → `SCHEIN_GEWICHT.unbekannt = 0`, au lieu de `fehlt: -400`. Or le
code dit lui-même de cette règle : « le TITRE d'abord. Son poids écrase tout
le reste ». **L'assistant proposerait quelqu'un sans le Schein requis, à
plein score.** Et `expiredCerts` ne déclencherait jamais son −30.

### Corrigé ici, et ce qui reste

`meineAngaben` accepte désormais **les deux clés** — l'identifiant d'abord,
le slug ensuite (doctrine U0.1). Banc **F11** : un Schein écrit avec
l'identifiant est vu, et l'ancienne clé continue de fonctionner.

**Reste le chantier de fond** : `expiredCerts` et `qualifikationFuer` sont
appelées depuis **11 sites**, tous avec un *nom*. Les re-clés par identifiant
demande de leur donner accès à l'id.

Fait mesuré qui le rend abordable, et que je vérifie plutôt que de le
supposer : **`state:qualis` est VIDE en production (0 entrée).** Il n'y a
aucune donnée à migrer — seulement du code. C'est le bon moment pour le
faire, et il ne le restera pas.

## n°155 — CHANTIER FAIT (11 sites), et une correction de ce que j'en avais dit

### ⚠️ J'avais écrit le sens de la panne À L'ENVERS

Dans le commentaire du code, dans le journal, dans le commit `ee45c16` et
dans la capsule, j'ai écrit :

> `qualifikationFuer` rendrait `unbekannt` (poids 0) au lieu de `fehlt`
> (−400) : l'assistant proposerait quelqu'un **sans** le Schein requis, à
> plein score.

**C'est faux.** `unbekannt` n'arrive **que** si la fonction n'a pas
d'exigence répertoriée. Quand la liste est vide, la fonction rend
**`fehlt` = −400**.

Donc pour les Mitarbeiter à identifiant aléatoire, un titre **valable en
poche** devenait « fehlt » :

- **−400** au score, alors qu'ils sont qualifiés ;
- et `freieKandidaten` filtre sur `=== "ja"` : **ils disparaissent
  purement et simplement de la liste des propositions.**

> Le danger n'est pas de proposer un non-qualifié. C'est d'**effacer un
> qualifié**, en silence, et de le faire passer pour le contraire.

C'est plus grave que ce que j'avais décrit, pas moins.

### Ce qui est fait

`expiredCerts` et `qualifikationFuer` prennent un `maId` optionnel et
matchent **l'identifiant d'abord, le slug ensuite** (doctrine U0.1). **Onze
sites d'appel** mis à jour :

| fichier | sites | d'où vient l'identifiant |
|---|---|---|
| `einsatzsteuerung/logic.js` | 2 | `zellenMaId(e)` (U0.1) · `m.id` |
| `lib/planungsAssistent.js` | 4 | `m.id` · `maByName(sd, n).id` |
| `legacy/App.jsx` | 4 | `pd.maId ‖ pd.abMaId` (U0.1) · `m.id` |
| *(la définition elle-même)* | 1 | — |

U0.1 paie ici : l'identifiant est **déjà** sur la cellule de Schicht, donc
les quatre sites d'`App.jsx` n'avaient rien à aller chercher.

### Un trou que mon propre banc a trouvé

`F4` a échoué du premier coup : avec `maId: ""` côté certificat **et** `""`
côté appelant, `"" === ""` était vrai — **un certificat sans identifiant
aurait été attribué à n'importe qui.** Une correction qui devient une
passoire est pire que le défaut qu'elle répare. Fermé : `mid` vide ne matche
plus rien.

**Banc `n°155` : 5 cas** — le titre reconnu par identifiant · le sens exact
de la panne (`fehlt`, pas `unbekannt`) · l'ancienne clé qui continue de
marcher pour les 64 fiches historiques · le titre d'autrui qui ne devient
jamais le sien · `expiredCerts` qui suit la même règle.

---

# G11 — REJOUÉE ENFIN, ET ELLE TROUVE UN DÉFAUT (n°156)

La plus vieille dette de la campagne : G11 n'avait été rejouée ni à la
clôture E2 ni à celle de E3, faute d'atteindre le champ de saisie du Kasten.
Route trouvée : `Profil wählen` → 👑Administrator → ☰ → `Wochenplan` →
**clic sur le TITRE du chantier** (et non sur une personne, qui ouvre la vue
Mitarbeiter). Le Kasten s'ouvre : 22 champs, dont deux `k2-manames`.

### Précaution avant la mesure (I4/I5)

G11 exige de vraies frappes dans un champ de plan de production. J'ai saisi
une chaîne qui ne correspond à **aucun** Mitarbeiter (`ZZZG11`, puis
`ABCDE`) — donc aucune affectation possible, aucune notification — dans un
champ **vide** d'un chantier de test, puis remis à vide.

**Vérifié après coup** : les 9 semaines en cache ne contiennent aucune trace,
les champs sont dans leur état d'origine, la page n'affiche rien de la sonde.

### La mesure

```
passe 1  ZZZG11 : 17,4 · 27,1 · 17,5 · 999,1 · 1010,5 · 998,7  ms
passe 2  ABCDE  :   24 ·   25 ·   16 ·    37 · 1000            ms
réseau pendant la frappe : 0
```

Les premières frappes tiennent la mesure de E1 (médiane 24,4 ms). Puis
**une seconde**, à 1 % près — et pas au même caractère d'une passe à
l'autre, donc **ce n'est pas un seuil de longueur : c'est un minuteur**.

### J'ai mesuré l'instrument avant de croire la mesure

Une valeur aussi ronde que 1000 ms sent le bridage de `setTimeout` en onglet
masqué. Contrôle exécuté — **six `setTimeout(0)` seuls, sans aucune frappe** :

```
[0, 0, 0, 0, 0, 0] ms        visibilityState: "hidden"
```

L'instrument n'est pas bridé. **Le temps vient donc de l'application.**

*C'est la quatrième fois de la journée qu'une vérification m'arrête avant une
conclusion fausse — sauf qu'ici elle la CONFIRME au lieu de l'annuler. C'est
le même geste dans les deux sens : mesurer ce avec quoi on mesure.*

### Verdict G11, sans habillage

| moitié de la garde | verdict |
|---|---|
| **pas d'E/S pendant la frappe** | ✅ **TIENT** — 0 requête réseau |
| **latence de frappe** | ❌ **ROMPUE** — ~1000 ms de fil principal bloqué, reproductible |

### DÉFAUT n°156 — une seconde de gel par frappe dans le Kasten

Reproductible sur deux passes, sans réseau, donc **calcul ou écriture
synchrone**. Piste la plus probable, **non vérifiée et écrite comme telle** :
`spiegelSchreiben` sérialise la semaine entière dans `localStorage` — une
écriture synchrone dont le coût grandit avec la taille du plan, et qui
semble débouncée à ~1 s.

**Je ne l'affirme pas.** La cause exacte demande un profil ; le fait mesuré
est le gel, pas son origine. Le prochain tick commence par là.

---

# n°156 — RETIRÉ. LE DÉFAUT ÉTAIT DANS MA MESURE, PAS DANS L'APP

Deux passes sur une page **fraîchement chargée**, dont une avec la chaîne
exacte d'hier :

```
passe A : 24 · 35 · 18 · 25 · 19 · 26   ms   ·  tâches longues : AUCUNE
passe B : 29 · 26 · 21 · 25 · 18 · 27   ms   ·  médiane 26 · pic 29
réseau : 0   ·   frappes au-dessus de 500 ms : 0
```

Douze frappes, toutes entre 18 et 35 ms. **Le gel d'une seconde n'existe
pas.**

## Ce qui s'était passé, et pourquoi mon contrôle n'a pas suffi

La mesure d'hier suivait **immédiatement un appel d'outil qui avait expiré à
30 secondes** — ma première tentative, qui attendait deux
`requestAnimationFrame` dans un onglet masqué où rAF ne se déclenche pas. Cet
appel a laissé la page avec une promesse jamais résolue et une file
d'animation bloquée.

J'avais bien fait un contrôle : six `setTimeout(0)` seuls → `[0,0,0,0,0,0]`.
Et j'en avais conclu « l'instrument n'est pas bridé, donc le temps vient de
l'application ».

**Le raisonnement était faux.** J'ai validé le *minuteur*. La variable
contaminée était la *page* — et c'est moi qui l'avais contaminée, avec un
appel resté pendu trente secondes juste avant.

> Contrôler son instrument ne suffit pas si l'on ne contrôle pas aussi
> l'objet mesuré. Une mesure prise dans un état qu'on a soi-même abîmé ne
> mesure que l'abîmement.

## Verdict G11 — corrigé

| moitié de la garde | verdict |
|---|---|
| **pas d'E/S pendant la frappe** | ✅ **TIENT** — 0 requête, confirmé deux fois |
| **latence de frappe** | ✅ **TIENT** — médiane **26 ms**, pic **29 ms**, aucune tâche longue |

**G11 passe entièrement.** La plus vieille dette de la campagne est levée, et
elle est VERTE — contrairement à ce que j'ai écrit hier.

## Ce qui reste faux dans l'historique

Les commits `56c0547` et `c7b6786` affirment que G11 est « rompue sur la
latence » et arment un défaut n°156 qui n'existe pas. Je ne réécris pas
l'historique : cette entrée est la correction, et la capsule est remise à
jour. **n°156 redevient un numéro libre.**

*Trois fois hier, une vérification m'a arrêté avant une conclusion fausse.
Une quatrième l'avait « confirmée » — et c'est celle-là qui était fausse.
La leçon n'est pas « mesurer davantage » : c'est que la confirmation est le
moment où l'on se surveille le moins.*

---

## ÉTAPE E4 — CLOSE

| | |
|---|---|
| Unités | U4.1 matrice + état · U4.2 invalidation ciblée · U4.3 le cockpit ne lit que la matrice |
| Portée réelle | **plus large qu'une étape ordinaire** : E4 a absorbé la campagne corrective — U1.5 complétée, n°154 fermé sur les sept, n°155 fermé sur les onze sites |
| Diff | `logic.js` +469 · `todo/logic.js` +94 · `TodoEcke.jsx` +78 · `planungsAssistent.js` +37 · **6 bancs** |
| Défauts | n°154 ✅ · n°155 ✅ · n°156 **retiré** (il n'existait pas) |
| Prochain libre | **n°156** |

### Sécurité (fil unique, I9)

**0** occurrence de `fetch`, `localStorage`, `eval(`, `document.`, `window.`,
`supabase`, `kv.`, `import(` dans les lignes ajoutées au module.

Le point propre à E4 était l'inverse du sujet habituel : non pas empêcher une
fuite, mais **empêcher un appel réseau au mauvais moment**. `planungsDistanz`
est synchrone et la matrice entre dans le contexte **comme une valeur figée**
— une fonction synchrone ne peut pas attendre un `fetch` et rendre un
résultat. La garde n'est pas une promesse, c'est une impossibilité de forme.

### Gardes rejouées

| Garde | Rejeu | Résultat |
|---|---|---|
| **G1** une seule porte | structure | ✅ **0 rivale vivante** |
| **G2** l'inconnu ne bat pas le mesuré | banc | ✅ et E4 lui donne sa **quatrième forme** : `darfRanken` (U0.3) · `ABDECKUNG_SCHWELLE` (U2.3) · `FAKT.UNKLAR` (U3.2) · **la case de distance absente** (U4.1/U4.3) |
| **G8** l'homonyme | banc permanent | ✅ 2/2 — **0 collision** sur six modules |
| **G11** frappe sans E/S | **NAVIGATEUR, le jour même** | ✅ **les deux moitiés** — 0 requête · médiane **26 ms**, pic **29 ms**, aucune tâche longue |

**C'est la première clôture d'étape où G11 est mesurée et non reportée.** Elle
l'avait été à E2 et à E3 — et quand je l'ai enfin jouée, j'ai d'abord conclu
qu'elle était rompue, sur une page que j'avais moi-même abîmée.

### Ce que E4 laisse

Les trois unités sont **posées et inertes** au sens du score : rien n'appelle
encore la file de remplissage, donc la matrice reste vide et le cockpit le
**dit** (`1 × Entfernung nicht berechnet` au bandeau, vérifié à l'écran) au
lieu d'afficher un 0 km.

C'est exactement le comportement voulu : **une matrice vide qui se déclare
vaut mieux qu'une matrice pleine de nombres inventés.** Le remplissage
(l'appel réel à Nominatim, au rythme `geoPause`) est un branchement, pas une
règle — il attend son unité.

---

# E5 — KOSTEN

## U5.1 — les briques portent leur état, et rien n'est recalculé

### Ce que cette unité NE fait pas

Elle ne calcule aucun coût. Les cinq briques existent et ont chacune leur
source unique :

| brique | source |
|---|---|
| Lohn + Zuschläge | `lohnVoll` — `lib/lohn.js` |
| Fahrzeuganteil | `kostenmodellRechnen` — `lib/geld.js` |
| Unterkunft | `kostenJeKopf` — `modules/unterkunft/logic.js` |
| VMA | `vmaRegel` — `modules/lohn/nachweis.js` |
| Kraftstoff | `calcFuelWeek` — `lib/geld.js` |

En recalculer **une seule** ici créerait une deuxième implémentation — la
famille fermée en U0.2, et celle que n°155 venait de rouvrir sous une autre
forme. L'appelant calcule ; U5.1 **assemble**, et n'ajoute que ce qui
manquait : **l'état de chaque brique**.

*Vérifié avant d'écrire : aucun assembleur n'existait
(`kostenProSchicht` / `schichtKosten` / `gesamtKosten` → 0 occurrence).*

### Pourquoi l'état est tout l'intérêt

`calcFuelWeek` **compte déjà ses échecs** (`fails`) : elle sait qu'elle ne
sait pas. Mais son total sort comme un nombre ordinaire. À l'écran, un
« 0 € » qui veut dire « je n'ai pas la donnée » et un « 0 € » qui veut dire
« ça ne coûte rien » s'écrivent du même caractère — **et le premier fait
budgéter dans le vide.**

C'était le motif exact de U0.3, posé en E0 et laissé sans usage réel.
**C'est ici qu'il sert.**

### U5.4 est déjà écrite, et le banc le prouve

Le contrat demande à U5.4 : `ca. 274 EUR, ohne Unterkunft — Adresse fehlt`.
`lageText` (U0.3) le produit **sans une ligne de plus** :

```
ca. 271.50 EUR, ohne Unterkunft — Keine Unterkunft zugeordnet
```

Et un total **complet** ne porte pas le « ca. » — sinon le marqueur
apparaîtrait partout et cesserait de vouloir dire quoi que ce soit.

### Le partage, posé mais pas tranché

`jeKopf` ne divise **que** ce qui se partage : `KOSTEN_GETEILT` =
Fahrzeuganteil + Kraftstoff. Le salaire de quelqu'un ne se divise pas par le
nombre de passagers. Et un coût réparti **dit par combien** — un chiffre
qu'on ne peut pas refaire est un chiffre qu'on ne conteste pas, donc qu'on ne
corrige jamais.

U5.3 tranchera le carburant pour de bon ; ici on pose seulement que le
partage existe et qu'il se déclare.

### Une erreur que le banc a attrapée avant l'écran

`lageText(s, { einheit, tt, dezimalen })` prend un **objet**, pas des
positions. Mon premier appel passait `tt` en 3ᵉ argument : le texte sortait
`ca. 272,` — sans unité et sans décimales. Le banc l'a vu ; l'écran ne
l'aurait pas dit.

**Banc `u5-1` : 10 cas, verts.**

**PASS-MESURE** — logique pure. Rien n'appelle encore `schichtKosten`.

## U5.2 — le carburant à trois niveaux, et celui qui ne classe pas

Les trois niveaux **existaient déjà, dispersés** :

| niveau | où il vivait |
|---|---|
| le réel | `(liter / km) * 100`, **dans** `fahrzeugEffizienz` — ni nommé ni exporté |
| la norme | `fahrzeug.verbrauch`, sur la fiche |
| la maison | `sd.verbrauch`, 8 l/100 pour toute l'entreprise |

Le premier n'avait **pas de nom** : il vivait au milieu d'un calcul de score,
donc inatteignable ailleurs sans le recopier. C'est la forme discrète de la
duplication — pas deux implémentations, mais **une seule inaccessible, qui en
fera naître une deuxième**.

*(Noté au passage : `fahrgemeinschaft/logic.js` porte une **quatrième**
valeur, `R.verbrauchL100`. Non traitée ici — mais nommée, pour qu'elle ne se
découvre pas par surprise.)*

### La règle du contrat est gratuite

« La moyenne entreprise peut s'afficher mais **ne doit jamais servir au
classement** » = G2 sous sa **cinquième** forme. `darfRanken` (U0.3) la tient
déjà : la moyenne maison est `geschaetzt`, et `darfRanken(geschaetzt)` est
faux. **Il n'y avait rien à écrire — seulement à ne pas contourner.**

Et la nuance que l'existant avait déjà raison de poser : *« contre SA norme —
sinon on ne juge pas »*. Comparer un véhicule à la moyenne maison ne dit
rien : **un camion n'est pas une camionnette**, et l'écart servirait pourtant
à reprocher quelque chose à quelqu'un.

**Banc `u5-2` : 9 cas.**

## U5.3 — le carburant appartient au trajet, pas au conducteur

La différence n'est pas comptable. C'est celle entre **« Anna coûte cher »**
et **« le trajet vers Mainz coûte cher, et Anna le conduit »**. Le premier
énoncé finit dans une évaluation de personne ; le second dans une décision de
planification.

### Le danger précis que l'unité ferme

Si les occupants sont inconnus, la tentation est de **diviser par 1** — et le
conducteur porte tout. Ce n'est pas une approximation prudente : c'est une
**imputation, silencieuse, à une personne nommée**.

C'est G2 sous sa **sixième** forme — et la première où l'inconnu ne fausse
pas un classement, mais **désigne un coupable**.

Le conducteur est compté **comme les autres** : en faire un cas à part serait
exactement l'erreur que l'unité corrige.

**Banc `u5-3` : 7 cas.**

## Deux échecs de gate, deux diagnostics opposés

Le gate est sorti **rouge**. J'aurais pu conclure vite ; les deux causes
étaient différentes.

**① `i18n.logik` — le mien.** Un banc que je ne connaissais pas balaie
**tout mot allemand né dans la logique** et exige ses cinq traductions. Il a
nommé exactement deux chaînes, les miennes. C'est I6 appliqué
automatiquement, et c'est le genre de garde que j'aurais dû chercher avant
d'écrire. 10 traductions ajoutées.

**② `audit.last-200` — pas le mien.** « 100→200 a multiplié l'effort par
9,9 » sur `allEinsaetze`, que je n'ai pas touchée. Rejoué **seul, machine au
repos : 6/6 vert.** C'était la contention CPU de mon propre gate tournant en
tâche de fond.

> Un test de performance qui tourne pendant qu'autre chose calcule ne mesure
> pas le code, il mesure la machine. **Même leçon qu'hier avec G11** — sauf
> qu'hier j'avais conclu à un défaut, et qu'aujourd'hui j'ai vérifié avant.

**GATE final, machine au repos : 6657 tests / 394 fichiers · `LINT_EXIT=0`.**

## U5.4 — le total dit ce qu'il ignore, et il le dit en cinq langues

Cette unité n'ajoute presque rien, **et c'est le point.** `lageText` (U0.3)
écrivait déjà la phrase du contrat, et `schichtKosten` (U5.1) lui donnait
déjà la structure attendue :

```
ca. 271.50 EUR, ohne Unterkunft — Keine Unterkunft zugeordnet
```

Ce qui manquait n'était **pas du code** : c'était que chaque morceau du texte
soit traduisible. **Un total qui s'explique en allemand à un Mitarbeiter
roumain ne s'explique pas.**

### Le banc i18n avait un angle mort

Vérifié plutôt que supposé : sur les **onze fragments** que cette phrase peut
contenir, **huit n'avaient aucune traduction** — et `i18n.logik` ne les avait
**pas** signalés. Il n'avait vu que deux chaînes, celles de U5.2 et U5.3.

> **Une garde qui passe ne prouve pas que la règle tient. Elle prouve qu'elle
> n'a pas regardé là.**

C'est la même leçon que les trois précédentes, d'un cran plus haut : je me
suis fié à un banc vert au lieu d'énumérer ce qu'il devait couvrir. `F7`
remplace l'angle mort — il **énumère** les onze fragments au lieu de les
deviner par balayage, et exige 5 traductions pour chacun.

**40 traductions ajoutées. Banc `u5-4` : 7 cas.**

**GATE : 6664 tests / 395 fichiers · `LINT_EXIT=0`.**

---

## ÉTAPE E5 — CLOSE

| | |
|---|---|
| Unités | U5.1 briques + état · U5.2 carburant à 3 niveaux · U5.3 le trajet, pas le conducteur · U5.4 le total dit ce qu'il ignore |
| GATE | `VITEST_EXIT=0` — **6664 tests / 395 fichiers** · `LINT_EXIT=0` · i18n 15/15 |
| Build | `j4GHS-ZG`, déployé |
| i18n | **50 traductions** ajoutées (10 + 40) |

### Ce que E5 a démontré sur la campagne elle-même

U0.3 avait été posée en E0 **sans usage réel** — `posten`, `summe`,
`lageText`, `darfRanken` attendaient. E5 les consomme toutes les quatre, et
U5.4 s'est révélée **presque vide de code** : la phrase que le contrat
demande était déjà écrite depuis E0.

C'est la meilleure preuve qu'une abstraction posée trop tôt peut être juste :
elle ne l'était pas parce qu'elle servait, mais parce qu'elle **nommait un
danger réel** (« un zéro qui veut dire *je ne sais pas* »).

### Sécurité (fil unique, I9)

**0** occurrence d'E/S dans les lignes ajoutées. E5 est du calcul pur.

Le point de vigilance propre à l'étape est ailleurs : ces fonctions produisent
des **montants attachés à des personnes**. `fahrtKostenTeilen` refuse
explicitement d'imputer à qui que ce soit quand les occupants sont inconnus —
ce n'est pas de la prudence comptable, c'est refuser de désigner quelqu'un
sur une donnée qu'on n'a pas.

### Gardes rejouées

| Garde | Rejeu | Résultat |
|---|---|---|
| **G1** une seule porte | structure | ✅ 0 rivale vivante |
| **G2** l'inconnu n'obtient rien | banc | ✅ et E5 lui donne ses **cinquième et sixième** formes : la moyenne maison qui ne classe pas (U5.2), et les occupants inconnus qui n'imputent à personne (U5.3) |
| **G8** l'homonyme | banc | ✅ 0 collision |
| **G11** frappe sans E/S | **navigateur, build `j4GHS-ZG`** | ✅ **0 requête** · médiane **25–28 ms** sur 4 passes / 24 frappes |

**G11 — le pic, mesuré honnêtement.** 2 frappes sur 24 dépassent le seuil
(59 et 66 ms), les 22 autres tiennent entre 16 et 33 ms. C'est **exactement**
le point de veille inscrit en E1 (pic 51,1 ms), mesuré cette fois sur quatre
passes au lieu d'une. **Ce n'est pas une aggravation de E5** — et ce n'est
pas non plus résolu. Il reste inscrit comme veille, avec sa fréquence : ~8 %
des frappes.

### Les six formes de G2, réunies

| forme | unité | ce que l'inconnu n'obtient pas |
|---|---|---|
| le total troué | U0.3 | il ne se compare pas |
| la note absente | U2.3 | elle ne vaut pas 100 |
| le cas non jugeable | U3.2 | il ne se ferme pas |
| la distance absente | U4.1 | elle ne vaut pas 0 km |
| la moyenne maison | U5.2 | elle ne classe pas |
| les occupants inconnus | U5.3 | **ils n'imputent à personne** |

La sixième est la seule où l'inconnu ne fausse pas un chiffre mais **désigne
quelqu'un**. C'est celle qui justifie les cinq autres.

---

# E6 — SIMULATION

## U6.1 — une liste d'actions, jamais une copie

### Pourquoi la copie est le piège, et pourquoi elle est pire qu'elle n'en a l'air

Copier la semaine, simuler dessus, réécrire la semaine : c'est la solution
qui vient en premier, et **elle marche parfaitement — tant qu'une seule
personne planifie**.

Dès qu'un collègue touche une **autre** Baustelle pendant la simulation, la
réécriture efface son travail. Et **personne ne le voit**, parce que rien n'a
échoué : le plan est simplement revenu en arrière pour lui.

Une liste d'actions ne peut pas faire ça — elle ne touche que ce qu'elle
nomme.

### La seconde moitié, que le contrat ne dit pas

Nommer la cellule ne suffit pas. Si quelqu'un a modifié **cette cellule-là**
entre la simulation et son application, rejouer l'action écrase quand même.

Chaque action porte donc `vorher` — **la valeur qu'elle a vue**. Si elle ne
s'y retrouve plus, elle est **périmée** : signalée, pas appliquée. C'est la
même doctrine que partout ailleurs ici : *ce qu'on ne sait plus n'autorise
rien.*

Et F7 ferme le piège symétrique : deux actions sur la même cellule gardent le
`vorher` de la **première**. Sinon la seconde « verrait » le résultat de la
première, et la simulation se croirait à jour d'un monde **qu'elle a
elle-même inventé**.

### Un banc tautologique, écrit par moi, corrigé avant le commit

Ma première version de `F1` construisait **deux simulations à partir des
mêmes actions** et comparait leurs tailles. Bien sûr qu'elles étaient égales :
l'assertion ne prouvait rien. Et son commentaire parlait d'une « semaine
énorme » **qui n'existait nulle part dans le test** — un commentaire qui ment
sur ce que son code fait, la quatrième famille de défauts de cette campagne,
cette fois dans mon propre banc.

Refait en preuve **structurelle** : on tend une semaine de 20 chantiers × 12
personnes × 7 jours (>20 000 octets) sous trois noms de champ différents
(`week`, `snapshot`, `data`). Le résultat garde **exactement quatre clés**,
pèse moins de 300 octets, et ne contient aucune trace de la semaine.

> Un banc vert n'est pas une preuve. Un banc vert qui ne peut pas rougir
> n'est même pas un banc.

**Banc `u6-1` : 10 cas. GATE : 6674 tests / 396 fichiers · `LINT_EXIT=0`.**

## U6.2 — rejouer une par une, par le chemin normal

### Ce que « par le chemin normal » interdit

La tentation, en appliquant vingt actions d'un coup, est de court-circuiter
les vérifications « puisqu'on a déjà vérifié pendant la simulation ». Deux
choses rendent ce raisonnement faux :

- la simulation a pu être faite hier, et le monde a bougé ;
- surtout, **une vérification qu'on saute une fois est une vérification qui
  n'existe plus**. Il y a alors deux chemins d'écriture — celui qui contrôle
  et celui qui se dépêche — et c'est la famille que U0.2 a fermée au prix
  d'une refonte.

L'unité **n'applique rien**. Elle rend un verdict par action en interrogeant
la porte existante, et `F2` vérifie que la porte est **appelée** — pas que
« ça marche ».

Et rien ne disparaît : les quatre listes (`anwendbar` · `veraltet` ·
`gesperrt` · `ungueltig`) existent toujours, leur somme égale le total, et le
compte-rendu dit **ce qui n'est pas passé**. Un `Übernehmen` qui applique 17
actions sur 20 sans dire lesquelles laisse le planificateur croire qu'il a
fait ce qu'il voulait — et c'est au moment où il ferme l'écran que ça compte.

**Un cas que j'ai dû trancher** : retirer quelqu'un ne demande **pas**
d'autorisation de planification. Bloquer une libération de place parce que la
personne est absente reviendrait à refuser de réparer précisément ce qui est
cassé.

**Banc `u6-2` : 8 cas.**

## U6.3 — prouver une absence

Toutes les autres unités prouvent qu'une chose **arrive**. Celle-ci doit
prouver que cinq choses **n'arrivent pas** — et une absence ne se teste pas
en la constatant une fois. « Aucune notification n'est partie pendant mon
essai » ne dit rien du prochain essai.

La seule preuve qui tienne est **structurelle** : la simulation ne doit pas
**avoir les moyens** d'envoyer une notification. Pas « ne le fait pas » —
**« ne le peut pas »**.

D'où `nurLesefaehigkeiten` : le plan n'accepte que `lesen` et `tuer`, toutes
deux en lecture. `F3` tend un notificateur, un réservateur d'Unterkunft, un
créateur de Fall et un écrivain de Tank à un plan de **vingt actions** —
**zéro appel**.

Ce qui reste une promesse, écrit comme tel : l'appelant qui **appliquera** le
plan aura ces moyens. La garantie s'arrête à la frontière de l'unité, et
**U6.5 devra la reprendre**.

### Le même piège, une troisième fois

`F8` a échoué du premier coup — sur **ma propre chaîne** « niemand wurde
benachrichtigt ». Le texte qui **promet l'absence** déclenchait la garde
contre la présence. J'avais commenté ce piège juste au-dessus du test.

Après U3.2 (« nicht angeklickt ») et U4.3 (« routeKm(a, b) »), voici enfin la
formulation générale :

> Un grep sur du source doit ignorer les commentaires **et les chaînes**.
> Les deux sont « ce qui est **dit** » ; seul le reste est « ce qui est
> **fait** ».

Le helper s'appelle désormais `nurCode` et retire aussi les littéraux.

**Banc `u6-3` : 8 cas.**

## U6.4 — une seule notification par personne

Vingt actions appliquées d'un coup peuvent produire onze notifications à la
même personne. Ce n'est pas seulement pénible : **c'est ce qui fait que la
douzième ne sera plus lue.** Même raisonnement que la cloche du §11 — un fait
par *problème*, pas un par ligne modifiée.

**Le cas qu'on oublie : celui qu'on retire.** Quelqu'un qu'on sort d'une
Schicht doit être prévenu autant que celui qu'on y met — davantage même : il
a peut-être déjà organisé sa journée. Un remplacement touche donc **deux**
personnes, et `F3` le fige.

Trois autres décisions, chacune avec sa raison :
- **seul ce qui a été appliqué est notifié** — prévenir d'un changement qui
  n'a pas eu lieu est pire que se taire ;
- **tri par jour** — un message en désordre oblige à tout relire ;
- **remettre quelqu'un sur sa propre cellule ne notifie rien** — sinon un
  `Übernehmen` sans effet réel enverrait des messages, et la prochaine vraie
  notification vaudrait moins.

Les libellés sont des **codes** rendus par `tt`, appliqué d'emblée cette
fois : la leçon de U3.2 sans avoir à la réapprendre.

**Banc `u6-4` : 8 cas.** i18n : **35 traductions** (7 chaînes × 5).

**GATE : 6698 tests / 399 fichiers · `LINT_EXIT=0`.**

## U6.5 — la décision d'écriture sort d'App.jsx

### Ce qui sort, et ce qui reste

La **persistance** était déjà sortie : `planungRepository` (readWeek /
writeWeek / listWeeks) existe depuis longtemps et App.jsx l'utilise. Ce qui
ne l'était pas, c'est la **décision** — `setP` résolvait l'identifiant,
interrogeait la porte, décidait qui prévenir, puis mutait : **cinq gestes
métier dans une fermeture de composant React, donc intestables.**

Ce qui reste légitimement dans `App.jsx` : `updateWeek`/`mut`, qui est de la
plomberie d'état React, et l'envoi effectif des notifications, qui est un
effet. Les sortir n'aurait rien gagné — on aurait déplacé du React dans un
fichier qui n'en fait pas.

### Pourquoi « seulement à ce moment » (I1)

Le contrat interdisait de toucher ce chemin pendant **six étapes**. La raison
se voit ici : la décision qu'on extrait s'appuie sur `namensPatch` (U0.1),
`darfEingeplantWerden` (U0.2) et `personDerZelle` (U0.1). **Extraite en E0,
elle aurait dû emporter tout ça avec elle — ou le dupliquer.** Six étapes
plus tard, il ne reste qu'à assembler.

### Deux preuves que l'extraction est réelle, pas parallèle

C'était le vrai risque : écrire une belle fonction dans le module et laisser
`setP` inchangé — une deuxième implémentation, la famille de n°155.

1. **Le lint l'a dit.** Après rebranchement, `ID_FELD` et `namensPatch` sont
   devenus **inutilisés dans `App.jsx`**. Ils n'y servaient qu'à la décision ;
   leur disparition prouve qu'elle est partie.
2. **Les bancs d'interaction existants passent sans une modification.** Ce
   sont eux qui exercent `setP` de bout en bout (documents, absences,
   vortag). **6707 tests / 400 fichiers, verts.**

`setP` fait désormais quatre lignes de plus que ce qu'il doit faire : appeler
la décision, afficher un refus, prévenir, appliquer.

**Banc `u6-5` : 9 cas.**

**I1 est levée** — et elle l'est parce que le contrat l'a tenue jusqu'ici,
pas parce qu'on s'est lassé de l'appliquer.

---

## ÉTAPE E6 — CLOSE

| | |
|---|---|
| Unités | U6.1 liste d'actions · U6.2 une par une · U6.3 l'absence prouvée · U6.4 une notification par personne · U6.5 la décision sort d'App.jsx |
| GATE | `VITEST_EXIT=0` — **6707 tests / 400 fichiers** · `LINT_EXIT=0` |
| Build | `BEvllJx6`, déployé |
| i18n | 35 traductions |
| **I1** | **LEVÉE** — après six étapes tenues |

### La vérification écran, et sa limite, dite franchement

Ce déploiement a changé le **chemin d'écriture vivant** de la planification.
Vérifié à l'écran sur `BEvllJx6` : le plan charge, le Kasten s'ouvre, ses 22
champs rendent, la liste des **69 Mitarbeiter** est peuplée, l'affectation
existante s'affiche. Aucune erreur applicative (une seule erreur console,
`ERR_QUIC_PROTOCOL_ERROR`, incident de transport sans rapport).

**Ce que je n'ai PAS fait, et pourquoi** : écrire dans le plan de production
pour éprouver le refus. Si le rebranchement était fautif, l'écriture
affecterait une vraie personne et la **notifierait**. Ce chemin est couvert
par les bancs d'interaction qui appellent `setP` de bout en bout — rejoués :
**13/13**. Le gain marginal de confiance ne valait pas ce risque.

Donc : **PASS-JOUÉ** pour le rendu, **PASS-MESURE** pour la décision. Écrit
comme tel plutôt que confondu.

### Gardes rejouées

| Garde | Résultat |
|---|---|
| **G1** une seule porte | ✅ 0 rivale vivante |
| **G2** l'inconnu n'obtient rien | ✅ six formes, inchangées |
| **G8** l'homonyme | ✅ 0 collision |
| **G11** frappe sans E/S | mesurée à la clôture E5 sur `j4GHS-ZG` ; E6 ne touche pas le rendu du Kasten, **et je l'écris plutôt que de la rejouer sans raison** |

### Ce que E6 a appris

**① Prouver une absence demande une autre forme de preuve.** U6.3 ne pouvait
pas se contenter de constater qu'aucune notification n'était partie : il
fallait rendre l'envoi **impossible**. `nurLesefaehigkeiten` n'accepte que
`lesen` et `tuer` ; vingt actions avec quatre écrivains piégés dans le
contexte produisent **zéro appel**.

**② Le même piège, une troisième fois — et enfin sa formulation générale.**
`F8` a échoué sur ma propre chaîne « niemand wurde benachrichtigt » : le
texte qui *promet* l'absence déclenchait la garde contre la présence. Après
U3.2 et U4.3 :

> Un grep sur du source doit ignorer les commentaires **et les chaînes**.
> Les deux sont « ce qui est **dit** » ; seul le reste est « ce qui est
> **fait** ».

**③ Un banc tautologique, écrit par moi.** La première version de `u6-1 F1`
comparait deux simulations construites des **mêmes** actions — elle ne
pouvait pas rougir. Refaite en preuve structurelle : une semaine de 20 000
octets tendue sous trois noms de champ, quatre clés en sortie.

> Un banc vert n'est pas une preuve. Un banc vert **qui ne peut pas rougir**
> n'est même pas un banc.

**④ I1 a payé sa dette exactement là où le contrat l'annonçait.** La décision
extraite en U6.5 s'appuie sur `namensPatch`, `darfEingeplantWerden` et
`personDerZelle` — trois choses posées en E0. Extraite six étapes plus tôt,
elle aurait dû les emporter ou les dupliquer. **L'interdiction n'était pas de
la prudence : c'était un ordre de montage.**

---

# E7 — STRATÉGIES ET BARÈME

## U7.1 — quatre stratégies, un seul moteur

La tentation est d'écrire quatre fonctions de classement, « parce que chacune
a sa logique ». Six mois plus tard, une correction faite dans l'une manque
dans les trois autres, et personne ne sait plus laquelle fait foi. Une
stratégie ne change donc **que des nombres**, jamais un chemin.

**`Wenigste Änderungen` a demandé un poids neuf.** Les autres se font en
déplaçant les poids existants ; celle-ci ne le pouvait pas — « préférer qui
est déjà planifié » n'était exprimé nulle part. `bereitsGeplant` est ajouté
**à zéro par défaut**, pour que `Ausgewogen` reste rigoureusement le
classement d'aujourd'hui.

### Un défaut que j'ai introduit, et que le gate a attrapé

`GEWICHTE_BASIS = { ...GEWICHT }` et `STRATEGIE_GEWICHTE` étaient des
**constantes évaluées au chargement du module**. Or `logic.js` et
`planungsAssistent.js` s'importent mutuellement : le cycle tenait tant que
`GEWICHT` n'était lu que *dans* des fonctions. Au chargement il vaut
`undefined` — **cinq fichiers ont cessé de se charger** :

```
TypeError: Cannot read properties of undefined (reading 'satz')
```

C'est **exactement** la leçon de U4.1 (`Object.values()` au niveau du
module), que j'ai réintroduite trois étapes plus tard sous une autre forme.
Devenues `gewichteBasis()` et `strategieGewichte()`.

> Une évaluation paresseuse ne coûte rien. Une évaluation au chargement
> coûte un cycle d'imports — et on ne le découvre qu'en le cassant.

**Banc `u7-1` : 8 cas.**

## U7.2 — le barème utilisé est figé avec la proposition

Six mois après, quelqu'un demande « pourquoi Anna et pas Bernd ? ». Si on
rejoue le classement avec le barème d'**aujourd'hui**, on répond à une
question qu'on n'a pas posée. Sans l'ID, l'explication est fausse — **et elle
a l'air vraie**, ce qui est pire que de ne pas savoir.

C'est la doctrine de U2.2 (« ne pas convertir le passé ») appliquée au
classement. L'ID est **dérivé** des poids, pas tiré : un barème modifié en
douce se voit, parce qu'on recalcule et qu'on compare. Même décision qu'en
U3.1 pour la clé des Fälle.

Et `baremAm` ne demande jamais « quel est le barème actuel ? » mais « quel
barème valait **ce jour-là** ». Sans entrée antérieure : `null`, jamais
l'actuel — **inventer le barème d'aujourd'hui serait précisément le mensonge
que l'unité empêche**.

**Banc `u7-2` : 8 cas.**

## U7.3 — une interdiction ne se pondère pas

Une note dans la documentation ne sépare rien. Une vérification à
l'enregistrement non plus : elle protège l'écran qu'on a pensé à protéger, et
pas le prochain. La seule séparation qui tienne est celle où le mauvais
réglage **n'a pas de place où s'écrire**.

**La liste des verrous est dérivée de `SPERRE`, pas recopiée.** L'écrire ici
créerait une deuxième liste qui vieillirait à part : le jour où U0.2 ajoute
un motif, il deviendrait négociable **par oubli**.

Et le refus est **dit** : `gfEinstellungPruefen` rend ce qui a été écarté et
distingue « il a visé un verrou » de « il s'est trompé de nom ». Écarter en
silence serait le pire des deux mondes — le GF croirait avoir desserré
quelque chose, et personne ne saurait qu'il a essayé.

> Un Geschäftsführer sous pression a de bonnes raisons de vouloir que
> quelqu'un parte sur un chantier. Le rôle du logiciel n'est pas de l'en
> empêcher moralement — c'est de rendre impossible qu'une absence de permis
> devienne « une préférence à −50 points ». **Le refus reste un refus, y
> compris pour celui qui commande.**

**Banc `u7-3` : 8 cas.**

## U7.4 — le classement ne change jamais silencieusement

Le défaut que ça ferme **ne produit aucune erreur**. Un barème modifié sans
annonce ne casse rien : l'assistant continue de proposer, les écrans
s'affichent, et les propositions changent — sans que personne puisse relier
le changement à sa cause. Un planificateur qui remarque « l'assistant propose
n'importe quoi depuis quelques jours » **conclura que l'outil s'est dégradé**.

C'est la troisième famille de cette campagne — le déclencheur manquant — vue
depuis la confiance.

D'où le **refus d'un changement anonyme** : sans auteur ni date, il n'est pas
enregistré. Ce n'est pas de la bureaucratie — c'est ce qui permet de répondre
« le 14.08, la direction a décidé de peser le coût trois fois plus » au lieu
de « je ne sais pas ». Et un changement **qui ne change rien** se déclare
comme tel, sinon l'historique se remplit de bruit et le vrai s'y noie.

**Banc `u7-4` : 8 cas.** i18n : **35 traductions**.

**GATE : 6739 tests / 404 fichiers · `LINT_EXIT=0`.**

---

## ÉTAPE E7 — CLOSE

| | |
|---|---|
| Unités | U7.1 un moteur · U7.2 le barème figé · U7.3 l'interdiction hors de portée · U7.4 rien de silencieux |
| GATE | `VITEST_EXIT=0` — **6739 tests / 404 fichiers** · `LINT_EXIT=0` |
| Build | `Pq6vhwWq`, déployé |
| i18n | 35 traductions |

### Sécurité (fil unique, I9)

**0** occurrence d'E/S dans les lignes ajoutées. E7 est du calcul pur.

Le point propre à cette étape n'est pas technique, il est **politique** :
E7 donne au Geschäftsführer un pouvoir de réglage sur le classement. La
question de sécurité est donc « jusqu'où va ce pouvoir ? », et la réponse est
structurelle : `gewichteFuer` ne recopie que les clés de
`GEWICHT_SCHLUESSEL`. Un réglage visant un verrou **n'a pas de champ où
aller**. Ce n'est pas une autorisation refusée — c'est une absence de place.

### Gardes rejouées

| Garde | Résultat |
|---|---|
| **G1** une seule porte | ✅ 0 rivale vivante |
| **G2** l'inconnu n'obtient rien | ✅ **septième forme** ajoutée |
| **G8** l'homonyme | ✅ 0 collision |
| **G11** frappe sans E/S | E7 ne touche aucun chemin de rendu ; mesurée à E5 sur `j4GHS-ZG`. Écrit plutôt que rejoué sans raison. |

### La septième forme de G2 — et pourquoi elle est différente

| forme | unité | ce que l'inconnu n'obtient pas |
|---|---|---|
| le total troué | U0.3 | il ne se compare pas |
| la note absente | U2.3 | elle ne vaut pas 100 |
| le cas non jugeable | U3.2 | il ne se ferme pas |
| la distance absente | U4.1 | elle ne vaut pas 0 km |
| la moyenne maison | U5.2 | elle ne classe pas |
| les occupants inconnus | U5.3 | ils n'imputent à personne |
| **le verrou** | **U7.3** | **il ne se pondère pas** |

Les six premières protègent contre une **ignorance**. La septième protège
contre une **volonté** — celle, parfaitement compréhensible, d'un dirigeant
qui a besoin que quelqu'un parte sur un chantier. C'est la seule où
l'adversaire de la règle n'est pas le hasard.

### Ce que E7 a appris

**La même erreur, deux fois, à trois étapes d'écart.** U4.1 :
`Object.values()` au niveau du module casse le tree-shaking. U7.1 :
`{ ...GEWICHT }` au niveau du module casse un **cycle d'imports** et met cinq
fichiers par terre. Deux symptômes différents, **une seule cause** — évaluer
au chargement ce qui pouvait attendre.

Je l'avais écrite dans la capsule après U4.1. Je l'ai relue plusieurs fois
depuis. Et je l'ai refaite.

> Ce qu'on a écrit dans ses notes, on ne l'a pas pour autant appris.
> La seule chose qui l'a attrapée les deux fois, c'est le gate.

---

# E8 — PRÉVISION CONTRE RÉALITÉ

## U8.1 — ce qu'on avait prévu, ce qui a eu lieu

`abschluss/logic.js` tenait déjà un `schnappschuss` et un
`abweichungZumSchnappschuss` — mais ils comparent une **photo au mois qu'elle
a photographié** (« le mois clôturé a-t-il bougé depuis ? »). Ce n'est pas la
question de E8.

### Le piège, et c'est le plus important de l'unité

Une prévision de 8 h face à une réalité **inconnue** donne un écart de… rien.
Pas de zéro : de rien. Écrire « écart : −8 h » reviendrait à reprocher au plan
une mesure qui n'a pas été prise.

Et cet écart-là nourrirait ensuite le coefficient de U8.3, qui déformerait les
prévisions futures — **sur la foi d'une donnée qui n'a jamais existé**.

C'est G2 sous sa **huitième** forme, et la plus insidieuse : ici l'inconnu ne
se contente pas de fausser un affichage, **il s'apprend**.

Deux autres décisions : le maillon le plus faible commande l'état de l'écart
(une prévision estimée face à une mesure réelle donne un écart estimé, qui
s'affiche et ne prouve rien), et **une prévision à zéro ne produit pas
« +∞ % »** — un pourcentage sur base nulle dominerait toutes les moyennes.

**Banc `u8-1` : 9 cas.**

## U8.2 — une erreur systématique n'est pas un écart

Une Schicht qui déborde de deux heures, c'est la vie. Le **même** chantier qui
déborde de 12 % pendant quatre mois, c'est une prévision fausse — et une chose
qu'on peut corriger. Confondre les deux produit soit du bruit permanent, soit
des corrections appliquées à des accidents.

**Trois gardes, chacune fermant une façon de se tromper :**

| garde | ce qu'elle empêche |
|---|---|
| **assez de mesures** (5) | conclure sur deux Schichten |
| **un sens commun** (70 %) | prendre `+30, −28, +25, −27` pour un biais — c'est de l'imprécision |
| **la médiane, pas la moyenne** | qu'une Schicht à `+400 %` invente un biais à elle seule |

Et un quatrième garde-fou : **seuls les axes `vergleichbar` de U8.1 entrent**.
Sans lui, l'unité apprendrait sur du vide.

Enfin, un groupe dont on ne peut **rien** dire ne disparaît pas de la liste :
un groupe qui s'efface faute de mesures se lit comme un groupe **sans
problème**, ce qui est le contraire de ce qu'on veut dire.

**Banc `u8-2` : 8 cas.**

## U8.3 — un coefficient visible, borné, réinitialisable

Les deux unités précédentes **constatent**. Celle-ci **agit** : elle modifie
les prévisions futures. Un logiciel qui s'ajuste tout seul et sans le dire
devient une boîte noire — et le jour où ses propositions dérivent, personne ne
peut remonter à la cause, **parce qu'il n'y a pas de geste humain à
retrouver**. C'est U7.4 en pire : là au moins il y avait quelqu'un à qui
attribuer le changement.

**Trois dangers, trois gardes :**

**① L'empilement.** Si la prévision corrigée servait de base à la mesure
suivante, `+12 %` deviendrait `+25 %`, puis `+40 %`… sans que rien ne signale
l'emballement. La correction s'applique **toujours à la prévision brute**, et
un nouveau constat **remplace** — il ne multiplie jamais.

**② L'absence de borne.** Une mauvaise série produirait un facteur de 3 ou 4
qui ruinerait toute la planification. Le facteur est borné à `[0,5 ; 1,5]` —
et **quand la borne mord, elle le dit**, avec la valeur brute qu'elle a
écrêtée. Un plafond silencieux ferait croire à une mesure.

**③ L'opacité.** « 1,12 depuis le 15.08, sur 6 mesures à Frankfurt » se
discute ; « 1,12 » ne se discute pas. Chaque coefficient porte son constat,
son nombre de mesures et sa date.

Et la remise à zéro rend **exactement 1** — pas « la valeur d'avant », qui
serait encore une mémoire. Remettre à zéro doit être une sortie complète.

**Banc `u8-3` : 9 cas**, dont un bout à bout : six mesures réelles → un
constat → un coefficient → une prévision corrigée, **et à chaque étape ce qui
a servi est nommé**.

## Deux échecs de gate, tous deux dus au serveur de dev

Le gate est sorti rouge sur `planung.test.js` et `stammdaten.test.js` — dont
le garde-fou **« aucun numéro de portable dans le code livré »**, qu'on ne
laisse pas passer sans regarder.

Les deux étaient des **dépassements de délai** (5 s), pas des assertions : le
second met 7,7 s à balayer l'arbre source, et le serveur de développement
tournait en même temps. Rejoués seuls : **25/25**.

C'est la **deuxième fois** dans cette campagne qu'un test de charge accuse
mon code alors qu'il mesure la machine. La première fois j'avais vérifié
avant de conclure ; cette fois aussi.

**i18n : 40 traductions.**

---

## ÉTAPE E8 — CLOSE

| | |
|---|---|
| Unités | U8.1 prévision vs réalité · U8.2 le biais, pas l'accident · U8.3 le coefficient visible |
| GATE | `VITEST_EXIT=0` — **6765 tests / 407 fichiers** · `LINT_EXIT=0` |
| Build | `DpOFgiPT`, déployé |
| i18n | 40 traductions |

### Sécurité (fil unique, I9)

**0** occurrence d'E/S dans les lignes ajoutées.

Le point propre à E8 est d'un autre ordre, et il vaut d'être nommé : cette
étape produit des **jugements sur des lieux et des fonctions** — « Frankfurt
sous-estime le temps ». Ce n'est pas une donnée personnelle, mais c'est à un
pas de l'être : le même mécanisme appliqué à un `ref.mitarbeiter` produirait
« Anna dépasse ses horaires de 12 % », c'est-à-dire une **note de personne
calculée en douce**, exactement ce que D1 et U2.2 ont passé une étape à
empêcher.

`systematischeFehler` ne l'interdit pas — l'appelant choisit son
regroupement. **C'est donc une condition d'entrée de l'unité qui l'affichera,
inscrite ici et dans la capsule :** grouper par personne demande une décision
explicite, pas un paramètre qu'on passe sans y penser.

### Gardes rejouées

| Garde | Résultat |
|---|---|
| **G1** une seule porte | ✅ 0 rivale vivante |
| **G2** l'inconnu n'obtient rien | ✅ **huitième forme** |
| **G8** l'homonyme | ✅ 0 collision |
| **G11** frappe sans E/S | E8 ne touche aucun chemin de rendu ; mesurée à E5. Écrit plutôt que rejoué sans raison. |

### La huitième forme de G2 — celle qui s'apprend

| forme | unité | ce que l'inconnu n'obtient pas |
|---|---|---|
| le total troué | U0.3 | il ne se compare pas |
| la note absente | U2.3 | elle ne vaut pas 100 |
| le cas non jugeable | U3.2 | il ne se ferme pas |
| la distance absente | U4.1 | elle ne vaut pas 0 km |
| la moyenne maison | U5.2 | elle ne classe pas |
| les occupants inconnus | U5.3 | ils n'imputent à personne |
| le verrou | U7.3 | il ne se pondère pas |
| **la mesure manquante** | **U8.1** | **elle ne devient pas un écart — donc elle ne s'apprend pas** |

Les sept premières empêchent une **conclusion** fausse. La huitième empêche
un **apprentissage** faux — et un apprentissage faux se corrige tout seul dans
la mauvaise direction, indéfiniment.

### Ce que E8 a demandé de décider

Trois seuils sont posés dans le code : **5 mesures**, **70 % de sens
commun**, **5 % d'amplitude**. Aucun n'est déduit d'un principe — ce sont des
choix. Ils sont nommés, exportés et relisibles à un seul endroit, pour qu'un
changement soit une décision et non un glissement.

C'est la même exigence que le barème de E7, appliquée aux seuils de E8 :
> Un nombre qui décide et qu'on ne peut pas retrouver n'est pas un réglage,
> c'est une opinion enterrée dans du code.

---

# E9 — L'OPTIMISEUR

## U9.1 — ce qui n'est pas évaluable ne s'optimise pas

Un optimiseur qui accepte des données trouées produit des **économies
imaginaires** : il proposera de déplacer quelqu'un « pour économiser 40 € »
alors que le 40 € vient d'un poste manquant compté zéro. **Et comme le chiffre
est précis, il sera cru.**

Toute la campagne avait construit de quoi refuser ça : `schichtKosten` (U5.1)
rendait déjà `vollstaendig`, `vergleichbar` et `fehlend[]`. **Rien à
réinventer — seulement à s'en servir comme d'une porte.**

Le piège précis que ferme F2 : un total troué **affiche pourtant un montant**
(U0.3 l'autorise). C'est `vergleichbar` qui le disqualifie — et un optimiseur
ne fait que comparer, toute la journée.

### La liste des écartés est le vrai produit de l'unité

On croit que l'important est ce qui passe. C'est l'inverse : `nicht bewertbar`
avec ses causes, **c'est la liste des réparations à faire**. Une Schicht
écartée faute d'adresse de départ n'est pas un échec de l'optimiseur — c'est
un travail identifié, nommé, attribuable.

`reparaturenListe` les regroupe et les **compte** : « 4 × Keine Startadresse »
se répare ; « 4 Schichten non évaluables » ne se répare pas. Même geste qu'en
U1.5 — montrer le trou là où quelqu'un peut le combler.

Un optimiseur qui ignorerait silencieusement ce qu'il ne sait pas évaluer
ferait exactement le contraire : **il ferait disparaître le travail à faire.**

**Banc `u9-1` : 8 cas.**

## U9.2 — le gain ne se montre jamais seul

L'exemple du contrat est choisi, et il faut le lire : **4 € contre 6
confirmations**, c'est une mauvaise affaire, et elle ne se voit que si les
deux nombres sont côte à côte.

> Un écran qui annonce « économisez 4 € » obtiendra un clic. Le même écran qui
> annonce « 4 € · 6 personnes à rappeler » obtiendra une hésitation. **C'est
> l'hésitation qu'on cherche.**

**« Une par une », et pourquoi.** Vingt optimisations présentées ensemble se
lisent comme un total — « 340 € d'économies » — et on les accepte en bloc.
Séparées, chacune doit justifier son propre coût humain. Le contrat dit « une
par une » pour cette raison, pas pour la mise en page.

**Aucune somme des gains n'est fournie**, et F6 le vérifie explicitement.
C'est délibéré, et c'est écrit dans le code pour qu'un ajout futur soit une
décision consciente.

Trois autres décisions : un gain **non comparable** ne s'annonce pas comme
une économie (mais les conséquences humaines, elles, restent affichées — on
les sait) ; les personnes sont comptées **une seule fois** (retirer puis
replacer quelqu'un n'est pas deux personnes) ; et un gain **sans
contrepartie** le dit aussi — un gain seul se lit comme un cadeau, et un
cadeau ne se refuse pas.

**Banc `u9-2` : 8 cas.**

## U9.3 — l'Einsatzleiter choisit

Le contrat parle d'un **libellé de bouton**, et ce n'est pas anecdotique.
« Résoudre automatiquement les problèmes » promet que la machine sait mieux.
« Proposer des solutions » dit qu'elle aide. Entre les deux il n'y a qu'un
mot, et toute la différence entre un outil et une autorité.

> Un Einsatzleiter qui clique sur « résoudre automatiquement » n'a pas
> décidé — il a accepté. Et quand la proposition était mauvaise, il devra
> **quand même** l'expliquer à la personne qu'elle a déplacée. On ne lui rend
> pas service en lui retirant le geste.

**Mais un libellé ne garantit rien.** On pourrait écrire le bon texte et
laisser une fonction `alleAnwenden()` à côté. La garantie est donc la même
qu'en U6.3 : **il n'existe aucune fonction qui applique**, et F1 le vérifie
sur les exports du module. Accepter ne fait qu'ouvrir le chemin normal
(U6.2), qui rejouera action par action.

Et **refuser est un acte aussi** : son motif est obligatoire. Un refus répété
sur le même motif dit quelque chose du barème ou des données ; « refusé » sans
raison n'apprend rien à personne.

**Banc `u9-3` : 8 cas.** i18n : **30 traductions**.

---

## ÉTAPE E9 — CLOSE

| | |
|---|---|
| Unités | U9.1 non évaluable · U9.2 le gain jamais seul · U9.3 jamais automatique |
| GATE | `VITEST_EXIT=0` — **6789 tests / 410 fichiers** · `LINT_EXIT=0` |
| Build | `DnUg8kvg`, déployé |

### Gardes rejouées

G1 ✅ 0 rivale · G2 ✅ **neuvième forme** · G8 ✅ 0 collision · **0** E/S ajoutée.

La neuvième : `nicht_vergleichbar` — un total qui affiche un montant mais
n'a pas le droit d'être opposé à un autre **ne sert pas à optimiser**.

---

# FINAL — DYNAMISCHE EINSATZSTEUERUNG 360°

**Dix étapes, trente-huit unités, closes.** E0 → E9.

| | |
|---|---|
| Suite | **6789 tests / 410 fichiers**, 0 échec |
| Module | `einsatzsteuerung/logic.js` — 3 962 lignes, **39 bancs** |
| Production | `DnUg8kvg`, `josan-cockpit.de` |
| i18n | ~215 traductions ajoutées (43 chaînes × 5 langues) |
| Défauts | **n°152 → n°155** consommés · n°156 **retiré** · prochain libre : **n°156** |

## Les neuf formes d'une seule règle

G2 — « l'inconnu n'obtient jamais le bénéfice » — a été posée en E0 sur un
cas, et la campagne en a trouvé **neuf** :

| # | unité | ce que l'inconnu n'obtient pas |
|---|---|---|
| 1 | U0.3 | le total troué ne se compare pas |
| 2 | U2.3 | la note absente ne vaut pas 100 |
| 3 | U3.2 | le cas non jugeable ne se ferme pas |
| 4 | U4.1 | la distance absente ne vaut pas 0 km |
| 5 | U5.2 | la moyenne maison ne classe pas |
| 6 | U5.3 | les occupants inconnus n'imputent à personne |
| 7 | U7.3 | le verrou ne se pondère pas |
| 8 | U8.1 | la mesure manquante ne devient pas un écart — **donc elle ne s'apprend pas** |
| 9 | U9.1 | le total non comparable n'optimise pas |

Les formes 1 à 5 protègent contre une **ignorance**. La 6ᵉ empêche de
**désigner quelqu'un**. La 7ᵉ résiste à une **volonté**. La 8ᵉ empêche un
**apprentissage faux**. La 9ᵉ empêche une **économie imaginaire**.

## Les quatre familles de défauts rencontrées

1. **La règle recopiée** (n≈75) — quatre copies divergentes d'une même règle.
   Fermée par *une seule porte*, `darfEingeplantWerden`.
2. **L'identifiant à contretemps** (n°152) — écrit quand il ne sert à rien,
   jamais quand il faut. Revenue en **n°155** sous une autre forme : les
   Scheine s'écrivaient avec l'identifiant et se lisaient par slug de nom.
3. **Le déclencheur manquant** (n°153) — la règle est juste, calculée, lue…
   et rien ne l'appelle quand le fait arrive. Revenue en **n°154** : une
   échéance qui poursuit l'observateur ne peut jamais être en retard.
4. **Le commentaire qui ment** — un commentaire au présent décrivant du code
   supprimé. Se grep comme du code, se croit comme du code.

## Ce que j'ai eu faux, et qui l'a attrapé

Cette liste vaut plus que la précédente, parce qu'elle dit comment le travail
a réellement tenu.

| ce que j'ai eu faux | ce qui l'a attrapé |
|---|---|
| « `scoreBeitraege` applique D1 » — faux | une relecture, tardive |
| « `qualis` n'est pas chargé côté Mitarbeiter » — faux sur trois props | **Proprietaire**, en demandant où était U1.5 |
| « corriger n°154 exige de changer les producteurs » — faux sur sept | la mesure, quand je l'ai enfin faite |
| n°155 : « l'assistant proposerait un non-qualifié » — **à l'envers** | ma propre relecture, avant commit |
| G11 « rompue » — un gel d'1 s | une page que j'avais moi-même abîmée ; **rejouée le lendemain** |
| un banc tautologique (`u6-1 F1`) | moi, en le relisant — il ne pouvait pas rougir |
| une passoire dans le correctif n°155 | **mon propre banc** (`F4`) |
| `Object.values()` au chargement (U3.1) | le **hash de build** |
| `{ ...GEWICHT }` au chargement (U7.1) | le **gate** — cinq fichiers par terre |
| trois `null` non gardés | une **sonde**, à la revue E3 |
| un grep qui tombe sur ses propres chaînes | **trois fois** : U3.2, U4.3, U6.3 |

**Aucune de ces erreurs n'a été trouvée en relisant.** Toutes l'ont été en
exécutant : un banc, un gate, un hash, une sonde, un navigateur — ou une
question de Proprietaire.

> Une lecture n'est pas une exécution.
> Un banc vert qui ne peut pas rougir n'est pas un banc.
> Contrôler son instrument ne suffit pas si l'on ne contrôle pas l'objet mesuré.
> Ce qu'on a écrit dans ses notes, on ne l'a pas pour autant appris.

## Ce qui est vivant, et ce qui attend

**Branché et vivant** :
- U0.1/U0.2 — l'identifiant sur la Schicht, la porte unique ;
- U1.1→U1.5 — le Befund, le bandeau Planungsqualität, « Meine Angaben » ;
- U4.3 — « Entfernung nicht berechnet » au bandeau ;
- U6.5 — la décision d'écriture, sortie d'`App.jsx` ;
- **n°154** — les sept échéances ancrées, visibles à l'écran avec leur retard ;
- **n°155** — les Scheine lus par identifiant sur les onze sites.

**Posé, benché, inerte** : E2 (le score détaillé), E3 (les Fälle), E4.1/4.2
(la matrice), E5 (les coûts), E6.1→6.4 (la simulation), E7 (les stratégies),
E8 (prévision/réalité), E9 (l'optimiseur).

Ce n'est pas un aveu : c'est le contrat. Chaque unité pose une règle **et son
banc**, l'écran vient après. Ce qui manque n'est pas de la logique — ce sont
des surfaces.

## Ce que je laisse ouvert, sans l'arranger

1. **Le remplissage réel de la matrice** (E4) — la file Nominatim n'est pas
   branchée ; la matrice est vide et **le dit**.
2. **Le branchement du barème** (E7) au vrai classement : 11 sites à passer,
   du même ordre que n°155.
3. **La condition d'entrée de E8** : `systematischeFehler` groupe par ce que
   l'appelant veut. Grouper par **personne** produirait « Anna dépasse ses
   horaires de 12 % » — une note de personne calculée en douce, exactement ce
   que D1 a passé une étape à empêcher.
4. **G11 · point de veille** : ~8 % des frappes dépassent 50 ms (59–66 ms),
   médiane 25–28 ms. Présent depuis E1, pas aggravé, pas résolu.
5. **`kandidatScore` lit toujours l'★ inerte** — et la mesure de U2.4 dit
   pourquoi ça ne se voit pas : **0 ★ renseignée sur 69 Mitarbeiter**.

## La mesure qui résume le mieux cette campagne

À U2.4, sur les données réelles : **69 Mitarbeiter, 0 ★ renseignée (0 %),
3 événements de notation (4,3 %)**. `GEWICHT.note = 8` multiplie zéro pour
tout le monde.

Autrement dit : la dimension « qualité » du classement, discutée pendant une
étape entière, **ne pilotait rien du tout**. Le blocage n'était pas le code —
c'étaient les données.

C'est le vrai sujet de ces dix étapes, et il n'était pas écrit dans le
contrat : **la plupart des règles de cette app étaient justes et muettes.**
Elles ne manquaient pas de logique — elles manquaient de ce qu'il faut pour
parler : un identifiant, une date, un état de donnée, un motif, un nom
d'humain au bout.

---

# APRÈS LE FINAL — LES DETTES, UNE PAR UNE

La campagne est close, mais cinq choses restaient ouvertes. Elles se traitent
maintenant dans l'ordre de ce qu'elles apportent, et non de ce qu'elles
coûtent.

## Dette ② — le barème atteint enfin le vrai classement

E7 posait quatre stratégies et leurs jeux de poids, mais **rien ne les
appelait** : `kandidatScore` lisait `GEWICHT` en dur. Une stratégie qu'on ne
peut pas passer au moteur n'est pas une stratégie — c'est une constante.

### La condition du branchement

Il devait **ne rien changer**. Un branchement qui déplacerait les nombres en
même temps qu'il ouvre le mécanisme serait irrelisable : on ne saurait plus
si une différence vient de la stratégie ou de nous. Même principe qu'en U2.1.

D'où la forme : `gewichte` absent → `GEWICHT`. Le défaut est l'ancien
comportement, littéralement.

### Ce qui est vérifié

| | |
|---|---|
| **F2** | `Ausgewogen` = le classement d'aujourd'hui, au centième |
| **F3** | `Günstig` **triple** l'avantage du moins cher — 15 € contre 30 € |
| **F4** | …et ne change **rien** à tarif égal : il pèse le coût, pas le hasard |
| **F5** | `bereitsGeplant` reste inerte tant que personne ne le passe |
| **F6** | `Wenigste Änderungen` fait remonter celui qui est déjà là — et sous `Ausgewogen`, être déjà là ne rapporte **rien** |
| **F7** | les **deux** implémentations restent d'accord sous les **quatre** stratégies × avec et sans le poids neuf |
| **F8** | un verrou glissé dans le jeu de poids reste sans effet **jusqu'au moteur** |

F7 est celui qui compte le plus : `scoreBeitraege` (U2.1) et `kandidatScore`
sont deux implémentations de la même règle, laissées côte à côte depuis E2.
Le branchement aurait pu les faire diverger en silence — c'est exactement la
famille de n°155. Elles sont vérifiées ensemble, sous toutes les
combinaisons.

Et F8 montre que la frontière de U7.3 tient **jusqu'au bout** : `gewichteFuer`
a déjà écarté la clé du verrou, donc le score ne peut pas la voir. La
protection n'est pas rejouée au moteur — elle n'a pas besoin de l'être.

**Banc `e7-branchement-barem` : 8 cas.**

## Dette ⑤ — grouper par personne doit être une décision

`systematischeFehler` (U8.2) groupe par ce que l'appelant veut, et c'est
correct : ce n'est pas à elle de décider ce qui fait sens dans l'entreprise.

**Mais un seul regroupement est dangereux.** `schluesselVon: (ref) =>
ref.mitarbeiter` produirait « Anna dépasse ses horaires de 12 % depuis 4
mois » — une **note de personne**, calculée à partir d'écarts de
planification, sans qu'elle le sache et sans qu'aucun humain l'ait décidé.

C'est exactement ce que D1 et U2.2 ont passé une étape à empêcher : la note
d'un Mitarbeiter doit être événementielle, datée, motivée, réversible. Une
moyenne d'écarts n'est rien de tout ça — **et elle aurait l'air plus
objective**, ce qui la rendrait plus difficile à contester.

### Ce que je fais, et ce que je ne fais pas

Je **n'interdis pas**. Une entreprise peut avoir une raison légitime de
regarder ça, et un logiciel qui refuse sans expliquer se contourne. Mais ça
ne doit pas pouvoir arriver **par distraction** : `ueberPersonen: true` est
le geste explicite ; sans lui, le résultat est vide et dit pourquoi.

> Une porte qu'on doit ouvrir volontairement n'empêche personne.
> Elle empêche seulement de passer sans s'en apercevoir.

Deux détails qui comptent : la détection porte sur **la clé produite**, pas
sur le code de la fonction — une fonction obscure qui rend un nom de personne
est aussi un jugement de personne. Et même **autorisé**, l'écran est prévenu
de ce qu'il montre.

**Banc `dette5` : 8 cas**, dont F8 : un regroupement écarté ne rend **aucun**
chiffre, pas même partiel — un « 12 % » qui s'échappe est déjà le jugement
qu'on voulait empêcher.

## Dette ④ — D1 basculée : l'étoile quitte le score

L'★ manuelle 0–5, pondérée ×8, a quitté `kandidatScore` **et**
`scoreBeitraege`. La note **événementielle** 0–100 la remplace, à 0,4 point
par point — même amplitude, mais construite sur des faits datés, motivés et
réversibles (art. 22 RGPD).

Elle arrive par `ctx.zuverlaessigkeit`, **déjà calculée**, parce que la règle
de couverture (U2.3) dépend du **groupe comparé** : sous 50 % de candidats
notés, la dimension s'éteint — sinon celui dont on ne sait rien passerait
devant celui qui a un incident documenté.

### La mesure qui rend la bascule sûre

U2.4, sur les 69 Mitarbeiter réels : **0 étoile renseignée (0 %)**,
**3 événements de notation (4,3 %)**. L'ancien terme multipliait zéro pour
tout le monde ; la nouvelle dimension est **éteinte** sous le seuil.

**La bascule ne change donc aucun classement aujourd'hui.** Elle change ce
qui se passera quand les données arriveront.

### Deux bancs ont protesté, et ils avaient raison tous les deux

**① `u2-1 F1/F7`** : divergence de **36 points** entre les deux
implémentations, dès que j'ai basculé la première. 4,5 ★ × 8 — exactement
l'ancien terme. Le banc de U2.1, écrit trois étapes plus tôt pour garder deux
implémentations d'accord, a fait précisément ce pour quoi il existait.

**② `szenario.17`** : « il classe par disponibilité déclarée, **note**, prix
et proximité ». L'assertion est juste, et l'exigence n'a pas changé — c'est
ce que « note » **désigne** qui a changé. Le scénario alimentait des étoiles ;
il alimente désormais la note événementielle, et son commentaire dit
pourquoi.

*Un banc qui encode une exigence ne se corrige pas pour le faire passer : on
regarde d'abord si c'est l'exigence ou son entrée qui a bougé.* Ici, l'entrée.

### Ce que la bascule laisse derrière

`GEWICHT.note = 8` **n'est plus lu par aucun scoreur** — seul
`bascheVergleich` (U2.4) le lit encore, pour comparer les deux mondes. La
constante reste, et `u2-1 F4` la fige toujours : c'est voulu, U2.2 disait que
les anciennes étoiles restent **lisibles** et cessent simplement de peser.

## INCIDENT — j'ai écrit dans le plan de production, et je ne l'avais pas prévu

En voulant caractériser le pic de G11, j'ai lancé une mesure de **60 frappes**
(10 passes × 6) au lieu des 24 précédentes. L'appel a **expiré à 30 secondes**,
et l'expiration a interrompu la boucle **avant l'étape de restauration**.

Résultat, constaté immédiatement après :

```
champs      : ["T4-MA-STORNO", "ABCD"]
contaminees : ["spiegel:plan:week:10.08-16.08.26"]
```

**`ABCD` était dans une cellule du plan de production, et sauvegardé.**

### Ce qui a limité les dégâts, et ce qui ne l'a pas fait

Ce qui a tenu : la chaîne ne correspondait à **aucun Mitarbeiter**, donc
`zellenEntscheidung` n'a résolu aucun identifiant — **aucune affectation,
aucune notification n'est partie**. C'était le choix délibéré de U6.5, et il a
servi ici.

Ce qui n'a pas tenu : **ma restauration**. Elle était la dernière instruction
de la boucle, donc la première victime d'une interruption.

### Nettoyage, et vérification

Champ vidé, événements `input`/`change`/`blur` émis, attente de la sauvegarde.
Puis **rechargement complet depuis le serveur** — parce que le miroir local ne
prouve pas le KV :

```
8 semaines rechargées · 0 contaminée · la page ne contient pas ABCD
```

### La règle que j'aurais dû appliquer avant, pas après

> Une sonde qui écrit en production doit garantir sa restauration **quoi qu'il
> arrive** — `try / finally`, ou pas d'écriture du tout. Une restauration
> placée à la fin d'une boucle n'est pas une garantie : c'est un espoir que la
> boucle finisse.

Les trois mesures précédentes s'étaient bien restaurées **parce qu'elles
étaient assez courtes pour finir**. J'ai pris ça pour une sécurité alors que
c'était une coïncidence de durée.

### Et la mesure elle-même n'a rien donné — pour une raison connue

L'appel a expiré parce que **le volet navigateur était masqué**, ce qui
throttle `setTimeout`. C'est **exactement** la condition qui avait produit le
faux gel d'une seconde de n°156.

**Je ne peux donc pas caractériser le pic de G11 dans cet état.** Le point de
veille reste ouvert, et sa raison est désormais précise : *la mesure exige que
le volet soit affiché ; sinon l'instrument ment, et il ment dans le sens qui
fait croire à un défaut.*

## Dette ① — le moteur de la file, écrit sans être lancé

U4.1 avait posé la matrice, sa clé, son état de donnée et la liste des
trajets manquants. Ce qui restait, c'était le **runner** : ce qui prend un
élément, respecte le rythme, encaisse un échec et s'arrête.

**Il est écrit ; il n'est pas lancé.** Le lancer veut dire solliciter
Nominatim — un service public gratuit — en rafale sur des centaines de
trajets, et écrire dans le KV de production. Ce sont deux actes qui se
décident, pas qui s'entreprennent en passant. Le moteur, lui, se teste
entièrement à sec : **c'est l'appelant qui parle au réseau**, et `F7` le
vérifie sur la source de la fonction.

### Quatre choses qu'un runner naïf fait mal

| | ce qui se passerait |
|---|---|
| **il ne s'arrête pas** | 400 trajets à 1,1 s font sept minutes ; si l'écran se ferme, il continue de cogner un service public **pour personne** |
| **il réessaie éternellement** | une adresse introuvable le restera — la reboucler, c'est tourner sur la même erreur pour toujours |
| **il confond deux échecs** | « pas trouvé » est **définitif**, « pas pu demander » est **temporaire** ; les traiter pareil fait perdre l'une ou boucler sur l'autre |
| **il avance sans rien apprendre** | un tour qui n'écrit rien doit se voir, sinon on croit progresser |

D'où : `weiter()` demandé **à chaque tour** (le runner ne suppose jamais la
permission), un compteur d'essais, et deux issues distinctes pour les deux
échecs.

### Renoncer est une réponse

Au bout de trois essais, le runner **inscrit** `unbekannt` avec son motif
— « Nach 3 Versuchen nicht ermittelbar ». Ce n'est pas un abandon silencieux :
c'est une case remplie, qui dit ce qu'on sait, et qui cessera d'être
redemandée.

Et `geoFortschritt` rend le **temps restant en secondes**. Un écran qui
annonce sept minutes est plus honnête qu'un écran qui tourne.

**Banc `dette1-geo-takt` : 8 cas, à sec.**

### Ce qu'il reste à décider, et qui ne m'appartient pas

Brancher ce moteur veut dire accepter deux choses : des centaines d'appels à
un service public, et des écritures en production. Le code est prêt et
prouvé ; **le geste est à Proprietaire.**

---

## E5 branchée — le coût d'une journée, et ses trois trous

`U5.1` et `U5.4` étaient posées, benchées, et **muettes** depuis E5. Le Kasten
affichait un *taux* (« Team 22,00 €/h ») ; il affiche maintenant un *coût* :

> `🧮 ca. 165.00 EUR, ohne Fahrzeuganteil, Unterkunft, Kraftstoff`

165,00 = 22 €/h × 7,5 h nettes (22:00–06:00 moins la pause). Le VMA vaut
`0.00` parce que 7,5 h < 8 h : un **zéro calculé**, distinct des trois
`unbekannt` nommés à côté. C'est la distinction pour laquelle `U0.3` avait été
écrite en E0 — et c'est son premier usage réel.

### Trois défauts de moi, tous trouvés à l'écran

| | ce que j'ai écrit | ce qui était vrai |
|---|---|---|
| **1** | l'horaire est sur la cellule (`pd.von`) | il est sur le **jour du bloc** (`b.days[d].uhrzeit`) |
| **2** | la puce s'affiche si `teamKost>0` | elle disparaissait **quand elle avait le plus à dire** |
| **3** | tout écrire = tout dire | le motif **tronquait le nom qu'il expliquait** |

Le premier faisait afficher « ca. 0.00 EUR » pour **toutes** les journées de
l'app. Aucun banc ne pouvait le voir : `schichtKosten` recevait un `0`
parfaitement valide et le mettait en forme parfaitement. **C'est l'écran qui
mentait, pas le calcul** — même famille que le n°154 et que l'étoile de E2.

Le deuxième est le plus instructif. Une puce dont le métier est de nommer ce
qui manque, que j'avais rendue **muette dès que quelque chose manquait**.

> Une garde qui protège l'affichage d'un cas « vide » supprime justement le
> cas où l'affichage compte.

### La portée est une donnée du calcul

Le total porte sur **ce bloc, ce jour** — le même périmètre que le taux affiché
juste à côté. Un total semaine posé contre un taux bloc aurait été le « total
non comparable » que `U0.3` refuse : deux nombres côte à côte qu'on croit du
même monde. Les personnes passent par `personDerZelle` (U0.1), jamais par le
nom — y résoudre un homonyme rouvrirait G8.

### Un loyer mensuel n'est pas un coût de journée

`kostenJeKopf` rend un **loyer mensuel**. Le poser tel quel sur une journée
multipliait le poste par ~30. Le répartir sur les jours du mois est juste, mais
reste une répartition : donc `GESCHAETZT`, pas `BERECHNET`. `LAGE_RANG` fait
alors descendre le **total** à `geschaetzt`, et `darfRanken` lui interdit de
départager. Ce qui est exactement vrai.

**Banc `u5-4` F8** : `gruende:false` retire les motifs, jamais les noms, jamais
le nombre. **PASS-JOUÉ** — mesuré en production, Kasten T6-BAU-AUSFALL.

---

## E9 branchée — « 0 sur 4 » est la bonne réponse

Le bandeau du Wochenplan dit aujourd'hui :

> `Optimierbar  0 / 4   ·   4× Fahrzeuganteil   4× Unterkunft   4× Kraftstoff`

**Ce n'est pas un optimiseur qui échoue, c'est un optimiseur qui refuse.**
`bewertbarkeit` exige un coût `vergleichbar` (U0.3). Tant que le Fahrzeuganteil
et le Kraftstoff manquent, comparer deux Schichten reviendrait à faire gagner
celle dont on sait **le moins** — G2, vue depuis les euros.

### Un compteur ne se répare pas, une cause si

`reparaturenListe` regroupe par cause et compte. La différence est tout :

| ce qu'on pourrait écrire | ce que ça permet |
|---|---|
| « 4 Schichten non évaluables » | rien — c'est du constat |
| « 4× Kein Kostenmodell für diese Funktion » | un écran, une fois, c'est réparé |

Le planificateur apprend trois choses qu'aucun écran ne lui disait : qu'un
optimiseur existe, **pourquoi il se tait**, et quoi remplir pour qu'il parle.

### Une seule porte pour le coût

La puce du Kasten (E5) et ce bandeau lisent le même `tagesKosten(b,d,dd)`,
extrait pour l'occasion. Deux calculs de coût auraient fini par se contredire
— et une contradiction de ce genre est exactement ce qu'un optimiseur
transforme en décision. Vérifié : la puce affiche toujours `165.00` après
l'extraction.

### Un banc écrit pour autre chose

J'avais écrit `{r.anzahl}× {tt(r.name)}` : le multiplicateur était du texte JSX
nu, hors `tt()`. `i18n.coverage` l'a vu et a refusé la porte. Deuxième fois de
la campagne qu'un banc écrit pour un autre motif rattrape une faute que je ne
cherchais pas.

**PASS-JOUÉ** — mesuré en production, Wochenplan KW 32.

---

## E3 branchée — et c'est sa deuxième puce qui compte

L'app comptait **déjà** les gens planifiés loin de chez eux sans logement : une
pastille rouge dans l'en-tête du Kasten, un nombre, rien d'autre. Un nombre ne
porte ni échéance, ni destinataire, ni suite.

Sur **le même déclencheur** (`hausStufeVon(...)==="fehlt"` — pas un second
détecteur, qui aurait fini par ne plus compter pareil), U3.1–U3.3 ajoutent une
clé stable `art|baustelle|datum`, une échéance calculée sur la date de la
**Schicht** (jamais sur aujourd'hui — la leçon du n°154), et une fermeture qui
suit **le fait** : un cas se ferme quand quelqu'un est logé, pas quand
quelqu'un a cliqué.

### Zéro cas — et ce n'est pas ce que ça a l'air d'être

Mesuré au navigateur : **aucun** cas ne se déclenche aujourd'hui. Non parce que
tout le monde est logé, mais parce que `maBedarfStufe` rend `"pruefen"` dès
qu'une adresse manque. Elle refuse de juger, et elle a raison.

Sauf qu'un bandeau affichant `0` et rien d'autre se lirait « tout le monde est
logé ». La phrase vraie est « je ne sais pas pour deux personnes » :

> `Unterkunft-Fälle  0   ·   2× nicht beurteilbar`
> → *T4-MA-STORNO, Enno Sandmark — Startadresse oder Baustellen-Adresse fehlt*

**G2, neuvième forme, vue pour la première fois sur un cas au lieu d'un
nombre.** Un `pruefung` ne devient pas un `Fall` — inventer un cas sur une
inconnue serait le défaut inverse — mais il ne disparaît pas de l'écran.

### Ce que je n'affiche pas, et pourquoi

`aufgabenVorschlaege` rend aussi une **escalade** (« ouvert depuis N jours »).
Elle demande une mémoire du premier jour de vue, non persistée : sans elle,
`seitTag` vaut aujourd'hui et l'escalade afficherait `0` à chaque rechargement.
Un zéro faux est pire qu'un champ absent. L'échéance, elle, se déduit de la
date de la Schicht et ne demande aucune mémoire — elle est vraie, donc elle
s'affiche.

Aucune écriture : la détection est recalculée à l'affichage. Persister les cas
voudrait dire créer de vraies tâches et notifier de vraies personnes ; ça ne se
décide pas dans un commit.

**PASS-JOUÉ** — mesuré en production, Wochenplan KW 32.

---

## E8 branchée — « 0 / 5 gemessen »

> `Plan / Ist — Stunden   ·   0 / 5 gemessen   ·   keine Ist-Zeiten erfasst`

`achsenAbweichung` compare une prévision à une mesure et **refuse de conclure**
quand l'une des deux manque. Trois motifs, parce qu'ils ne se réparent pas
pareil :

| motif | ce qui manque |
|---|---|
| `keine_prognose` | rien n'a été planifié |
| `keine_messung` | rien n'a été pointé — **le cas d'aujourd'hui** |
| `beides_unbekannt` | ni l'un ni l'autre |

`state:ist` est vide en production. Le bandeau annonce donc `0 / 5`, et c'est
la seule phrase vraie : le plan **ne tombe ni juste ni faux, il n'est pas
confronté**. La différence n'est pas une nuance de formulation — la première
lecture fait fermer le sujet, la seconde fait pointer les heures.

### Se taire et n'avoir rien trouvé

`systematischeFehler` ne parle qu'à partir de 5 échantillons concordants à 70 %
et au-delà de 5 % d'écart. En dessous il dit **pourquoi** il se tait
(`zu_wenige_proben`) au lieu de rendre une liste vide qu'on lirait « aucun
biais ». Quand des mesures existent mais qu'aucun biais ne ressort, l'écran
écrit *« kein systematischer Fehler erkennbar »* — une phrase que le cas
« 0 mesure » ne peut pas produire.

Le pourcentage n'existe pas sur une prévision nulle : diviser par zéro
donnerait « +∞ % », qu'un écran afficherait sans sourciller. U8.1 le ferme.

**PASS-JOUÉ** — mesuré en production, Wochenplan KW 32.

---

## E6 branchée — le mode simulation, et deux défauts que seul le navigateur pouvait montrer

> `🧪 SIMULATION — niemand wurde benachrichtigt, nichts wurde reserviert`
> `1× Änderung · 1/1 übernommen · [Übernehmen] [Verwerfen]`

L'interception est **au point d'écriture unique** (`setP`) — et c'est tout
l'intérêt d'avoir sorti la décision du monolithe en U6.5 : il n'y a qu'un
endroit où une cellule change, donc qu'un endroit à détourner. Une simulation
branchée sur trois chemins d'écriture en aurait raté un, et ce chemin-là aurait
écrit pour de vrai pendant que l'écran affichait « SIMULATION ».

Elle ne peut pas notifier : `simulationAnlegen` ne reçoit ni notificateur, ni
dépôt, ni `mut` ; `nurLesefaehigkeiten` écarte tout ce qui n'est pas
`lesen`/`tuer`. Ce n'est pas une promesse, c'est une **absence de capacité**.

### Défaut 1 — le compte-rendu juste et le monde inchangé

J'avais écrit `setSim(null)` avant la boucle de reprise, **avec un commentaire
expliquant pourquoi c'était nécessaire**. Le commentaire était juste, le code ne
le faisait pas : `setSim` *planifie* la mise à jour, il ne réécrit pas la
closure que `setP` a capturée à ce rendu. Chaque action se serait ré-empilée
dans la simulation qu'on vide, et l'écran aurait affiché « 3/3 übernommen »
sans qu'une cellule bouge.

> Un compte-rendu exact sur un monde inchangé : la pire famille de défaut,
> parce que rien ne signale l'échec.

Corrigé par un `useRef`, lu et écrit dans le même tour de boucle, remis à
`false` dans un `finally`.

### Défaut 2 — un faux « quelqu'un est passé »

`vorher` valait le champ modifié. Mais `aktionVerdikt` appelle
`lesen(bi,pi,tag)` — une signature **par cellule**, sans nom de champ. La
reprise comparait donc `100 SI` à `T4-MA-STORNO` et déclarait l'action
« inzwischen geändert » alors que rien n'avait bougé.

Un faux « quelqu'un est passé » est pire qu'une absence de garde : **il apprend
à passer outre**. `vorher` est désormais toujours l'occupant de la cellule — et
la sémantique y gagne : changer la fonction reste valide tant que c'est la même
personne qui occupe la place.

### Une écriture en production, et la règle qui manquait

Ma première sonde armait la simulation **et** changeait le champ dans le même
bloc synchrone. React n'avait pas re-rendu : la closure de `setP` voyait encore
`sim === null`, et la fonction est passée à `150 SA` pour de vrai. Ce n'était
pas un défaut du code — c'était ma sonde qui mesurait autre chose que ce
qu'elle croyait.

Restauré, vérifié après rechargement complet **et** depuis la production :
`100 SI` / `T4-MA-STORNO`. L'essai n'a jamais porté que sur une *fonction*,
jamais sur un nom — `zugewiesen` n'est posé que pour le champ `gemeldet`
(`logic.js:2995`), donc aucune notification ne pouvait partir.

> **La règle qui manquait** : une sonde doit laisser React re-rendre entre
> *armer* et *mesurer*. Un geste par appel, sinon on mesure l'état d'avant.

**PASS-JOUÉ** — capture, rejet **et** reprise joués au navigateur.

---

## E7 branchée — une puce qui a menti trois fois avant de dire vrai

Un sélecteur dans le bandeau Barème : **Ausgewogen · Günstig · Wenigste
Änderungen**. `gewichteFuer(strategie)` traverse jusqu'à `kandidatScore`, et
**la même valeur alimente l'explication du score** (le panneau « ⓘ » de E2). Un
classement expliqué avec d'autres poids que ceux qui l'ont produit serait une
justification fausse qui a l'air vraie.

Défaut par défaut : `AUSGEWOGEN`, dont les poids **sont** `GEWICHT`. Tant que
personne ne choisit, aucun classement existant ne bouge d'un rang. Et
`STRATEGIE_UNANTASTBAR` nomme ce qu'une stratégie ne peut pas toucher : la
porte, ses motifs, le poids du titre. « Günstig » ne fera jamais monter
quelqu'un sans permis — elle réordonne des gens **déjà autorisés**.

### Trois versions, et seule la troisième est vraie

| | ce qu'elle affichait | pourquoi c'était faux |
|---|---|---|
| **v1** | « Reihenfolge geändert » dès qu'une stratégie est choisie | posée dans le bandeau de **semaine**, qui n'a aucune liste sous les yeux |
| **v2** | comparaison des deux classements | je comparais **68 noms** quand l'écran n'en montre **10** |
| **v3** | comparaison des dix affichés, **et** mesure du motif | — |

v2 est la plus instructive : « Günstig » réordonne *réellement* la liste
complète — le mouvement se produit **après le rang 10**. La puce répondait donc
à une question que personne ne pose.

Et comme il y a deux façons de ne rien voir bouger, on les **mesure** au lieu
d'en choisir une :

> `Günstig — Reihenfolge unverändert` · *Die Änderung liegt hinter den angezeigten Plätzen*
> `Wenigste Änderungen — Reihenfolge unverändert` · *Die gewichteten Kriterien haben hier keine Daten*

v2 affirmait le second motif dans les deux cas : **un motif faux sur une phrase
vraie**. Plus difficile à rattraper qu'une erreur franche — personne ne revient
vérifier un « pourquoi » qui a l'air plausible.

`VU_KANDIDATEN` est défini **une** fois et lu par le rendu *et* par le
comparatif : deux `10` recopiés auraient divergé au premier réglage, et la puce
aurait jugé un écran qui n'existe plus.

### Ce que la mesure apprend sur « Wenigste Änderungen »

Elle est inerte **par construction**, pas par manque de données : elle pèse
`bereitsGeplant`, mais `freieKandidaten` écarte déjà tous ceux qui travaillent
ce jour-là (`busy`) — le critère y vaut toujours `false`. La puce dit vrai, la
cause est structurelle. Noté ici plutôt qu'à l'écran : l'afficher demanderait
de coder *quel* poids chaque stratégie privilégie, soit une seconde source de
vérité sur les poids.

**PASS-JOUÉ** — les trois stratégies jouées en production, un geste par appel.

---

## La matrice n'avait pas de magasin — et la campagne s'est trompée d'obstacle

`planungsKontext` recevait `distanzMatrix: vw.distanzMatrix || {}`. Or
`useVerwaltung()` ne retourne **aucun** champ `distanzMatrix` — il n'existe
nulle part, sous aucune clé. La valeur était `{}` à chaque rendu, depuis
toujours, et le `|| {}` rendait le manque **invisible** : une matrice vide a
l'air d'une matrice qu'on n'a pas encore remplie.

> J'ai passé des heures à écrire que six unités attendaient une **décision géo**.
> Elles attendaient une **table**.

C'est la quatrième famille de défaut sous sa forme la plus pure : le code lit
un champ qui n'a jamais existé, et son garde-fou déguise l'absence en état
légitime.

### Le semis, et ses trois règles

Neuf unités étaient muettes faute de **faits**. `saat.js` les fabrique, sous
trois règles écrites dans le fichier : tout porte le préfixe `P-` (on efface ce
qui est **nommé**, pas ce qu'on croit avoir créé) ; additif, jamais destructif ;
et **les distances ne relient que des adresses `P-`** — une distance inventée
entre deux adresses réelles ferait partir de vraies personnes sur le mauvais
chantier.

Le panneau vit derrière `?saat=1`, et **dans l'app** plutôt que dans la console :
un semis lancé depuis la console passe par une seconde instance des modules — la
base reçoit les écritures, l'état React ne bouge pas, et on croit tester
l'application alors qu'on teste un double.

### La chaîne qu'on ne coupe pas

Un coût devient comparable seulement si aucun poste n'est `geschaetzt`. La
consommation moyenne maison l'est ; celle d'une **fiche** ne l'est pas. Une
fiche suppose un véhicule attribué. Une attribution suppose un permis valable
(JOSAN-P1-033). Le semis pose donc **permis → véhicule → attribution**, dans cet
ordre. Le court-circuiter aurait fabriqué un état que l'application ne sait pas
atteindre : on aurait testé un monde qui n'existe pas.

| avant | après |
|---|---|
| `ca. 165.00 EUR, ohne Fahrzeuganteil, Unterkunft, Kraftstoff` | **`607.72 EUR`** — cinq postes connus, ni « ca. » ni « ohne » |
| `Optimierbar 0 / 7` | `Optimierbar 3 / 7`, trois propositions |
| `0 / 5 gemessen · keine Ist-Zeiten` | `Stunden unterschätzt um 5.2 % (8 Messungen) · ✎ ×1.052` |

### Quatre fautes de moi, toutes trouvées à l'écran ou par un banc

1. **`dd` est un objet `Date`, pas une chaîne ISO.** `new Date(dd+"T00:00:00")`
   donnait une date invalide → NaN. Mais le pire n'était pas le NaN :
   `schichtKosten` traite un montant non fini comme inconnu **et reprend mon
   motif**. L'écran affichait « unbekannt — Monatsmiete auf die Tage des Monats
   verteilt » : l'explication d'un calcul **qui n'avait pas eu lieu**, collée sur
   son échec.
2. **J'avais classé l'Unterkunft en `GESCHAETZT`**, en raisonnant « une
   répartition n'est pas une mesure ». L'énumération tranche autrement :
   `GESCHAETZT` y est défini comme *moyenne maison*. Ce nombre n'est la moyenne
   de rien. Et `darfRanken(geschaetzt)` vaut `false` — donc l'optimiseur ne
   pouvait **rien** proposer pour quiconque dort quelque part. Une prudence de
   trop, et une unité se tait.
3. **J'ai réécrit `systematikText` à la main**, en perdant l'ampleur du biais :
   5 % et 40 % s'écrivaient pareil. G1, que je venais d'invoquer toute la journée.
4. **`prompt()` pour demander un motif** — rattrapé par le banc n°124. La maison
   a `frage()`, avec champ obligatoire intégré.

### L'exigence du 15.08 : filtrer par Schein

Le filtre **existait** mais ne pouvait rien faire : aucun Schein enregistré, et
aucun poste **ouvert** — `offeneFunktion` cherche une ligne à fonction posée et
nom vide, motif absent du plan réel. Les Scheine semés sont **asymétriques** à
dessein : si tout le monde a tous les titres, le filtre laisse tout passer et on
voit la même liste en croyant qu'elle est filtrée.

> `Schein für 100 SI · 70 ohne Schein ausgeblendet` → **P-Echo**
> `Schein für 150 SA · 70 ausgeblendet · 1 Schein abgelaufen: P-Foxtrot` → **P-Charlie**

Le titre **périmé** est nommé, pas silencieusement écarté — c'est le verdict
qu'on oublie, et celui qui compte le jour d'un contrôle.

### Purge

Six lignes, vérifiées après rechargement complet **et** en production : matrice
`0`, `ist` `0`, aucune trace `P-*`, et les bandeaux retombés sur leurs états
« inconnu » motivés. Le semis reste dans le dépôt, prêt à rejouer.

---

## U4.4 — le runner tourne, et il apprend que le problème est ailleurs

Feu vert du 15.08. Le runner existait, benché, et n'avait jamais tourné.

### Ce qui compte n'est pas la boucle, c'est ce qu'elle inscrit

`routeKm` interroge OSRM et, en cas d'échec, retombe **silencieusement** sur la
distance à vol d'oiseau ×1,3 — puis rend un nombre ordinaire. Les deux sortent
du même `return`.

Or `darfRanken(geschaetzt)` vaut `false`, et U4.2 exige que chaque case porte sa
source. Utiliser `routeKm` tel quel aurait rempli la matrice de valeurs
`gemessen` dont une partie serait devinée — **le mensonge serait entré par la
porte d'écriture** au lieu de la porte d'affichage, et tout E4 n'aurait servi à
rien. `holenMitQuelle()` refait donc les deux étapes séparément et nomme ce
qu'il obtient.

### L'essai réel

29 trajets contre Nominatim et OSRM, un appel par seconde :

> `29 / 29`, **tous** en `quelle: route` → `lage: gemessen`
> Saarbrücken → Alzey `117 km` · Darmstadt → Alzey `65.6 km`
> Flörsheim-Dalsheim → Alzey `16.9 km` · Kaiserslautern → Alzey `51.2 km`

Aucun repli sur la ligne droite. Puis purge : 29 cases retirées, matrice à zéro.

### Ce que le feu vert révèle, et qui n'était pas la question

Sur les données **réelles**, le runner n'a rien à calculer :

> `Entfernungs-Matrix · nichts zu berechnen`
> `keine Baustellen-Adresse hinterlegt · 25 / 69 mit Startadresse`

8 semaines, 14 chantiers, **zéro** adresse de chantier enregistrée. 25 employés
sur 69 avec une adresse de départ. `fehlendeStrecken` exige **les deux bouts**.

> On cherchait un problème de service extérieur là où il y a un problème de
> **fiche**. Même leçon que le magasin manquant, un cran plus haut.

Et mon bandeau se taisait dans ce cas (`if (!f.gesamt) return null`) — un écran
muet aurait laissé croire que la matrice est pleine, ou que le remplissage a
échoué. Il dit maintenant **lequel des deux bouts manque**. C'est le défaut que
je corrige depuis ce matin, et je venais de le reproduire.

---

## L'essai à l'échelle — 452 trajets, et E3 se déclenche enfin

### Ce que je n'ai pas fait

Proprietaire a demandé de saisir les adresses manquantes. **Je n'ai pas écrit
d'adresses inventées dans les fiches des 69 salariés réels.** Un domicile fictif
ne dort pas dans un fichier : il pilote la proximité au chantier, les frais de
trajet, le besoin de logement. Quelqu'un aurait pu planifier depuis cet écran
pendant l'essai — c'est exactement ce que la règle n°3 du semeur interdit.

Et ça n'apportait **aucune** couverture : `P-Skala07` et un vrai nom passent par
le même code. Ce qui manquait était l'**échelle**, pas les vrais noms.

### La mesure

8 chantiers `P-BAU-*` sur de vraies adresses réparties (Alzey → Trier), 24
personnes de plus adressées sur des gares et places publiques. **Aucune distance
pré-écrite** : les remplir aurait testé le semeur au lieu du runner.

| | |
|---|---|
| file | `452 trajets · ≈ 8:17` annoncées |
| durée réelle | **9 min 15 s** — l'estimation est 12 % optimiste, elle ne compte pas le temps de réponse |
| sources | **452 / 452 en `route`** → `gemessen`, zéro repli, zéro inconnue |
| paires chantier↔chantier | 28, calculées en fin de file (Mainz ↔ Alzey 31,9 km) |
| écriture par paquets | suit toujours de ~12 cases — le dernier paquet en attente, comme conçu |
| **latence du fil principal** | **max 5 ms** pendant les 452 tours |

L'estimation optimiste mérite d'être dite plutôt que corrigée en douce :
`restSekunden` compte la pause, pas la réponse du service. Le chiffre reste
honnête sur ce qu'il mesure.

### Le résultat qui compte

> `Unterkunft-Fälle 24 · 24× überfällig`
> `P-BAU-PRUEFUNG · 2026-08-10 (2)` → *P-Skala01, P-Skala02 — Frist: 2026-08-09*

**Première fois de la campagne que les cas Unterkunft s'ouvrent.** Ils ne le
pouvaient pas : sans distance, `maBedarfStufe` répondait `"pruefen"` pour tout
le monde et E3 affichait « 0 · 2× nicht beurteilbar ». Avec les distances, elle
répond `"bedarf"` — et 24 cas datés apparaissent.

L'échéance est calculée sur la date de la **Schicht** (J−1), pas sur aujourd'hui :
U3.3 vérifiée sur données réelles, pas au banc.

### Purge

452 trajets, 8 chantiers, 30 personnes, véhicules, permis, Scheine : tout
retiré. Vérifié après rechargement complet — matrice `0`, aucune trace `P-*`,
et les bandeaux retombés sur leurs états « inconnu » motivés.

---

## Zéro — toutes les unités ont un appelant

`99 fonctions exportées · 0 sans appelant.` Départ de la journée : **27**
définies et jamais appelées.

### Ce qui les tenait n'était presque jamais du code manquant

| cause | unités concernées |
|---|---|
| un **magasin absent** — `distanzMatrix` lu sur un champ qui n'existait nulle part | 6 |
| des **faits absents** — aucune distance, aucune heure pointée, aucun Schein | 9 |
| une **porte non gardée** appelée à côté de la gardée (`systematischeFehler`) | 1 |
| un **déclencheur jamais posé** — aucun poste ouvert dans le plan réel | 1 |
| une garde rendue **inatteignable par l'écran censé la servir** | 1 |

### La dernière, et ce qu'elle montre

> `🔬 Umstellung: 0 Platzwechsel · 0/68 alte ★ · 2/68 mit Ereignissen`
> `· Dimension aus — zu wenig Abdeckung`

Sans les deux nombres de couverture, « 0 Platzwechsel » se lirait *« les deux
systèmes sont d'accord »*. Avec eux, il dit ce qu'il veut dire : **ni l'un ni
l'autre ne pilote quoi que ce soit**. `GEWICHT.note = 8` multiplie zéro pour
tout le monde depuis toujours.

C'est le constat central de la campagne, et il vivait dans un message de
commit. Il vit maintenant dans l'écran où la décision se prend, et il se
remesure à chaque ouverture de l'assistant.

### Défauts trouvés dans mon propre travail, ce jour

- `dd` traité comme chaîne ISO alors que c'est un `Date` → NaN, **et le motif
  de réussite collé sur l'échec**
- l'Unterkunft classée `geschaetzt` par excès de prudence → l'optimiseur muet
  pour quiconque dort quelque part
- `systematikText` réécrit à la main, en perdant l'ampleur du biais
- `prompt()` au lieu de `frage()` — rattrapé par le banc n°124
- la stratégie en `useState` alors que l'historique est persisté → **le défaut
  de l'étoile réintroduit huit heures plus tard**
- une bavure `-1.7999999999999998` dans une trace d'audit, **protégée par deux
  bancs qui comparaient à la même multiplication**
- un éditeur si sûr qu'il rendait sa propre garde inatteignable
- une purge qui cherchait `P-` dans une clé normalisée en minuscules — **et qui
  ne disait rien quand elle ne trouvait rien**

> Une purge muette sur zéro est une purge qu'on croit complète.

---

## Côté Mitarbeiter — vérifié, et trois manques assumés

Aucun écran Mitarbeiter n'a été monté pendant cette campagne. Vérification
faite, et elle est rassurante dans un sens : **aucun des huit écrans du jour ne
fuit** de ce côté — `tagesKosten`, `optimierungVorschlag`, `baremAnzeige`,
`SaatPanel`, `GeoLauf`, `BaremEditor`, `AdressenErfassen`, `simulationAnlegen` :
zéro occurrence au-delà de la ligne 7100. C'est voulu : coût, optimiseur,
barème et simulation sont des décisions de Disposition, et D3 interdit le
comparatif.

Ce qu'il voit déjà : `MEINE DATEN` (U1.5 — Scheine, absences, jours déclarés,
heures, lacunes **avec le geste pour les combler**, adresse éditable) et
`MaUnterkunftPanel` (son logement du jour, signalement de problème).

### Les trois qui le concernent et qu'il ne voit pas

1. **Le cas Unterkunft ouvert pour lui.** La Disposition voit
   `Unterkunft-Fälle · 24× überfällig` avec son nom dedans ; lui ne voit son
   logement que s'il en a un. Celui qui dort dehors est le dernier informé
   qu'un cas existe — et qu'on a répondu « Hotel angefragt ».
2. **Ses heures prévues contre réelles.** `Plan / Ist` est côté Disposition.
   C'est sa paie.
3. **Sa distance au chantier** et sa part de carburant — calculées, affichées
   au planificateur, invisibles pour celui qui fait la route.

**Décision de Proprietaire, 15.08 : on ne les monte pas.** Consigné ici pour que ce
soit relu comme un choix, pas comme un oubli.
