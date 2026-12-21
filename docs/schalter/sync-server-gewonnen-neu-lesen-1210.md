# sync:server_gewonnen_neu_lesen_1210 (client) — le serveur a gagné : l'écran reprend le Stand enregistré
Prod 10.12 12:25Z : une saisie en file de plan:week:07.12-13.12.26 fusionnée « serveur gagne » ; l'écran gardait sa version,
« Plan senden » refusait (3 Schichten « noch nicht gespeichert »). AN : après une fusion où le serveur gagne, la marque d'écriture
est oubliée et la clé relue (relecture ciblée de l'App, n°460 ③). La version perdue reste sur l'appareil (ausstand:ueberschrieben).
AUS : rien. Code : `src/lib/storage.js` (fin de fichier + l.~2478), `src/lib/leseFehler.js` (zustandNeuLesen). Paie : aucun calcul touché.
Banc : `src/__tests__/server-gewonnen-neu-lesen-1210.test.js`.
