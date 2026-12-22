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

---
Troisième groupe, 22.12.2026, 13:00 à 14:05, semaine inventée KW 52. Deux versions, notées à chaque essai :
- **A** = ddbaae2b81f (h94 50f7da4be46 + dc9ba795ab5) ;
- **B** = a4053eda10b45af1bf87b50bcbdeca6b9a2e5c50 (c4/banc-h94-rapide-1222, base commune des testeurs, avec les corrections de mes premiers défauts).
Mêmes clés (CLES-CONTROLE-H94). Les animations CSS sont coupées dans mes sessions, pour pouvoir cliquer.

## E13 · AU-4.2a, AU-4.3, AU-2.4 · Les gestes dans la fiche (version B, Geschäftsführung, 1440)
- **Clics** : ville → Einsatzleitung → Schicht Beispielhausen Bf, 24.12.2026 → place « Dario Beispiel, 200 HELFER » → « Ersatz einsetzen » → Kira Vorlage → « Weiter zur Prüfung » → « Ja, diesen Schritt übernehmen ».
- **Bon** : tout se fait dans la fiche, au bon jour. La vérification dit qui remplace qui, le jour, les personnes touchées et « Rückgängig möglich, solange niemand die Schicht danach ändert ». Base relue : plan écrit, Kira y est ; la place dit « Kira Vorlage ». « Rückgängig » est offert (pas essayé).
- **Pas bon** : 1) dans la même fiche, à côté de « Erledigt. », le haut dit encore « Dario Beispiel ist abwesend » et « Was ist geplant? » cite encore Dario. L'enseigne reste rouge même en rouvrant le bâtiment. Elle devient juste (« Fahrzeug ohne TÜV ») seulement après l'avis du serveur, simulé par moi, et une réouverture. 2) Le passage a duré plus de 9 secondes sur « läuft … » (banc). 3) Deux gestes presque pareils, l'un sous l'autre : « Ersatz einsetzen » (sur place) et « Ersatz einteilen » (autre page).
- **Lit occupé** (Wohnung Modell · Bett 2, 5 nuits sur 7) : nouveau geste « Belegung ändern », formulaire dans la fiche (« Ab », « Bett »). Il ne rappelle ni la personne ni la fin du séjour, et n'a pas de « Bis ». Pas enregistré.
- **Corrections revues à l'écran** : bloc « Dossiers » mis en forme ; LN acceptés dits « erledigt » dans Einsatzleitung ; « Auf der Karte zeigen » ramène à la ville avec la chaîne, et la ville répond.
- **Reste** : à l'ouverture, à 1440, les « Dossiers » remplissent l'écran ; le bâtiment du métier est plus bas.
- **Vitesse** : Fuhrpark 2,3 s, Unterkunft 1,4 s, Einsatzleitung 8 s, Berichte 9 s (A : souvent 20 à 30 s).

## E14 · AU-4.3 · Une fiche, cinq réponses, six interactions
- **Fiches d'objets** (version A, 25 bâtiments, 1440 et 390, ouvertes par vrais clics) : les cinq questions sont là pour Schicht, Bett, Fahrzeug, Dokument, LN, Projekt, Rechnung, Tankanfrage, Abweichung, Material, Fahrt, Signal. Sans les cinq : Belege du petit bâtiment, un projet de Finanzen, un groupe de Störungen, le stock de véhicules de Kraftstoff. Les réponses « nicht gelesen » restent nombreuses chez Der Zwilling, Hände, Vorschlag et Sinne.
- **Responsable, délai, heures, conditions, chemin, renvois** : vus sur la Schicht (version B).
- **Interactions** (version B) : « Warum? », « Und wenn? », « Faden », « Auf der Karte zeigen » existent dans chaque bâtiment essayé (Einsatzleitung, Fuhrpark, Unterkunft, Kraftstoff ; Berichte sans la carte dans mon essai), mais **pour le bâtiment, pas pour l'objet** touché. « Warum? » répète souvent la ligne du haut ; à l'Unterkunft : « Die Ursache ist nicht gelesen ». « Und wenn? » quitte le bâtiment et ouvre le même « Was wäre, wenn? » général partout, sans l'objet.
- **Pas vu** : tri par heures, aperçu d'impact et Verlauf dans la fiche d'un objet.
- **Contradiction** : Unterkunft, à droite « Was fehlt? nichts offen », dans le bâtiment « Aufenthalt zu bestätigen » et un dossier « Bett fehlt Probeheim · hier dran ».
- **Verdict** : vu en partie.

## E15 · AU-4.4, AU-4.1, AU-4.5 · Au téléphone, 390 (Geschäftsführung)
- **Bon** (B) : par « Alles finden » → « Innen ansehen », Einsatzleitung, Mitarbeiter, Sakra, Verwaltung, Fahrgemeinschaft et Unterkunft s'ouvrent dessinés. Vus sur A : Teamleiter, Projektmanager, QM, Fuhrpark, Kraftstoff, Material, LN-Management, Wochenplan, Berichte, Finanzen, Geschäftsführung, Statistiker, Signale, Regler, Administrator, Baustelle, Sinne ; Kommunikation avec ses seuls Belege. Page jamais plus large que l'écran.
- **Fiche d'une Schicht bloquée** (B) : lieu, jour, cause, « Zuständig Einsatzleitung », « Frist in 2 Tagen (24.12.2026, 07:00 Uhr) », « 7,5 Std. hängen daran ». Mais quatre gestes de même rang, dont le premier est à environ 650 points sous le titre, et trois autres boutons de places avant lui ; pas UNE action.
- **Schicht non pourvue par la ville** (A) : Testdorf BÜ, 25.12.2026 : « blockiert », « es fehlt: 100 SI », 15 Std. ; ni délai ni responsable en tête, pas d'action principale.
- **Pas bon** : le bandeau « Geht die ganze Woche auf? » et « Fünf Fragen » couvrent la moitié basse du téléphone, même dans un bâtiment ; la fiche n'a que 190 points visibles. Dans la vue d'ouverture (B), Einsatzleitung, Sakra, Projektmanager, Statistiker et les gares 1 et 7 ne se touchent pas (sous d'autres étiquettes ou hors de la carte).
- **Référence manquante** : la phrase « Schicht im Wochenplan prüfen » n'est pas dans le code du Planspiel ; aucun cas joué.
- **Lit occupé à 390** (B) : même fiche et mêmes gestes qu'à 1440.
- **Verdict** : AU-4.4 pas encore.

## E16 · AU-4.6, AU-4.2c, AU-4.2i · Un LN du téléphone au bureau, avec refus et correction
- **Version A.** Rôles : Mitarbeiter (Sakra) à 390, Geschäftsführung à 1440. **Départ** : j'ai retiré de la base inventée le LN de Musterstadt Gbf du 21.12.2026.
1. **Dépôt** : téléphone « LN: fehlt · hochladen » → fichier → « LN hochgeladen — Danke! ». Base : `hochgeladen`. Bureau : « zu prüfen » dans LN-Management.
2. **Refus** : « Leistungsnachweis prüfen » ouvre la bonne semaine ; accepter et refuser restent fermés tant que le fichier n'est pas ouvert. « Ablehnen » avec motif → base `abgelehnt`. Téléphone : « LN: abgelehnt: Unleserlich / schlechte Qualität » avec « hochladen ». Bâtiment rouvert : pièce « Korrektur », « abgelehnt ».
3. **Preuve corrigée** : second fichier → base `hochgeladen`, le nombre de refus est gardé ; bureau « zu prüfen ».
4. **Accord** : base `geprueft` ; téléphone « LN: ✓ geprüft » ; bâtiment « Archiv, angenommen ».
5. **Doublon** : deux téléphones du même compte ouverts, deux envois. Le premier est gardé, le second lit « Ein anderes Gerät war schneller — deine Änderung wurde NICHT gespeichert ». Une seule entrée.
- **Pas bon** : au retour direct, et même ouvert quand l'avis du serveur arrive, le bâtiment dit encore « zu prüfen » après le refus ; juste après réouverture. À l'étape 3, le petit bâtiment des Belege dit encore « Abgelehnt · Musterstadt Gbf » à côté de « zu prüfen » (K4 annonce une correction : c4/ville-uploads-1222 @ 83503db1e59, pas dans mes versions).
- **Non fait** : le mot « zugeordnet » suivi pour ce LN, le contrôle du LN au bureau à 390, le même parcours sur B.
- **App du Mitarbeiter** (B, 390) : « Heute » montre la Schicht, le temps restant et un geste principal, « Ich bin vor Ort » ; dessous, « Alles bereit für Mi 23.12. », « Als Nächstes: Nichts zu tun ». L'ancien écart « 0 bei dir / 3 offen » n'est pas réapparu pour cette personne. Les bâtiments Mitarbeiter (8 pièces) et Sakra (6 pièces) sont dessinés à 1440 (A) et 390 (B). « Ich bin vor Ort » n'a pas été touché.
- **Verdicts** : AU-4.6 vu en partie ; AU-4.2c vu en partie.

## E17 · AU-2.4 · Troisième rôle
- Einsatzleiter (A, 1440), Unterkunft : « Kein Recht auf dieses Innere. » : fermé, mais sans dire qui y a droit. Rôle Unterkunft : mêmes gestes que la Geschäftsführung. Mitarbeiter (B) : pas de Planspiel, donc aucun lit à toucher.

## V2 · AU-11.3 · La ville au repos, version B
- Toujours 99 à 100 % de travail, dont 67 à 95 % en calcul des styles, à 1440 et 390, sans rien toucher, **même animations CSS coupées** (le 9 % de V1 ne se retrouve pas). App du Mitarbeiter : 1 %.
- Environ 9 images par seconde ; à chaque image, l'app déplace les points `circle.licht` et les objets `g.fx-ding`, aussi quand un bâtiment couvre la ville. Les cacher ne suffit pas, et couper une à une 14 des 18 feuilles du Planspiel non plus : la cause exacte n'est pas trouvée.

## E18 · AU-2.4, AU-4.2g · Changer l'occupation d'un lit, dans la fiche (version B, Geschäftsführung, 1440)
- **Départ** : Wohnung Modell, Bett 2, Dario Beispiel du 18.12. au 25.12.2026 ; Bett 3, Linus Tannreich, mêmes dates.
- **Lit déjà pris** : « Belegung ändern » → « Ab » 24.12.2026, « Bett » Bett 3 → « Weiter zur Prüfung » : « bereit », sans un mot sur Linus. Après « Ja » : « Nichts wurde geändert », « Bett „bett 3“ ist in diesem Zeitraum schon belegt ». Base relue : inchangée. La protection est bonne, l'aperçu la dit trop tard. Texte à corriger : « Bett Bett 3 ».
- **Date changée** : « Ab » 23.12.2026 → « Ja » → « Erledigt ». Base relue : le séjour va maintenant du 23.12. au 25.12. **Les nuits du 18. au 22.12., déjà passées, ont disparu du registre**, et la vérification ne l'annonce pas. Dans la même fiche, « Welche Nächte? » montre encore 21. et 22.12. occupées.
- **« Rückgängig »** → « Zurückgenommen. ». Base relue : 18.12. au 25.12., exactement comme au départ.
- **Verdict** : vu en partie.

---
Quatrième groupe, 22.12.2026, 14:05 à 14:20. **Version C** = 38a12c17804175d1f1b83989b63ecd12e3ccc194 (c4/banc-h94-rapide-1222). Geschäftsführung, semaine inventée KW 52, base relue après chaque « Ja ».

## E19 · AU-4.2a, AU-4.2i · Les trois états d'un LN dans l'Einsatzleitung (1440)
- **Départ** : 21.12.2026 : Musterstadt accepté, Modellingen seulement envoyé, Beispielhausen sans LN (retiré par moi de la base inventée).
- **Obtenu, juste** : Musterstadt « akzeptiert », plus de demande ; Modellingen « Leistungsnachweis nicht geprüft », LN-Management, geste « Nachweis prüfen » ; Beispielhausen « Leistungsnachweis fehlt. Für diese Schicht liegt keiner vor », avec aussi « Durchführung nicht eingetragen ».
- **Registre illisible** (mon erreur d'écriture, puis réparée) : l'app a dit « Leistungsnachweis: nicht gelesen », jamais « fehlt » : juste. Mais elle montrait alors la Schicht « erledigt », en vert.
- **Verdict** : correction c4/fix-ln-geprueft-1222 vue.

## E20 · AU-4.2h, AU-4.2e, AU-4.2b · Écritures des métiers dans la fiche (1440)
- **Material**, Handlampe, stock 1 : « Material ausgeben » 3 pièces → « So kann nichts übernommen werden. Im Lager sind nur 1 Stück. », bouton fermé. 1 pièce pour une personne non planifiée → motif demandé. Avec motif → « Erledigt », une seule sortie dans la base. « Rückgängig » → sortie marquée annulée. **Pas bon** : à côté de « Erledigt », la fiche dit encore « 1 Stück frei im Lager », « 1 im Lager, 0 ausgegeben ».
- **Véhicule** XX-UE 101, TÜV expiré le 16.12. : « Fahrer zuordnen » à une personne sans permis enregistré → refus ; à une personne qui conduit déjà → motif demandé ; avec motif → « bereit », puis après le « Ja » seulement : « TÜV abgelaufen — Fahrzeug darf nicht genutzt/zugeordnet werden ». Rien n'est écrit dans les trois cas : bonne protection, dite trop tard.
- **Nachtrag**, Projekt Übung Drei : « Nachtrag erfassen » → « Erledigt … beim Kunden kommt noch nichts an ». Bâtiment rouvert : pièce « Nachtrag vorbereiten », « Nachtrag N-001, erfasst ». Annulation offerte, pas essayée.
- **Kraftstoff** : aucun geste sur place dans les fiches ouvertes ; dépôt d'un Tankbeleg non fait.
- **Verdict** : trois écritures vues ; retours et contrôles restants non faits.

## E21 · AU-4.1 · Geschäftsführung après la correction du style
- 390 : « Übergabe », « Dossiers », « Was Josan darf », « Getan oder geschafft » mis en forme, puis le bâtiment ; page pas plus large que l'écran. Dessin après 24 s (session seule à cliquer, une autre ouverte) : trop long. 1440 : même mise en forme, le bâtiment et ses huit pièces visibles dès l'ouverture ; dessin après 26 s. À droite, les cinq questions disent toutes « nicht gelesen », alors que le bâtiment écrit « 4 von 10 Einträgen kommen nicht weiter ». Captures non jointes (elles montrent des montants, inventés).

---
Cinquième groupe, 22.12.2026, 14:20 à 14:45. **Version D** = 824d03376240812dca83636a5cf5c393aed028a3 (c4/banc-h94-rapide-1222). Clés CLES-CONTROLE-H94, plus `perf:planspiel_karte_ruhe_1222`. **Animations CSS gardées** cette fois. Base inventée, relue après chaque écriture.

## V3 · AU-11.3 · La clé `perf:planspiel_karte_ruhe_1222`, mesurée par un autre que son auteur
Même version, même banc, un essai avec et un sans la clé, 4 secondes au repos, 6 secondes après l'ouverture.

| Vue | sans la clé | avec la clé |
|---|---|---|
| 1440, ville | travail 100 %, styles 87 %, 4 images/s | 72 %, 32 %, 47 images/s |
| 1440, Fuhrpark ouvert | 100 %, 86 %, 6 images/s ; ouverture 7,5 s | 64 %, 18 %, 51 images/s ; ouverture 1,4 s |
| 390, ville | 100 %, 90 %, 2 images/s | 89 %, 61 %, 23 images/s |
| 390, Fuhrpark ouvert | 100 %, 94 %, 4 images/s ; ouverture 14,8 s | 68 %, 33 %, 47 images/s ; ouverture 2,3 s |

- Un passage par case ; à 390 avec la clé, l'attente avant mesure était de 3 s au premier essai (10 images/s) et de 6 s au second (23).
- **Jugement** : gain net et utile. Au repos la page travaille encore 64 à 89 % : pas encore au repos. Le banc dessine sans carte graphique ; un vrai appareil peut différer.

## E22 · AU-2.4, AU-4.2g · Le lit, après correction (1440 et 390)
- « Ab » 23.12. : « Bisher: 18.12.2026 bis 25.12.2026, Bett 2. Achtung: Die Nächte vom 18.12.2026 bis 22.12.2026 stehen dann nicht mehr im Verzeichnis. Hat Dario Beispiel dort geschlafen: den Beginn stehen lassen. » **Juste**, aux deux largeurs.
- « Bett 3 » : « Achtung: Bett 3 belegt 24.12.2026–25.12.2026 · Linus Tannreich. », avant le « Ja ». **Juste**, aux deux largeurs. Le mot d'état reste « bereit ».
- Début plus tôt (16.12.) : aucun avertissement (1440). **Juste.** Pas enregistré.
- **Le serveur refuse vraiment** : après le « Ja », « Bett „bett 3“ ist in diesem Zeitraum schon belegt — nichts gespeichert. Bitte ein anderes Bett oder einen anderen Zeitraum wählen. » Base inchangée. C'est le déclencheur `app_state_exklusiv_a4` (migration 20261219510000), actif seulement avec la clé `fix:exklusiv_ressource_1219`. Sans elle, le double serait écrit (lu dans le code, pas essayé).
- Le formulaire ne nomme toujours ni la personne ni la fin ; la vérification le fait.

## E23 · AU-4.6, AU-4.2i · Le LN en entier, contrôle au bureau à 390
1. Téléphone : dépôt → « LN: hochgeladen ✓ ». Bureau 390 : Berichte → fiche → « Leistungsnachweis prüfen » → bonne semaine ; accepter et refuser fermés tant que le fichier n'est pas ouvert ; le fichier s'ouvre.
2. Refus, motif et note → base `abgelehnt` ; téléphone : le motif et « hochladen ». 3. Correction → `hochgeladen`, un refus gardé ; le petit bâtiment des Belege **ne dit plus** « Abgelehnt » : l'ancienne contradiction n'est pas réapparue. 4. Accord → `geprueft` ; téléphone « LN: ✓ geprüft ».
- **Pas bon** : 1) un bâtiment resté ouvert à 1440 ne change pas après l'avis du serveur, il faut le rouvrir ; 2) à 390, « ← Zurück zur Einsatzleitung » recouvre « Abbrechen » dans la question « Nachweis akzeptieren? » ; 3) la carte dit « Eingereicht » et « ohne LN » côte à côte.
- **Non fait sur D** : doublon (vu sur A), « zugeordnet ».

## E24 · AU-4.2a · Le remplaçant : envoi, réponse, annulation
- **Préparation** : le compte Mitarbeiter du banc a été relié à Kira Vorlage dans la base inventée.
- « Ersatz einsetzen » (24.12., Kira pour Dario) → plan écrit ; le téléphone de Kira dit encore « frei », car le plan n'est pas envoyé. La fiche le dit : le Bescheid demande son propre Ja.
- « Plan senden » → l'app nomme deux personnes, puis s'arrête sur neuf Schichten après l'expiration d'un Nachweis (« Ohne diese Schichten » / « Mit Begründung senden »), puis demande un dernier accord pour une personne. Résultat exact : « Gesendet an 1 von 2. Nicht gesendet an: Dario Beispiel. »
- Téléphone : « 1 Schicht wartet auf deine Antwort » → « Bestätigen » → « bestätigt ». Bureau après relecture : Kira au plan, « alle haben zugesagt », il ne reste que le TÜV.
- **Annulation** (23.12., Ida pour Dario) : « Rückgängig » tout de suite → base exactement comme avant. **Pas bon** : une fois le résultat fermé, je n'ai plus trouvé d'annulation ; le journal est en lecture seule.
- **Protection juste** : remplacer une personne présente est refusé (« Erst die Abwesenheit eintragen »).
- **Pas bon** : 1) trois confirmations pour un envoi, dont une cite des personnes hors des deux destinataires ; 2) au chargement, le téléphone montre 1 à 2 secondes une page sans style (vu deux fois sur trois mesures, banc).

## E25 · AU-4.2e, AU-4.2f, AU-4.5 · Véhicule, Tankbeleg, grand groupe
- **Véhicule** XX-UE 105 : de Sverre Morgental à Enno Sandmark avec motif → écrit, l'ancienne attribution est fermée à la minute. « Rückgängig » → revenu à Sverre, avec le passage gardé dans l'historique.
- **Tankbeleg** : téléphone (compte relié à Arvid Brachfeld) → « Tankbeleg fehlt » → photo, km, montant inventé de 1,00 € → « Beleg erhalten ». Bureau rouvert : pièce « Tankbeleg zu prüfen ». Contrôle au bureau non fait.
- **Grand groupe** : Der Zwilling → « Störungen », 84 signaux → « Raum ganz öffnen » : 40 enseignes visibles, aucune ne se chevauche, « Raum wieder schließen » ramène. **Pas bon** : la plupart portent le même texte, « Pflicht nicht gedeckt vor dem Einsatz, heute », sans personne ni lieu. Si les 84 sont tous atteignables n'est pas vérifié.

---
Sixième groupe, 22.12.2026, 14:40 à 14:50. **Version E** = c4/banc-h94-rapide-1222 @ 4e45fdcb39f11cad80e50b8a8fca37315c96e986, fusionnée dans ma copie d'essai avec c4/ville-uploads-1222 @ 6695f8f04f4 (sans conflit, copie non poussée). Mêmes clés que D ; `planspiel:ville_uploads_1222` est allumée. Base inventée neuve.

## E26 · AU-4.6 · Les pièces du LN avec c4/ville-uploads-1222 (bureau 1440, contrôle à 390, téléphone 390)
- Refus (la note au Sakra est obligatoire, l'app attend) → Belege : « Prüfung », « Abgelehnt · Musterstadt Gbf · heute ».
- Correction envoyée → Belege : « Zuordnung », **« Neu nach Ablehnung · Musterstadt Gbf · heute »**, à part des huit autres ; LN-Management « zu prüfen ». Les deux bâtiments sont d'accord.
- Accord → « Archiv », « angenommen » ; « Ablage » passe de 517 à 518.
- **Bon** : la promesse de K4 est tenue. « Zugeordnet » est maintenant suivi. Le nombre de refus n'a pas été vu sur l'enseigne (la base le garde : 1) ; pas cherché ailleurs.
- **Pas bon** : la fiche d'un LN déjà envoyé offre encore « LN anfordern » ; « Abbrechen » est aussi recouvert dans « Nachweis ablehnen? » à 390.

## E27 · Corrections de COORD4 revues, et Material
- **TÜV expiré** : « So kann nichts übernommen werden … TÜV abgelaufen » dès la vérification, le « Ja » n'agit pas. **Juste.**
- **Registre des LN illisible** : les trois enseignes disent « Nachweis nicht gelesen », sans vert. **Juste.** Si le texte du registre est abîmé, l'app garde le dernier état connu, sans le dire dans l'enseigne.
- **Retour de Material** : « Rückgabe freigeben oder ablehnen » et « Rückgabe buchen » ouvrent l'aperçu général de Material-QR, sans l'objet et pas à « Prüfen & Entscheiden ». La page dit « Keine Rückgabe überfällig » en vert, et plus bas « 1 überfällig ». Le retour lui-même n'a pas été joué.

---
**EN PAUSE le 22.12.2026 vers 14:50, sur l'ordre d'arrêt transmis par COORD4.** Septième groupe inachevé. **Version F** = c4/banc-h94-rapide-1222 @ 296eff15e14ef55e65d96353635a9527b1f0c04c, réunie dans ma copie d'essai (non poussée) avec c4/ville-uploads-1222 @ 6695f8f04f4. Geschäftsführung, 1440, base inventée.

## E28 · AU-4.2e, AU-4.2h · Ce qui a été vu avant l'arrêt
- **Véhicule au TÜV expiré**, « Fahrzeug frei machen » → « Erledigt » ; base relue : plus personne attribué. Rendre libre reste possible. **Juste.**
- **Stock de Material** : après une sortie de la dernière Handlampe, la fiche dit encore « 1 im Lager, 0 ausgegeben ». Après l'avis du serveur (simulé) et une réouverture : « 0 im Lager, 1 ausgegeben ». Sans l'avis, réouverture seule : fiche non lue, à refaire.
- **Tankbeleg, pour K4** : aucun geste sur place trouvé dans Kraftstoff, pièces « Tankbeleg fehlt » (Arvid Brachfeld) et « Tankbeleg zu prüfen ». Dans la seconde, « Tankbeleg prüfen », « teilweise annehmen » et « ablehnen » sont proposés comme des liens vers une autre page ; non touchés.

## Reste à faire à la reprise
« Auf der Karte zeigen », remplacement et véhicule à 390 ; stock après réouverture seule ; retour et réservation de Material ; contrôle du Tankbeleg au bureau ; suite du Nachtrag ; accès aux 84 signaux ; doublon LN sur la base commune ; « Ich bin vor Ort » ; les cinq questions, la fiche mobile et Kommunikation/Anträge à rejuger quand leurs corrections arrivent.
