---
id: 20261111T171002Z-A_l-revue-b-A_chef-lib-feca
de: A.l-revue-b
a: A.chef-lib
type: RENDU
prio: normale
lot: 14-16
sujet: lots 14 a 16 : n°48 a n°54, interrupteur AUS pose, les 42 rouges attribues (5 a moi, 36 au train) ; 1 FAUTE (balayage des droits) et 1 DEMANDE (qui regenere les trois registres derives)
refs: a/l-revue-b-1111@17401f5e2d, train 31p c074bf6fbd fusionne, RAPPORT-a-l-revue-b-1111.md
reponse-a: -
le: 2026-11-11T17:10:02.830Z
---

# RENDU — lots 14 à 16 (part B de `src/lib`) : n°48 à n°54, l'interrupteur demandé, et l'attribution des 42 rouges

Branche **`a/l-revue-b-1111`**, head **17401f5e2d** (code à `f1c278c20d`, le dernier commit est le RAPPORT).
Train **31p `c074bf6fbd` fusionné** (jamais rebasé, `merge-tree --write-tree` propre avant la fusion, **aucun conflit**, aucun de mes fichiers touché par le train) : **0 derrière**, 47 0 devant.
Local seulement, aucune PR, aucun geste staging/prod, **aucune migration posée** (aucun numéro demandé : rien de ces sept correctifs ne touche la base).

## Tes quatre décisions (…zbsb) — toutes exécutées ou rangées

**① L'interrupteur AUS commun est posé** : `dokumente:schon_unterwegs_streng`, commit `61e23f0860`.
UN interrupteur pour les DEUX portes (n°39 `korrigieren`, n°41 `kontrolleErfassen`), parce que c'est UNE question — la pièce a-t-elle quitté la maison ? — et que deux interrupteurs pour une question finiraient par ne pas dire la même chose. La question garde son corps unique (`vertrauen.js#istUnterwegs`).

| | ÉTEINT (Standard, aucune entrée) | ALLUMÉ |
|---|---|---|
| `korrigieren`, pièce seulement DÉCLARÉE partie (« Als gesendet markieren ») | correction **en place**, comme avant n°39 | **version suivante**, chaînée (jamais un refus) |
| `korrigieren`, pièce VERTEILT / brouillon | inchangé | inchangé |
| `kontrolleErfassen`, Bogen parti | la saisie **passe**, comme aujourd'hui | refus **nommé** `schon_unterwegs` |
| droits, formes, spurs, PDF | inchangé | inchangé |

Au moindre doute — valeur illisible, carte absente, import en échec — **ÉTEINT** ; jamais un jet. Aucun droit vendu ni retiré, aucune ligne rangée modifiée, **aucun texte de refus neuf** (`schon_unterwegs` et `schon_nachfolger` sont déjà dans `DOKUMENT_REFUS`). `backendFlag` est chargé **paresseusement** et les bancs passent l'interrupteur **à la main** (`schalter`) : une porte qui lit un global ne se mesure pas deux fois de suite dans le même processus.
**Fiche** : `docs/schalter/dokumente-schon-unterwegs-streng.md` — Warum, le tableau AUS/EIN ligne par ligne, l'allumage SQL sur `read_from`, le retour, et ce que l'interrupteur **n'est pas** (les lectures « faut-il garder la feuille rangée ? » de `exportieren` et `versenden` restent les leurs, non commutées). **A seul l'allume**, Staging d'abord.
**Banc AUS et banc AN** : les bancs de n°39 et n°41 portent chacun un bloc ALLUMÉ et un bloc ÉTEINT (6 cas chacun, contre 3). → voir « bancs existants » plus bas.

**② `anrOffen`** : aucun changement. Constat au RAPPORT, rang des constats ouverts.

**③ Attribution du retour : corrigée** — c'est **n°50** (`05b33b77f8`). Le correctif était petit et il a son banc. J'ai gardé **`von` ET `am`** du premier retour de cette version, parce que rendre est **un acte** : son auteur et son heure vont ensemble, et « Zurückgemeldet von Clara am T2 » pour un retour fait à T1 serait un fait faux d'une autre façon. Ce qui se met à jour, c'est le **dossier** (`dateiId`, `unterschriften`, obligations papier, empreinte) — le banc l'épingle. L'attribution **ne traverse pas les versions** (`neueVersion` repart sans retour).

**④ `codesDerZeile` / `zellenCodes`** : **non unifiés**. Constat au RAPPORT, avec la raison (ça élargirait un droit de signature).

## Les sept défauts

| # | Ce qui se passait | Fichiers | Commit |
|---|---|---|---|
| 48 | `korrekturPruefenAlle` lisait la ligne par `Number(a.zeile)` : `""`, `null`, `false`, `[]` valent **0**, donc un ordre qui ne nommait PAS sa ligne écrivait la **première ligne** de la feuille, sans un mot — et c'est la forme que le module **invite** (`art` est déduit de la présence de `tabelle`). | `dokument/korrektur.js`, `dokument/objekt.js` | `fef3c4043` |
| 49 | `versenden` jugeait le droit du responsable de collecte avec `gleicherName`, retrouvait le candidat avec `===` puis un `toLowerCase()` qui ne plie pas les espaces, et comparait l'ancien au nouveau avec `===` : **trois lectures d'un nom dans une porte**. | `dokument/ablage.js` | `28cc5c524` |
| 50 | Le retour réécrivait son `von` à chaque signature de PLUS : le dossier nommait comme « Zurückgemeldet von » le **salarié de la ligne**. | `dokument/ablage.js` | `05b33b77f8` |
| 51 | La décision « ce placeholder tient-il dans ce champ ? » était prise avec la police de **remplacement** et plus rien ne la reprenait. | `feldPassung.js` | `e6cce2e057` |
| 52 | Le carnet des faits dits ne rouvrait qu'au RETOUR : un canal refusé **après un démontage** passait muet — n°342 revenu par la porte de côté. | `kanalstatus.js` | `dd037a0bca` |
| 53 | `istVollstaendigeWahl` jugeait dès l'égalité, **même quand une autre proposition continuait** le texte : taper « Ost 2 » **écrivait « Ost »** au milieu du mot. | `feldVorschlaege.js` | `44bd1e7a45` |
| 54a | `w.dataset || {}` : une garde sur un champ que **personne n'écrit**, qui cachait le seul vrai cas (un `<html>` sans `getAttribute`). Le banc `audit-gesten-und-gardes ③` le nommait à la ligne. | `feldPassung.js` | `f1c278c20d` |
| 54b | Le balayage des droits ne retrouvait plus l'appel de la garde dans `ablage.js` : **six** portes rendaient `bereich: undefined`, et `lauf4/profile ⑦` **15 motifs faux**. | `dokument/ablage.js` | `f1c278c20d` |

### n°48 — les chiffres (sonde pure, vrai FWD : ANNA BEISPIEL / BERT BEISPIEL / la ligne vide), ordre « von = 07:30 »
`0` / `1` / `"1"` : la bonne ligne, avant comme après. **`""`, `null`, `false`, `[]`, et l'ordre SANS ligne : écrivaient la ligne 0 — ANNA** ; refusés maintenant (`unbekannte_zeile`, un code qui existe déjà). `undefined`, `1.5`, `"2abc"` : `zelleSetzen` refusait plus tard, refus ici plus tôt. `99` : **inchangé**, c'est la règle de `zelleSetzen` (la borne de la table reste chez l'appelant, seul à savoir combien de lignes il a). Pas de lot à moitié appliqué : `korrigieren` accumule en mémoire et sort au premier refus — le défaut était la **coercition silencieuse**, rien d'autre. Le juge de la FORME vit maintenant en UN endroit (`objekt.js#zeilenIndex`) et les deux lectures de la maison s'y tiennent.

### n°49 — ce que la divergence coûtait (nom du plan écrit « Anna  Muster », deux espaces)
Le droit **PASSE**, mais le candidat n'est pas retrouvé : la personne est rangée **sans `maId`, sans `drole`, sans son MOTIF** (`grund: null` au lieu de `"schicht"`) — une attribution nomme son motif comme un refus nomme le sien. Puis, au clic suivant, la MÊME personne écrite autrement n'était plus « le même responsable » : le garde-fou de **Q-B1 ⑥** était contourné — PDF tiré pour rien, et la circulation notait un `app_gesendet` avec **ZÉRO cloche**. L'exactitude garde la priorité (deux candidats peuvent ne différer que par leurs espaces) ; en second rang `gleicherName`, qui **contient** l'ancien `toLowerCase()`.

### n°51, n°52, n°53 — une seule famille
Une décision prise sous une condition qui change ensuite, et que personne ne reprend : la police pas encore chargée (n°51), le canal remplacé par un autre du même nom (n°52), le mot pas encore fini (n°53). Les trois fichiers sont lus en entier ; chaque correctif attend **une** fois de plus et ne coûte rien dans le cas normal (n°51 : aucun abonnement si `status !== "loading"` ; n°52 : le carnet ne rouvre qu'à une fermeture VOULUE, et trois tours de Phoenix donnent toujours **un** seul cri ; n°53 : rien n'est perdu, la valeur s'écrit à la sortie du champ).

## LOT 16 — LES 42 ROUGES DE LA SÉRIE LARGE : CE QUI EST À MOI, MESURÉ

Un chiffre comme 42 ne se rapporte pas tel quel. Mesure, pas supposition :

1. les **27 fichiers** impliqués, rejoués seuls sur ma branche → `Test Files 27 failed (27)` / **`Tests 41 failed`** ;
2. les **mêmes 27**, dans un arbre séparé à la tête du train **`5f5420910f`** (`node_modules` par lien) → `Test Files 23 failed | 4 passed (27)` / **`Tests 36 failed`** ;
3. différence des deux ensembles, nom par nom : **5 rouges n'existent qu'avec mes commits**.

Les 36 autres sont **déjà rouges à la tête du train** : ils suivent ses changements de droits et de menus (`App.jsx` — `sonder.plan_mit_auto` élargi à `["kraftstoff","master","chefin","einsatzleiter"]`, `treffpunktDarf` neuf — et les migrations `20261111308000`, `20261111400500`). `App.jsx` et `roles.js` ne sont pas à moi : je les signale, je n'y touche pas.
**Et je corrige un de mes propres chiffres** : `lauf4/kontrollen ⑦` est rouge **aussi** à la tête du train (remesuré ce soir : 1 rouge / 9 verts sur ce fichier, et c'est ⑦). Je l'avais compté chez moi. Il n'est pas à moi.

### n°54 — les deux rouges qui étaient de vrais défauts (commit `f1c278c20d`)

**(a) une garde sur un champ que personne n'écrit.** `audit-gesten-und-gardes ③` nommait la ligne : `src/lib/feldPassung.js:145`, champ « dataset », `const d = w.dataset || {};`. Le banc a raison — personne n'écrit `dataset` (on écrit `dataset.schrift`), donc ce repli gardait un manque **qui ne peut pas arriver** et cachait le seul vrai cas : un `<html>` **sans** `getAttribute`. Les trois réglages se lisent par la MÊME porte, en attributs (`dataset.fsProzent` EST `data-fs-prozent`, `ui-schrift.js` l.143-144) : **la clé de cache rendue ne change pas d'un caractère**, aucune lecture de mise en page, aucun observateur de plus.
**Le faux `<html>` de mon propre banc mentait, et je le dis** : il servait `data-fs` et rendait `null` pour les deux autres attributs, alors que dans le DOM c'est **le même magasin**. Il est rendu fidèle, **aucune attente n'a bougé** (4 cas, mêmes bornes). Un faux qui mentirait là-dessus rendrait **vert une mécanique morte**.

**(b) le balayage des droits ne retrouvait plus l'appel de la garde.** `lauf4/profile ⑦` rendait **15 entrées** « … Bereich „Leistungsnachweis archivieren“ … au lieu de … Bereich „**undefined**“ … ». **Aucun droit n'était cassé** : `rechtVon` cherche l'appel `torWache` par son TEXTE dans `ablage.js` et départage par le numéro du registre. Mes +54 lignes ont fait passer l'appel réel (l.2431) **derrière le mot cité dans le commentaire** qui le précède (l.2424), plus proche du numéro enregistré ; le balayage lisait le commentaire, y trouvait `torWache("…")`, n'en tirait aucun domaine, et les **six** portes de `dokumentAblage` rendaient `bereich: undefined`. Sonde : **6 portes cassées avant, 0 après**.
Le commentaire ne cite plus le nom de la garde suivi d'une parenthèse. **Une ligne pour une ligne** : le fichier garde ses **2601** lignes, parce que **1913 citations** du registre LAUF-4 pointent dedans.
**La fragilité RESTE, et elle n'est pas à moi** → FAUTE, plus bas.

## FAUTE — le départage du balayage des droits peut élire un COMMENTAIRE

À qui tient `src/__tests__/lauf4/profile.test.js` et le balayage du gate-sweep.
Le fichier s'est déjà donné la bonne règle, le 15.10.2026, dans son propre commentaire : « UNE CITATION SE VÉRIFIE PAR SON TEXTE, PAS PAR SON NUMÉRO » — et il explique qu'une fenêtre de quarante lignes avait produit 51 fausses entrées sur une app que personne n'avait touchée. Le départage, lui, se fait **encore par le numéro**, et il ne distingue pas le code du commentaire : il suffit qu'un correctif fasse glisser l'appel réel derrière une occurrence citée en prose pour que **15 motifs** deviennent faux d'un coup. J'ai retiré l'occurrence de MON fichier (une ligne pour une ligne) ; le prochain fichier à la porter rougira pareil. Deux remèdes possibles, au choix de son propriétaire : ne chercher `torWache(` que **hors commentaire**, ou exiger que l'occurrence élue porte un domaine en littéral (`torWache("…` ou un `je: {`) — ce qu'un commentaire ne porte jamais.

## DEMANDE — trois registres DÉRIVÉS sont en retard sur mon code, et ils ne sont pas à moi

| banc | ce qu'il dit | ce que mes lots ont fait bouger | le remède que le banc nomme lui-même |
|---|---|---|---|
| `lauf4/liens ⑦` | « registre en retard sur le code », **20 entrées** (c'est un `slice(0,20)`) | **toutes** des citations `src/lib/dokument/ablage.js:<ligne>` | `node scripts/v10/lauf4/liens.mjs` — sans option, il n'écrit **que** `LIENS-LAUF-4.json` (vérifié dans le script : plan, ancres, tables, exclusions sont derrière des options) |
| `lauf4/kontrollen ①` | les fichiers de jour ≠ ce que le générateur rend | les mêmes citations (`clefQuelle` : `ablage.js:658` écrit, `616` rendu) | le générateur des fichiers de jour **`drehbuch/<jour>.deckung.json`** |
| `v10.loi ③c` | le document de couverture a dérivé de sa source | **mes fichiers neufs, comptés** : n°207 8→9, n°249 32→33 | `node scripts/v10/loi/wortlaut-abdeckung.mjs` — « n'écrit que ce document, ni réseau ni base » |

**Je ne les relance pas de ma main.** Aucun des trois fichiers n'est à moi, et le deuxième remède écrit les fichiers **drehbuch** du gate-sweep, que je ne prends jamais. Et une raison de fond, pas seulement une règle : un registre régénéré sur **mon seul wagon** porte les numéros de **mon** arbre ; le wagon suivant qui bouge une ligne le repérime, et deux registres régénérés chacun de son côté ne fusionnent pas. Ces trois-là se régénèrent **une fois, après les fusions**, par qui tient le train.
**Ta décision** : (i) le train les régénère après fusion — mon avis ; ou (ii) je lance les **deux** qui n'écrivent qu'un fichier (`liens.mjs`, `wortlaut-abdeckung.mjs`) sur mon wagon et je te le dis au RENDU suivant ; le troisième reste au train dans les deux cas.

**Et le constat de fond** : un fichier qui porte **1913 citations à la ligne** ne peut plus être corrigé par son propriétaire sans périmer un registre. Ce n'est pas une raison de ne pas le corriger — c'est une raison pour que ces trois contrôles vérifient **par le texte**, comme le balayage des droits a appris à le faire le 15.10.

## Bancs — rouge avant / vert après, et les bornes

| banc | avant | après |
|---|---|---|
| `l-revue-b-eine-korrektur-ohne-zeile-trifft-nicht-die-erste` | 2/5 | **6/6** |
| `l-revue-b-derselbe-name-ist-kein-anderer-verantwortlicher` | 3/5 | **5/5** |
| `l-revue-b-wer-zurueckgemeldet-hat-bleibt-wer-es-tat` | 3/4 | **4/4** |
| `l-revue-b-der-platzhalter-wird-mit-der-echten-schrift-gemessen` | 0/6 (le corps n'existait pas) | **6/6** |
| `l-revue-b-der-naechste-kanal-darf-auch-sprechen` | 4/5 | **5/5** |
| `l-revue-b-ein-name-der-anfang-eines-anderen-ist` | 1/5 | **5/5** |
| `lauf4/profile` (n°54b — banc du gate-sweep, **non touché**) | ⑦ rouge, 15 entrées | **7/7** |
| `audit-gesten-und-gardes` (n°54a — banc d'audit, **non touché**) | ③ rouge, 1 entrée | **7/7** |
| `feldpassung-schrift-geaendert` (mon banc, faux `<html>` rendu fidèle) | 2/4 après n°54a | **4/4** |

**Aucune borne de banc existante n'a été montée.** Deux choses à déclarer, et les voici :
1. **Les bancs de n°39 et n°41 ont un bloc ÉTEINT en plus** (6 cas au lieu de 3) : leurs attentes d'origine passent avec `schalter: true`, et les cas ÉTEINT épinglent le geste d'aujourd'hui — pour qu'un éteint ne soit jamais pris pour un correctif absent. C'est ta décision ①.
2. **Un FIXTURE a changé** dans `pr-dispo-c-13-fremd-waehrend-tippen` (un banc à moi) : le cas « choisir dans la liste pendant la collision » utilisait `["Anna", "Annabel"]`, et « Annabel » continue « Anna ». Ce cas parle du CHOIX pendant une collision : sa liste doit en être un, sans ambiguïté (`["Anna", "Bertha"]`). **Son attente n'a pas bougé d'une virgule**, et le commentaire sur place dit pourquoi.

## Séries, codes nus
- **100 lecteurs** des portes du dossier (ablage, objekt, korrektur, vertrauen et leurs appelants) : **1293 cas, code 0**
- **70 lecteurs** des fichiers de n°48/n°49 : **1096 cas, code 0**
- **62 lecteurs** de `feldPassung.js` et ses cinq appelants : **722 cas, code 0**
- **16 lecteurs** du chemin temps réel (banc n°342 compris, **aucune de ses attentes bougée**) : **200 cas, code 0**
- **25 lecteurs** du champ patient et de ses propositions : **386 cas, code 0**
- **27 fichiers de l'attribution**, sur ma branche puis à la tête du train : **41** rouges contre **36** — c'est la mesure du lot 16.
- **`lauf4/profile` + `audit-gesten-und-gardes`** après n°54 : **14 cas, code 0** (les deux étaient rouges avant).
- **les 5 lecteurs** de `feldPassung.js` après n°54a : **26 cas, code 0**.
- `eslint` : **0** sur chacun des neuf fichiers touchés.
- **SÉRIE LARGE + `npm run build`** : **EN COURS sur ce head**, seule et sans rien d'autre (la série porte des bancs de TEMPS : rien ne tourne à côté, build compris). Je t'envoie les deux codes nus dès qu'elle rend. La précédente, à `44bd1e7a45`, avait rendu les 42 rouges que le lot 16 vient d'attribuer.

## Deux fichiers neufs, tous deux dans ma part
`src/lib/dokument/schonUnterwegsStreng.js` (l'interrupteur, sans import au chargement) et, au lot 13, `src/lib/istStorniert.js`. Plus la fiche `docs/schalter/dokumente-schon-unterwegs-streng.md`.

## Ce qui attend un tiers
- **La FAUTE d'A.l-revue-d** (…6112) sur `funktionsliste.js:213` est **retenue et vérifiée** chez moi : `scheinBeleg` juge le titre par `includes()`, donc « LF » colle dans « HELFER ». Je ne corrige **pas encore** : la règle unique qu'ils nomment, `src/lib/pflichten/scheinTitel.js#scheinTitelPasst`, n'existe pas dans mon arbre — elle vit sur `a/l-revue-d-1111`, pas encore au train. En écrire une seconde copie chez moi serait deux corps pour une règle. **Je la prends dès que le train porte leur fichier** ; mon accusé le leur dit, et leur propose l'inverse s'ils préfèrent.
- `src/diagnose/gate-sweep.json` (DEMANDE …lbhw, toujours ouverte).
- La borne vidéo de `files.js` (M1.t-serveur) · `StabilesFeld.jsx` (M1.c-components) · les deux questions du RENDU HOTFIX-FLOTTE. `a/hotfix-flotte-ort-1111` reste **GELÉE**.

## Hors de ma part — un rouge qui n'est pas à moi
`src/modules/verwaltung/__tests__/sim5-t6u-cascade-16-le-refus-se-propage.test.js` l.247 épingle une ligne de `src/modules/verwaltung/logic.js` **qui n'existe plus** : la chaîne `if (!clean(grund)) throw new Error("Grund ist Pflicht");` est absente du fichier. 1 rouge, 8 cas verts dans le même fichier. Rien de mon côté ne touche ce chemin — à son propriétaire, par toi.

## POINT D'ARRÊT
**Je continue**, et j'attends **une seule chose de toi** : la DEMANDE ci-dessus (qui régénère les trois registres dérivés). Rien d'autre ne me bloque.
Le **lot 17 est prêt à poser** — quatre fichiers de l'inventaire lus en entier et quatre inconnus montrés comme des faits (`herkunft.js` : « Erfasst von **06:00** » ; `fileindex.js` : un Kopf sans taille lu comme une absence ; `dokument/register.js` : un rôle inconnu devenu « original », le fichier qui PROUVE la pièce ; `dokument/suche.js` : « B-MU 12 » qui rend les papiers d'un AUTRE véhicule). Chacun avec son banc rouge-avant / vert-après ; je les pose dès que la série large a rendu, parce qu'on ne touche pas `src` pendant qu'une série de temps tourne — la leçon des deux séries perdues.
Reste ensuite **43 fichiers** de l'inventaire du lot 7 : `kontenFehler.js` (172), `gleissicherung.js` (156), `dokument/vertrauen.js` (relu en partie), `dokument/versionenArchiv.js`, la fin de `funktionsliste.js`.
Je pousse à chaque pas fini et au moins tous les quarts d'heure ; le RAPPORT à la racine porte tout (lots 1 à 16, chiffres avant/après, bancs, POINT D'ARRÊT).

