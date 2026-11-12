# LAUF 4 · Lot M6 — les ROUGES de la Seitenabdeckung, instruits

12.10.2026 · base `origin/v2-socle` (c8b34e8bd) · clause 546 : **le code d'aujourd'hui
fait foi, les mesures passées sont des pistes.**

Produits : `docs/AUTOPILOT/VT2609/LAUF-4/DECKUNG-ROT-M6.jsonl` (26 lignes) et le banc
`src/__tests__/lauf4/deckung-rot-pforten.test.js` (26 cas, tous verts).

---

## 1. Les chiffres d'AUJOURD'HUI

Registre : `src/diagnose/seiten-abdeckung.json`, écrit par `src/__tests__/seiten-abdeckung.test.js`,
`erzeugtAm` 08.10.2026 18 h 56. Recompté ligne par ligne, pas repris de l'en-tête :

| | registre (`summe`) | recompté sur `zeilen[]` |
|---|---|---|
| fonctions | 765 | 765 |
| PASS | 697 | 697 |
| FAIL | 15 | 15 |
| ausgelassen (497) | 11 | 11 |
| braucht Staging (500) | 42 | 42 |
| nicht gespielt | 0 | 0 |

**Identiques à ceux de la semaine dernière : le registre n'a pas bougé depuis le 08.10.**
191 pages, 469 fonctions du document d'Abbildung plus 296 des 52 écrans nés après lui,
couverture entière par ancre (`durchAnker: 765`, `durchWort: 0`).

## 2. Le tri

| classe | nombre |
|---|---|
| `defaut-app` | **2** |
| `defaut-instrument` | 7 |
| `manque-de-mesure` | 6 |
| `pas-un-defaut` | 11 (les exclusions) |

**Sur quinze rouges, deux seulement accusent l'app.** Treize accusent la mesure : sept
recettes périmées ou mal posées, six préconditions qui n'existent pas dans le monde joué.

## 3. Le premier constat n'est pas dans la liste : le registre confond deux choses

`seiten-abdeckung.test.js:248` et `:336` écrivent la même ligne :

```js
const result = bestanden.length ? "PASS" : (treffer.length ? "FAIL" : "nicht gespielt");
```

Toute fonction TOUCHÉE sans PASS devient FAIL. Or les recettes rendent trois verdicts, pas
deux : `PASS`, `FAIL` et **`BLOCKED`** (« la précondition n'existe pas, je n'ai rien mesuré »).
**Huit des quinze FAIL ont pour dernier verdict mesuré un BLOCKED** : U-ZE-03, U-ZE-08,
U-ZE-09, U-ZE-10, dokument-ansicht-r15, bl-r3, bl-r4, lnwb-r3. Le registre les présente
depuis des semaines comme des défauts de l'app alors qu'aucune mesure n'a eu lieu.

C'est exactement le risque que ce lot devait écarter avant le LAUF 4 : **un rouge
d'instrument fait accuser l'app à tort.** Tant que la troisième colonne n'existe pas, le
chiffre « 15 FAIL » n'est pas lisible.

## 4. Les quinze, une ligne chacune

| fonction | écran · profil | classe |
|---|---|---|
| U-ZE-02 La pastille, jamais le bouton | zeiterfassung · einsatzleiter | defaut-instrument |
| U-ZE-03 Tous présents, ce qui est sauté est nommé | zeiterfassung · einsatzleiter | manque-de-mesure |
| U-ZE-08 Vue sakra — son équipe, son jour | zeiterfassung · einsatzleiter | manque-de-mesure |
| U-ZE-09 Les trois vides ne se confondent pas | zeiterfassung · einsatzleiter | defaut-instrument |
| **U-ZE-10 La case et son passé** | zeiterfassung · einsatzleiter | **defaut-app** |
| r15 Sur un document figé | dokument-ansicht · einsatzleiter | manque-de-mesure |
| r19 Zone SAKRA, ouvrir la signature | dokument-ansicht · einsatzleiter | defaut-instrument |
| r20 Retour au manager grisé avant signature | dokument-ansicht · einsatzleiter | defaut-instrument |
| **bl-r2 Une pièce se joint, se relit et se retire** | bericht-leser · teamleiter | **defaut-app** |
| bl-r3 Une tâche garde son lien | bericht-leser · teamleiter | defaut-instrument |
| bl-r4 « Gelesen » est un accusé | bericht-leser · teamleiter | manque-de-mesure |
| lnwb-r3 Une signature gèle le contenu | lnw-bearbeiten · lnb | defaut-instrument |
| lnp-r7 Le radar de couverture | ln-postfach · lnb | defaut-instrument |
| dcz-r1 Confirmer une proposition | datencenter-zu-klaeren · master | manque-de-mesure |
| dcz-r2 Écarter exige un motif | datencenter-zu-klaeren · master | manque-de-mesure |

La preuve de chacune — fichier, ligne, et le cas de banc qui l'appuie — est dans le JSONL.

## 5. Les onze « laissées de côté » : la liste EST signée

`src/diagnose/seiten-abdeckung-ausgelassen.json` porte, pour chaque ancre, **qui, quand et
pourquoi** :

> « ok laisse ce qui ne peut pas se faire » — **le propriétaire, CEO, 08.10.2026**, après « fait tt
> selon ton vorschlag ca doit atteindre 100% ». Clause **497**.

Onze ancres, onze motifs écrits, **zéro exclusion muette** — et le banc le garde lui-même
(`seiten-abdeckung.test.js:570-582` : une ligne laissée sans clause, sans motif de plus de
dix signes, ou devenue PASS, fait rougir la suite).

J'ai rejoué chaque motif contre le code d'aujourd'hui : tous tiennent.
`inviteUserByEmail` est toujours là (`supabase/functions/admin-accounts/index.ts:169`), le
backfill supprime toujours zuweisungen et schichten (`supabase/functions/backfill/index.ts:266`,
`:292`), restauration et annulation rechargent toujours l'app (`DiagnoseView.jsx:722`, `755`,
`778`, `804`), le Werksreset vide toujours tout (`modules/demo/global.js:598`).

**Une seule imprécision**, qui ne change pas la conclusion : le motif du Werksreset dit
« recharge l'app ». C'est vrai de la restauration et de son annulation, pas du handler du
Werksreset lui-même, qui ne recharge pas. Ce qui le rend injouable est autre chose, et c'est
plus fort : il vide `KOMPLETT_LEEREN` en entier.

Sept des onze tombent d'ailleurs sur **une seule cause** (un courriel réel, porte
`admin-accounts`) : le jour où un bac à sable de courriels existera, sept fonctions
redeviendront jouables d'un coup.

## 6. Les défauts d'app, par gravité — **les deux premiers sont réparés**

> **12.10.2026, même jour** — le propriétaire : « répare les deux défauts d'app ». C'est fait, et
> chaque réparation a son garde au banc. Les deux sections ci-dessous gardent le constat
> d'origine, suivi de ce qui a changé.

### ⓵ La Zeiterfassung ne reçoit JAMAIS ses Klärungen (U-ZE-10) — le plus grave

`Zeiterfassung.jsx:108` déclare `klaerungen = null`, et **aucun des cinq montages ne la
passe** : `legacy/App.jsx:5714`, `:5801`, `:16411`, `:20213`, `ln/components/LnManagementView.jsx:1262`.
Rien ne la charge de l'intérieur non plus. Conséquence, dans l'app RÉELLE et pas seulement
en démo : `klaerungUnbekannt` est toujours vrai, le compteur `ze-klaerung-n` (l. 1158) ne
peut jamais paraître, et l'historique d'une case dit partout « Die Klärungen konnten nicht
gelesen werden ». Quatre des cinq hôtes ne passent pas non plus `onKlaerung` : le bouton y
est grisé sur « Dieser Schirm ist ohne Klärungsfaden eingebunden. »

L'écran est honnête (il dit « pas lu », il n'écrit pas zéro), mais **la fonction annoncée
n'existe pas en service**. Un écran livré sans son hôte.

**RÉPARÉ.** Les cinq hôtes passent désormais la prop, et tous lisent la **même file** que
les trois lecteurs qui la portaient déjà (`KLAERUNG_QK` : DurchfuehrungBoard,
BaustellenPostfach, LnManagementView) — aucune seconde copie :

| hôte | vue | ce qui a été posé |
|---|---|---|
| `App.jsx` · `Dispo` (2 montages) | durchfuehrung, lohn | une lecture `zbKlaerQ`, passée aux deux |
| `App.jsx` · `LohnMonatView` | lohn (Lohn-Monat) | sa propre lecture |
| `App.jsx` · `MaPlan` | sakra | sa propre lecture |
| `LnManagementView.jsx` | ln | **il lisait déjà la file** et la passait à tout le monde sauf à la Zeiterfassung |

Trois points de doctrine tenus. Une lecture non faite descend en **`null`**, jamais en `[]`
(`useQuery` rend `undefined` avant d'avoir lu ; un `|| []` aurait peint « aucune Klärung »
sur un silence — le n°450 à l'échelle d'une case). `onKlaerung` n'a **pas** été ajouté là où
il manquait : ouvrir un fil depuis la vue `lohn` ou `sakra` serait une fonction neuve, pas
une réparation, et leur bouton porte déjà son motif. Et le composant n'a pas bougé d'une
ligne : il lisait déjà la prop (`zeilenAus`, l. 253-255) et savait peindre les trois états.

*Garde* : `deckung-rot-pforten.test.js`, « U-ZE-10 » — trois cas, dont un qui rougit si un
montage neuf de la Zeiterfassung oublie la prop, et un qui refuse l'aplatissement en `[]`.
*Reste à faire* : mesurer à l'écran, avec une Klärung « offen » semée sur une Schicht de la
semaine jouée. La fonction n'est verte au registre que quand elle a été VUE.

### ⓶ Le retrait d'une pièce disparaît au lieu de dire pourquoi (bl-r2)

`BerichtLeser.jsx:391` : `{onAnlageEntfernen && darfEntfernen && (<button …/>)}` — ni
`disabled`, ni `title`. La règle derrière (`darfAnlageEntfernen` : rapport encore « neu »,
jamais lu, par son auteur ou son Abteilung) est bonne ; c'est sa RESTITUTION qui est
fautive. Dans le même écran, à cent lignes de là, les deux boutons voisins
(`bericht-leser-aufgabe-neu` l. 481, `bericht-leser-aufgabe-verweis` l. 496) restent et
portent leur motif. La fonction annonce « et l'état le dit » ; l'écran ne dit rien.

**RÉPARÉ**, et la règle n'a pas changé d'un iota — c'est sa restitution qui a changé.

`anlageEntfernenRefus(b, akteur, drole)` (`logic.js:846`) rend `null` ou **l'une de ses
quatre causes, nommée** : rapport archivé, rapport lu, rapport déjà en cours, pas l'auteur
ni son département. `darfAnlageEntfernen` n'est plus qu'une lecture de ce refus
(`return anlageEntfernenRefus(…) === null;`) : **une seule règle pour les trois lecteurs**
— les deux écrans et la porte `anlageEntfernen` du repository. Deux fonctions qui jugeraient
chacune feraient deux vérités le jour où l'une bouge.

Les deux écrans gardent le bouton et le grisent avec son motif : `BerichtLeser.jsx:395` et
`BerichtEingang.jsx:137`. Le second n'était pas dans le constat, mais il porte le **même
geste** avec la **même règle** : n'en corriger qu'un aurait laissé la maison avec deux
doctrines pour un seul retrait. La seule absence qui reste est celle qui se justifie : sans
`onAnlageEntfernen`, ce lecteur n'est pas câblé au geste — il n'y a pas de bouton à griser,
il n'y a pas de geste.

Trois phrases neuves posées dans les **cinq langues** (`i18n.auto.js`) ; la quatrième
reprend celle que la maison disait déjà d'un rapport archivé — aucun mot neuf là où il y en
avait un.

*Gardes* : « bl-r2 » (six cas, dont les cinq langues) ; et les deux bancs voisins rejoués
verts — `d3-bericht-leser-kette` (28, il monte vraiment le composant) et
`agenten-phase2-verwaltung-berichte-eingang` (22).

### ⓷ Le registre lui-même (voir §3)

Huit rouges sur quinze sont des mesures jamais faites. Avant de rejouer la couverture au
LAUF 4, le registre doit distinguer « l'app a répondu faux » de « je n'ai pas pu
demander ». Le lot K12 réécrit ces registres en ce moment avec trois colonnes (code, banc,
écran) : **c'est là qu'il faut poser le troisième verdict**, sinon le LAUF 4 repartira avec
les mêmes huit accusations fausses.

*Réparation* : conserver `BLOCKED` tel quel dans le registre (un quatrième état à côté de
497 et 500, avec le motif que la recette a déjà écrit), et sortir ces lignes du compte du
jouable — exactement comme la clause 500 le fait déjà pour le staging.

---

### Ce que ce lot n'a pas fait

Aucun écran n'a été ouvert : pas de navigateur, pas de staging, pas de base. Les preuves
sont des lectures de code et des appels aux portes PURES, et les deux réparations sont
vérifiées au banc, pas à l'œil. Une porte qui tient ne prouve pas qu'un écran la montre :
les deux fonctions réparées, comme les six classées `manque-de-mesure`, restent à mesurer
à l'écran avec leurs semis. Elles sont nommées une à une dans le JSONL.

Les treize rouges de mesure n'ont **pas** été touchés : sept recettes à réécrire et six
semis à poser ne sont pas de mon ressort ici, et la liste qui les nomme est le livrable.

## 7. Complément du 12.10 au soir (coordination)

Les trois constats sont inscrits au format maison dans `BEFUNDE-M6.jsonl` (une ligne
chacun : `erwartet` / `gemessen`, classe, `datei:zeile`) — ⓵ en **A**, ⓶ en **B**, ⓷ en
**instrument**. ⓷ y figure même s'il vit chez K12 : le constat m'appartient, la réparation
non, et le fichier le dit.

`onKlaerung` est allé plus loin que mon premier passage : **la vue lohn du Lohn-Monat le
reçoit** (`App.jsx:5830`), par **passage** de `zbKlaerungOeffnen` depuis son hôte et non par
une copie — deux navigations divergeraient au premier deep-link ajouté d'un seul côté, ce
que le commentaire en tête de `oeffneZiel` dit déjà. Quatre montages sur cinq l'ont
désormais. Les **deux absences qui restent sont voulues et nommées** : la vue `sakra` (le
Mitarbeiter ne pose pas de Klärung) et la vue `ln` (le LN-Manager a son propre panneau de
fils dans le même écran). Les câbler demanderait un **ciblage de fil qui n'existe pas dans
l'app** — une fonction neuve à décider, pas une réparation ; leur bouton porte déjà son
motif. Et `i18n.auto.js` n'a reçu que les trois clés de mes écrans, rien d'autre.

### Bancs rejoués

`deckung-rot-pforten` 31 ✓ · `d3-bericht-leser-kette` 28 ✓ ·
`agenten-phase2-verwaltung-berichte-eingang` 22 ✓ · `z2-schirm-vier-tueren-eine-wahrheit`
45 ✓ · `z2-rendu-bureau-und-telefon` 25 ✓ · `i18n.coverage` 10 ✓ · `i18n.doublons` 5 ✓ ·
`ln/klaerung` + `n52-klaerung-porte` 11 ✓ · `ln/management` 66 ✓. Lint à zéro sur les dix
fichiers touchés, règle `react-hooks` active (les quatre lectures neuves sont au niveau
racine de leur composant, sans early return avant elles).
