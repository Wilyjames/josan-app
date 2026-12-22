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

---
Deuxième groupe, même version, mêmes clés, rôle Geschäftsführung, 1440, entre 13:20 et 13:35. Les pièces ont toutes été ouvertes ; les fiches citées ont été touchées. La base du banc contient depuis E1 le remplaçant du 24.12.

## E4 · AU-4.2b · Projekte, Projektmanager, Baustelle
- **Bon** : bâtiment Projekte, de « Projekt aufsetzen » à « Abgeschlossen ». « Projekt Übung Zwei » : 2100 Std. planifiées, « 300 Std. mehr als im Vertrag », responsable, geste « Nachtrag für Mehrstunden erfassen ». « Projekt Übung Eins » : 3 Schichten sur 10 ne peuvent pas avoir lieu, 38 hors période. Baustelle « Probeheim Strecke » : huit pièces avec Schichten, personnes, véhicule et matériel.
- **Pas bon** : 1) au même moment, le Projektmanager dit « Nichts ist blockiert », « Über dem Vertrag: gerade leer » et « Kein Vertragswert eingetragen » pour les trois projets, alors que Finanzen coche « Vertragswert eingetragen ». 2) Pièce « Nachweis: nicht gelesen » à la Baustelle, dont la pièce suivante montre pourtant le Nachweis « angenommen ». 3) Aucune position LV vue dans ces bâtiments.
- **Non fait** : créer un Nachtrag, alertes LV regroupées, 390. **Verdict** : vu en partie.

## E5 · AU-4.2d · Verwaltung et QM
- **Bon** : Empfang, Prüfbüro, Archiv, Fristenraum, Erneuerung, Klärung. Un document expiré dit depuis quand, combien de Schichten sont touchées, les heures et le responsable ; les conditions séparent « Heute gültig » et « Gültig für alle Schichten der Woche ». QM : une Abweichung à sa pièce, cinq conditions, geste « Abweichung bewerten ».
- **Limite dite par l'app** : « Einweisungen: noch nicht in der App. »
- **Non fait** : exclusion à l'heure de la mission essayée dans le plan, données limitées selon le rôle, 390. **Verdict** : vu en partie.

## E6 · AU-4.2f · Kraftstoff
- **Bon** : Angefragt, Geld freigegeben, Tankbeleg fehlt, Tankbeleg zu prüfen, Rückzahlung, Abgeschlossen. Un Beleg manquant dit depuis combien de jours et chez qui ; une demande avec TÜV expiré reste à décider, la cause est écrite.
- **Non fait** : déposer un Beleg, l'attribuer, le contrôler, 390. **Verdict** : vu en partie.

## E7 · AU-4.2h · Material
- **Bon** : sept pièces, de « Bedarf klären » à « Defekt oder verloren » ; stock sous le minimum, matériel dehors depuis plus de 7 jours, retour sans photo.
- **Pas bon** : les quatre besoins « Mit keinem Artikel verbunden » nomment un responsable mais disent « Gerade ist nichts zu tun ». Aucun transfert possible montré.
- **Non fait** : réserver, sortir, vérifier que le stock ne baisse qu'une fois, 390. **Verdict** : vu en partie.

## E8 · AU-4.2i · Berichte et LN
- **Départ** : trois LN du lundi 21.12. acceptés dans la semaine inventée (état `geprueft`), un à contrôler, un refusé en KW 51.
- **Bon** : bâtiment Berichte, de « Noch nicht fällig » à « Archiv » : trois « angenommen », un « zu prüfen », le retard de la KW 51 par Baustelle, le refus avec « Korrektur nachfassen ».
- **Pas bon, grave** : Einsatzleitung → pièce « Nachweis » → Musterstadt Gbf, 21.12. : « Leistungsnachweis fehlt. Für diese Schicht liegt keiner vor » avec le geste « Nachweis anfordern », et plus bas dans la même fiche « Leistungsnachweis: geprueft ». Même chose pour Probeheim Strecke. On redemanderait une preuve déjà acceptée. Cause lue : `einsatzWoche.js:46`, la liste `LN_BELEGT` ne contient pas `geprueft`, l'état que l'app écrit. Sur la carte, la gare 5 dit aussi « noch nicht erfasst, 75 Std. warten ».
- **Pas bon** : la pièce « Korrektur » dit « Kein Nachweis ist zurückgegeben » alors qu'un LN refusé attend dans « Rückstand ».
- **Non fait** : refuser un LN et suivre sa correction, 390. **Verdict** : vu en partie.

## E9 · AU-4.2j · Anträge et Kommunikation
- **Kommunikation** : aucune pièce du métier, seulement le petit bâtiment des Belege, vide. « Noch nichts erfasst » et les cinq questions « nicht gelesen », pendant que le menu compte 17 messages.
- **Anträge** : pas de bâtiment trouvé depuis la ville. « Alles finden » → « Anträge » ouvre la fiche du module « Anträge (antr) » ou une liste de réglages, avec le texte « der Zustand des offenen Fensters (App.jsx) ». Dans la maison de la Geschäftsführung, les demandes ont par contre leur type, leur personne et leur attente (« Schichttausch – … wartet seit 1 Tag ») : « Antrag · 1 » n'a pas été revu.
- **Verdict** : pas encore.

## E10 · AU-4.2k · Finanzen et Statistiker
- **Bon** : pièces de « Vertrag und Verbrauch » à « Archiv », facture en retard devant sa porte avec délai et conditions ; Statistiker : coûts sans Baustelle avec une proposition d'attribution.
- **Pas bon** : 1) « Rechnung fehlt: gerade leer » alors que les trois projets de la pièce voisine disent « Rechnung fehlt noch ». 2) Une Baustelle est « Defizit bestätigt » avec « Kosten vollständig » coché, alors que son projet dit « Kosten unvollständig » et que 16 coûts sont sans Baustelle.
- **Non fait** : ouvrir un montant jusqu'à ses composantes, 390. **Verdict** : vu en partie.

## E11 · AU-4.2l · Geschäftsführung, Signale, Administrator, Der Zwilling
- **Bon** : quatre bâtiments dessinés. Regler : les neuf pièces sont lues, plus aucun « Stand nicht gelesen ». Administrator : « leer, nicht alles gelesen » au lieu d'un faux zéro.
- **Pas bon** : « Vorschläge » : 64 attendent un Ja, et dessous « Kein Vorschlag offen » ; de même « könnte mehr allein » contre « Keine Stufe vorgeschlagen ». Signale : un seul signal, alors que « Störungen » en montre 84.
- **Non fait** : suivre une décision jusqu'au contrôle, Umsetzung, 390. **Verdict** : vu en partie.

## E12 · AU-4.1 et AU-4.5 · Ce qui vaut pour tous les bâtiments
- **Bon** : 22 bâtiments vus dessinés avec pièces numérotées, couloir, portes, vraies personnes et vrais objets (inventés). Une pièce vide dit le plus souvent pourquoi (« Keine Zusage fehlt. »), mais Projektmanager, Finanzen, QM et Signale disent seulement « gerade leer ». Beaucoup d'objets : « + 10 weitere », puis « Raum ganz öffnen » les montre tous, la fiche garde « Raum wieder schließen » ; essayé avec 28 trajets et 13 objets de la Besetzung.
- **Pas bon** : dans une maison avec « Dossiers », une liste sans style précède le dessin.
- **Verdict** : AU-4.1 vu en partie, AU-4.5 vu en partie (1440).
