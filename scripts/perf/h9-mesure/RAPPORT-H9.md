# H9 — les mesures jamais faites, faites (train 42)

Mesuré le **14.11.2026** par `scripts/perf/h9-mesure/mesure-ecrans.mjs`.
Résultats bruts, verbatim du script : `PERF.csv` (bureau, rôle `master`) et
`PERF-salarie.csv` (téléphone 390×844, rôle `mitarbeiter`). 5 tirages chacun.

## Lire ces chiffres honnêtement

* **Monde de banc LOCAL** : PGlite + PgRest (`scripts/r33/boot-bank/welt.mjs`,
  135 clés `app_state`, 8,3 Mo, calibré sur les volumes du staging), build de prod
  servi depuis `127.0.0.1`, CPU ralenti ×4, **tout le réseau extérieur coupé**
  (0 sortant, le script le dit à chaque fin). **Ni staging, ni prod** : ce lot n'y
  touche pas et ne les lit pas.
* **Les SECONDES ne sont donc PAS comparables** à l'audit du 04.11 : PgRest répond
  en millisecondes là où le staging mettait des secondes. La colonne `req_plus_1s`
  vaut `-` — le banc ne peut pas reproduire cette latence, et ne prétend pas le faire.
* **Ce qui EST comparable, parce que structurel** : le NOMBRE de requêtes, les
  OCTETS, les tâches longues, les nœuds du DOM, et le fait que le moteur de rendu
  tienne. C'est là que sont les correctifs ci-dessous.
* Le premier essai de ce banc **s'est arrêté au lieu de rendre des chiffres** (code 2) :
  le dist de `npm run build` porte l'adresse réelle du serveur, la route du banc a
  coupé l'appel de connexion, donc pas de connexion, donc pas de mesure. Rien n'a été
  contacté. Le script bâtit maintenant avec l'adresse du double local, comme la maison
  le fait pour ses bancs (`scripts/faul-hors-ligne/ma-offline.mjs` l.69).

## Les chiffres

| écran | médiane | min–max | req | octets | tâches longues | nœuds DOM |
|---|---|---|---|---|---|---|
| démarrage Dispo à froid (master, bureau) | **3148 ms** | 2970–3569 | 32 | **8,2 Mo** | 3553 ms | 1573 |
| … dont le TOUT PREMIER démarrage (appareil neuf) | 3148 ms | — | **85** | **16,2 Mo** | — | — |
| Verlauf | 297 ms | 271–671 | 1 | 3,3 Ko | 107 ms | 917 |
| Diagnose | 1591 ms | 868–1758 | 6 | 3,7 Ko | 566 ms | **5154** |
| Dokumente & Befähigungen | 325 ms | 295–1137 | 3 | 0,3 Ko | 416 ms | 1409 |
| démarrage salarié (mitarbeiter, téléphone) | **2417 ms** | 2114–2689 | 26 | **187 Ko** | 1319 ms | 237 |

## Les correctifs, nommés (ce que le train 42 demande)

**H9-C1 · `dokumente_koepfe_stand_seit` rend 8,0 Mo à CHAQUE démarrage.**
C'est **95 %** du démarrage du bureau (8022 Ko sur 8417 Ko), à tous les tirages. Son
nom dit `_stand_seit` — « depuis l'état » : la correction est qu'elle réponde
vraiment en incrémental, ou que l'appelant lui passe l'état qu'il a déjà. Un
démarrage ne devrait pas retélécharger toutes les têtes de documents.
*Couloir : Dokumente + A.mig (c'est une RPC). Pas le mien : NOMMÉ, pas touché.*

**H9-C2 · Le premier démarrage sur un appareil neuf descend les documents DEUX FOIS.**
85 requêtes / 16,2 Mo au lieu de 32 / 8,2 Mo : `app_state?key=in.(state:dokumente,…)`
rend 8,1 Mo ET `dokumente_koepfe_stand_seit` rend 8,0 Mo — les mêmes documents, par
deux chemins, dans la même vague. C'est le « démarrage à froid » de **AUD-D19-G1-011**
(6,5–19,6 s au staging) : à cette latence, 16 Mo expliquent les 19 s.
*À trancher : lequel des deux chemins sert au premier démarrage.*

**H9-C3 · 18 écritures partent avant tout geste, au premier démarrage.**
`POST /app_state` ×7, `PATCH /app_state` ×7, `POST /rpc/dokument_setzen` ×4.
**AUD-D19-G1-004** (« 158 écritures parties au chargement, avant tout geste ») est
marqué CORRIGÉ : il en reste 18, dont 4 `dokument_setzen`. Aux tirages suivants :
aucune. C'est donc le **semis du premier démarrage** qui écrit.
*À nommer à qui tient `dokument_setzen` : un démarrage ne doit rien écrire.*

**H9-C4 · Le salarié télécharge toute la matrice des droits à chaque départ.**
`role_permissions` est lu **deux fois** (2 pages, 60,3 + 51,4 Ko) plus
`rechte_katalog` (10,4 Ko) : **122 Ko sur les 187 Ko** de son démarrage, soit **65 %**.
Même chose au bureau. Rien n'en est gardé d'un démarrage à l'autre.
*Correctif : garder la matrice (elle change rarement) ou la paginer une seule fois.*

**H9-C5 · La Diagnose coûte du DOM, pas du réseau.**
5154 nœuds, 566 ms de tâches longues, **6 requêtes**. L'audit
(**AUD-D19-G1-002** : 76–80 requêtes, ≈ 0,95 Mo) n'est PAS reproduit ici : dans ce
monde, la Diagnose ne demande presque rien au serveur. Le correctif à chercher est
donc la TAILLE DE L'ÉCRAN (découper, virtualiser), pas le nombre de requêtes.

**H9-C6 · La coque légère tient sa promesse, et c'est mesuré.**
Départ du salarié : **187 Ko / 26 requêtes / 237 nœuds**, contre 8,2 Mo / 32 / 1573
au bureau. Le travail H4/H6 du train 41 porte donc sur un démarrage déjà 44 fois plus
léger ; c'est le bureau qui tire les 8 Mo.

## Ce que ce banc N'A PAS prouvé, et qu'il faut dire

* **AUD-D19-G1-001 (Verlauf 10–25 s) : NON reproduit, et la mesure n'est PAS
  représentative.** 1 requête, 3,3 Ko, 917 nœuds — le monde de banc n'a **aucune ligne
  de journal**, donc l'écran que l'audit a mesuré (64–66 requêtes, ≈ 1 Mo) n'a pas été
  exercé. Pour la « mesure finale » du train 43 : il faut semer N lignes de Verlauf
  dans le monde avant de conclure quoi que ce soit.
* **AUD-D03-G1-005 (Dokumente & Befähigungen 4,3–4,5 s) : non reproduit** (325 ms,
  3 requêtes). Même réserve : les volumes de l'écran dépendent de la fiche ouverte.
* **AUD-D19-G1-013 (« Target crashed ») : non reproduit.** Aucun arrêt du moteur de
  rendu sur 10 tirages (5 bureau + 5 téléphone), Verlauf et Diagnose ouverts à chaque
  fois. Le crash de l'audit est arrivé à chaud après Verlauf/Diagnose sur la Dispo
  master : il reste à chercher dans un parcours plus long, avec les volumes du staging.
* **Le « +530 ms » (preuves-lenteur PREUVE-T4.md:46) n'est pas confirmé ni infirmé.**
  C'était une comparaison entre DEUX états du code (avant/après le point 10), par une
  seule paire de mesures ; la relecture demandait la médiane de ≥ 5 tirages. L'outil
  existe désormais (`--tirages 5`) et la **référence d'aujourd'hui est posée** :
  départ salarié 2417 ms (médiane de 5, 2114–2689). Ce qui manque est la même mesure
  sur l'état d'AVANT, donc deux commits côte à côte — ce n'est pas une branche, c'est
  la mesure finale du train 43.
* **PERF.csv** : celui de ce lot est ici, mesuré dans le monde de banc. Le
  « PERF.csv à remesurer » que le coordinateur demandait le 06.11 visait le staging ;
  il reste à faire par qui a le droit de l'ouvrir.

## Le chiffre demandé : `maSteht` — la coque ou l'App ? (14.11, 5 tirages par état)

nav37 avait mesuré « cadence identique AUS/EIN, +76 ms sur maKatalog ». Mesuré ici au
téléphone, CPU ×4, dans le monde de banc, avec la ligne du bus T41/H4 appliquée en local
(sans elle le lecteur d'interrupteur n'est pas posé et la clé **ne peut pas être allumée**
du tout) et `read_from = {"perf:ma_heute_wartet":"an"}` posé dans le monde :

| état | `maKatalog-*.js` part | barre debout | tap « Heute » | tâches longues du tap |
|---|---|---|---|---|
| **A · AUS** (aujourd'hui) | **566 ms** (225–713) | 2465 ms | 693 ms | 281 ms |
| **B · EIN, attend la COQUE** (code actuel) | **2043 ms** (1770–2160) | 2327 ms | 732 ms | 307 ms |
| **C · EIN, attend l'APP** (variante, non commitée) | **2189 ms** (1950–2812) | 2457 ms | 870 ms | 373 ms |

Trois choses, et elles tranchent la question :

1. **La clé fait bien quelque chose : +1477 ms de report** (566 → 2043), pas +76 ms. Si
   une mesure montre +76 ms, c'est que la coque se peint presque tout de suite sur cette
   machine (pas de ralentissement CPU, monde léger) **ou que la clé n'était pas vraiment
   allumée** — sans la ligne du bus, `perfSchalterAn` rend toujours `false`. Le contrôle
   est simple : en EIN, `maKatalog-*.js` doit partir APRÈS la barre d'onglets.
2. **Le report ne coûte rien à l'utilisateur** : taper « Heute » dès que la barre est
   debout prend 693 ms en AUS et 732 ms en EIN — les plages se recouvrent (664–842 contre
   591–809). Le chunk est là quand le doigt arrive.
3. **Attendre l'APP ne vaut pas le prix.** C gagne 146 ms de report en plus (2189 contre
   2043) et fait payer **+138 ms au premier tap** (870 contre 732) avec plus de tâches
   longues (373 contre 307 ms). **La coque est la bonne ancre** : `maSteht` doit rester
   sur `[data-anker="ma-tabbar"]`. La variante C n'est pas commitée, et je recommande de
   ne pas la coder.

La barre d'onglets, elle, est debout au même instant dans les trois états (2327–2465 ms,
du bruit) : cette clé **n'accélère pas le démarrage**, elle rend la ligne et le CPU à la
vague de démarrage. C'est tout ce qu'elle promet, et c'est tout ce que je lui fais dire.

## Refaire la mesure

    node scripts/perf/h9-mesure/mesure-ecrans.mjs --neu-bauen --tirages 5 \
      --csv scripts/perf/h9-mesure/PERF.csv --json /tmp/h9.json
    node scripts/perf/h9-mesure/mesure-ecrans.mjs --rolle mitarbeiter --telefon \
      --ecrans "" --tirages 5 --csv scripts/perf/h9-mesure/PERF-salarie.csv

Code 0 = mesure faite · 2 = banc cassé, et alors **aucun chiffre n'est écrit**.

Pour refaire la comparaison coque/App : appliquer la ligne du bus `T41/H4.txt` à
`src/data/backendFlag.js` (sans elle la clé ne peut pas être allumée), puis

    node scripts/perf/h9-mesure/mesure-ecrans.mjs --neu-bauen --dist /tmp/h9-coque \
      --rolle mitarbeiter --telefon --ecrans "" --statik maKatalog --ma-tap heute --tirages 5
    # … puis le même avec --schalter perf:ma_heute_wartet=an

`--schalter` ne pose l'interrupteur que dans le monde de banc local, pour la mesure.
