# MA-2 · Meine Nachweise : tableau des écrans et des gestes

Branche `c4/ma-nachweise-1223` @ f1b026c1c7a, qui contient la tête du Mitarbeiter `c4/ma-tete-1223` @ 6e64e5631b2. Vraie app compilée, clés de la production H96, monde inventé, 23.12.
Image avant/après à 360 : `docs/plan-1217/compte4/captures/ma-nachweise-1223/avant-apres-360.jpg` (noms inventés).

**Lecture :** FAIT = ouvert, corrigé s'il le fallait, revu après. MANQUE = il reste ce qui est écrit.
**Personnes :** Schicht aujourd'hui et Sakra (Enno), conducteur, nuit, nuit Sakra, sans Sakra, compte neuf.
**Console :** aucun refus après correction. Deux 400 restent (`ln_mail_versand_ln`, et une relecture de `notifications`) : le banc ne sait pas lire ces formes de demande ; pas vérifié en production.
**Cloches :** jusqu'à 13:30 mon banc les écrivait dans l'ancien magasin (défaut signalé par RECETTE). Corrigé, puis gestes à cloche rejoués à 360 : aucun refus.
**CSS :** 8 onglets à 320, 360, 390, 414, 768, 1024, 1440 et 1920 : 64 vues, aucune page trop large. Mesuré avant les deux derniers commits, qui touchent le document ouvert (remesuré aux huit largeurs) et un titre de la Übergabe.
**Rapide ? :** à 360, processeur ×4, 8 Mbit/s et 60 ms, avant → après : Heute 0,6–1,7 → 0,7–1,8 s ; Plan 0,1–0,3 → 0,2–0,3 s ; Stunden 0,2–0,5 → 0,2–0,5 s ; Material 0,2–0,3 → 0,3–0,4 s ; Profil 0,6–0,7 → 0,6–0,7 s. Mesuré sur 4e23508e6b6, avant la fusion de la tête.

**Réseau coupé :** joué à 360 sur `c4/ma-nachweise-1223b` @ ae3b92be617 (tête 1223b @ 5d6a295fe04 plus deux commits), appels au serveur vraiment coupés. Lignes 35 à 41. Le lot 3 est sur 4f59cabeaca.

## Écrans

| # | Écran | Ouvert à 360 | Juste ? | Compréhensible ? | Rapide ? | Console | CSS sept largeurs | Défaut → correction | Preuve après | État |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Stunden (Tag, Woche, Monat) | 13:16 | oui, après correction | oui | oui | propre | rien vu | 128 h en haut, 120 h au mois sans explication → « dazu 8-h-Minimum +x » (d462826b148) ; aucun chiffre changé | écran | FAIT |
| 2 | Stunden › feuille du jour | 13:07 | oui, après correction | oui | oui | propre | 360, 1024, 1440 | une Ist refusée se lisait « wird geprüft » → « abgelehnt » avec la raison (821cf1db41d, d462826b148) | image | FAIT |
| 3 | Plan › Schicht, « Nach der Schicht » | 13:16 | oui, après correction | oui | oui | propre | 360, 1024 ; 1440 en panneau à droite | LN en photo impossible, Bautagebuch introuvable, nuit « heute » fausse → corrigés (821cf1db41d) | écran | FAIT |
| 4 | Bautagebuch | 13:16 | oui | oui, après correction | oui | propre | 360, 1024, 1440 | « Frost » coupé, « Sturm » impossible à toucher, choix illisible → corrigés (3bf9d909303, 604d20b2a37) | écran | FAIT |
| 5 | LN › ma liste (Sakra) | 11:53 | oui | oui, après correction | oui | propre | 360 | page de 58 845 px → 10 lignes puis « Alle zeigen » (821cf1db41d) | 7 709 px | FAIT |
| 6 | Document ouvert, lire et signer | 13:35 | oui | oui, après correction | non mesuré à part | 400 du banc | rien vu, huit largeurs | six blocs du bureau avant le formulaire → derrière « Mehr zum Dokument », rien de supprimé (aebcbfae3d6) ; déjà signé : « Deine Unterschrift ist gesetzt » (f1b026c1c7a) | image, signature enregistrée | FAIT |
| 7 | Checkliste | 14:08 | oui, après correction | oui, après correction | non mesuré à part | propre | 360 | Heute disait « Alles erledigt » quand le document pendait à l'autre Kasten → « 3 Dokumente zur Unterschrift » (ad2eb54d182) ; « TEMPLATE_LEER » et le bouton du Bauüberwacher sans place pour signer → derrière « Mehr zum Dokument » (f1b026c1c7a) | image | FAIT |
| 8 | Material | 13:07 | oui, après correction | oui | oui | propre | 360, 1024, 1440 | voir gestes 21 à 26 | image | FAIT |
| 9 | Material › Verlust melden | 13:42 | oui, après correction | oui | oui | propre | 360, 1024, 1440 | bouton disparu alors que la clé est allumée → revenu ; liste d'articles vide → remplie (4e23508e6b6) | écran | MANQUE : « Artikel wählen » collé au bord gauche (CSS-TELEFON) |
| 10 | PSA de la Schicht | 11:46 | oui | oui | oui | propre | 360 | aucun | écran | FAIT |
| 11 | PSA erhalten, Meine Unterschriften | 13:42 | oui, après correction | oui | oui | propre | 360 | une PSA signée disparaissait, « keine Unterschrift » → reste listée (ad2eb54d182) | image | FAIT |
| 12 | Arbeitsunfall melden | 13:37 | oui | oui | oui | propre | 360, 1024, 1440 | ses propres déclarations ne se voyaient nulle part → liste (29a0c612be0) | écran | FAIT |
| 13 | Qualifikationen, dates | 13:38 | oui, après correction | oui | oui | propre | 360 | « gültig bis » sur une date passée → « abgelaufen am » (23b4c05a867) ; « gültig » à côté de « ungültig » → retiré | écran ; « ungültig » par test seulement | FAIT |
| 14 | Meine Unterweisungen | 13:16 | oui | oui | oui | propre | 360 | aucun ; échue = « abgelaufen » | écran | FAIT |
| 15 | Tagesbericht | – | – | – | – | – | – | n'existe pas chez le MA : écran du bureau. Chez lui c'est le Bautagebuch, ligne 4 | code | FAIT |
| 16 | Verbandbuch | – | – | – | – | – | – | n'existe pas chez le MA : écran du bureau. Chez lui c'est la ligne 12 | code | FAIT |

## Gestes

| # | Geste | Juste ? | Défaut → correction | Preuve après | État |
|---|---|---|---|---|---|
| 17 | Zeiten erfassen, enregistrer, ressaisir après refus | oui | heures vides acceptées → « Bitte Beginn und Ende eintragen » | rejoué | FAIT |
| 18 | LN photo ou PDF, passé ; LN refusé renvoyé | oui | .txt accepté puis perdu → refusé ; photo → acceptée | rejoué, « hochgeladen » au serveur | FAIT |
| 19 | Signer un document ou une Checkliste au doigt | oui | voir 6 et 7 | rejoué | FAIT |
| 20 | Bautagebuch d'un jour passé, enregistrer | oui | voir 4 | rejoué, ligne au serveur | FAIT |
| 21 | Übergabe : alles, teilweise, ablehnen | oui | la carte restait après la réponse → disparaît aussitôt (ad2eb54d182) ; « AL-LES » coupé → entier (f1b026c1c7a) | rejoué | FAIT |
| 22 | Mitnehmen | oui | aucun ; pas offert s'il a déjà l'article (décision existante) | rejoué | FAIT |
| 23 | Rückgabe avec photo | oui | aucun | rejoué, « zur Prüfung » au serveur | FAIT |
| 24 | Scannen, code à la main | oui | « (NotFoundError) » montré au MA → retiré chez lui (3bf9d909303) | rejoué ; pas de vraie caméra au banc | FAIT |
| 25 | « Nicht erhalten » | oui | « Eigentum der Maßnahme nicht gelesen » → « Material nicht erhalten » (3bf9d909303) | rejoué | FAIT |
| 26 | Verlust melden, envoyer | oui | voir 9 | rejoué, « offen » | FAIT |
| 27 | PSA signer | oui | voir 11 | rejoué | FAIT |
| 28 | Unfall envoyer, avec ou sans Krankmeldung | oui | voir 12 | rejoué sans Krankmeldung ; avec : 12:28 | FAIT |
| 29 | Tag nachmelden | oui | erreur 400 à chaque envoi → plus (ad2eb54d182) | rejoué, « offen — wartet auf Prüfung » | FAIT |
| 30 | Reklamieren (mois fermé) | oui | même 400 → plus | rejoué, « offen — wartet auf Prüfung » | FAIT |
| 31 | Nachweis ajouter, enlever, voir, « Datei nachreichen » | oui | fichier .txt accepté → photo ou PDF seulement | rejoué pour nachreichen ; le reste 11:46 | FAIT |
| 32 | Jour futur | oui | aucun | 12:32 | FAIT |
| 33 | Gestes à 1024 et 1440 | oui | aucun ; joués jusqu'au bout : Zeiten, LN, Nachweis, Verlust, Nachmelden, Reklamieren, Unfall, PSA, signature, Rückgabe, Bautagebuch, Übergabe. Mitnehmen : 1024 seulement (à 1440, le refus venait de mes articles en double) | compté au serveur | FAIT |
| 34 | Démarrage à froid | – | recharger la page prend 21 s au banc, avant comme après ; cause pas cherchée | – | MANQUE : mesurer sur un vrai serveur |
| 35 | Sans réseau : signer un document | oui, après correction | la signature restait sur l'appareil tant qu'on n'ouvrait pas Heute (100 s d'attente sur le document : rien) → part toute seule de tous les écrans (ae3b92be617) | 3 s après le retour ; 6 s après réouverture sur Stunden | FAIT |
| 36 | Sans réseau : LN photo | oui | aucun | arrivé au retour | FAIT |
| 37 | Sans réseau : Bautagebuch | oui | aucun | arrivé au retour | FAIT |
| 38 | Sans réseau : Unfall | oui | aucun | arrivé au retour | FAIT |
| 39 | Sans réseau : Rückgabe avec photo | oui | « Bitte erneut zurückgeben » alors qu'elle part seule → « Nicht noch einmal zurückgeben » (ae3b92be617) | arrivé au retour | FAIT |
| 40 | Sans réseau : signer une PSA, répondre à une Übergabe | non gardé, et c'est dit : « nicht gespeichert », « NICHT gesendet » | la bande du haut dit en même temps « Deine Eingaben werden gespeichert » | – | MANQUE : la bande contredit le message (MA-TELEFON) |
| 41 | Sans réseau : Nachweis, Verlust, Zeiten, Nachmelden, Reklamieren | oui, après correction | Verlust disait « gemeldet » alors qu'il attendait → « Auf diesem Gerät gespeichert » (10f8a28a650) | 360, vraie coupure ; tous arrivés au retour | FAIT |

## Information (ordre du Chef, `INFO-STANDARD.md`)

| # | Où | Avant → après | Preuve | État |
|---|---|---|---|---|
| 42 | Zeiten | « Ist-Zeit fehlt » sans jour → jour, heure, ce qui compte en attendant, fin du droit de saisir ; heures à contrôler : quand, combien de plus, qui est dran | 360, 390, 1440 | FAIT |
| 43 | Resturlaub | « davon verplant: — » → « Anspruch nicht eingetragen » et à qui demander. Le chiffre reste « — » | 360, 390, 1440 | FAIT |
| 44 | Leistungsnachweis | « fehlt » → depuis quand, et « ein Foto vom Blatt genügt » | 360, 390, 1440 | FAIT |
| 45 | Nachweise, Unterweisungen | depuis combien de jours, quoi faire. Le motif de refus de la Verwaltung écrasait le nom à 1440 → sous la date | 360, 390, 1440 ; motif par le code et le test seulement | FAIT |
| 46 | PSA | depuis combien de jours, et ce qui manque sans signature | 360, 390, 1440 | FAIT |
| 47 | Bautagebuch (Tagesbericht) | rien → jour vide ou déjà écrit, ce qui se passe sans lui ; en attente de réseau : écrit sous le bouton | 360, 390, avec coupure ; refus du serveur à 390 ; 1440 | FAIT |
| 48 | Meldungen envoyées | quand, qui est dran, ce qui compte en attendant | 390 pour une Nachmeldung ; phrase de la Reklamation par test seulement | FAIT |
| 49 | Liste des Leistungsnachweise (lignes de MA-RECETTE) | « Angefordert » → qui attend, depuis quand, quoi faire ; refus sans raison → « keinen Grund eingetragen », à qui demander ; « Nicht möglich » → la cause sans ouvrir. L'app n'a pas d'échéance | 360, 390, 1440 ; refus sans raison par test seulement (37d1325646d) | FAIT |
| 50 | Meine Dokumente, Lohnabrechnungen | « keine Datei » → ce que ça veut dire, à qui demander ; Abrechnung → à qui poser une question. Heures payées pas ajoutées : ce serait toucher à la paie | Dokumente 360, 390, 1440 ; Abrechnung pas vue, mon monde n'en a pas (37d1325646d) | FAIT |
| 51 | Heute, permis à montrer (M6) | après le début de la Schicht : « bevor du wieder fährst » au lieu de « sonst fällt deine Fahrt weg » | 360 à 06:20 et 12:00 (997b3f596a1) | FAIT |
| 52 | Zeiten erfassen, sans réseau, app rouverte sans réseau | arrive au serveur après 1 s ; rien à corriger | 360, vraie coupure | FAIT |
| 53 | Bautagebuch, même épreuve | ne partait que si la Schicht était rouverte ; part de tout écran | 360, vraie coupure (997b3f596a1) | FAIT |
| 54 | Material erhalten, même épreuve | la réponse était refusée (403) puis perdue ; elle attend et arrive, 4 fois sur 4 | 360, vraie coupure (997b3f596a1) | FAIT |

**Compte : 54 lignes, 51 FAIT, 3 MANQUE** (9 : CSS-TELEFON, 34 : Z4, 40 : corrigé par MA-TELEFON dans c4/app-ma-1223 @ 6a78920921f, à revoir après la réunion).
