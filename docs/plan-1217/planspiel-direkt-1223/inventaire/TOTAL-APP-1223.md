# Total de l'audit de l'app entière (fenêtre RECETTE)

État le 23.12., 14:19. RECETTE n'écrit aucune correction : elle rejoue celles des autres dans l'app montée (données inventées, clés de production). Avant = h96d (3ad4ba9ac80, en production).

**En une phrase : les défauts rejoués existaient presque tous vraiment et sont partis, sans régression trouvée, sauf une : le lot 1 d'A1 pouvait marquer « Plan gesendet » une personne à qui rien ne part. RECETTE ne l'avait pas vue, A1 l'a trouvée ; son nouveau sha est bon, et le défaut existe aussi en production. Le plus grave trouvé ici, un salaire Büro « 2.750 » enregistré 2,75 €, est corrigé chez P7 (6380f5709dd), mais reste en production jusqu'à la pose.**

## Depuis 14:19 : le point du 24.12., 01:45
Le tableau « Par fenêtre » plus bas date du 23.12. au matin ; ses nombres n'ont pas été recomptés. Voici ce que RECETTE a rejoué depuis.

| Lot | Sha rejoué | Verdict | Ce qui a été vu |
|---|---|---|---|
| Tête A `c4/h98-konto-1223` | 45c372157e5, puis 4494228e4d4 | **pas de nouveau défaut** contre la production 8f27331a23c | 186 écrans, 360 et 1440. La phrase fausse « Für morgen ist alles bereit » est partie. Wochenplan : une entrée refusée revient à la valeur enregistrée, et elle est nommée |
| Six clés `lage_zuerst` | 24503a60c15 | **BON** pour le contenu, les nombres et les boutons | navigation identique : 31 vues, 215 menus. Détail : RECETTE-30-CLES-1223.md |
| Cartes tout en bas `c4/h98-karten-unten-1223` | 3038fb6c6af | **BON** : `personal`, `durchfuehrung`, `zeiterfassung`, `qm` ; **pas en bas** : `arbeitsunfall`, `tagesbericht`, `controlling`, `projekte`, `ressourcen:info` | rien d'autre ne bouge pour les quatre premières |
| Tête A, suite | 9b38214723a (en production depuis 00:39), puis 7b6a26c8463 | **BON**, aucun défaut bloquant | 186 écrans chacune, 360 et 1440 ; Lohn : 300 mois, 1 500 fiches, 0 centime d'écart (9b38214723a et 9ed1a0987f6) |
| Les dix cartes ensemble | 7b6a26c8463 ; place vue sur 8468de69424 | **BON** : toutes en bas, fermées, un bouton essayé par page | un nombre à corriger : « n von 55 Fahrtagen » dit 19 dans Fahrzeugliste, 16 dans TÜV & Wartung, 3 dans Führerschein, avec la même phrase |
| Chaîne du Lohn `zwilling:lohn_kette_1223` | c12c6c96198 : PAS BON ; 0a816b36016 et 9ed1a0987f6 : **BON** | le défaut est parti | mêmes personnes que Lohn-Monat, vrai refus médical compris (document périmé) ; Freigabe par vrais clics ; serveur lent : « noch nicht geprüft », puis juste tout seul |
| Maison Lohn de la ville (page c4/seite-1223 @ 37d5e71a460, app c4/seite-app-1223 @ 6eab1bb770a) | réunies au banc | **BON** | mêmes noms gesperrt que Lohn-Monat, Lohn et direction, 360 et 1440 |
| 24 anciens lots (LN, Tagesbericht, Verwaltung, Personal, QM) | – | **tous remplacés**, rien à reprendre | registre/ANCIENS-LOTS-1223.tsv |

**Pas vérifié à cette heure** : la vraie app de test, un vrai téléphone, les fonctions Edge et les mails, la vitesse ; le départ d'une personne avec des Schichten (`stammdaten:austritt_schichten_1223`) ; la Kaution et « Einzug am » ; deux comptes à plusieurs profils.

## Par fenêtre
Les colonnes « trouvés, corrigés, restants » viennent des fiches de chaque fenêtre. « Vérifiés » : rejoués par RECETTE, avant et après.

| Fenêtre | Trouvés | Corrigés | Restants | Vérifiés par RECETTE | Verdict |
|---|---|---|---|---|---|
| SRV1-FEHLER | 13 | 12 | 1 | 4 (n° 4, 10, 11, 12) | BON |
| P1-PROJEKTE | 25 | 20 | 5 | 7 à l'écran (n° 1, dates du 2, 5, 8, facture « 1.250 », « viel Geld » refusé et dit, R5) | BON sur ces points, @ 1292d963c01 ; Checkliste et Kontrolle en panne : pas rejoués |
| P2-PROJEKTIERUNG | 73 | 65 | 8 | R1 à l'écran ; les autres par ses bancs, rouges avant et verts ici | BON, @ 1608e4489b7 |
| P3-PROJEKT-AUTO | 13 | 10 | 3 | ses 21 bancs rejoués ici, clé éteinte | BANCS VERTS ; à l'écran, clé allumée : pas rejoué |
| P4-LN-AUTO | 21 | 17 | 4 | 7 (signer, libérer, bouton gris, étape, zones, facture reprise, le oui) | BON |
| P5-MAIL-LN | 11 | 11 | 0 | 11, par ses bancs rejoués ici | BON, avec le lot 7 de P4 (efc083ad591) |
| P6-MAIL-KONTO | 11 | 8 | 3 | 4 (n° 1 à 4) | BON |
| P7-LOHN | 30 | 29 | 1 | voir « Paie » | BON, clés éteintes et allumées, @ 6380f5709dd |
| SRV2-SCHNELL | 16 | 10 | 6 | lots 1 à 5 présents dans le deuxième tour, sans écart | vitesse et bancs pas rejoués |
| SRV3-GRUND | 8 | 4 | 4 | la sauvegarde de nuit, par ses bancs et par lecture | BON, une ligne à changer (R9) |
| A1-WOCHENPLAN | 33 | 32 | 1 | 8 à l'écran, 1440 ; l'envoi : 2 000 semaines au hasard ; la forme enregistrée d'une semaine : 3 000 au hasard ; ses bancs ; Schicht retenue à 1440 et 390 | BON, @ 112ca909e69 (R15 et la Schicht retenue corrigés) ; lot court pour la production : BON, @ 0e834e73df1 ; **54342a2c430 : à ne pas poser** |
| CSS-SOCLE, CSS-TELEFON | 6, 25 | 6, 19 | 0, 6 | tour complet : 0 page trop large ; quatre écrans regardés à 390 | pas de régression ; défauts pas rejoués un par un |
| MA-TELEFON | 15 | 10 | 5 | 2 sans réseau à 390 (n° 2, 10) | BON sur ces points, @ 0a97c4071d3 |
| A6-LEITUNG | 38 | 35 | 3 | lot 1 : 9 points ; lots 2 à 4 : n° 11, 13, 15, 16, 17, 19, 20, 22, 23, 24, 26, 34, 35, 1440 ; le reste par ses bancs ; dix écrans aussi ouverts à 390 | BON, lots 1 à 4, @ f3c2d1379ca |
| A2-TERRAIN | 21 | 17 | 4 | 6 à l'écran (n° 2 à 6, 9), 1440 ; 2, 3, 4 aussi à 390 ; lot 6 : Bautagebuch du Sakra ouvert, rempli et enregistré à 390 ; lots 5 et 7 à 12 par ses bancs et par lecture | BON, @ 6ca3122aaa9 (lot 13 : Lage, clé allumée et éteinte) |
| A3-PERSONAL | 27 | 25 | 2 | n° 1, 4, 6, 9 par ses bancs ; 2, 11 à 15 dans le tour ; R12 et le motif d'un refus à l'écran, 1440 et 390 | BON, @ 6511803f7db ; les trois règles du changement d'année (clés éteintes) : bancs et lecture seulement |
| A5-MITTEILUNGEN | 14 | 12 | 2 | message privé et Umfrage, 390 ; huit clics de cloche dans cinq profils, la conversation et le Brett, 1440 ; réglages en panne : 15 cloches, app fermée puis rouverte dans deux onglets, 1440 ; 130 parcours au hasard ; ses bancs | BON, lots 1 à 7, @ 085bbca8fd0 ; `notify` avec K5 : BON, @ 7b0672105e2 ; lots 8 et 9 : BON, @ 69db723a635 (lot 9 à l'écran, lot 8 par ses bancs) ; la cloche privée demande la migration `20261223540000` |
| A4-RESSOURCEN | – | – | – | ses bancs, rouges sur h96g et verts ici ; dans le tour : véhicules, matériel, lits, « Mein Material » ; lecture des écritures (retour de matériel, lit, voiture) | BON, @ c85b4d3d7e1 ; aucun geste d'écriture refait à l'écran |

Nombres comptés à 10:48 dans les tableaux des fiches ; ils bougent à chaque lot.

## Vu dans l'app montée, avant et après
| Quoi | Avant | Après | Largeurs |
|---|---|---|---|
| Tagesbericht écrit, puis passage à demain en 0,3 s | heures et texte effacés en base | tout reste | 1440, 390 |
| « Von » sans « Bis » | erreur 400 | rien ne part, l'écran le dit | 1440 |
| Urlaub posé d'avance, puis retiré | refus 400 | retiré, l'ancien statut gardé | 1440 |
| Chat : fil neuf, puis fil avec Umfrage | Umfrage disparue, 3 refus | Umfrage là, 0 refus | 390 |
| LN Büro : signer, puis libérer | signer gris, libérer refusé | signé, libéré, 0 mail | 1440, 390 (au doigt) |
| Page d'un projet, 450 Schichten hors période | 91 077 de haut, 126 590 au téléphone | 7 413 et 14 803 ; 2 lignes de 225 Schichten, 1 687,5 h chacune, le compte est juste | 1440, 390 |
| Sicherungsplan saisi à la main, textes de sécurité 2.10, 2.11, 2.13, 2.16 | perdus en base, sans un mot | gardés | 1440 |
| Facture confirmée au Kasten, LN sans facture au Los (clé allumée au banc) | à retaper | « Rechnung UE-2 übernehmen », numéro en base | 1440, 390 |
| « Projektdaten bearbeiten » (clé allumée au banc) | pas de champ | titre changé, à l'écran et en base | 1440 |
| Facture d'un LN saisie « 1.250 » | 1,25 € en base | 1 250 € | 1440 |
| Envoyer la semaine suivante à 6 personnes | la direction devait justifier 9 Schichten de deux autres personnes, à qui rien ne part | pas de question ; mêmes 6 personnes, mêmes écritures. Si quelque chose part à une personne au Nachweis expiré, la question vient toujours | 1440 |
| Mitarbeiter sans réseau : « Ich bin vor Ort » | « noch nicht vor Ort gemeldet », le bouton reste | « Vor Ort seit 11:01 », et le bandeau dit qu'une Änderung attend | 390 |
| Bureau sans réseau : ouvrir Projekte pour la première fois | « Noch kein Projekt » alors qu'il y en a trois | les trois projets ; sur huit pages, aucun faux « rien » nouveau | 1440 |
| Mitarbeiter sans réseau : ouvrir Tank | « Aktion fehlgeschlagen, Admin informieren » | « Keine Verbindung, wird geladen, sobald das Netz zurück ist » | 390 |
| « Passwort vergessen? », envoi refusé, limite, délai dépassé, accepté | « Internet prüfen », « einen Moment » | la vraie raison et l'autre chemin | 390 (les 4), 1440 (2) |

| Trend « letzte 12 Wochen » | finit le 10.01.2027, une semaine à venir | finit sur la semaine en cours | 1440 |
| Monat, « Ist h » | un chiffre, sans dire que 72 Einsätze sur 251 n'ont pas d'Ist | « 16 von 23 erfasst » par personne ; la somme des lignes donne bien 72 | 1440, 390 |
| Kosten & Erlöse, « Baustellen in der Periode » | 27 (des lignes de semaine) | 6 | 1440, 390 |
| Kosten-Zuordnung | 18 propositions, dont 12 frais généraux qu'aucune décision ne change | 6, le même nombre que le Zwilling ; les 12 restent visibles dans la liste des décidées | 1440, 390 |
| Mitarbeiter malade (approuvé) retiré des Stammdaten | rien n'est dit | la boîte rappelle EFZG § 8 ; rien si le Krank est seulement demandé | 1440, 390 |
| Büro, « Austreten » pendant un Krank | rien n'est dit | même rappel, en message | 1440 |
| Salaire Büro « 2.750 », « 1.250,50 », sur la tête réunie | 2,75 € | 2 750 € et 1 250,50 € | 1440, 390 (« 2.750 ») |

| Envoi du plan, semaine en cours, Nachweis échu en milieu de semaine | la personne ne reçoit rien et reste marquée « gesendet » ; l'app dit « Plan an 1 Mitarbeiter gesendet ». Au hasard : 1 101 fausses marques sur 2 000 envois (1 235 avec le lot 1) | 0 fausse marque, personne d'oublié | 1440 |
| Durchführung, lecture tombée | « Alle offenen als durchgeführt bestätigen (24) » | aucune Schicht montrée, aucun bouton ; « konnten nicht gelesen werden », « Erneut laden » | 1440, 390 |
| Durchführung, « genau wie geplant » | 9, dont 4 pas finies | 5, et « 4 Schichten sind noch nicht fertig festgestellt » | 1440, 390 |
| Zeiterfassung, à saisir avant la clôture | 60, jours à venir compris | 37 ; recompté dans la semaine : 37 jusqu'à aujourd'hui | 1440 |
| Message privé écrit depuis une Baustelle | le collègue n'a ni ligne, ni pastille, ni cloche (403) | une ligne, une pastille, une cloche, et le clic ouvre ce fil. La cloche ne porte pas le texte. Deux tiers, dont un sur la même Baustelle : rien à l'écran, rien en base, et ils ne peuvent pas fabriquer la cloche | 390 |
| Umfrage en premier message (R4) | refusée | affichée, sans refus | 390 |
| Wochenplan : dupliquer le vendredi vers le samedi, puis « Rückgängig » | « inzwischen geändert, nichts zurückgenommen » ; trois personnes et un GSM-R restent au samedi | « Duplizierung zurückgenommen », la semaine est exactement celle d'avant | 1440 |
| Semaine enregistrée par la nouvelle app, lue par l'ancienne, et l'inverse | – | 3 000 semaines, 11 653 lignes de matériel : rien de perdu ; les lignes sans GSM-R de l'app gardent les mêmes octets | calcul |
| Clic d'une cloche au bureau | « Tagesberichte Team », `diagnose` : Kosten & Erlöse ; Tagesbericht, Kraftstoff, Dokumente (Lohn, Einsatzleitung) : Monat | l'écran nommé, ou son voisin (Verlauf, Wochenplan) | 1440 |
| Clic sur « Neue Nachricht » d'une Baustelle, « Neuer Aushang » | « Wähle einen Chat » | la conversation, le Brett | 1440 |
| Rentabilität, ligne « Summe » | il manque 10,96 € dans les colonnes | les colonnes donnent les coûts ; ce qui n'appartient à aucune Baustelle est dit sous le tableau (1.390,00 + 10,96 €) | 1440 |
| Page Projekte juste après la connexion (R5) | « 0 ruhig » pendant au moins 45 s, puis 5 | « wird geladen », puis 5 | 1440 |

### La tête réunie `c4/app-entiere-tete-1223` @ 85f745d96d1 : pas de régression vue, mais à ne pas poser
- **Tour complet :** 186 vues, 0 erreur de page, 0 page trop large, 0 refus nouveau. 118 vues identiques à l'ancienne tête ; les autres changent par les textes d'A3 (4 Nachweise et 30 Schichten → 2 et 15) et par les faits publiés plus tard.
- **À changer avant la pose :** elle contient le lot 1 d'A1. Et une garde est rouge dessus : `wer-1223.test.js` ⑥, parce que `projekteLos1223.js` (P3 lot 4) écrit « Zwilling » en dur.
- **Quatre yeux :** valider ses propres heures de bureau par le Zwilling est refusé ; une autre personne passe, sous son nom. Un trou reste (R14).

### La tête réunie `c4/app-entiere-tete-1223` @ 4719397c739 : à ne plus prendre
Elle contient le lot 1 d'A1 et son erreur d'envoi. Le reste tenait :
- **Rejoué dessus :** Tagesbericht gardé ; LN signé puis libéré au doigt, 0 mail ; facture reprise et « 1.250 » ; textes du Sicherungsplan ; envoi du plan à 6 personnes ; Mitarbeiter sans réseau.
- **Paie :** clés éteintes, 300 mois au hasard identiques à la production ; les deux clés de sortie, identiques à la fiche gardée ; Kondition Büro, 0 faux. **Mails :** le oui, 300 au hasard, 0 faux ; 27 bancs verts. **P3 :** 21 bancs verts, clé éteinte.
- **Tour complet :** 186 vues, 0 erreur de page, 0 page trop large, pas de régression trouvée. Deux écarts regardés de près (« nichts blockiert », faits rouges absents) : la tête publie les mêmes 100 faits que ma réunion d'essai ; le tour passait avant leur arrivée.
- **Pas joué :** la suite entière, les mesures de vitesse, le lot 4 de P3 (c4a45c68277, pas dans cette tête).

### Rien d'autre n'a changé
Tour de 186 vues (16 profils, 1440 et 390), 0 erreur de page, comparé à deux tours « avant » :
- tête réunie c56bb5f417c : 151 vues identiques ;
- réunion d'essai de RECETTE (la même, plus P1 lot 2, P2 lots 4 et 5, P3 e0d1624de2f, P4 f04718568b7, SRV2 lots 1 à 5) : 146 identiques ;
- la même, plus A1, P1 lot 3, P4 lot 7, P7 lot 15, CSS-SOCLE, CSS-TELEFON, MA : 111 identiques, les autres par les textes voulus de ces lots.

Les autres vues changent par l'heure qui passe, l'ordre de chargement (R8) ou une fonction absente du banc. Aucune régression trouvée. Un tour ouvre les écrans ; il n'appuie pas sur chaque bouton.

## Paie (P7 @ 6380f5709dd)
- **Clés neuves éteintes : 0 centime d'écart** entre h96d et P7 sur 300 mois tirés au hasard, 1 500 fiches de paie, fichier DATEV identique. Épreuve : `scripts/recette-c4-1223/lohn/zufall.test.js` (branche `c4/app-recette-1223`).

| Clé `lohn:…_1223` | Relecture | Même mois, avant → après |
|---|---|---|
| `austritt_abwesenheit` | BON depuis le lot 15 (Wartezeit EFZG § 3 Abs. 3 respectée) ; à allumer **avec** la suivante | fiche retirée = fiche gardée : 0 écart sur 300 mois. Feiertag d'un sorti 2 688 → 2 816 € |
| `nach_austritt_unbezahlt` | BON ; ne fait que baisser, seulement après la sortie | 7 fiches touchées sur 1 500, par exemple 2 716 → 2 268 € |
| `datev_stunden_bezahlt` | BON | heures seulement, 0 € |
| `vertrag_ab_datum` | BON sur l'exemple ; 0 écart sans changement de contrat | 602,88 → 2 864 € |
| `vorschuss_grenze_monat` | calcul BON, écran pas vu | 450 → 100 €, reste 350 € |
| `buero_kondition_monat` | BON depuis le lot 15 : 5 000 suites de poser et retirer au hasard, 0 faux (37 avant) | 2 200 → 3 000 € |
| `nachweis_buero_euro` | BON : 1 500 mois au hasard, document faux 663 fois avant, 0 après. Plus de ligne négative depuis le lot 16 (83 avant) | document 160 → 960 €, paie inchangée |

## Défauts trouvés par RECETTE
| # | Défaut | Preuve | En production ? | Pour |
|---|---|---|---|---|
| R1 **fermé** | Le oui de l'envoi des LN reste valable quand les destinataires changent : 2 LN partent seuls vers une adresse que personne n'a confirmée | banc, vraie fonction, Microsoft simulé | non ; corrigé par P4 lot 7, 300 oui et 307 changements au hasard, 0 faux | – |
| R2 **fermé** | `austritt_abwesenheit` paie un Krank en Wartezeit | calcul, voir plus haut | non ; corrigé, P7 lot 15 | – |
| R3 | Fiche gardée avec une date de sortie : Urlaub ou Krank approuvé encore payé APRÈS la sortie (1 280 € au lieu de 512 €) | calcul ; pas vérifié si l'app raccourcit la demande à la saisie | **oui, dans le calcul** | corrigé derrière une clé éteinte (P7 lot 15) ; le Chef décide |
| R4 **corrigé, pas encore en ligne** | Une Umfrage comme premier message d'un fil est refusée (« Berechtigung ») | app montée, 390 | **oui** ; corrigé, A5 lot 1 | – |
| R5 **corrigé, pas encore en ligne** | Page Projekte ouverte vite : « Punkte warten 0, ruhig » reste au moins 30 s alors qu'il y en a 5 : un faux vert | app montée, 1440 | **oui** ; corrigé, P1 @ 1292d963c01 | – |
| R6 | `planbar_medizinisch` refusé (403) à l'ouverture chez huit profils du bureau | tournée des écrans, deux passages | **oui, sur le banc** ; à lire dans les journaux | A1 |
| R7 **fermé** | `buero_kondition_monat` : poser, retirer, reposer, retirer faisait revenir l'ancien salaire dans les mois vides | 5 000 suites au hasard | non ; corrigé, P7 lot 15 | – |
| R8 | « Posten ohne sichere Person » dépend de qui regarde : direction, Teamleiter, Einsatzleiter et QM lisent −5, −12, −17 ; neuf autres profils lisent −33, −56, −56 pour les mêmes données, sans avertissement. Cause probable : ce qu'ils n'ont pas le droit de lire compte comme manquant (R6 au même endroit) | quatre tours, toujours pareil | **oui** | A1 |
| R10 | **Salaire Büro « 2.750 » enregistré 2,75 € par mois**, avec « ✓ gespeichert » (`bueroPersonal.js:209`). La même lecture sert à d'autres champs d'argent (Kaution, Bußgeld, Tankbelege, Nachtrag) : lu, pas rejoué | app montée, 1440 | **oui** ; **corrigé, pas encore en ligne** : P7 (6380f5709dd) et tête réunie, sans clé | – |
| R11 | Mitarbeiter en retard, « Ich bin vor Ort » : au retour du réseau il lit « 1 Eingabe vom Server abgelehnt · Bewertungen, keine Berechtigung ». Son téléphone écrit une note proposée (Pünktlichkeit) que le serveur refuse ; la proposition se perd. Vu après une coupure ; avec réseau, pas essayé | app montée, 390, deux versions | **oui** | MA |
| R9 **fermé** | Sauvegarde de nuit neuve : si la copie de l'ancien magasin dépasse un délai, la photo des tables tombe avec elle | PostgreSQL 16, bloc de même forme | non ; corrigé aux trois endroits, 6b594059bbf (relu ; la forme essayée sur PostgreSQL 16) | – |
| R12 | Compte de congés, changement d'année à la main : si le nombre tapé pour la nouvelle année est le même que l'ancien (2 jours pris en 2026, 2 en 2027), l'app enregistre 0 | vraie fonction, données inventées | **oui** (et A3 lot 1 le garde) | A3 |
| R13 | « Schichttage noch nicht sicher besetzt » : la direction lit 5 sur 35, Unterkunft et Fahrgemeinschaft lisent toujours 33 sur 35 pour les mêmes données. Même famille que R8 | cinq tours | **oui** | A1, avec R8 |
| R14 | Quatre yeux : si la page se ferme après le Ja, un autre passage exécute l'ordre au nom de « Zwilling » ; le contrôle ne voit personne, et ses propres heures passent. Même chose pour la trace : « Zwilling » au lieu de la personne | vraies fonctions | non pour les heures : la clé `vernetzung:wirkung_lohn_1217` est éteinte. À corriger avant de l'allumer | Z1 |
| R15 | A1 @ 02d1911a928 : quand tout est retenu pour un Nachweis échu, le deuxième message dit « Abwesenheit genehmigt oder Schicht abgelehnt » : fausse raison (le premier message dit la bonne) | app montée, 1440 | non | A1 |
| – | Le Postfach dit « danach geht der Leistungsnachweis per E-Mail hinaus » ; avec P5, rien ne part sans le oui du projet | app montée, 390 | non (lots P4 et P5) | P4 |

## Pas vérifié
- **Le banc n'a pas toutes les clés de la production.** Il ne reprend que « an » et « ein » : 338 valeurs manquent, surtout le rangement des données. Jusqu'à 12:05, la cloche s'y écrivait dans l'ancien magasin ; un refus de cloche ne se voyait donc pas. C'est corrigé dans mes outils. Le tour de 85f745d96d1 et tous ceux d'avant ont été faits sans cette correction.
- A1 : « Rückgängig » refusé quand un collègue a vraiment changé le Kasten : par ses bancs, pas à l'écran. A5 lot 6 (temps réel coupé) : par ses bancs. A6 : les exports PDF et Excel, le Bericht et le CSV du Verlauf ne sont pas ouverts un par un.
- A2 lot 5 (Zeiterfassung du Sakra) et A3 : pas ouverts à l'écran geste par geste. A5 : 360 et 1440 pas rejoués, la Sprachnachricht non plus.
- P7 : la boîte « Vertrag nicht geändert » et l'archivage des demandes, pas vus à l'écran.
- Hinweis Krank : une maladie annoncée mais pas encore approuvée ne le déclenche pas. À P7 de dire si c'est voulu.
- A6 : bancs de Statistik, Koordination et Zwilling 3 780 verts ; 6 fichiers ne démarrent pas ici (navigateur absent), pareil sur la production.
- Le vrai Microsoft, le vrai Strato, Excel (la bibliothèque d'ici n'est pas celle de la production), un vrai iPhone, le staging.
- La durée réelle des fonctions du serveur : le banc n'est pas la production.
- Le défaut D2 de P2 (l'écran propose un contrôle que le serveur refuse) : pas retrouvé ; par mon chemin, la production grise déjà le bouton.
- P1 : le Baustellen-Register et les pannes de lecture, pas vus à l'écran. Reste un « 2520 Std. » sans point dans une carte de Nachtrag.
- P4 lot 7 : les deux boutons du oui, pas vus à l'écran ; Microsoft est simulé.
- La tête H97 finale (`reprise/c2-h97-tete-1223` @ b4113064682 n'avait que les lots du compte 2) : à rejouer quand tout y sera.

## Tête « app entière » @ fa6f4e231a9, tour complet (13:53)
Comparée à h96g (309f79cdf0e) : 186 vues chacune, 16 profils, au bureau et au téléphone, cloches dans la table.
- 0 page trop large, aucun refus nouveau ; un 403 du Mitarbeiter sur « Heute » a disparu.
- Bancs neufs d'A2 et d'A4 : 23 fichiers, 74 verts ; les mêmes fichiers sont rouges sur h96g.
- Aucun montant de Lohn n'a changé dans les textes comparés. Rentabilité : la ligne « Summe » montre enfin 10,96 € qui manquaient dans une colonne ; le total est le même (73.210,78 €).
- **Un nombre visible change sans clé : « LN fehlt » passe de 16 à 3** (7827dea1bdf, S5). L'alarme ne compte plus que les Schichten finies. La règle du LN-Manager et de la facturation n'est pas touchée. À dire au Chef avant la pose.
- Vu, pas encore corrigé dans cette tête : Unterkunft et Fahrgemeinschaft lisent « 33 von 35 Schichttagen noch nicht sicher », la direction « 5 von 35 ». Même chose en production.
- Cette tête ne contient pas encore 112ca909e69 (Schicht retenue), 7b0672105e2 (cloches) ni A3.

| Quoi | Avant (h96g) | Après | Largeurs |
|---|---|---|---|
| Nachweis qui expire jeudi, plan envoyé | vendredi, retenu, reste visible au téléphone | vendredi absent ; Nachweis renouvelé, l'app redemande l'envoi pour lui seul et vendredi revient | 1440, 390 |
| Réglages en panne, « Plan an alle senden », app fermée puis rouverte | aucune cloche de l'envoi n'arrive | 15 cloches sur 15 dans la table, une fois chacune | 1440 |
| Sakra, « Heute » | plus de porte vers le Bautagebuch | le bouton est là, l'entrée est enregistrée | 390 |

Pas vérifié : la vraie sonnerie d'un téléphone (les fonctions Edge ne tournent pas dans le banc) ; « gelesen » et Quittung faits pendant la panne (bancs seulement) ; le retour de matériel sans numéro et « Dossier schließen » (bancs seulement) ; les clés neuves d'A2 et A4 allumées.

## Tête suivante @ 6e4abeff5d9 (14:19)
Comparée à fa6f4e231a9, les deux tours faits à la même heure (14:03 et 14:12) : 186 vues chacune, 0 page trop large, aucun nouveau genre de refus, tous les montants de Lohn identiques.
| Quoi | Avant | Après | Largeurs |
|---|---|---|---|
| Compte de congés : 2 jours en 2026, passage à 2027, « 2 » tapé | 0 en base | 2 en base (R12 fermé) | 1440, 390 |
| Refus d'un congé avec un motif | motif en clair dans le chat, lu par tout le bureau | « Grund steht im Antrag » ; la personne lit le motif dans sa cloche et dans ses Anträge | 1440, 390 |
| Message d'un Mitarbeiter à la Disposition (clé allumée au banc) | personne n'est prévenu | cloche à l'Einsatzleitung, le clic ouvre le bon fil, la cloche se retire | 390 → 1440 |
| Lage, une personne absente aujourd'hui | comptée présente | « 1 Person fehlt » ; clé allumée, la ligne ouvre la carte de cette Baustelle | 1440 |
| Arbeitsunfall melden, la date | – | une seule date et une heure, lisibles | 360, 1440 |
| Unterkunft, Fahrgemeinschaft : Deckung (A1 c54c1ca01eb, pas encore dans la tête) | « 33 von 35 nicht sicher » | « nicht lesbar für dein Profil », et plus de question refusée au serveur | 1440, 390 |

Reste : pendant que les Nachweise se chargent, le bureau peut encore voir « 32 von 35 » au lieu de « 5 von 35 » (une ouverture sur quatre à 14:12, machine chargée ; vu aussi avant).

## Après 6e4abeff5d9 (15:00)
| Quoi | Avant | Après | Verdict |
|---|---|---|---|
| A4 86deff3feb5, cloche « kritisch » cachée (base h96i) | « TÜV ist ABGELAUFEN » pas montré | montré | BON ; 805 bancs verts ; se fusionne sans conflit sur 6e4abeff5d9 |
| A3 6d70863682f, règles de l'année, clés allumées au banc | – | un report négatif (−3) est gardé, dit « im Voraus genommen », Rest 21 ; l'état de décembre est gardé au changement d'année | BON pour ces deux règles |

- **R16 (grave, ouvert)** : « Zur Kenntnis genommen » est refusé (403) pour neuf genres de cloche : fz_tuev, fz_fuehrerschein, fz_bedarf, material_rueckgabe_faellig, material_bestand_niedrig, material_nicht_erhalten, kraftstoff_anfrage, tankbeleg_mahnung, tankbeleg_fehlt. Un index de la table appelle une fonction retirée aux comptes normaux (migration 20261204200600). Vu dans le banc seulement ; COORD2 doit le confirmer en production.
- **Pas prouvé** : la règle « volles Jahr » d'A3 à l'écran. La fiche inventée n'a pas de droit contractuel connu, l'app laisse donc 12 comme prévu.
- **INFO-STANDARD, état « avant »** : voir `INFO-STANDARD-AVANT-1223.md`. 2,2 réponses sur 7 en moyenne ; dans 10 modules sur 18 des fonctions sont à trois clics.
- **R17 (moyen, ouvert)** : au bureau, « Kommunikation » ouvre le chat en plein écran et cache les onglets. Durchführung, Abwesenheiten et WhatsApp demandent trois clics. Pas mesuré sur h96i.
- **R18 (petit, ouvert)** : Entscheidungen écrit « TÜV läuft ab » pour un TÜV fini depuis six jours, et la case AUSWIRKUNG reste vide sur les cartes.

## Verdicts de 15:40 à 16:45
| Tête | Contre | Verdict |
|---|---|---|
| c9b10720aae (suite) | h96j | BON : 186 vues, 0 trop large, aucun refus nouveau, Lohn identique ; 20 clés neuves allumées au banc, pareil |
| 5cebb117ec1 (effacer une ligne) | h96k | BON : 403 et ligne restée avant, ligne effacée après ; droits inchangés |
| f40262600ae (effacer une Baustelle) | h96k | BON : si le serveur dit non, plus rien ne bouge ; si oui, même résultat table par table |
| 7ab489a46aa (suite) | h96k | tour propre, 0 trop large, Lohn identique ; les nouveautés restent à voir |
| 9c343f137b7 (h97a) | h96m | rien vu qui bloque, AU BANC seulement (la vraie préproduction est fermée à mon réseau) ; l'app neuve marche aussi sur le serveur sans les 19 migrations, en lecture |

- R16 : confirmé en production par COORD2 ; SRV2 livre la migration.
- **R19 (petit, existant)** : les cas complets n'arrivent dans Entscheidungen et la Lage qu'environ 56 secondes après l'ouverture de l'app (8 règles, puis 46). Dans un monde neuf on lit 9 cas, puis 48 ou plus. Pareil avant et après.
- **R20 (petit)** : Wochenplan « 435:00 h geplant », Tagesübersicht « 397:30 geplant », même semaine, même mot.
- **Nombres qui changent sans clé** : Lage « 37,5 von 37,5 » → « 37,5 von 60 Std. Lücke » ; « 1 Person fehlt » ; « LN fehlt » 16 → 3 ; Aufstockung 8 h montrée à part dans le Lohn-Monat, Brutto identique.
- **Pas vérifié** : perte des chats à l'écran (banc seulement), clavier, Kaution, « Einzug am », cloches qui se ferment, règles lohn: et planspiel: allumées, vraie préproduction, vitesse, fonctions Edge.

## Version réunie `c4/app-gesamt-1223` (17:20), contre h96m 4fab08e5d84
| Tête | Verdict |
|---|---|
| eec79b33092 | rien vu qui bloque : 186 vues, 0 trop large, aucun refus nouveau, Lohn identique |
| 897d6e0751c (f5180ac5a03 dedans) | rien vu qui bloque, clés éteintes et avec 33 clés neuves allumées au banc ; effacer une ligne, effacer une Baustelle, envoyer le plan, mot de passe vidé : rejoués, bons |
| 0725307663e (mot de passe vidé) | BON à l'écran, par « Abmelden » |
| 95f1d4b3a0a (« Krank » / « frei ») | BON : 12 frei → 11 ; sans droit on lit « abwesend » |

**Nombres qui changent sans clé** : « LN fehlt » 16 → 6 (Schichten finies seulement, monte dans la journée) ; Kosten-Zuordnung 18 → 6 propositions, 7 → 19 rangées (logement vide en Gemeinkosten) ; Durchführung « genau wie geplant » 9 → 5 ; Wochenplan « unvollständig » 19 → 18 ; Nachweise avant une Schicht 4/30 → 2/15 ; Fuhrpark 5 → 2 Fahrer (3 autres nommés à part) ; Unterkunft « prüfen » 6 → 2 ; cockpit « 12/15 » → « 13/15 Leute » ; Fahrgemeinschaft Probleme 1 → 2.

**Se voit sans clé** : au téléphone, le menu s'ouvre du bas et montre toutes les entrées (49 → 97) ; dates allemandes partout (22.12.2026).

- **R21 (petit)** : clé `ui:tastatur_1223` allumée, une question garde bien le focus et le rend, mais le panneau de la cloche non : Tab part derrière lui.
- **R22 (petit, clés neuves allumées seulement)** : « Meine Signale » d'Unterkunft et Verwaltung appelle `v2_unterkunft_storno_rest_lesen`, qui n'existe pas au serveur (404). L'écran le supporte.

## Tête pour la production du soir : c638ec8f1d7, contre h97c 4ca87019ea1 (18:45)
**BON au banc**, clés éteintes et clés neuves allumées ensemble. 186 vues chaque fois, 0 trop large, aucun nouveau genre de refus.

- **Lohn** : Lohn-Monat, août à décembre, ligne par ligne : heures et montants identiques, clés éteintes et allumées. Confirmer des Einsätze met à jour le mois sans recharger (vu clés allumées).
- **Migration à vérifier avant de poser** : 20261223205000 a changé de contenu sous le même numéro (nouvelle fonction `zwilling_stopp_haelt`). Là où elle est déjà posée, elle ne se rejoue pas.
- **R16 réparé** par 20261223634000 : trois sortes d'alertes, 403 avant, 200 après (appel au serveur, pas le bouton).
- **R18 réparé** : « TÜV eines Fahrzeugs ist abgelaufen », et l'effet dit « nicht bekannt ».
- **R23 (à décider par le Chef)** : « Rechnung fehlt » 6 → 79 cas sans clé, envoyés au serveur. Une Baustelle dont chaque jour a son LN accepté compte comme acceptée (A2 lot 22) : les semaines passées sans numéro de facture, sur 90 jours, apparaissent. « Gewicht » du LN-Management 16 → 88 cas, total 30 → 102 (Lage). Une facture faite dans Lexoffice sans numéro dans le Kasten sortira aussi. Le texte dit encore « dieser Woche » : faux pour ces cas.
- **Autres nombres qui changent sans clé** : Entscheidungen et « Offene Aufgaben » 9 → 7 ; Lage 14 → 12 ; LN « Zu prüfen » 4 → 3, Postfach +11 → +8, Eingang 2 → 1, « LN der Woche versendet » 28 → 24, pastille 29 → 23, tâches 19 → 17 ; Unterkunft « prüfen » 4 → 2, « Angaben fehlen » 9 → 11.
- **Avec les clés neuves** : Konflikte 9 → 5 (4 « Schon vorbei ») ; Unterkunft « im Bedarf » 32 → 13 ; Durchführung « Alle offenen » 12 → 10 ; « STEUERUNG » en bas de page se remplit quand on y descend.
- **Gestes rejoués** : plan envoyé, ligne effacée, mot de passe vidé (clés éteintes) ; Baustelle effacée, serveur non puis oui (clés allumées).
- **Pas vérifié** : vraie préproduction, fonctions Edge et mails, vitesse, chaque clé seule, Lohn après confirmation clés éteintes, chaque écart LN un par un.

## Nuit du 24.12., 01:45 à 03:00 : les deux têtes, la paie du Zwilling, « Neuer Auftrag »
Production = ffbd151726d. Clés de production, les dix cartes allumées. Données inventées.

| Quoi | Verdict | À savoir |
|---|---|---|
| `c4/h98-essai-1224` @ c0149f8d123 | BON si 6086fdce7ed est pris | sans ce commit, trois phrases reculaient |
| `c4/h98-essai-1224` @ b57a84fab94 | **BON**, 186 vues, 360 et 1440 | rien de nouveau hors du voulu ; « LN fehlt » du cockpit 13 → 11 |
| Paie des deux têtes | identique au centime, 300 mois inventés | |
| Cinq ordres de paie du Zwilling | **BON** à l'exécution | une seule écriture chacun, même en double clic ou à deux fenêtres |
| `koordination:wiederkehr_melden_1223` (517eb09f714) | **BON** | une seule Aufgabe, elle se met à jour ; sa fermeture seule n'a été vue que par épreuve |
| `planspiel:neuer_auftrag_1223` | **BON** à la Projektleitung et au Fuhrpark | corrigé le 24.12., 04:00 : Einsatzleitung, Material et Unterkunft le reçoivent aussi, dans leurs cas, sous « Später » |
| `baustelle:karte_1223` | **BON**, Einsatzleitung 390 et 1440 | fermée en bas du Kasten, aucun montant |
| `c4/personalkosten-monate-1223` @ ef5bead0580 | lu, 15 épreuves sur 15 | pas vu à l'écran |

- **R24 (réparé)** : 20261223658000 corrigeait des fonctions créées après elle ; une base neuve ne se montait plus. L'ordre est maintenant écrit dans `migrations-bootstrap.mjs`.
- **R25 (à savoir avant d'allumer la paie du Zwilling)** : `vernetzung:wirkung_lohn_1217` seule ne donne aucun ordre au banc. L'appareil demande 3, le serveur compte 1 sans réglage et refuse (400), rien ne le dit à l'écran. L'Administrator doit régler les cinq Abläufe à 3. Le réglage par l'écran n'est pas éprouvé.
- **R26 (droits, au Chef)** : dans les réponses du serveur, jamais à l'écran, Teamleiter, Verwaltung et QM reçoivent 1) la ligne « vorschuss_abgezogen » du Verlauf, avec nom et montant ; 2) la fiche du Fuhrpark, avec nom, montant et motif d'une retenue proposée. Les autres profils n'ont pas été regardés.
- **R27 (petit, ancien)** : Lohn-Monat reste vide, sans « wird geladen », tant que la première lecture dure.
- **R28 (petit)** : la carte « Neuer Auftrag » montre quatre préparations sur cinq ; la cinquième, le Fuhrpark, seulement après « Alle Folgen ».
- **Verlust buchen, réponse du serveur perdue** : le stock est juste, avant comme après (30 → 27 → 25). Je n'ai pas réussi à provoquer la double baisse d'avant ; seule l'épreuve la montre.
- **Pas vu** : Nein et Rückgängig d'un ordre de paie, Abschluss et DATEV préparés, Rückgabe en double, vitesse du démarrage, vrai staging, vrai téléphone.

## 24.12., 03:10 à 04:00 : la suite, contre la production b0fc4a154d08
| Quoi | Verdict | À savoir |
|---|---|---|
| Page unique 76f942813e7, avec « Neuer Auftrag » et Lohn | **BON**, 15 profils, 390 et 1440 | « Durchspielen », Simulation, Stopp et gestes qui écrivent : pas encore rejoués |
| `c4/h98-suite-1224` @ abad7f0c93c, puis `c4/h98-naechste-1224` @ ee74bfef6aa | **BON**, 186 vues | vaut pour ce commit, pas pour la suite de la branche |
| Paie | identique au centime, 300 mois inventés | |

- **Listes longues** : elles défilent dans leur boîte. À 360 : Datencenter 295 975 → 3 589 px, Koordination 52 430 → 3 532, Cockpit 87 181 → 25 744. « Fälle zeigen » ouvre tous les cas du groupe, chacun avec son bouton.
- **Konflikte du Wochenplan** : Material et LN-Beauftragte 22 → 3, comme l'Einsatzleitung ; un vrai Nachweis expiré reste un conflit.
- **Ouvrir des pages pendant une panne de lecture** (chiffres corrigés à 05:05, mon « 78 → 8 » comparait un banc neuf à un banc déjà utilisé) : Chefin, bancs dans le même état, 12 écritures en production → 3. Plus aucun `zwilling_fakten_melden`. Restent `zwilling_messung_stunden_setzen`, `zwilling_vorwarnung_melden`, un `zwilling_auftrag_anlegen` pour un Auftrag déjà là. Sur une base toute neuve, les premiers Vorschläge s'écrivent aussi pendant la panne, comme en production ; rien de perdu dans `state:verwaltung`. Script : `inventaire/recette-skripte/panne-schreiben.js`.
- **« n von 55 Fahrtagen » (réparé)** : 19 partout, avant 19, 16 ou 3 selon l'écran.
- **R29 (petit, ouvert)** : à 390, la première carte remplit exactement la boîte (Koordination, Datencenter, Stammdaten) ; rien ne montre que d'autres lignes suivent.
- **Pas vu** : vrai staging, vrai téléphone, Edge et mails, vitesse ; les cartes Lohn-Monat du téléphone sont mesurées (rien ne dépasse), pas jugées à l'œil.

## 24.12., 04:00 à 05:50 : tête B, trois clés, et la suite
| Quoi | Verdict | À savoir |
|---|---|---|
| Tête B `c4/next-tout-1223` (tour complet @ dfdd284a4a0 ; c7af9f9dafa construite, menu mesuré) | **BON**, 186 vues clés de production, 186 vues ses clés allumées | paie identique, 300 mois ; ville ouverte même avec une source en panne |
| Josan répond sur le Lohn | **BON** | mêmes montants que Lohn-Monat ; Teamleiter, Verwaltung et QM : refus |
| `c4/h98-naechste-1224` @ 87c0118d07a contre 46493e3064f | **BON** | paie identique ; voir R31 |
| `ressourcen:platz_1223` | **BON** à 360 | bureau inchangé |
| `zwilling:kontingent_einmal_1223` | **BON** | une question, Ja, Rückgängig ; `kontingent-einmal.mjs` est rouge, il cherche l'ancien écran |
| `ln:kopf_alle_baustellen_1223` | **BON** | |
| `perf:geraete_versetzt_1223` | **BON** à l'ouverture | retour du réseau pas éprouvé |
| `netz:lese_bremse_1224` | **BON** au bureau | panne de 40 s environ : Chefin 2 571 → 341 lectures ; approuver un Urlaub pendant la panne s'enregistre, et la suite manquée est dite |
| `planspiel:vorbereiten_1224` | **BON** | première ouverture de la ville 4,7 → 0,3 s et 6,1 → 0,4 s |
| `ma:platz_1223`, `perf:ma_heute_sofort_1223`, `zwilling:rechte_geliehen_1223` | rien de cassé au tour | effet pas vérifié par moi |
| `planspiel:rechte_pult_1223` | pas jugée | change des droits : attend le Chef |

- **R30 (ancien, ouvert)** : un Monatsabschluss pas lu fait dire « Monat abgeschlossen, Korrektur mit Grund ». Bloquer est juste, la phrase est fausse.
- **R31 (à montrer au Chef, sans clé)** : « 109 offen · 70 dringend » devient « 38 Zeilen · 178 Fälle · 18 dringend » ; « dringend » compte les lignes, pas les cas, et la phrase ne le dit pas.

## 24.12., 05:45 à 06:10 : la page unique, les gestes (87c0118d07a, Chefin, 1440)
| Quoi | Verdict | À savoir |
|---|---|---|
| Simulation, « Durchspielen », « Ohne Änderung zurück », « Nur in der Probe » | **BON** | rien du plan ni du Fuhrpark n'est écrit ; voir R32 |
| « In der App übernehmen » | **BON** | « Abbrechen » n'écrit rien ; « Ja » en double clic : une seule fois ; « Alles rückgängig » rend le plan, le véhicule et l'Aufgabe, et dit que le message envoyé reste |
| Stopp et « Wieder starten » | **BON** | un Ja donné pendant le Stopp attend, puis s'exécute une fois ; seul l'Administrator redémarre |

- **R32 (à corriger)** : après « Nur in der Probe », la vue « Jetzt » dit montrer l'état réel, mais la bande du haut garde la Probe : « 0 Std. zu retten, mehr geht nicht », alors que c'est 45 Std. « Zurücksetzen » répare.
- **R33 (petit)** : l'étape « Plan senden » annonce 1 personne ; la question suivante en nomme 2, et 2 reçoivent le message.
- **R34 (à corriger)** : tout étant arrêté, la fiche Autopilot de la ville écrit « 10 gestoppt », mais aussi « danach läuft es von allein ». Et « An seit nicht gelesen Uhr ».
- **R35 (petit)** : la question du Stopp dit à Chefin « bis du ihn wieder startest » ; ce profil n'a pas le bouton.
- **Pas vu** : ces gestes au téléphone (seul l'écran Simulation à 390, rien de trop large) et avec un autre profil que Chefin.

## 24.12., 06:15 à 06:45 : `c4/h98-naechste-1224` @ ae178fef865 contre 5252a476ae6
**BON au banc.** Clés de production de 05:58.

- 186 vues, 360 et 1440 : rien de trop large. Les refus « Stufe zu hoch » disparaissent (14 → 0). Paie : 300 mois identiques au centime.
- Menu et en-tête : six vues mesurées, aucun écart.
- Page unique à 390, Einsatzleitung et Chefin : Probe sans écriture, Ja en double clic une seule fois, annulation juste. L'Einsatzleitung a 4 étapes sur 6, ses droits d'aujourd'hui.
- Huit écrans raccourcis (Chefin, 360) : tout déplié, les mêmes mots qu'en production ; jusqu'à 36 % plus courts fermés (Anträge 7 403 → 4 737 px).
- **R29 réparé** au Zahlen-Cockpit : une ombre dit que la liste continue. **R33 réparé** : « 2 Personen » aux deux endroits.
- **R32 encore là** : après une Probe, « Jetzt » dit « 0 Std. zu retten, mehr geht nicht ».
- **R36 (petit)** : le même cas (TÜV de XX-UE 101) dit « dran: Fuhrpark » à l'Einsatzleitung et « dran: Materialwirtschaft » à Chefin. Pas comparé à la production.
- **Pas vu** : Stopp au téléphone, vrai staging, vrai téléphone, Edge et mails, vitesse ; les huit écrans avec un autre profil que Chefin.

## 24.12., 06:45 à 08:00 : e95490ce4d8 (h105), contre 5252a476ae6 puis contre h104 (e693a0bb127)

**Verdict : BON.** Rien de bloquant. Banc : monde inventé, listes de clés de la production ; contre h104, avec `fix:monat_ungelesen_1224`, `netz:lese_bremse_1224` et `seite:ein_block_1224` allumées au banc.

| Regardé | Résultat |
|---|---|
| 186 vues, 360 et 1440 | aucune trop large, aucune perdue ; refus « Stufe zu hoch » 14 → 0 |
| En-tête et menu, 6 vues (clés du jour) | 0 écart |
| Paie, 300 mois | 0 centime d'écart, clés neuves éteintes ou allumées |
| Différence voulue de la Zeiterfassung (motif sous 8 h payées) | lue dans le code, pas rejouée à l'écran ; aucun montant |
| Huit écrans, Lohn, Teamleiter, Fuhrpark, 360 | mêmes écrans fermés, mêmes mots une fois dépliés |
| Un seul bloc par page, 57 pages ouvertes (dont des profils sans accès), 9 profils | pages plus courtes, aucune trop large ; les gestes regardés (fzwartung, unbest, antr, plan) sont dans le bloc ; les 57 n'ont pas été relues mot à mot |
| Stopp, Chefin 390 | question, rien avant le Ja, double clic = un arrêt, relance par l'Administrator |
| Serveur en panne 38 s (un essai par cas) | lectures 2 511 → 334 (Wochenplan, Chefin), 1 502 → 386 (Bestätigungen, Einsatzleitung) ; retour du plan : pas en 45 s → 14 s |

| Défaut | État |
|---|---|
| R30 mois non lu dit « abgeschlossen » | réparé, clé allumée ; « Erneut laden » vérifié |
| R32 « 0 Std. zu retten » après une Probe | reste |
| R34 carte Autopilot pendant l'arrêt complet | reste, téléphone aussi |
| R35 « bis du ihn wieder startest » pour la Chefin | reste |
| R36 « dran » selon le profil | pas rejoué |
| **R37** Material : « steht weiter unten in der Materialprüfung », elle est plus haut | nouveau |
| **R38** bloc unique : « Später » retire aussi « Dossier öffnen », le cas reste compté et rien ne dit que c'est fait | nouveau |
