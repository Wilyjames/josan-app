PRÊT · betr (Z_betr) · c2/direkt-betr-1223 @ bb92e1a4567 · égalité 75/76 et 75/76 (2 mondes inventés, le 76e est voulu, voir a) · 65 à 100 ms, 12 à 13 lectures

**À poser avec : `prets/C2-KONZEPT-RESTE-betrieb.diff`** (depuis planspiel-direkt-1223 : `patch -p1`). Sans lui, une source en échec affiche « undefined » dans `seite/betrieb.js`. Avec le muster complet, la page patchée rend exactement le même HTML.

Écarts voulus avec betrieb-bauen.py :
- a. `probe.bett` : « keine Unterkunft mit Preis » était écrit en dur ; le nombre de maisons avec un coût par mois est maintenant lu. Le prix par nuit reste « fehlt ».
- b. Textes : « in dieser Kopie » retiré ; « wäre es 1 Fahrt / wären es n Fahrten ».
- c. Droits : 9 des 10 tables sont fermées par le serveur à toute session (revoke authenticated). Seule `ansicht_rechte` est comptée ; les six autres lignes sont « nicht gelesen » (`rechteOffen`), sans appel 403 inutile. Les compter en direct demanderait une RPC de comptage : pas faite.
- d. Umweg % : la vraie valeur enregistrée est lue (le script la supposait absente).
- e. `stand` = heure de la lecture ; les jours sont ceux de Berlin ; une clé de réglage absente = standard de l'app, une clé cachée ou tombée = « nicht gelesen » (8e état, seulement s'il y en a un).
- f. Personnes et chantiers connus : lus dans les Stammdaten, sans dépendre de Z_kern.

Contient le socle durci (c2/direkt-lauf-1223 @ 543ad47001c) : `betr` ne recalcule qu'à ses propres clés.

Preuves : 10 tests betr (UTC et Berlin), eslint propre ; pannes jouées sur le banc (app_config, ansicht_rechte, tout) ; lu aussi avec quatre comptes (chefin, teamleiter, statistiker, fahrgemeinschaft). Pas joué : la suite complète, ni la page dans l'app.

## R2 (réserve) : un passage complet, tous les lots poussés vers 02:10 réunis en local (37 Teile, rien poussé)
Banc PGlite, carte des clés h94, compte Geschäftsführung. **Mesure partielle : 18 à 19 Teile sur 37 sont « ausgelassen »** (liste plus bas). Les ms valent pour ce banc (un seul fil) ; le nombre de requêtes vaut partout. 301 tests sur 301 après la réparation ci-dessous.

| Passage | Durée | Requêtes |
|---|---|---|
| froid | 18,3 s | 406 |
| suivant | 8,0 s | 355 |
| après un changement dans `schichten` | 8,8 s | 305 |
| après un changement dans `app_config` | 0,9 s | 38 |

**Les trois plus lents (froid, puis suivant) :**
1. `bau` : 9,5 s, puis 5,1 s. 216 requêtes, dont 71 différentes : la même clé est relue jusqu'à 18 fois (state:verwaltung 18, state:durchfuehrung 10, state:conf 9), et la fonction `admin-accounts` est appelée 6 fois. Piste : une lecture partagée par passage (`K.einmal`).
2. `quellen` : 5,3 s, puis 1,1 s. 39 requêtes, 37 différentes.
3. `einst_katalog` : 1,8 s, puis 0,6 s.

**Conflit à la réunion :** `lauf.js` de c2/direkt-lauf-1223 et de c2/direkt-rest-1223. Garder la version « lauf », et dans `betroffen` remplacer `L(t.braucht).some(` par `[...L(t.braucht), ...L(t.gern)].some(`. Sans cela, un Teil avec `gern` n'est pas recalculé (le test « gern » le montre).

**Résultats que personne ne livre encore :** `AS` (bloque le plus : graph, eingang, folgen, zahlen et leur suite) · `KENN`, `D1` · `FILES`, `PROFIL15` · pour les moteurs : `ZIEL`, `FRAG`, `KRISE`, `KRISEECHT`, `SCHWACH`, `ZIELERG`, `MACH`, `WERTE`, `MOTORENZ`, `MOTM`, `WIRT`, `AUTO`.

**Pour vos bancs hors de l'app :** poser l'utilisateur courant (`akteurLeserSetzen` de `src/lib/akteurKarte.js`), sinon `ablaufBild` attend 15 s. Dans l'app, il est posé.

À refaire quand `AS`, `KENN` et les moteurs sont là.

FINI · fenêtre à ranger · `c2/konzept-reste-p9-1222` @ adf0cd2cdd1 poussée (son contenu était déjà sur origin, dans c2/konzept-reste-p13-1222). Aucun fichier non commité. Reste seulement en local : la réunion d’essai du R2, jetable.
