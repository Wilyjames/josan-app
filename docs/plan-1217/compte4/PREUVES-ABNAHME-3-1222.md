# Fiches de preuve de C4-ABNAHME-3 : le chemin de chaque métier (AU-4.1 à AU-4.6, AU-2.4)

**Version essayée** : copie d'essai `ddbaae2b81f` = h94 `50f7da4be46` + le correctif de vitesse `c2/fix-ville-lente-1222` @ dc9ba795ab5. La panne `app.stunde` (« t is not defined ») est corrigée dans h94 depuis 4b3b4699aa4 ; en réunissant les deux branches, c'est la version de h94 de `anschluss.js` qui est gardée.
**Clés** : `controle/CLES-CONTROLE-H94.tsv`, 2004 clés chargées, rien d'ajouté. **Semaine** inventée KW 52, jour réel du banc : mardi 22.12.2026, entre 13:00 et 13:30.
**Banc** : `bank.mjs`, app montée, base inventée, vrais clics de souris (1440) ou de doigt (390).
**À savoir** : pendant le balayage, les animations CSS sont coupées dans la page, car elles occupent le navigateur presque en entier (fiche V1). Pièces, objets et données ne changent pas. Le mouvement n'est donc pas jugé ici. Plusieurs sessions tournaient ensemble : les durées d'ouverture sont des ordres de grandeur.
Captures : `captures/abnahme-3/` (données inventées).

## E1 · AU-4.2a · Chercher un remplaçant depuis la Schicht
- **Rôle, largeur** : Geschäftsführung, 1440. 390 : non fait.
- **Départ** : Schicht « Beispielhausen Bf », jeudi 24.12.2026, Dario Beispiel absent, dans la pièce « Besetzung ». Plan de la semaine en version 25.
- **Clics** : ville → Einsatzleitung → la Schicht → « Ersatz einteilen » → dans le Wochenplan, « Ersatz vorbereiten » du jeudi → « Als Ersatz wählen » (Kira Vorlage) → « Ersatz bestätigen und Kette starten » → « Ja geben » → « Ausführen » (étape 1) → « Zurück zur Einsatzleitung ».
- **Attendu** : du besoin au remplaçant, réponse et conditions restantes visibles, bâtiment à jour au retour.
- **Obtenu, bon** : six pièces dans l'ordre Bedarf, Besetzung, Bestätigung, Bereitstellung, Durchführung, Nachweis. La fiche dit la cause, le responsable, le délai, les heures, le chemin et les huit conditions. Douze remplaçants proposés avec la source, une personne exclue avec sa raison, les six conséquences annoncées avant le « Ja », ce qui ne s'annule pas est nommé. Une autre session, au téléphone, a reçu « Kette gestartet : Ersatz für eine Schicht ».
- **Obtenu, pas bon** : 1) « Ersatz einteilen » ouvre la Baustelle au lundi, pas au jeudi demandé. 2) Au retour direct, le bâtiment dit toujours « Dario Beispiel ist abwesend ». 3) Une étape déjà « Freigegeben von … » reste marquée « noch zu genehmigen ».
- **Relecture** : base relue, plan en version 26, Kira Vorlage inscrite comme Ersatz le 24.12. Après un passage par le Wochenplan puis de nouveau la ville, le bâtiment est juste : l'absence du jeudi a disparu, il reste le TÜV.
- **Non fait** : la réponse de Kira Vorlage sur son téléphone, les étapes 2 à 6, Teamleiter et Wochenplan pas à pas.
- **Verdict** : vu en partie.

## E2 · AU-2.4 et AU-4.2g · Un lit occupé
- **Rôles, largeur** : Geschäftsführung et Unterkunft, 1440. 390 : non fait.
- **Départ** : « Wohnung Modell · Bett 2 », Dario Beispiel du 18.12. au 25.12.2026 ; « Haus Übungsblick · Bett 1 », Alba Testmann depuis le 13.12.2026.
- **Clics** : ville → Unterkunft → pièce « Bewohnt » → « Raum ganz öffnen » → le lit → chaque geste essayé.
- **Obtenu, bon** : la période, les sept nuits une par une (belegt, frei), le nom, le délai et la cause sont là. Plus de « Auszug » et « Auszug zurücknehmen » ensemble. Les deux rôles voient les mêmes gestes.
- **Obtenu, pas bon** : 1) « Einquartieren » est offert sur un lit occupé ce soir, sans dire que cela ne vaut que pour le 26. et le 27.12. 2) « Einquartieren », « Zeitraum oder Bett anpassen » et « Noch aktuell bestätigen » ouvrent tous la même page générale `/unterkunft` : le lit et la personne sont perdus. 3) Le bouton de retour y dit « Zurück zur Einsatzleitung » alors qu'on vient de l'Unterkunft ; il ramène bien à l'Unterkunft. 4) La pièce « Bedarf klären » dit « Kein offener Bedarf an Betten » ; la page Unterkunft liste au même moment 22 besoins, dont quatre personnes en KW 52.
- **Non fait** : déplacer une date et revalider les nuits ; lit occupé vu par un Mitarbeiter.
- **Verdict** : AU-2.4 vu en partie, AU-4.2g vu en partie.

## E3 · AU-4.2e · Fuhrpark et Fahrgemeinschaft
- **Rôle, largeur** : Geschäftsführung, 1440, toutes les pièces ouvertes.
- **Obtenu, bon** : Fuhrpark : Anfrage, Übergabe, Im Einsatz, Prüfen, Werkstatt, Außer Dienst ; un véhicule au TÜV expiré est devant sa porte, avec cause et responsable. Fahrgemeinschaft : de « Ohne Fahrt » à « Gefahren » ; chaque trajet dit conducteur, places, présence au plan, heure et lieu.
- **Obtenu, pas bon** : 1) un trajet bloqué par le TÜV dit « Gerade ist nichts zu tun » : aucun geste pour changer de véhicule. 2) « Bereit zur Abfahrt » compte 28 véhicules, le même trajet y est deux fois (`pa-fg-B1` comme Fahrgemeinschaft et comme Fahrt). La semaine inventée pose elle-même ces trajets dans les deux registres : à trancher par INNEN-W2. 3) À droite, « Was fehlt? nichts offen » pendant que le bâtiment montre des trajets arrêtés.
- **Places** : « 2 von 5 Plätzen » pour un conducteur et deux passagers. L'app compte partout ainsi (5 places de passagers) ; l'audit demande que le conducteur occupe une place selon le véhicule : règle à trancher.
- **Non fait** : remplacer réellement un véhicule, chevauchements, retour.
- **Verdict** : vu en partie.

## V1 · AU-11.3 · La ville au repos occupe le navigateur
- Mesuré dans trois sessions, Einsatzleitung ouverte ou ville seule, sans rien toucher : le navigateur travaille 99 % du temps, dont 67 à 90 % à recalculer les styles. Animations CSS coupées : 9 %. « Mouvement réduit » demandé par le système : toujours 97 %.
- Conséquence vue : des bâtiments restent longtemps sur « Wird gelesen … ». Geschäftsführung à 1440 : environ 32 s avec trois sessions ouvertes ; à 390 : pas de dessin après 13 s.
