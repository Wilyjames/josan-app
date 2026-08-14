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

Protocole : Stammdaten → `+ Mitarbeiter` → nommé **« Daniel Hebinger »**,
homonyme exact d'un Mitarbeiter existant, adresse « Hafenstrasse 1, Hamburg »
pour le rendre distinguable *en principe*.

**Ce que l'écran a répondu, verbatim :**

```
datalistOptions: ["Daniel Hebinger","Teddy Noumsi","Franck Nami",
                  "Mesut Akbas","Bertan Bogazkaya","Daniel Hebinger"]
```

Deux entrées, chaînes identiques à l'octet près. Et sur la Schicht ouverte
(Kaiserslautern · Montag) la ligne affichait `Daniel Hebinger` avec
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
["Daniel Hebinger","Teddy Noumsi","Franck Nami","Mesut Akbas","Bertan Bogazkaya"]
```
Avec l'homonyme :
```
["Daniel Hebinger · Flörsheim-Dalsheim","Teddy Noumsi","Franck Nami",
 "Mesut Akbas","Bertan Bogazkaya","Daniel Hebinger · Hamburg"]
```
Les quatre noms uniques n'ont pas bougé d'un caractère. Seuls les deux
homonymes reçoivent un discriminant, et il apparaît sur les DEUX — sinon
c'est le second qui serait « le bizarre ».

**② L'attribution suit l'identifiant — Kaiserslautern, ligne Daniel Hebinger.**

| | cellule | puces |
|---|---|---|
| avant | `Daniel Hebinger` | `Σ 50:00 H/W` · `⏱ 1.0 H` · **`★ 4.6`** · `DOPPEL: 2×` · `⚠ >10H` · `⚠ <11H RUHE` |
| après | `Daniel Hebinger` | `Σ 50:00 H/W` · `⏱ 1.0 H` · `DOPPEL: 2×` · `⚠ >10H` · `⚠ <11H RUHE` |

La cellule garde le **nom nu** : aucun discriminant n'a fui dans la donnée.
Et `★ 4.6` a disparu — la note suit le Daniel de Hambourg, qui n'a aucun
événement de notation. Preuve falsifiable : si la puce était restée, la
correction ne valait rien.

**③ Non-régression (g8), dans la même vue.** Bf Bruchsal · Mittwoch :
`Teddy Noumsi` garde `★ 3.2` pendant que Daniel n'a plus d'étoile. Une ligne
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
