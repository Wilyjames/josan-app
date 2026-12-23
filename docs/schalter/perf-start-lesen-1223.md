# perf:start_lesen_1223 — à l'ouverture, une même lecture ne part qu'une fois

**Clé** : `read_from["perf:start_lesen_1223"] = "an"` — **livrée AUS** (absente). Côté client seulement, aucune migration.

**Pourquoi** (mesuré, app montée, base inventée, clés de la prod h96, rechargement sur la Lage) :
- la direction envoyait 138 demandes, dont 27 déjà faites à l'identique : l'index du plan 6 fois, les trois mêmes semaines 6 fois ;
- les têtes de documents redescendaient en entier à chaque ouverture et à chaque document changé. Cause : `koepfe.js` appelait la porte sans lui passer ses arguments ; le « depuis » (LOT B2, 03.11) n'arrivait donc jamais au serveur.

**Ce que fait la clé**
- `src/lib/dokument/koepfe.js` : le « depuis » arrive au serveur, qui ne rend que les documents changés.
- `src/lib/startLesen1223.js` : la fenêtre de lecture de C2 (`leseFenster.js`) est ouverte dès que la carte est lue, pour 20 s, une fois par page. Une lecture identique est partagée.
  On redemande après : une écriture, une erreur, un signal temps réel, un canal qui se branche, 15 s, une autre session. Les écritures des moteurs du Zwilling laissent valables le magasin, le plan et les documents déjà lus, et rien d'autre.

| rechargement | demandes | déjà faites | volume | documents |
|---|---|---|---|---|
| direction, AUS | 138 | 27 | 4,9 Mo | 112,6 kB |
| direction, AN | 115 | 5 | 4,2 Mo | 0,1 kB |
| Einsatzleiter, AUS | 88 | 7 | 3,5 Mo | 112,6 kB |
| Einsatzleiter, AN | 90 | 3 | 3,4 Mo | 0,1 kB |

Première ouverture d'un appareil nu : les documents descendent une fois en entier, avec ou sans la clé. Les répétitions qui restent suivent une écriture ou un canal qui se branche.
- `src/lib/einsatzWelt.js` : une carte relue au même contenu ne relance plus le calcul des semaines. À l'ouverture, la carte des confirmations (442 kB au banc) arrivait deux fois, identique. Une lecture tombée puis réussie compte toujours comme un changement.

**Temps** (téléphone 360, processeur ×4, 24 passages chacun, en alternance) : les chiffres de la Lage à 22,7 s (AUS) et 22,3 s (AN), de 18 à 32 s. **Pas de gain de temps prouvé, pas de perte.** La base du banc répond une demande à la fois, la vraie en parallèle ; le volume compte surtout sur un réseau lent, pas mesuré. En prod, le poids des têtes était de 2,2 Mo le 15.11 (`kopfBasisGeraet.js`) ; pas remesuré.

**Les 8 Mo de documents annoncés le 23.12 au matin étaient faux** : le monde du banc met 8 Mo de « xxxx » dans un champ qu'aucun vrai document ne porte. Le script de mesure le corrige.

**Pas essayé** : vraie base, vrai téléphone, vrai canal temps réel, deux postes.

**Rückweg** : « aus » ou absente → l'app d'hier au chargement suivant.

**Empfehlung: an**

**Bancs** : `src/__tests__/start-lesen-1223/` ; mesure : `scripts/app-start-1223/start-spur.mjs`.
