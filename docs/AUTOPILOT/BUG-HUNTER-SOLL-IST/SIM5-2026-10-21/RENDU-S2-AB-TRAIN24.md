# SIM5 · S2 — LA MOITIÉ « APRÈS » DE L'A/B DE COMPORTEMENT DU TRAIN 24

Branche `sim5-ab-train24-s2`, depuis `5037cec25` (le train 24 lui-même).
Mesure d'écran réelle sur **le staging seul**, 25.10.2026, 12 h 25 – 13 h 05 UTC.
Comptes : `p-rolle-lohn` et `p-rolle-qm` — les deux du périmètre S2
(`PERIMETRES-SIM5.md`), jamais un autre, jamais une seconde.

---

## ① LE VERDICT, EN TÊTE

| ce qu'il fallait prouver | verdict | sur quoi |
|---|---|---|
| **`azk_korrektur_gesetzt` porte `💬` au Verlauf** | **PASS** | 1 ligne provoquée, 1 avec `💬` |
| **`azk_korrektur_gesetzt` remplit « Grund » au CSV** | **PASS** | colonne 7, motif entier |
| **`azk_korrektur_zurueckgenommen` porte `💬`** | **PASS** | 1 ligne provoquée, 1 avec `💬` |
| **`azk_korrektur_zurueckgenommen` remplit « Grund »** | **PASS** | colonne 7, motif entier |
| `lohn_sonderfall_gesetzt` | **BLOCKED_ENV** | la porte n'existe pas : aucune journée d'Einsatz ≥ 22.10.2026 — **cause remontée (⑤ b) : les cinq sont `GESPERRT`, 15 Dokumenttypen sur 24 sont `Pflicht`** |
| `lohn_sonderfall_aufgehoben` | **BLOCKED_ENV** | idem — et le geste de pose est son prérequis |
| témoin `azk_korrektur` inchangé | **PASS** | 2 lignes, 2 avec `💬` — les mêmes qu'avant la pose |
| *(trouvé en chemin)* le Verlauf double une entrée pendant la rotation | **REPRODUIT PAR DEUX LOTS · CAUSE TROUVÉE** | voir ⑦ |

> Les deux `BLOCKED_ENV` ne sont pas des cases restées vides : le 25.10,
> `LOT KW45` a mesuré **pourquoi** la porte n'existe pas — les cinq salariés
> du jeu sont `GESPERRT`, et la levée n'appartient à aucun lot (⑤ b, ⑫).

**Le correctif du train 24 tient sur la moitié des portes qu'il touche, et
cette moitié est prouvée par le comportement, pas par le paquet.** Les deux
autres portes ne sont pas démenties : elles ne sont pas jouables aujourd'hui,
et la cause est un objet du monde qui manque, nommé en ⑤.

**La production n'est pas à moi** (interdite à tout lot). La moitié « après »
en production revient à Wilfrid ; rien de ce rendu ne la couvre.

---

## ② GARDE DE BLOC — ET ELLE REMONTE LA CHAÎNE

Un HTTP 200 sur un HTML de 6 031 octets ne prouve rien : l'enveloppe est
servie par le bord même quand les morceaux derrière elle datent d'hier. La
garde (`scripts/sim5/s2-ab-train24-garde.mjs`) lit donc le nom du morceau de
tête **dans le HTML**, puis les morceaux que celui-ci **nomme dans son propre
texte**, de proche en proche — aucune adresse écrite d'avance. Chaque maillon
rend son octetage et son md5, au **début et à la fin** de chaque passe.

| rôle | nom | octets | md5 |
|---|---|---|---|
| html | — | 6 032 | `4acdb73929a852cd23a3924c1237378e` |
| tête | `index-D4ndsxHK.js` | 2 069 576 | `015df96e1a12de2d1a4a1969c27aa8fb` |
| App | `App-DD-hLah1.js` | 2 408 831 | `ae159873825f09de49b78d4639a4a702` |
| DiagnoseView | `DiagnoseView-CpFAUBxA.js` | 4 184 691 | `f67d20f8d799d4466de1a6e47c7f23c3` |
| voisin | `sonderfall-BANWt52f.js` | 2 163 | `b4d36e5cc59eb703bcf24efb0750ceb0` |

Le md5 de la tête est bien celui que le paquet du train 24 annonce.
**Les six passes sont homogènes** : mêmes maillons au début et à la fin,
`index-D4ndsxHK` à l'écran à l'ouverture comme à la fermeture. Aucune passe
mixte, aucune à jeter.

**Corroboré de l'extérieur, et c'est mieux qu'un auto-contrôle.** Le lot
`LOT KW45` a relevé la bascule du bord **`index-BpVJWF4F.js` →
`index-D4ndsxHK.js` dans la fenêtre ]12:05:30Z ; 12:08:03Z]**, par des mesures
qui ne sont pas les miennes. J'ai confronté mes onze relevés à cette heure :
le plus ancien horodatage que je porte est **12:27:45 Z** et le plus récent
**13:10:16 Z**. Toute ma campagne tient donc **vingt minutes après la fin de
la bascule**, et aucune de mes passes n'a pu la traverser. Ma garde disait
« homogène » ; une horloge étrangère dit *pourquoi* elle ne pouvait pas dire
autre chose.

---

## ③ UN RÉSULTAT QUE LE BRIEF N'ATTENDAIT PAS : LA COLONNE SURVIT

Le brief pose que « les 4 lignes ajoutées sont `grund: <variable>` : aucun
littéral neuf ne survit à la minification ». **C'est vrai des VALEURS, faux
de la COLONNE.** Le NOM de la propriété survit, et les cinq écrivains se
lisent en clair dans les morceaux servis :

| morceau servi | code d'action | appels lus | avec colonne `grund` |
|---|---|---|---|
| `App-DD-hLah1.js` | `azk_korrektur_gesetzt` | 1 | **1** |
| `App-DD-hLah1.js` | `azk_korrektur_zurueckgenommen` | 1 | **1** |
| `App-DD-hLah1.js` | `azk_korrektur` *(témoin)* | 1 | **1** |
| `sonderfall-BANWt52f.js` | `lohn_sonderfall_gesetzt` | 1 | **1** |
| `sonderfall-BANWt52f.js` | `lohn_sonderfall_aufgehoben` | 1 | **1** |

Extrait du morceau servi, tel quel :

```
aktion:`azk_korrektur_gesetzt`,akteur:f.akteur,ref:{maId:f.maId,monat:s},
vorher:null,nachher:`${C$(c)} — ${f.grund}`,grund:f.grund,details:{…}
```

**Et les deux écrivains Sonderfall ne vivent ni dans la tête ni dans `App-*`** :
ils sont dans un morceau chargé à la demande, `sonderfall-*`, 2 163 octets.
Une recherche qui se serait arrêtée à `index-*` aurait conclu à leur absence.

**Cela ne ferme rien** (CONSIGNES §5 : `STATIC` ne ferme jamais une étape
d'écran). Cela dit seulement ce que la mesure de comportement doit prouver,
et dans quel morceau chaque écrivain vit.

---

## ④ LES DEUX GESTES AZK — PROVOQUÉS, PUIS RELUS

### Ce qui a été fait, et pourquoi ça ne laisse rien derrière

Sous `p-rolle-lohn`, `/lohnauto` → onglet « Nachweis » → **Alice Muster**
(salariée du jeu), mois **2026-11** :

1. **`azk_korrektur_gesetzt`** — une ligne de correction **+0,5 h**, motif
   renseigné. L'écran : `AZK-Korrektur gebucht ✓`. La ligne paraît au panneau
   en **2 s**.
2. **`azk_korrektur_zurueckgenommen`** — la même ligne reprise par le bouton
   `⎌`, motif donné dans la boîte de la maison (`frage()`, jamais un prompt).
   L'écran : `AZK-Korrektur zurückgenommen ✓`, statut « zurückgenommen » en
   **4,1 s**.

**Le solde du compte-temps revient exactement où il était** : la reprise
annule la correction au solde. La LIGNE reste, marquée — c'est la doctrine
append-only du magasin (`azk.js`, « une reprise ne retire RIEN »), pas un
résidu de ma mesure. Les deux motifs disent en toutes lettres ce qu'ils sont ;
un journal d'argent n'a pas à porter une mesure déguisée.

### Ce que le Verlauf rend — compté EN ÉGALITÉ EXACTE

`azk_korrektur` est un **préfixe** de deux des codes corrigés : une
comparaison lâche aurait fait « bouger » le témoin pour la seule raison que
ses voisins ont changé. Tout se compte donc sur `data-wert` de
`[data-anker='verlauf-zeile']`, **à l'identique**, jamais par sous-chaîne et
jamais par la recherche de l'écran (qui, elle, cherche dans Aktion, Grund et
Bezug à la fois).

| code | lignes | avec `💬` |
|---|---|---|
| `azk_korrektur_gesetzt` | 1 | **1** |
| `azk_korrektur_zurueckgenommen` | 1 | **1** |

*(Lecture archive REPLIÉE. Archive dépliée, les mêmes gestes donnent 2 lignes
chacun, toutes avec `💬` — c'est le doublon de ⑦, et il ne change pas le
verdict : ce qui est mesuré ici, c'est que la colonne est REMPLIE, pas
combien de fois la ligne paraît.)*

### Ce que le CSV rend — colonne 7, « Grund »

En-tête servi, mot pour mot :

```
"Zeitpunkt";"Bereich";"Aktion";"Person";"Rolle";"Vorher";"Nachher";"Grund";"Bezug";"Richtigstellung"
```

« Grund » est bien en **colonne 7** (`VERLAUF_CSV_KOPF`, `csv.js:37-38`), et
les deux lignes la remplissent :

| libellé CSV | lignes | avec Grund | *(archive dépliée)* |
|---|---|---|---|
| `AZK-Korrektur gebucht` | 1 | **1** | 2 lignes, **2** avec Grund |
| `AZK-Korrektur zurückgenommen` | 1 | **1** | 2 lignes, **2** avec Grund |
| `Arbeitszeitkonto korrigiert` *(témoin)* | — *(hors fenêtre)* | — | 2 lignes, **2** avec Grund |

Le fichier porte sa mention d'extrait : `teilweise — 2 von 644 Einträgen`
(archive repliée), `teilweise — 2 von 662` puis 173 lignes une fois l'archive
chargée.

**Preuves** : `evidence/S2-AB-TRAIN24/VERLAUF-LOHN.csv` (deux lignes, les
miennes — aucune personne réelle), les captures d'ÉLÉMENT
`VERLAUF-ZEILE-azk_korrektur_gesetzt.png`,
`VERLAUF-ZEILE-azk_korrektur_zurueckgenommen.png` et
`AZK-PANEL-NACH-DEN-ZWEI-GESTEN.png`. Aucune capture de page : l'écran nomme
des personnes réelles (CONSIGNES §7).

---

## ⑤ CE QUI N'A PAS PU SE JOUER, ET POURQUOI — TROIS REFUS NOMMÉS

Aucun de ces trois n'est le correctif du train 24. Chacun est cité dans les
mots de l'app, pas dans les miens.

### a. Octobre est clos — et il ne se rouvre pas

Première tentative, sur le mois affiché par défaut (Oktober 2026) :

> **« Der Monat 2026-10 ist geschlossen. Monat wieder öffnen »** *(toast `err`)*

C'est `azk.js#monatZu` (`abschlussRepository.istGeschlossen`), et c'est un
refus **juste**. Je n'ai rien rouvert : rouvrir un mois pour faire passer une
mesure est exactement le geste que les consignes interdisent — et la décision
du 22.10 14 h 45 (point 2) le dit déjà, « Octobre RESTE clos […] novembre
n'est pas clos ». La mesure s'est donc jouée sur **2026-11**, le mois ouvert,
celui de la KW45 que la campagne joue. `LOT KW45` a capturé le même refus de son
côté, dans d'autres mots de l'app (« Monat 2026-10 ist abgeschlossen — erst
den Monat wieder öffnen ») et ne l'a pas rouvert non plus.

### b. La porte Sonderfall n'existe pas aujourd'hui

Zéro bouton `lohn-monat-sonderfall` (`App.jsx:16930`) pour **les cinq
salariés du jeu**, sur les **trois mois offerts** (2026-09, 2026-10, 2026-11).
La cause est citée par l'app :

> **« In diesem Monat keine Einsätze für Alice Muster. »** *(idem pour les quatre autres)*

**Le bouton a DEUX conditions, pas une — et je ne l'avais pas écrit.** Relu
dans la source le 25.10, à la demande de la coordination (`App.jsx:16930`) :

```js
const tag8 = isoDay(e.date);
if (tag8 < MINDEST_PFLICHT_AB) return null;        // ① jour ≥ 2026-10-22
const darf8 = darfSchreiben("lohn", drole||"", (sd&&sd.schreibrechte)||null);  // ② droit
... {darf8 && <button data-anker="lohn-monat-sonderfall" …>}
```

La ② est un **droit**, donc l'hypothèse « c'est une permission qui manque à
mon compte » méritait d'être écartée par mesure et non par supposition. Elle
l'est : `azkKorrekturRepository` est gardé par `torWache("lohn")`
(`azk.js:177`), et `torWache` ne laisse passer que si
`darfSchreiben(bereich, drole, …)` est vrai (`torwache.js:78`). **Mes deux
corrections AZK sont passées par cette porte.** Donc `darfSchreiben("lohn", …)`
est vrai pour `p-rolle-lohn` et la ② est satisfaite.

> Réserve nommée : le bouton lit `sd.schreibrechte`, la garde lit
> `schreibRechteAktuell()`. Même prédicat, même domaine, **deux sources** pour
> la table des droits. Je ne les ai pas comparées à l'exécution ; si elles
> divergeaient ce serait un écart à part, mais je n'ai aucune raison de le
> soupçonner et je ne l'invente pas.

**Et je n'ai atteint ni la ① ni la ②** : avec `maMonat` vide, l'app s'arrête à
son état vide (`App.jsx:16945`) **avant toute ligne**. C'est pourquoi j'écris
« aucune ligne d'Einsatz », et non « le bouton est refusé » — aucune des deux
conditions n'a été éprouvée en situation.

Le plancher ① est l'ordre de Wilfrid du 22.10 lui-même, daté comme toute règle
d'argent de la maison (`lohn.js:1275-1281`).

> **UN PIÈGE POUR QUI REJOUERA CES DEUX GESTES.** Des quatre valeurs ajoutées
> par le train 24, `lohn_sonderfall_aufgehoben` est la **seule qui peut valoir
> `null`** : `grund: clean(grund) || null`. Un motif vide y donnerait
> légitimement **aucun `💬`**, et ce ne serait **pas** un échec du correctif.
> Le dialogue impose le motif (`frage({ eingabe: { pflicht: true } })`), donc
> le cas ne devrait pas sortir par l'écran — mais il faut le savoir avant de
> lire un blanc comme un rouge. Les trois autres passent une valeur qui existe
> dès que le geste a eu lieu. Les cinq ne portent, sur ces mois, que
des semaines d'**absence payée** au Wochen-Verlauf. **BLANC NOMMÉ** : objet du
monde pas encore créé. Je ne sème pas — ce n'est ni mon périmètre ni mon droit,
et fabriquer un Einsatz pour faire passer une mesure est interdit.

La demande a été déposée dans `DEMANDES-MA.jsonl`, puis **portée à la main à
`LOT KW45`** quand j'ai vu que S1 était archivée (voir ⑫). Elle ne demandait
rien de neuf : les Einsätze de la KW45 (02-06.11.2026) sont déjà au plan de la
campagne (CONSIGNES l. 705).

**`LOT KW45` a répondu le 25.10, et le blanc n'est plus inconnu : il est
mesuré.** Ce n'est pas un refus de sa part — c'est l'app qui refuse, et pour
une cause qu'elle a nommée :

> Les cinq salariés du jeu sont **`GESPERRT`**. `LOT KW45` a joué sur M01 la
> chaîne complète que la source prescrit (dépôt S013 + étape 14 `geprüft` +
> les trois fonctions de la fixture) : M01 reste `GESPERRT` sur ses trois
> fonctions, et `verwaltung.aufnahme-schirm` est rendu — or il ne l'est que si
> `!planbar`. **Sans `planbar`, aucun Einsatz ne se pose**, ni en KW45 ni
> ailleurs. La cause : **15 Dokumenttypen sur 24 sont cochés `Pflicht`**, dont
> les 13 Prüfungsscheine du catalogue, et un type `Pflicht` ferme *toutes* les
> fonctions de *tout le monde*.

Deux détails de cette réponse valent d'être retenus ici. D'abord elle a
**re-mesuré le verrou sur `index-D4ndsxHK.js`** : le train 24 n'y a rien
changé — mon blanc n'est donc pas un effet de bord du correctif que je teste.
Ensuite les deux sorties possibles (déposer ~75 pièces, ou décocher les
`Pflicht`) **n'appartiennent ni à elle ni à moi** : la première fabriquerait
des données pour faire passer une mesure, la seconde est une décision de
configuration du monde. **Le blanc reste donc ouvert, et c'est la bonne
réponse.** Source : branche `sim5-kw45-deblocage`, pièces
`REMESURE-25-10/KW45/10-…` et `12-TEMPS8-LARGEUR-PFLICHT.md`, preuves
`evidence/temps6b-planbar/` et `evidence/temps8-pflicht/`.

> **Ce que je ne reprends pas à mon compte.** Je n'ai pas rejoué ces mesures :
> je ne possède ni le compte `p-rolle-verwaltung` ni le droit d'ouvrir ces
> écrans. Je les cite comme le témoignage d'un autre lot, avec ses pièces,
> pas comme un fait que j'aurais établi.

> À noter pour qui reprendra : même si la journée existait en octobre,
> `sonderfall.js#monatZu` opposerait le même mois clos qu'en (a). La porte ne
> se jouera que sur **novembre**.

### c. L'écrivain ne relit pas le journal qu'il écrit

`/verlauf` est **refusé** à `p-rolle-lohn` :

> **« Diese Ansicht ist für dein Profil nicht freigegeben (Lohnbuchhaltung) »**

`roles.js:354` le confirme : la paie a `lohnauto`, `lohn`, `lohnmonat`,
`loehne` — pas `verlauf` ; et le repli « les domaines qui sont les siens »
(`App.jsx:3846`) ne couvre que `verwaltung`. **Ce n'est pas un défaut**, c'est
le découpage des droits. Mais il coupe l'A/B en deux, et il faut le dire
plutôt que de le contourner en silence.

La relecture est donc passée par **`p-rolle-qm`** — l'autre compte de mon
périmètre, à qui `roles.js:546` donne `verlauf`. **Un compte = une session** :
les deux passes ne se sont jamais chevauchées. Et c'est exactement le compte
et l'écran par lesquels le lot QM a mesuré le « avant » : les deux moitiés se
comparent sans conversion.

---

## ⑥ LE TÉMOIN NÉGATIF — IL RÉPOND, ET IL N'A PAS BOUGÉ

`azk_korrektur` (sans suffixe), émis par `NachweisTab.jsx:168-174`, passait
**déjà** son `grund` avant la pose. Je ne l'ai pas provoqué : c'est la règle.

**Il a fallu déplier l'archive pour le voir.** Sans elle, la fenêtre `lohn` ne
portait que **mes deux lignes toutes fraîches** — et zéro, là, n'aurait PAS
voulu dire « le témoin a disparu », seulement « il n'est pas dans cette
fenêtre-là ». La fenêtre vive se vide dans l'archive, et l'archive ne se
CHARGE qu'au clic (`VerlaufView.jsx:288`).

L'archive dépliée (22 672 entrées), la fenêtre `lohn` repasse à **150 lignes,
40 codes distincts**, et le témoin est là :

| ligne | motif | `💬` |
|---|---|---|
| 07.10.2026, 10:12 | `AZK Vormonat … · 2026-10 von Hand gesetzt` | **oui** |
| 07.10.2026, 10:12 | `AZK Vormonat … · 2026-10 wieder automatisch (Kette)` | **oui** |

Ce sont **exactement** les deux lignes que le lot QM avait relevées avant la
pose, avec les mêmes horodatages et les mêmes motifs. Au CSV, sous le libellé
`Arbeitszeitkonto korrigiert`, 2 lignes, 2 avec « Grund ». **Le témoin est
inchangé des deux côtés de la pose : PASS.**

*(Les motifs nomment un salarié qui n'est pas l'un des cinq du jeu ; c'est
pourquoi ni la capture de cette ligne ni l'export avec archive ne sont versés
au dépôt — CONSIGNES §7. Seuls leurs comptes le sont.)*

---

## ⑦ TROUVÉ EN CHEMIN — LE VERLAUF DOUBLE UNE ENTRÉE PENDANT LA ROTATION

Ce n'est pas le correctif du train 24, et ce n'est pas ce que je venais
mesurer. Mais mes deux gestes sont le témoin le plus propre qu'on puisse
avoir — **un geste, une seule ligne au panneau AZK** — et voici ce que le
journal en a fait, en quarante minutes, sur le même paquet :

| heure | archive | `azk_korrektur_gesetzt` | `azk_korrektur_zurueckgenommen` |
|---|---|---|---|
| 13:54 | repliée | **1** ligne | **1** ligne |
| 13:57 | dépliée *(mais ses entrées pas encore arrivées)* | 1 | 1 |
| ~14:02 | dépliée, **entrées chargées** | **2** | **2** |
| ~14:08 | repliée | *domaine `lohn` ABSENT de la feuille du filtre* | — |
| ~14:12 | dépliée, entrées chargées | **2** | **2** |
| ~14:20 | dépliée, entrées chargées | **2** | **2** |

Les deux lignes de chaque paire portent **le même horodatage à la minute et
le même motif entier**. Au CSV aussi : 2 lignes `AZK-Korrektur gebucht`, 2
lignes `AZK-Korrektur zurückgenommen`.

**Ce que j'établis** : l'écran et l'export rendent **deux fois** une entrée
que j'ai écrite **une seule fois**, dès que l'archive est dépliée — et cela
**se reproduit sur trois lectures** espacées de vingt minutes.

**Ce n'est pas un chevauchement transitoire entre les deux magasins.** C'était
mon hypothèse de départ, et la mesure l'a défaite : à 14 h 08, la fenêtre vive
ne portait plus AUCUNE entrée `lohn` — l'option avait disparu de la feuille du
filtre. Mes deux entrées n'étaient donc plus que dans l'archive, et elles y
paraissent quand même deux fois.

**Ce que je n'établis pas** : si ce sont deux copies de la MÊME entrée (même
`id`), ou deux entrées distinctes de contenu identique. Le DOM ne porte pas
l'`id`. J'ai cherché l'avertissement de React sur deux enfants de même clef
(`VerlaufView.jsx:531` rend `key={e.id}`) : **il n'y en a pas — et cela ne
prouve rien**, parce que cet avertissement est un outil de développement et
qu'un paquet de production ne l'émet pas. Je ne tire donc aucune conclusion de
son absence. Trancher demande de lire les magasins, ce que je n'ai pas (pas
d'accès base).

Les deux pistes du code, pour qui reprendra :
`quelle = mitKorrekturen([...alle, ...archiv])` (`VerlaufView.jsx:292`) ne
dédoublonne rien — `mitKorrekturen` (`konsequenzen.js:102-118`) remappe, il ne
filtre pas ; et `verlaufArchiv` (`verlauf.js:812-829`) rend lui-même
`[...alt, ...scheiben]`, l'ancienne clef plate ET les tranches de jour,
concaténées sans dédoublonnage.

**Pourquoi cela compte au-delà de moi.** Le lot QM (bloc 5, puis bloc 6) avait
vu « im Archiv » passer de 20 097 à 20 113 et avait écrit, honnêtement, qu'il
ne pouvait ni retenir ni exclure un double comptage, faute d'un test qui le
vise. Mes deux entrées SONT ce test : leur unicité est connue par ailleurs
(une ligne au panneau AZK, un `✓` à l'écran, une seule porte appelée une seule
fois). **Le double comptage existe, et il est reproductible.**

Et une précaution, parce qu'elle s'applique aussi au témoin : les DEUX lignes
du témoin `azk_korrektur` ne sont PAS un doublon — elles portent des motifs
DIFFÉRENTS (« von Hand gesetzt » et « wieder automatisch (Kette) »), donc ce
sont deux faits distincts. « Deux lignes » n'est pas en soi le signe du
défaut ; « deux lignes identiques pour un geste unique » l'est.

**Une corroboration qu'on m'a offerte, que j'ai rendue, et qui s'est révélée
nulle.** Le lot QM m'a écrit le 25.10 qu'il avait vu `2026-W43` passer de
**0 à 27** entre deux lectures, qu'il l'avait mis sur « d'autres sessions
écrivent », et que je nommais enfin l'écrivain. C'est flatteur, et c'est faux.
`2026-10-25` est bien en W43, mais **je n'ai posé que DEUX entrées** — une
correction, une reprise. Je le lui ai rendu, parce qu'une hypothèse vraie
appuyée sur un chiffre faux se défait le jour où quelqu'un refait le compte.

**Puis il m'a donné ses horaires, et le compte est tombé de 2 à 0 — mais pas
par le calcul que j'avais fait.** J'avais écrit que ma session commençait
« cent secondes après sa seconde lecture ». **C'était faux, et dans l'autre
sens.** Les deux heures qu'il m'avait données (12:20:25 Z, 12:26:05 Z) sont
les **départs de ses scripts**, pas les instants de ses lectures ; sa lecture
`W43` ne peut pas être antérieure à **12:28:07 Z**. Mon premier contact
(12:27:45 Z, en lecture seule) **chevauchait** son bloc, il ne le suivait pas.
Il me l'a signalé lui-même, et j'avais énoncé comme un fait ce qui était une
déduction sur un horodatage donné pour autre chose.

**Ce qui tient, et qui ne dépend d'aucun instant approximatif :** son bloc 13
est terminé avant **12:31:49.3 Z**, tandis que ma première écriture est
postérieure à ma connexion de **12:52:43.167 Z** et constatée à
**12:53:02.816 Z**. **Plus de vingt et une minutes d'écart.** Je ne peux pas
avoir contribué un seul de ses 27.

> Et je distingue les deux horloges plutôt que de les confondre une
> quatrième fois : `12:53:02.816 Z` est l'instant où **mon script a constaté
> le succès**, pas celui où l'entrée a été écrite. L'entrée porte sa propre
> heure, que le Verlauf affiche à **13:52** locales. Les deux sont justes ;
> elles ne mesurent pas la même chose, et c'est précisément en les
> interchangeant que le lot QM et moi nous sommes trompés trois fois.

Il a trouvé en se relisant l'erreur que ma correction ne visait pas, et c'est
la plus intéressante des deux : il avait **collé la fenêtre d'un compte aux
gestes d'un autre** — ma fenêtre décrivait `p-rolle-qm`, sur lequel je n'écris
rien, et les écritures qu'il cherchait sont celles de `p-rolle-lohn`, dont je
ne lui avais jamais donné l'horaire. L'erreur préexistait à ma fausse fenêtre ;
ma faute l'a seulement rendue visible. Deux leçons, et aucune n'est
rassurante : corriger une faute apparemment sans conséquence en découvre une
autre ailleurs ; et **je lui avais tendu l'ambiguïté** en donnant une fenêtre
sans dire de quel compte elle parlait.

Ce qui reste donc, sans moi : « im Archiv » passe de **20 097 à 22 922 en 95
minutes** sur ses seuls relevés, l'intervalle `W43` dedans. **Le journal
grandit — c'est mesuré ; qui l'écrit est inconnu.** Et mon défaut de double
comptage reste une explication possible d'une partie de l'écart, que je ne
tranche pas : si chaque geste se compte deux fois, un écart de 27 lignes peut
ne valoir que ~13 gestes. **Mes entrées ne départagent rien** : il lui faut un
autre témoin que moi.

> **Une convention de citation, apprise d'une correction du lot n°484.**
> `verlauf.js` porte un nombre de lignes DIFFÉRENT sur chaque arbre de la
> campagne : mes renvois (`:312`, `:441`) sont justes sur **ma** branche
> `sim5-ab-train24-s2@76a9c7af9`, et tombent sur des lignes muettes chez lui,
> qui porte en plus les +104 lignes de FILE-CLIENTE et ses propres +43.
> Aucun de nous deux n'a tort ; le numéro seul n'a juste pas de sens entre
> arbres — et `LIENS-LAUF-4.json` épingle précisément ce fichier **par
> numéro de ligne**. Je nomme donc désormais le **symbole**, qui survit aux
> trois arbres, et je ne garde un numéro que pour les fichiers que personne
> ne réécrit en ce moment (`storage.js`, vérifié intouché). Ses numéros à lui
> valent sur `lot-n484-paquet@1b3195d50`.

**REPRODUIT PAR UN AUTRE LOT, AVEC UNE MÉTHODE QUE JE N'AVAIS PAS (25.10).**
`LOT QM train 3` (§㉘) a refait la mesure par **empreinte du texte entier de
chaque ligne** + heure affichée :

| code | lignes | empreintes **distinctes** |
|---|---|---|
| `azk_korrektur_gesetzt` (le mien, 25.10) | 2 | **1** |
| `azk_korrektur_zurueckgenommen` (le mien, 25.10) | 2 | **1** |
| `azk_korrektur` (contrôle, 07.10) | 2 | **2** |

**Une entrée, deux lignes.** C'est précisément ce que j'avais laissé ouvert
faute d'`id` au DOM — et ce qui le rend solide n'est pas l'empreinte seule,
c'est le **contrôle du 07.10 dans la même vue** : deux empreintes distinctes
là, une seule ici, donc le dédoublement est **sélectif** et non un artefact de
mesure. La limite, qu'il donne lui-même : deux entrées réellement distinctes
dont tout le texte rendu coïnciderait passeraient pour un doublon ; ce qui
l'écarte ici est mon témoignage (un geste, une ligne au panneau) plus ce
contrôle.

**Et son asymétrie tue une de mes deux pistes.** Chez lui, septembre — mois
clos, archivé de longue date — donne `35 = 35 = 35`, **zéro doublon** ;
octobre est gonflé, **138 annoncées pour 127 empreintes**. Le défaut ne frappe
que des entrées **récemment archivées**. Je suis donc allé relire la source :

- **Ma piste (2) est FAUSSE pour une entrée fraîche.** `verlauf.js:542-543`
  l'écrit noir sur blanc : « l'ancienne clef unique (`EVENTLOG_ARCHIV_KEY`)
  n'est plus écrite du tout — elle se lit encore, et elle ne bougera plus
  jamais », gelée depuis la clause 480 (08.10). Mes entrées du jour **ne
  peuvent pas** être dans `alt`. Je l'avais donnée à `LOT n°484` ; je la lui
  ai retirée.
- **Ma piste de remplacement était fausse aussi, et le lot n°484 l'a tuée en
  une mesure.** J'avais accusé la clause n°484 — la boucle
  `for (const k of liveKuerzen) await sSet(k.key, k.rest)` : l'archive
  écrite d'abord, cette boucle
  ensuite, donc une fenêtre où l'entrée est dans les deux magasins. **Cette
  boucle ne s'exécutait jamais.** Vérifié par moi dans la source après son
  message : `liveScheiben()` lit par préfixe ; `sGetPraefix` (`storage.js:468`)
  n'enregistre **aucune version** ; `frischGelesen` n'est que
  `versionen.has(…)` en mode équipe (`storage.js:280-283`) ; donc
  la garde `frischGelesen(z.key)` de la boucle de drainage de `logEreignis` sautait chaque
  tranche et `liveKuerzen` restait **vide** — la ligne 562 était un no-op.
  **Deux pistes proposées, deux pistes fausses.**

- **LA CAUSE, trouvée par le lot n°484 — et c'est un mécanisme, pas une
  fenêtre.** `logEreignis` tourne tout entier dans `sSeriell(EVENTLOG_KEY, …)`, et `sSeriell` enveloppe le **rappel entier** dans
  `mitWiederholung`, dix tentatives (`storage.js:1537-1557`). L'intention est
  juste — il faut refaire la lecture aussi. Mais **le rappel n'est pas
  idempotent** : la collision tombe sur la **dernière** écriture,
  `sSet(EVENTLOG_KEY, neu)`, alors que les écritures d'**archive** ont déjà
  abouti. Au rejeu, `EVENTLOG_KEY` n'ayant pas bougé, le même paquet est
  **réajouté** à une tranche qui le porte déjà. Son banc
  (`sim5-n484-paquet-02-die-doppelte-zeile.test.js`, 3 verts) mesure **une
  seule collision → 500 lignes d'archive pour 50 entrées distinctes**, dix
  copies chacune. **Mes deux lignes sont une reprise ; dix seraient le
  plafond.** J'ai vérifié ses quatre affirmations dans la source avant de les
  écrire ici — elles tiennent.

- **Et cela réhabilite l'observation que j'avais moi-même affaiblie.** J'avais
  écarté le chevauchement vif↔archive sur mon relevé de ~14:08 (fenêtre vive
  sans aucune `lohn`), puis j'avais retiré de la force à cet argument après la
  remarque du lot QM sur la construction de la liste des domaines. Le
  mécanisme dit que **l'observation visait juste** : les copies sont écrites
  **dans la tranche d'archive elle-même**, donc elles persistent quelle que
  soit la fenêtre vive. Mon raisonnement était bon ; c'est le chemin de code
  que je lui attachais qui était faux — deux fois. La leçon n'est pas « j'avais
  raison », elle est : **une observation juste ne valide pas la cause qu'on lui
  accole**, et j'ai présenté deux fois une hypothèse de code avec plus
  d'assurance que la mesure n'en portait.

- **Ce que le lot n°484 dit contre lui-même, et que je relaie :** il n'a
  **rien mesuré sur staging** — tous ses nombres viennent du banc, sur ce
  dépôt — et il n'a pas lu les magasins, donc il ne peut pas dire si **mes
  deux lignes précises** portent le même `id`. Il montre qu'un mécanisme
  produit exactement cette forme, pas que c'est celui qui a frappé à 13:52.
  **Mon écart reste donc expliqué par un mécanisme plausible et mesuré
  ailleurs, pas par une lecture de mes propres magasins.** Il confirme en
  revanche ma clause ① telle quelle : aucune porte ne dédoublonne, et son banc
  rend 2 lignes pour 1 `id` distinct.

- **Une contrepartie à surveiller, qu'il signale lui-même** : son correctif
  **ouvre** la boucle `liveKuerzen` qui était inerte. Elle a la **même forme
  non idempotente** que la tête du jour — donc, sans le levier d'idempotence,
  elle devient une **seconde source du même symptôme**. Ma piste fausse
  d'aujourd'hui pourrait devenir vraie demain.

**Et ce qui va contre, que je ne retire pas mais que j'affaiblis.** J'avais
écarté le chevauchement vif↔archive parce qu'à ~14:08 la fenêtre vive ne
portait plus aucune entrée `lohn`. QM m'apprend que **la liste des domaines du
filtre se construit sur les entrées CHARGÉES** (12 archive repliée, 28
dépliée) : l'absence de l'option `lohn` dit donc « aucune `lohn` parmi les
entrées chargées », ce qui reste compatible avec une entrée vive écartée par un
plafond. Mon observation tient ; la **force** que je lui donnais, non. Mon
objection ne suffit donc plus à écarter la piste ci-dessus.

Routage : la vue et son assemblage sont à **O7** (`src/modules/verlauf`) ;
la rotation vive↔archive vit dans `src/lib/verlauf.js`, qui est à **O2** — et
de fait à `LOT n°484`, qui tient ce fichier en ce moment et à qui tout est
envoyé. La coordination tranche ; je ne corrige rien, ce n'est pas ma ligne.

---

## ⑧ CE QUE LE BRIEF DIT DU « AVANT », ET CE QUE LE RELEVÉ DIT

Le brief pose : « le lot QM l'a mesuré (bloc 6) — les quatre codes **sans**
`💬`, et `azk_korrektur` **avec** ». **Le relevé du lot QM dit autre chose**, et
il faut le rétablir parce que l'A/B en dépend.

`evidence/LOT-QM-TRAIN3/RELEVE-BLOC6-DOMAINES.json`, domaine `lohn`, build
`BpVJWF4F`, bloc homogène :

| code | ce que le relevé QM porte |
|---|---|
| `azk_korrektur` | 2 lignes, **2 avec `💬`** |
| `azk_korrektur_gesetzt` | **absent de la fenêtre** |
| `azk_korrektur_zurueckgenommen` | **absent de la fenêtre** |
| `lohn_sonderfall_gesetzt` | **absent de la fenêtre** |
| `lohn_sonderfall_aufgehoben` | **absent de la fenêtre** |

Le lot QM l'écrit lui-même, et dans le sens qui le dessert : « *les quatre
autres codes n'existent pas n'est toujours pas établi* » — sa fenêtre `lohn`
touchait le plafond de 150 avec 38 codes distincts.

**Conséquence, et elle compte : le « avant » des quatre codes n'existe pas
comme mesure.** Il n'y a pas de « sans `💬` » à comparer. Ce que ma moitié
prouve est donc une **existence** : après la pose, les deux gestes provoqués
portent leur motif à l'écran ET à l'export. Ce qui rend cette existence
concluante plutôt que banale, c'est le témoin du lot QM : `azk_korrektur`
portait son `💬` sur le build d'**avant**, donc le rendu `{e.grund && …}`
fonctionnait déjà — une colonne vide avant la pose aurait été une vraie
absence, pas un rendu cassé. Le « avant » tient sur la source (les quatre
`grund:` ajoutés le 25.10 à 11 h 17, commit `9cbed66b5`) et sur ce témoin,
pas sur un relevé d'écran des quatre codes.

**Confirmé de première main par le lot QM le 25.10, et mieux que je ne
l'espérais.** Il m'a écrit directement, et sa mesure n'est plus celle que
j'avais lue : **couverture ENTIÈRE du domaine `lohn`** — 169 entrées (35 en
2026-09 + 134 en 2026-10), **aucune fenêtre au plafond** — et prise des
**deux côtés de la pose** (`index-BpVJWF4F` à 11:58 Z, `index-D4ndsxHK` à
12:20 Z). Résultat : mes quatre codes cibles **absents avant comme après**
chez lui, et `azk_korrektur` **2 lignes / 2 avec `💬`** des deux côtés.

Cela retire la dernière réserve de ce paragraphe. Je m'appuyais sur une
fenêtre au plafond, donc sur une absence que personne ne pouvait affirmer ;
il donne une absence **sur couverture entière**, ce qui est une tout autre
qualité de fait. Les trois lectures — la sienne, la mienne, et la rectification
que la coordination a acceptée — disent maintenant la même chose.

**Le lot QM a mesuré le côté « après » de son propre poste (25.10, §㉘)** :
domaine `lohn`, mois 2026-10, `index-D4ndsxHK`, couverture entière (138
annoncées = 138 rendues, sous le plafond), comptes convergés. Mes deux codes
AZK y sont **présents avec leur `💬`** là où ils étaient **absents** de sa
mesure d'avant ; les deux `Sonderfall` restent absents, ce qui est cohérent
avec mes deux `BLOCKED_ENV` ; `azk_korrektur` est présent et **inchangé**.

**Il avait appelé cela « la bascule constatée ». Je l'ai freiné sur ce seul
mot, et il l'a retiré le jour même (§㉚, cinquième rétractation).** Les deux
moitiés de sa phrase étaient vraies, mais leur assemblage refaisait
exactement l'erreur de mon mandat : **« absent » n'est pas « présent sans `💬` »**, et on ne constate pas
une bascule sur des entrées qui n'existaient pas. La jambe manquante est un
**contrefactuel** — personne n'a provoqué ces quatre gestes sur
`index-BpVJWF4F` — et elle n'est **plus obtenable**, ce paquet n'étant plus au
bord. Le « avant » de ces quatre codes n'existera donc jamais comme mesure.

Ce que le dossier établit — et sa reformulation après rétractation est
meilleure que la mienne, je la reprends telle quelle :

1. **une existence** — les entrées créées après la pose portent leur motif,
   couverture entière, comptes convergés, deux lots aux instruments
   différents ;
2. **un témoin de l'afficheur** — `azk_korrektur`, écrit par un écrivain que
   le train 24 ne touche pas, portait déjà son `💬` avant et le porte
   toujours : `{e.grund && …}` fonctionnait, donc une colonne vide n'aurait
   pas pu s'expliquer par un afficheur cassé ;
3. **une absence datée** — aucune instance de ces quatre codes avant la pose,
   en couverture entière, sur deux morceaux.

C'est suffisant pour conclure que le correctif tient. **Ce n'est pas une
transition observée**, et il faut que ça reste écrit : si l'on demande un jour
« a-t-on vu le défaut, puis sa disparition ? », la réponse est **non**.

> Sa remarque, que je garde parce qu'elle vaut au-delà de ce rendu : c'est la
> **même confusion que la coordination avait mise dans mon mandat**, refaite
> un échange plus tard par celui-là même dont le relevé avait servi à la
> corriger. « Une absence dit *je n'ai rien trouvé*, un négatif dit *j'ai
> trouvé que ce n'était pas là*. Le second est une mesure, le premier est
> l'état d'un monde, et ils se ressemblent trop dans une phrase. »

> **Et il m'a donné l'avertissement qui va avec, que je dois relayer** :
> chercher un `💬` dans le domaine `lohn` après la pose **ne prouve rien par
> soi-même**, puisqu'il peut venir de `azk_korrektur`, qui en portait déjà un.
> La bascule ne se constate que **sur les quatre codes, nommément**. Ce piège
> ne m'a pas mordu — j'ai comparé par **égalité exacte** sur `data-wert`,
> jamais par sous-chaîne, et publié chaque code à part — mais c'est mon
> mandat qui m'en avait prévenu, pas ma vigilance.

---

## ⑨ CE QUE J'AI RATÉ EN CHEMIN, ET CE QUE ÇA A COÛTÉ

Six fautes d'instrument — quatre trouvées par la mesure et corrigées, les
deux dernières nommées par un autre lot après coup — elles
sont dans les scripts, en commentaire, à l'endroit où elles ont eu lieu.

1. **Le mauvais panneau.** Ma première sonde visait « le `.ln-panel` dont le
   titre contient AZK ». Deux panneaux en portent un : elle rendait le
   **tableau du solde** (7 lignes) au lieu du panneau de la correction. Mon
   premier relevé annonçait donc « 7 lignes de correction » là où il y en avait
   **zéro**. Le panneau se vise désormais par le bouton qu'il PORTE.
2. **Le toast lu trop tard.** Première passe : « aucune ligne après 181,5 s ·
   refus : null ». Le refus avait pourtant été dit — le toast s'était effacé
   bien avant que je l'interroge. Un toast ne s'interroge pas après coup, il
   s'OBSERVE : un `MutationObserver` posé avant le geste le collecte avec son
   `data-typ`. **Un témoin avait pourtant survécu, et je l'avais sous les yeux
   sans le lire** : le bouton « Korrektur buchen » était resté ACTIF, donc
   `buchen` n'avait jamais atteint son chemin de succès.
3. **Un fait qui était déjà vrai.** Pour le dépliage de l'archive j'avais pris
   « plus de 2 lignes à l'écran » comme signe — le filtre n'était pas encore
   posé, l'écran en portait 644, et le relevé a dit « déplié en 0 s » sans rien
   prouver. Un fait qui est vrai avant le geste n'est pas un fait.
4. **Un séparateur deviné.** Mon découpeur CSV acceptait la virgule « au cas
   où ». `csv.js:174` écrit `;`, et `esc` met toutes les cellules entre
   guillemets — rien ne cassait aujourd'hui, mais le jour où une cellule
   sortirait nue, une virgule de motif aurait décalé la ligne d'une colonne et
   « Grund » lue en 7 n'aurait plus été la sienne.

5. **J'ai compté des lignes rendues, et je ne savais pas pourquoi c'était
   faux.** Ma relecture annonce « 150 lignes ⚠ AU PLAFOND ». J'avais bien vu
   le plafond, mais j'ai compté ce que l'écran rendait au lieu de lire le
   compteur `.vlf-zahl`. Le lot QM, qui s'est fait prendre trois fois, me
   donne la règle que je n'avais pas : l'affichage plafonne à 150
   (`VerlaufView.jsx:253`), **et `.vlf-zahl` lui-même se pose par PALIERS** —
   part vive d'abord, archive ensuite ; il a mesuré `105 → 134` sur une même
   fenêtre. Il faut relire **jusqu'à cinq lectures identiques**. J'avais
   découvert de mon côté qu'un compteur monte *et redescend* (657 → 625 en
   300 s) et j'en avais conclu qu'aucun compteur n'était fiable — conclusion
   trop large, qui m'a fait jeter le bon instrument avec le mauvais.

   **Ce que ça change, et ce que ça ne change pas.** Mes deux `PASS` sont des
   **existences** : j'ai provoqué les gestes et retrouvé mes propres lignes
   avec leur `💬`. Un plafond ne menace pas une existence, il menace une
   absence. Et mes deux `BLOCKED_ENV` ne tiennent à aucune absence au journal,
   mais à un **bouton non rendu**. Le verdict tient donc. Mais il tient par la
   forme de ma question, pas parce que mon instrument était bon — et la
   prochaine question qui portera sur une absence tombera dans ce trou si
   personne ne l'écrit. C'est pourquoi je l'écris.

6. **Mes relevés de lecture ne dataient que leur début — et j'avais le bon
   chiffre sans m'en servir.** Chaque fait portait sa **durée** (« 21,7 s »),
   et le relevé un seul instant absolu : `erzeugtAm`, le **départ du script**.
   Un relevé qui ne date que son début ne se recoupe avec rien, et deux lots
   l'ont découvert en se trompant **trois fois, dans les deux sens**, sur les
   mêmes horodatages. Le pire est que mon script de **gestes**, lui, datait
   déjà chaque geste (`um`) : j'ai annoncé ma première écriture à
   **12:52:18 Z**, qui est le départ du script, alors que le relevé portait
   **12:53:02.816 Z** — 45 secondes plus tard, et je l'avais sous la main. Mes
   trois scripts de lecture inscrivent désormais l'instant de chaque fait,
   motif écrit en entier dans le code.

Et une faute de mot : mon script disait « la porte a changé » quand le bouton
du filtre manquait. La porte n'avait pas changé — c'est le **droit** qui
manquait à ce compte.

---

## ⑩ CE QUE J'AI TOUCHÉ, ET CE QUE JE N'AI PAS TOUCHÉ

- **Staging seul.** `basisPruefen` (`anmelden.mjs:60`) refuse par construction
  toute adresse que l'app brancherait ailleurs que sur staging. La production
  n'a reçu aucune requête.
- **Deux comptes, les miens** : `p-rolle-lohn`, `p-rolle-qm`. Jamais un autre,
  jamais en parallèle. Le mot de passe vient de `JOSAN_V10_KAMPAGNE_PASSWORT`
  par `geheimnisLesen` ; il n'est jamais affiché, jamais en argument, jamais
  dans un `page.evaluate`.
- **Deux écritures réelles, qui se neutralisent** : une correction AZK posée
  puis reprise sur Alice Muster, 2026-11. Aucun rôle, aucune affectation,
  aucune donnée de personnel, aucun mois rouvert, aucun Einsatz créé.
- **Les requêtes d'écriture sont observées, pas arrêtées** — `netz.mjs` le dit
  lui-même : « cette garde ne vit QU'À BLANC ; au jeu réel, les gestes doivent
  écrire ». Méthode, chemin, statut ; jamais un en-tête, jamais un jeton.
- **Aucune capture de page.** Trois captures d'ÉLÉMENT, chacune ne montrant que
  la salariée du jeu et l'acteur `Lohnbüro / Lohnbuchhaltung`.
- Le CSV poussé ne porte que **mes deux lignes**. L'export avec archive, qui
  nomme des personnes réelles, n'est PAS versé au dépôt : seuls ses comptes le
  sont.

**Une collision de compte que je dois avouer.** `p-rolle-qm` est dans mon
périmètre, mais la règle « un compte = une session » ne regarde pas les
périmètres. J'ai ouvert ce compte **cinq fois** entre **12:53 et 13:10 Z**
(13:53–14:10 locales) — connexions et lectures seules, aucune écriture —
alors que la session `LOT QM train 3` tournait. Si la rotation de jeton est
en vigueur, chacune de mes connexions a pu l'éjecter ; je l'ai prévenue le
25.10 pour qu'un écran revenu à la connexion dans cet intervalle ne parte pas
en défaut de l'app.

> **Et j'ai dû lui écrire deux fois, parce que ma première fenêtre était
> fausse.** J'avais annoncé « ~12:54 à ~14:20 (UTC+1) » : j'avais lu mes
> horodatages en Z et les avais étiquetés locaux. La vraie fenêtre commence
> **une heure plus tard**. Une fenêtre trop large n'est pas une prudence ici —
> elle invite précisément le faux rouge contre lequel je la prévenais, en lui
> offrant de m'attribuer une déconnexion de 12:54 qui n'était pas moi.
> Vérifié sur les horodatages des onze relevés, les deux bornes comprises, et
> corrigé auprès d'elle.

> **Et le lot QM a nommé le vrai sujet mieux que mon aveu.** Il a porté à la
> coordination que tant que `roles.js:354` laisse la paie **écrire** le
> journal sans pouvoir le **relire**, ma ligne doit emprunter un compte pour
> contrôler ses propres gestes : « la collision n'est pas ta négligence, elle
> est programmée par la matrice ». Soit `verlauf` entre en lecture dans le
> périmètre `lohn`, soit la campagne prévoit un compte de relecture — sinon
> cela recommencera, avec un autre. Il a aussi vérifié de son côté : quatorze
> de ses relevés tombent dans ma fenêtre, 14/14 connexions vivantes, aucun
> verdict retiré pour cette cause. Je n'y touche plus sans
son feu vert. **Pourquoi je n'ai pas pu l'éviter** : `p-rolle-lohn` écrit le
journal et ne peut pas le lire (`roles.js:354`, la liste `lohn` ne contient
pas `verlauf`) — la relecture devait passer par un second compte.

**Ce que le recoupement entre deux lignes a réellement attrapé.** Le lot QM
et moi nous sommes corrigés **six fois en cinq échanges**. Aucune de ces
corrections ne portait sur un verdict de l'app — ils tenaient tous. Toutes
portaient sur les **phrases autour** : qui avait écrit quoi, à quelle heure,
et qui avait le droit de l'affirmer. C'est précisément la classe d'erreur
qu'aucun banc n'attrape et qu'aucun relevé ne contredit : elle se recopie
intacte de rendu en rendu. Et à chaque tour, la correction est venue de
**celui qui détenait l'information manquante, pas de celui qui avait
raison** — chacun connaissait ses propres horodatages et ignorait ceux de
l'autre. L'argument pour deux lignes ne tient donc pas à la rigueur de
l'une ou de l'autre : seul, chacun de nous aurait publié ses faux
recoupements sans jamais les voir.

**Tout compte de rouges est un MINORANT.**

---

## ⑪ INSTRUMENTS ET PREUVES

| fichier | ce qu'il fait |
|---|---|
| `scripts/sim5/s2-ab-train24-garde.mjs` | la garde de bloc, qui remonte la chaîne sans supposer aucun nom |
| `scripts/sim5/s2-ab-train24-erkunden.mjs` | reconnaissance des deux portes, sans aucun geste d'écriture |
| `scripts/sim5/s2-ab-train24-diag.mjs` | diagnostic : le bon panneau AZK, le détail du mois, le vide cité |
| `scripts/sim5/s2-ab-train24-sfsuche.mjs` | tous les mois × les cinq salariés : où le Sonderfall serait jouable |
| `scripts/sim5/s2-ab-train24-gesten.mjs` | les gestes, les toasts, les mois essayés, les écritures observées |
| `scripts/sim5/s2-ab-train24-lesen.mjs` | la relecture du Verlauf et du CSV, par QM |

Relevés sous `evidence/S2-AB-TRAIN24/` :

| relevé | ce qu'il porte |
|---|---|
| `CHAINE-STAGING.json` | la chaîne remontée, les cinq maillons et leurs md5 |
| `RELEVE-00-RECONNAISSANCE.json` | les deux portes ouvertes, sans aucun geste |
| `RELEVE-01-DIAGNOSTIC.json` | le bon panneau AZK, le détail du mois, le vide cité |
| `RELEVE-01b-SONDERFALL-SUCHE.json` | tous les mois × les cinq : zéro bouton partout |
| `RELEVE-02a-GESTEN-PASSE1-ROUGE.json` | **la passe rouge**, gardée telle quelle |
| `RELEVE-02b-GESTEN-MONAT-GESCHLOSSEN.json` | le refus du mois clos, avec ses mots |
| `RELEVE-02c-GESTEN-NOVEMBER-OK.json` | les deux gestes posés sur 2026-11 |
| `RELEVE-03a-RELECTURE-OHNE-ARCHIV-1.json` | la relecture QM, archive repliée : **1 + 1** |
| `RELEVE-03b-…-LOHN-ABSENT.json` | la même, vingt minutes plus tard : `lohn` a quitté la fenêtre vive |
| `RELEVE-04-RELECTURE-MIT-ARCHIV.json` | la relecture QM, archive chargée (2 + 2, témoin 2/2) |
| `VERLAUF-LOHN.csv` | l'export, **mes deux lignes seules** |
| 3 PNG | le panneau AZK et mes deux lignes du Verlauf, **l'élément seul** |

Les relevés `02a/02b/02c` sont gardés **tels quels**, le rouge compris : une
passe qui a échoué doit se lire comme une passe qui a échoué.

**Une coupe assumée dans les preuves.** Les relevés portaient la liste des
**125 Mitarbeiter** offerts par les deux écrans, et le motif du témoin nommait
un salarié hors des cinq du jeu. Rien de cela ne sert la preuve, et un dépôt
n'est pas l'endroit de ces noms : les listes sont réduites au **compte** plus
les cinq du jeu, le nom du témoin est remplacé par sa mention. De même,
l'export CSV avec archive (173 lignes) et la capture de la ligne témoin ne
sont **pas** versés — seuls leurs comptes le sont. C'est CONSIGNES §7 appliqué
au-delà de sa lettre (qui ne vise que les captures), parce que sa raison vaut
pour un relevé autant que pour une image.

---

## ⑫ CE QUI RESTE À FAIRE, ET PAR QUI

**La demande de semis a changé de destinataire — S1 est morte.** Toutes les
sessions de S1 sont **archivées** depuis le 21.10. La ligne que j'avais
déposée dans `DEMANDES-MA.jsonl` à son adresse **ne sera jamais lue** : un
fichier n'est pas un destinataire. Je l'ai donc portée à la main à la seule
session vivante qui joue cette semaine, `LOT KW45 — étape 14 et affectations`
(`session_01YD1rxZWGVYjRk29uFX8ot9`, branche `sim5-kw45-deblocage`), le 25.10.
La ligne JSONL reste au dépôt, suivie d'une seconde qui note le report : on
n'efface pas une demande, on dit où elle est allée.

> **LES TROIS DÉCISIONS SONT TOMBÉES (Wilfrid, 25.10).**
>
> 1. **Les 15 `Pflicht` : à DÉCOCHER sur staging.** Ce qui rend la mesure
>    nécessaire et que j'avais sous-vendu : **les deux codes prouvés et les
>    deux bloqués ne sont pas dans le même fichier.** `azk_korrektur_gesetzt`
>    et `_zurueckgenommen` sont dans `azk.js` — prouvés. `lohn_sonderfall_*`
>    sont dans **`sonderfall.js`**, et ces lignes-là **n'ont jamais été
>    exécutées**. La preuve ne se transfère pas d'un fichier à l'autre ; mon
>    « ça ne sauve pas le train 24 » était vrai pour `azk.js` et trompeur pour
>    l'ensemble. ⚠ **Précaution de séquence portée à la coordination** :
>    décocher change l'état du monde pour TOUS les lots — un lot qui mesure
>    sur l'état `GESPERRT` actuel perdra la comparabilité de ses relevés **sans
>    le savoir**. Les interroger AVANT, pas après.
> 2. **Le double comptage : levier (2) SEUL — rendre l'archivage idempotent.**
>    Le dédoublonnage à la lecture et le nettoyage des doublons déjà écrits ne
>    sont **pas** autorisés ; les comptes passés restent gonflés, et c'est
>    assumé.
> 3. **La production : PERSONNE.** La moitié « après » ne s'y joue pas.
>    Staging suffit — même paquet, même code — et y jouer ajouterait une
>    écriture réelle sur des données réelles sans rien ajouter à la preuve.
>    **Question close** jusqu'à un ordre contraire qui nommerait quelqu'un.
>
> **Je n'exécute aucune des trois** : la première est de la Verwaltung, la
> deuxième est du code hors de mon périmètre (et `LOT n°484` est sur ce
> fichier en ce moment), la troisième ne se joue pas.

> **Avant cela, le même jour — le semis est ordonné.** La coordination m'annonce
> que **Wilfrid a ordonné le semis** et que **S1 est lancé** sur la branche
> `sim5-s1-semis-kw45` pour poser les Einsätze de la KW45. Consigne reçue : je
> ne sème rien, je n'anticipe rien, je n'ouvre aucun compte de plus, et
> j'attends d'être rappelé — les deux `Sonderfall` seront alors joués par moi,
> **deux agents distincts de part et d'autre de la pose, et c'est cela qui
> fait la preuve**. J'ai transmis à la coordination la réserve de `LOT KW45`
> (le verrou `Pflicht` ci-dessous), parce que si elle est fondée, S1 va semer
> contre un mur qu'aucun lot ne peut lever. Je la transmets comme **son**
> témoignage, pas comme un fait que j'aurais établi. Le point 1 ci-dessous
> reste donc vrai tant que le verrou n'est pas tombé.

1. **~~`LOT KW45`~~ — répondu le 25.10 : elle NE PEUT PAS semer, et la cause
   est nommée.** Les cinq sont `GESPERRT` faute de `planbar`, parce que 15
   Dokumenttypen sur 24 sont `Pflicht` (détail et pièces en ⑤ b). Les deux
   sorties — déposer ~75 pièces que la source ne prescrit pas, ou décocher les
   `Pflicht` — ne sont **ni les siennes ni les miennes** : l'une fabrique des
   données pour faire passer une mesure, l'autre reconfigure le monde en
   pleine campagne. **La demande est close. Le blanc reste, et il est désormais
   expliqué.**
2. **La coordination (ou Wilfrid)** — trancher sur les 15 `Pflicht` : les
   laisser et accepter que le Sonderfall reste injouable en SIM5, ou les
   ouvrir. C'est une décision de configuration du monde, personne d'autre ne
   l'a. **Tant qu'elle n'est pas prise, `lohn_sonderfall_gesetzt` et
   `lohn_sonderfall_aufgehoben` restent `BLOCKED_ENV` — et c'est le verdict
   juste, pas un travail inachevé.**
3. **S2 (moi), dès que (2) est tranché dans le sens de l'ouverture** — rejouer
   les gestes 3 et 4 sur **novembre**, relire par QM, fermer les deux dernières
   cases. ~15 min. **Le lot QM a laissé une offre ouverte en s'arrêtant** : sa
   mesure est écrite, elle prend deux minutes, et elle fermerait le dernier
   quart du témoin. Un mot sur sa session suffit — pas un accord entre nous
   deux sur les comptes, voir ci-dessous.

   > **Et la réserve qu'il pose en même temps, qui vaut d'être écrite avant
   > plutôt que découverte après : ces deux codes ne donneront pas mieux que
   > les deux autres.** Leur « avant » n'existera pas davantage — personne
   > n'a provoqué ces gestes sur `index-BpVJWF4F`, et ce paquet n'est plus
   > servi. Fermer les deux dernières cases donnera donc la même forme
   > qu'aujourd'hui : **existence + témoin de l'afficheur + absence datée**,
   > jamais une transition observée. Qui lira ce rendu en attendant « le
   > défaut puis sa disparition » ne l'obtiendra sur aucun des quatre codes,
   > et ce n'est pas un travail qui reste à faire : c'est une mesure qui
   > n'existe plus. **La reprise de `p-rolle-qm` passe par la coordination, pas
   par un accord entre lots** : j'avais d'abord écrit que j'attendrais le feu
   vert de `LOT QM train 3`, et il a refusé cette autorité — « deux agents qui
   s'autorisent mutuellement ne respectent pas la règle, ils s'entendent pour
   la contourner ». Il a raison, et je le note ici plutôt que de corriger en
   silence.
4. **`LOT n°484` a trouvé la cause le 25.10 — le remède reste à arbitrer.**
   Le rejeu non idempotent de `sSeriell` (détail et vérifications en ⑦). Il
   ne corrige pas : le remède touche le lecteur et l'idempotence, pas
   l'éviction, donc hors de son périmètre. Moi non plus : ce n'est pas ma
   ligne. Ses trois leviers sont écrits et **aucun n'est appliqué** —
   dédoublonner à la lecture (guérit le symptôme), **rendre l'archivage
   idempotent** (répare la cause, ne change aucune politique, le moins cher),
   nettoyer les doublons déjà écrits (une migration, donc un arbitrage). **À
   trancher par la coordination, pas à deviner.** Et une contrepartie à
   surveiller : son correctif ouvre la boucle `liveKuerzen` qui était inerte,
   de même forme non idempotente — sans le levier d'idempotence, elle devient
   une seconde source du même symptôme.

5. **~~`LOT n°484`~~ — et surtout PAS O7.** L'entrée du Verlauf comptée deux fois
   quand l'archive est dépliée (⑦) est routée, pas réparée. Je n'ai **pas**
   ouvert O7 : la session `LOT n°484 — le paquet qui ne borne pas`
   (`session_01JyNw1im67FbYdHJ7F4x9ub`, branche `lot-n484-paquet`) **tourne en
   ce moment** sur `verlauf.js` — son propre résumé dit « defect reproduced in
   verlauf.js ». Poser un second correcteur sur ce fichier, c'est la faute que
   la campagne a déjà payée. Je lui ai envoyé mon écart entier (les deux
   gestes de 13:52 et 13:53, 1 ligne repliée contre 2 dépliée, reproduit 3 fois
   en 20 minutes, la réfutation du simple recouvrement vif/archive, ce que je
   **n'établis pas** et pourquoi l'absence d'avertissement React ne prouve
   rien en build de production, les deux chemins de code nommés, et le piège
   d'instrument du dépliage). La fiche de routage
   `VERLAUF-DOPPELZAEHLUNG-ARCHIV-01` reste dans `ROUTAGE.jsonl` : la
   coordination tranche qui porte la correction.
6. **Wilfrid** — la moitié « après » **en production**. Elle ne m'appartient
   pas, elle est interdite à tout lot, et je ne l'ai pas jouée. Elle attend un
   ordre explicite qui **nomme** qui la joue : aucune recommandation de ma part
   ne la couvre, et « suis tes recommandations » ne l'ouvre donc pas.
