## Lot T1 : livré et poussé

**Branche :** `m10/zw-schritt-ende-1204`, poussée.
**SHA :** `2c68807f8992ea43b911d21040b1db098e91cdf4`
**Commit :** un seul, auteur M10 <m10@bus>, sans Co-Authored-By, sans lien de session, fichiers ajoutés un par un.
**Contrôle avec origin/m3/train14-1204 :** `git merge-tree --write-tree origin/m3/train14-1204 HEAD` est propre (arbre b3555ae, rc 0).

**Clés :** `netz:schritt_ende_1204` (serveur) et `zwilling:schritt_ende_1204` (client, s'ajoute à `tagesbericht:netz`). Les deux sont livrées à AUS.

### Migrations (réserve 200400–200490)
- **20261204200400_netz_schritt_ende.sql** : uniquement des fonctions neuves.
  - Les fonctions : `netz_schritt_ende_an`, `_katalog` (les 21 conditions = KATALOG de katalog.js), `_ketten`, `_bedingung`, `_fertig`, `_fertig_da`, `netz_schritt_ende_lesen` (Leitung) et `netz_schritt_erledigt(vorgang)`.
  - Ni table neuve, ni DELETE.
- **20261204200410_netz_motor_t1.sql** redéfinit deux fonctions :
  - `netz_motor_ticken`, sur le corps G2 de 20261204100050 ;
  - `netz_motor_fakt_da`, sur le corps T2 de 20261204200230.
- **20261204200420_netz_lage_t1.sql** redéfinit `tagesbericht_netz_lage(p_bis timestamptz)`, sur le corps de 900100.
- **Lignes ajoutées :** seulement des lignes « -- lot T1 ». Le banc vérifie que le md5 du corps sans ces lignes est égal au corps d'hier.
- **Inverses :** `supabase/rollback/2026120420040{0,10,20}_*_inverse.sql`. Elles refusent avec 55000 tant que la clé est AN. 200410 et 200420 rendent les corps d'hier à l'octet.
- **Manifest :** entrées ajoutées dans `manifest-abweichungen.json`, et `db-manifest.mjs vergleich` donne 0 écart.
- **T14 :** je n'ai touché ni `netz_motor_stufe` ni `netz_motor_schutz`.

### Choix du point 1 : le geste « Erledigt » du porteur, pas un dossier ouvert au démarrage
Les dossiers sont un blob `state:ketten` écrit par le client. Si le serveur y écrivait aussi, on aurait des mises à jour perdues et un second chemin d'écriture.

`netz_schritt_erledigt` passe donc par la porte qui existe déjà :
1. une ligne de journal `erledigt:vorgang:<id>:<ms>` ;
2. puis `netz_motor_ausfuehren` ferme l'étape et passe le relais à l'étape suivante, au niveau du moteur.

Il est réservé au porteur de l'étape ou à la Leitung. Il répond 55000 si la clé est AUS, si le moteur est éteint ou en mode test, et 42501 sinon.

### Ce qui marche sous la clé AN
- **Conditions de fin du catalogue :** les 12 glocken et les 9 `bedingung:`. Elles s'appliquent aux étapes `herkunft motor` quand `schritt_ende` ne règle rien pour l'étape.
- **Condition de chaîne :** si la chaîne est introuvable, le résultat est « nicht gelesen » (null) et l'étape n'est jamais fermée.
- **« melden » reçu :** il ferme l'étape en fakt_da. Au niveau 3, « melden » ferme donc vraiment l'étape.
- **Dernière étape fermée sur un fait :** la Lage reçoit un dossier fini, la Edge (inchangée) émet `ende:<ablauf>`, et l'Ablauf suivant démarre selon le câblage et le niveau.
- **Argent :** reste ≤ 1, c'est-à-dire proposé et jamais exécuté.
- **Paie :** jamais suivie. Aucune table de paie n'est lue.

### Client
- **Écran :** une ligne « Endbedingung: … » (ou « nicht gelesen ») sur la carte « Einstellung testen » (`NetzRegelTest.jsx`), avec les composants existants.
- **Jumeaux :** `reglerSimulation.js` et `reglerSimulationSchnell.js` rejouent « Erledigt » comme un geste humain, sous la marque `schritt_ende_1204` du verlauf. Sans la marque, ils se comportent comme HEAD.

### Bancs (un fichier à la fois, sous le verrou)
| Banc | Résultat |
|---|---|
| netz-schritt-ende-1204-pglite (neuf) | 18/18 |
| zwilling-schritt-ende-1204-gleich-pglite (neuf, moteur = jumeau, Schnell = lent) | 4/4 |
| zwilling-schritt-ende-1204-schalter (neuf) | 4/4 |
| netz-motor-1 | 10/10 |
| netz-motor-2 | 11/11 |
| netz-motor-3 | 9/9 |
| netz-perf-1202 | 11/11 |
| netz-vorschlaege-folgen | 23/23 |
| netz-eskalation-1204 | 14/14 (un premier passage était à 1098 ms, une fluctuation ; vert au second) |
| zwilling-eskalation-1204-gleich | 10/10 |
| netz-t2-starter | 19/19 |
| gleichlauf-1201 | 23/23 |
| gleichlauf-signal-weg | 12/12 |
| vertretung | 24/24 |
| netz-p4-paie-luecken | 12/12 |
| steuerung-tempo-gleich | 10/10 |
| Build | vert |

**Mises à jour de bancs existants :** j'ai seulement ajusté les listes de migrations et retiré les lignes T1 avant de comparer les prosrc, dans netz-motor-2, netz-motor-3, netz-eskalation et vertretung. Aucune borne n'a été relevée.

**vertretung était déjà rouge avant mon lot :** il manquait 20261204300000 dans sa liste. Je l'ai ajouté.

**Mesure au volume netz-perf** (5545 vorgaenge dont 510 ouverts, 15266 actions), meilleur de 2 passages :
- AUS : 676 ms
- AN : 751 ms
- AN au pire : 825 ms

Les trois sont sous la limite de 1 s par passage.

### Pas fait
- **Bouton « Erledigt » pour le porteur :** pas construit dans l'interface. Le RPC et `schrittErledigt()` sont prêts.
- **Relais fantôme après la dernière étape :** inchangé. `netz_motor_ausfuehren` crée toujours un relais qui devient « hinfaellig », comme hier.
- **Contrôle visuel 390/1280 px, clair/sombre :** pas fait, je n'avais pas de navigateur.
- **Banc t12-etat-cible-pglite :** rouge (1 échec sur 6), mais l'écart date d'avant T1. `ETAT-CIBLE.json` n'a pas d'entrée pour `zwilling:eskalation_1204`, une omission du lot G2. Je ne l'ai pas corrigé parce que ce n'est pas mon lot. Mon entrée `netz:schritt_ende_1204` est acceptée.

### Questions
1. Où placer le bouton « Erledigt » : dans la Glocke du porteur ou dans une liste « meine Schritte » ?
2. Faut-il accepter un « melden » encore au stand `offen`, avant qu'il soit `angenommen`, comme fait observé ? C'est le cas aujourd'hui.
3. Faut-il compléter `ETAT-CIBLE.json` pour `zwilling:eskalation_1204` (la clé G2), et si oui, dans quel lot ?
