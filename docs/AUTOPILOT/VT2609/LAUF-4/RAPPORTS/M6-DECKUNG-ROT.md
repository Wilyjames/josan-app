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

> « ok laisse ce qui ne peut pas se faire » — **Wilfrid, CEO, 08.10.2026**, après « fait tt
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

## 6. Les défauts d'app, par gravité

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

*Réparation* : câbler `klaerungen` (et `onKlaerung`) aux cinq montages depuis
`modules/ln/klaerung.js`. Le composant est prêt : il lit déjà la prop (`zeilenAus`,
l. 253-255) et sait peindre les trois états. Le travail est côté hôtes, et la vue `lohn`
du Lohn-Monat (l. 16411) est la plus exposée, puisque c'est là qu'on clôt un mois.

### ⓶ Le retrait d'une pièce disparaît au lieu de dire pourquoi (bl-r2)

`BerichtLeser.jsx:391` : `{onAnlageEntfernen && darfEntfernen && (<button …/>)}` — ni
`disabled`, ni `title`. La règle derrière (`darfAnlageEntfernen` : rapport encore « neu »,
jamais lu, par son auteur ou son Abteilung) est bonne ; c'est sa RESTITUTION qui est
fautive. Dans le même écran, à cent lignes de là, les deux boutons voisins
(`bericht-leser-aufgabe-neu` l. 481, `bericht-leser-aufgabe-verweis` l. 496) restent et
portent leur motif. La fonction annonce « et l'état le dit » ; l'écran ne dit rien.

*Réparation* : une ligne — rendre le bouton toujours, `disabled={!darfEntfernen}` et un
`title` qui nomme laquelle des trois causes s'applique. Aucune règle ne change.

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
sont des lectures de code et des appels aux portes PURES. Une porte qui tient ne prouve pas
qu'un écran la montre : les six fonctions classées `manque-de-mesure` restent à mesurer
pour de vrai, avec leurs semis, et elles sont nommées une à une dans le JSONL.
