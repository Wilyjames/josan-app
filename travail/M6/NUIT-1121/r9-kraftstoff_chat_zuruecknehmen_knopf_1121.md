# R9 staging : kraftstoff:chat_zuruecknehmen_knopf_1121 (22.11.2026, 11:28 à 11:41 UTC)

## Verdict : NON en l'état (bouton et cloche bons ; le refus serveur n'est PAS actif au staging)

- Le bouton, le geste et la cloche sont conformes (points 1, 2 et 4).
- Le refus serveur (point 3) vient de `trg_18_fuelreq_chats_garde`. Ce trigger est posé au staging, mais il dépend d'une AUTRE clé, `eigen_eintrag.chats_autor`, qui est **absente (AUS)** au staging.
- Avec cette clé absente, le serveur **accepte** les gestes interdits du bureau. Exigence de CTRL non remplie.
- Avec la garde allumée (mesure faite dans une transaction annulée), le serveur refuse **5 cas interdits sur 5** (42501).
- **Condition pour un OUI** : allumer `eigen_eintrag.chats_autor` = "an" en même temps que la clé du bouton, puis refaire la mesure en HTTP.

## Ce que fait la clé (source wt-hb)

- Elle affiche le bouton « Zurücknehmen » (`data-a="kfChatZuruecknehmen"`) dans le fil « Chat zur Transaktion » du Leitstand Kraftstoff.
- Le bouton n'apparaît que si deux conditions sont réunies :
  - la clé du bouton ET la porte `kraftstoff:chat_zuruecknehmen` sont à "an" ;
  - le message est de l'auteur (même camp) et a moins de 30 min.
- Le motif est obligatoire.
- Une fois le message retiré, le fil affiche « Nachricht zurückgenommen » à sa place.
- La porte relit le serveur après l'écriture.
- Si le message retiré était le dernier de son camp, la cloche du fil est retirée en tâche de fond.

## Conditions de l'essai

- Version servie : `index-Cs82zpVv.js`, la même au début et à la fin. Le code de la clé est présent dans les chunks servis.
- Valeurs des clés au début :
  - clé du bouton : absente (AUS) ;
  - porte `kraftstoff:chat_zuruecknehmen` : "an" ;
  - `eigen_eintrag.chats_autor` : absente.
- Valeurs des clés à la fin :
  - clé du bouton : **"an"** (laissée allumée comme demandé) ;
  - garde : absente (je n'y ai pas touché).
- Compte utilisé : r9-m6-1117@example.invalid, profil Administrator, largeur 1280.
- Données : fictives. Toutes les requêtes `glocke_*` ont été interceptées, comptées puis avortées.

## Mesures

1. **AUS** : 1 message de test envoyé dans un fil. Résultat : 0 bouton dans le fil, 0 dans toute la page.
2. **AN** : 1 message de test envoyé dans un fil.
   - Avant l'envoi : 0 bouton. Après l'envoi : 1 bouton, sur ce message seulement (1 sur toute la page).
   - Clic, motif saisi, OK : toast « Nachricht zurückgenommen ».
   - Écriture : 1 PATCH app_state.
   - En base, la marque `zurueckgenommen` est posée avec le motif.
   - Dans le fil, il reste 0 bouton et 1 mention « Nachricht zurückgenommen ».
   - **Déjà traité** : le message retiré n'a plus de bouton (0). Le geste ne peut donc pas être rejoué depuis l'écran.
   - pageerror : 0.
3. **Refus serveur**. Méthode :
   - Écritures directes sur `state:fuelreq` avec la session du compte de test (role authenticated, sub = uid du compte de test).
   - Chaque cas a été joué dans un sous-bloc annulé, à l'intérieur d'un DO lui-même annulé.
   - Après l'essai, version 317 et md5 de `state:fuelreq` identiques à avant ; `read_from` identique.
   - **0 ligne changée.**

   | Cas | Garde AUS (staging actuel) | Garde AN (dans la transaction) |
   |---|---|---|
   | changer le motif d'un message déjà retiré | accepté (1 ligne) | 42501 `chats/<id>/geaendert` |
   | retirer un message du fil | accepté (1 ligne) | 42501 `chats/<id>/retrait` |
   | écrire au nom du Mitarbeiter (von=ma) | non mesuré | 42501 `.../auteur` |
   | marquer le message d'un autre auteur (camp ma) | non mesuré | 42501 `.../auteur` |
   | marquer un message de plus de 30 min | non mesuré | 42501 `.../frist` |
   | geste permis (son message, moins de 30 min) | non mesuré | accepté (1 ligne) |

4. **Cloches** :
   - Session AUS : `glocke_senden` 1 (à l'envoi), `glocke_meldungen` 2, `glocke_unveraendert_lesen` 1.
   - Session AN : 8 au total sur 14 s :
     - `glocke_senden` 3 pour 1 envoi (probablement des reprises après l'abort, à confirmer) ;
     - `glocke_zurueckziehen` **1** pour 1 retrait ;
     - `glocke_unveraendert_lesen` 3, `glocke_meldungen` 1.
   - Pas de rafale.

## Limites

- Le refus serveur n'a pas été mesuré en HTTP : je n'ai pas modifié la clé `eigen_eintrag.chats_autor`, qui n'entrait pas dans mon mandat. Le code mesuré est une erreur SQL 42501 du trigger, sous la session du compte de test. À travers PostgREST, ce serait normalement un 403.
- Sous garde AUS, un PATCH HTTP interdit aurait été accepté et aurait modifié la base. Il n'a donc pas été joué.
- La garde serveur juge par CAMP : deux comptes du bureau comptent comme un seul auteur.
- Le Mitarbeiter n'a pas le bouton : seul le Leitstand le monte. Les fils du Mitarbeiter n'ont pas été visités.
- Le message envoyé sous AUS est tombé dans un autre fil que celui ouvert sous AN. Son bouton sous AN n'a donc pas été cliqué. Le cas « message plus ancien → la cloche reste » n'a pas été joué.
- Au staging restent 2 messages de test fictifs dans `state:fuelreq.chats` (1 retiré, 1 non), sur des transactions fictives. Aucun DELETE.

Scripts : r9-1122/ksz/haupt.cjs, serveur.cjs. Sorties : haupt-out.json, serveur-out.json.
