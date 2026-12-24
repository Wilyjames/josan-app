# statistik:zahl_oeffnet_1224 : chaque nombre ouvre ce qui le compose

**Clé** : `read_from["statistik:zahl_oeffnet_1224"] = "an"`. Absente ou « aus » : les nombres d'hier, sans clic (Kraftstoff, Unterkunft et Sonstige gardent leur « Herkunft » d'hier).

**Écrans** : Rentabilität (tableau, Summe, « je Kunde », « ohne Baustelle »), Wirtschaft (Kosten, Ergebnis, Marge, Verlauf, Vergleich, Belege), Baustellen-Pilotage (phrase sous le tableau). Un clic ouvre la liste juste sous la ligne, un second clic la ferme. Chaque part mène à son entrée : la facture, le Kasten du Wochenplan, l'article, la réparation, la maison, la semaine du Kraftstoff.

**Rien de recalculé** : les parts viennent des mêmes objets que le nombre. Si elles ne font pas le total au centime, la différence est écrite sur sa propre ligne (« Rundung » ou « Nicht einzeln belegt »).

**Lohn** : par Kasten, jamais par personne. Les Kästen avec une ou deux personnes sont réunis quand le profil ne voit pas le Verdienst par personne. Un écran absent du menu : la part reste écrite, sans bouton. Aucun droit changé, rien n'est enregistré, aucune migration.

**Rückweg** : « aus ».

**Empfehlung: an**

**Banc** : `src/__tests__/zahl-oeffnet-1224/zahl-oeffnet.test.jsx`.
