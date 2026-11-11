# PROFIL TEAMLEITER · axe L (lenteur mesurée) — M2.p-tl-l

État : **PARTIEL** (premier relevé, 1 passage, 1440×900). Le relevé complet (5 passages × 3 tailles) suit.

Candidate du train 30 : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09. Build de prod local, monde de banc
(`scripts/r33/boot-bank/welt.mjs`, compte `p-rolle-teamleiter@bank.test`), réseau fermé hors 127.0.0.1 (0 requête étrangère).
Sonde : `node scripts/profils-1111/tl-l-sonde.mjs --etiquette t30` (aide `tl-l-banc.mjs`). Modèle réseau de `bank.mjs`
(RTT 250 ms + octets / 2 Mo/s, 6 connexions par hôte).

## Premier relevé (1 passage, 1440×900, CPU ×1) — `mesures/tl-l-ecrans-t30-essai.json`

| mesure | ms | requêtes | Ko reçus | doublons | cascade | commits React | chunks gzip |
|---|---|---|---|---|---|---|---|
| démarrage à froid (→ écran de connexion) | 2408 | — | — | — | — | 3 | 2093 Ko |
| connexion (→ Lage calme) | 6901 | 29 | 8412 | 2 | 11 | 27 | 431 Ko |
| démarrage à chaud (rechargement) | à refaire (horloge) | 27 | 8411 | 1 | 8 | 23 | 0 |

Premiers constats (à confirmer sur 5 passages, numéros de faute à venir) :
- l'écran de connexion charge déjà ~2,1 Mo gzip de JS (App, geteilt, stil, geteilt-spaet) ;
- chaque connexion ET chaque rechargement reçoivent ~8,4 Mo (`rpc/dokumente_koepfe_stand_seit`, 8,2 Mo) ;
- la connexion enchaîne 11 vagues de requêtes l'une après l'autre.

Écrans les plus lents à froid dans ce passage : Unterkunft 1405 ms (6 req, 4 vagues), Anträge 1094 ms (4 req, 4 vagues),
Leistungsnachweise 942 ms, Datencenter 850 ms, Disposition 838 ms, Kraftstoff 832 ms, Durchführung 825 ms.
