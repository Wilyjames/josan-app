# nav37 — écrans de P08/P09/P14 sur candidat 40 v2 @5ac1e98bc5 (local, piège v2, tentatives sortantes : 0)
16 captures (390/1440 × clair/sombre) : lm-lohn (Lohn & Gehalt, ouvre sur « Lohnabrechnungen »), lm-datencenter, lm-ma-stunden (P08 D10 : banc témoin, code déjà couvert), lm-lohn-nachweis.
Console : 0 ligne ; requêtes hors localhost : 0 ; aucun débordement horizontal relevé dans mesures.json.
**Limite** : « lm-lohn-nachweis » n'a PAS atteint l'onglet Nachweis (clic « text=Nachweis » absent : l'onglet n'est pas dans la rangée Lohn & Gehalt) → ces 4 captures montrent l'écran Lohnabrechnungen, pas le Nachweis. Non couverts : Nachweis (P09 NachweisTab, BueroKalender, SammelFreigabe), paquet Nachweis du Datencenter avec période (P14 b4), refus de chevauchement Büro P08 (migration 432990 + interrupteur lohn_buero_ueberlappung_server + graine). Il me faut le chemin d'entrée de ces écrans (ou une graine) pour les capturer.
Défauts vus : 0 sur les écrans atteints.

NB 12:38Z : les PNG de ce dossier ont été retirés (ils montraient des noms fictifs de la graine : colonne « Von » du Datencenter, sélecteur Lohn). Gardés en local ; mesures.json reste.

## 12:48Z — P09 Nachweis et Büro atteints (chemin de CTRL : LohnBereich)
Profil lohn de la graine, vue « Lohn & Gehalt » › onglet « Lohn (automatisch) » (sinon c'est l'écran Lohnabrechnungen) › barre `.lohn-bar .seg2` : « Nachweis » (3e bouton) et « Büro » (4e). Candidat 40 v2 @5ac1e98bc5, 390/1440 × clair/sombre = 8 captures locales, 0 sortie, console 0, pas de débordement horizontal de la page (scrollWidth = largeur).
- Nachweis 390 : Stundenzettel – Zusammenstellung, boutons, sélecteurs Mitarbeiter/Monat, champ AZK : lisibles, rien de coupé hors rangées d'onglets.
- Büro 1440 sombre : carte Rechnungsausgang, tableau Büro-Personal complet, lisible.
- Les rangées d'onglets (Lohn-Monat / Nachweis / Büro…) défilent à l'horizontale à 390 (« Bü » coupé au bord) : comportement de rangée défilante, pas de débordement de page.
Défauts vus : 0. PNG non déposés (ils montrent des noms et adresses de la graine) ; gardés en local.
