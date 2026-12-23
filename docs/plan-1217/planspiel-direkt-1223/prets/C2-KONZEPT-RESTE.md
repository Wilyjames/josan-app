PRÊT · betr (Z_betr) · c2/direkt-betr-1223 @ 659e86d759c · égalité 75/76 et 75/76 (2 mondes inventés, le 76e est voulu, voir a) · 65 à 100 ms, 12 à 13 lectures

**À poser avec : `prets/C2-KONZEPT-RESTE-betrieb.diff`** (depuis planspiel-direkt-1223 : `patch -p1`). Sans lui, une source en échec affiche « undefined » dans `seite/betrieb.js`. Avec le muster complet, la page patchée rend exactement le même HTML.

Écarts voulus avec betrieb-bauen.py :
- a. `probe.bett` : « keine Unterkunft mit Preis » était écrit en dur ; le nombre de maisons avec un coût par mois est maintenant lu. Le prix par nuit reste « fehlt ».
- b. Textes : « in dieser Kopie » retiré ; « wäre es 1 Fahrt / wären es n Fahrten ».
- c. Droits : 9 des 10 tables sont fermées par le serveur à toute session (revoke authenticated). Seule `ansicht_rechte` est comptée ; les six autres lignes sont « nicht gelesen » (`rechteOffen`), sans appel 403 inutile. Les compter en direct demanderait une RPC de comptage : pas faite.
- d. Umweg % : la vraie valeur enregistrée est lue (le script la supposait absente).
- e. `stand` = heure de la lecture ; les jours sont ceux de Berlin ; une clé de réglage absente = standard de l'app, une clé cachée ou tombée = « nicht gelesen » (8e état, seulement s'il y en a un).
- f. Personnes et chantiers connus : lus dans les Stammdaten, sans dépendre de Z_kern.

Preuves : 9 tests betr (UTC et Berlin), eslint propre ; pannes jouées sur le banc (app_config, ansicht_rechte, tout) ; lu aussi avec quatre comptes (chefin, teamleiter, statistiker, fahrgemeinschaft). Pas joué : la suite complète, ni la page dans l'app.
