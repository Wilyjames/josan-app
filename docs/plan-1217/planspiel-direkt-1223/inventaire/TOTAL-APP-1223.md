# Total de l'audit de l'app entière (fenêtre RECETTE)

État le 23.12., 11:50. RECETTE n'écrit aucune correction : elle rejoue celles des autres dans l'app montée (données inventées, clés de production). Avant = h96d (3ad4ba9ac80, en production).

**En une phrase : les défauts rejoués existaient presque tous vraiment et sont partis, sans régression trouvée, sauf une : le lot 1 d'A1 pouvait marquer « Plan gesendet » une personne à qui rien ne part. RECETTE ne l'avait pas vue, A1 l'a trouvée. Le plus grave trouvé ici, un salaire Büro « 2.750 » enregistré 2,75 €, est corrigé chez P7 (6380f5709dd), mais reste en production jusqu'à la pose.**

## Par fenêtre
Les colonnes « trouvés, corrigés, restants » viennent des fiches de chaque fenêtre. « Vérifiés » : rejoués par RECETTE, avant et après.

| Fenêtre | Trouvés | Corrigés | Restants | Vérifiés par RECETTE | Verdict |
|---|---|---|---|---|---|
| SRV1-FEHLER | 13 | 12 | 1 | 4 (n° 4, 10, 11, 12) | BON |
| P1-PROJEKTE | 25 | 20 | 5 | 5 à l'écran (n° 1, dates du 2, 5, 8, facture « 1.250 ») | BON sur ces points, @ f792368cbf8 |
| P2-PROJEKTIERUNG | 73 | 65 | 8 | R1 à l'écran ; les autres par ses bancs, rouges avant et verts ici | BON, @ 1608e4489b7 |
| P3-PROJEKT-AUTO | 13 | 10 | 3 | ses 21 bancs rejoués ici, clé éteinte | BANCS VERTS ; à l'écran, clé allumée : pas rejoué |
| P4-LN-AUTO | 21 | 17 | 4 | 7 (signer, libérer, bouton gris, étape, zones, facture reprise, le oui) | BON |
| P5-MAIL-LN | 11 | 11 | 0 | 11, par ses bancs rejoués ici | BON, avec le lot 7 de P4 (efc083ad591) |
| P6-MAIL-KONTO | 11 | 8 | 3 | 4 (n° 1 à 4) | BON |
| P7-LOHN | 30 | 29 | 1 | voir « Paie » | BON, clés éteintes et allumées, @ 6380f5709dd |
| SRV2-SCHNELL | 16 | 10 | 6 | lots 1 à 5 présents dans le deuxième tour, sans écart | vitesse et bancs pas rejoués |
| SRV3-GRUND | 8 | 4 | 4 | la sauvegarde de nuit, par ses bancs et par lecture | BON, une ligne à changer (R9) |
| A1-WOCHENPLAN | 15 | 13 | 2 | 7 à l'écran (n° 1 à 3, 8 à 11), 1440 ; l'envoi n'a été essayé que pour la semaine suivante | **À RELIRE.** Le « BON » sur 54342a2c430 est retiré : Nachweis qui expire en cours de semaine, personne marquée « Plan gesendet » sans rien recevoir. Attend le lot 2 |
| CSS-SOCLE, CSS-TELEFON | 6, 25 | 6, 19 | 0, 6 | tour complet : 0 page trop large ; quatre écrans regardés à 390 | pas de régression ; défauts pas rejoués un par un |
| MA-TELEFON | 15 | 10 | 5 | 2 sans réseau à 390 (n° 2, 10) | BON sur ces points, @ 0a97c4071d3 |
| A6-LEITUNG | 15 | 10 | 5 | les 9 points du lot 1, à 1440 et 390 | BON, @ 688f283c9aa |
| A2 à A5 | – | – | – | 0 | A3 lot 1 à rejouer |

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
| R4 | Une Umfrage comme premier message d'un fil est refusée (« Berechtigung ») | app montée, 390 | **oui** | A5 |
| R5 | Page Projekte ouverte vite : « Punkte warten 0, ruhig » reste au moins 30 s alors qu'il y en a 5 : un faux vert | app montée, 1440 | **oui** | P1, A4 |
| R6 | `planbar_medizinisch` refusé (403) à l'ouverture chez huit profils du bureau | tournée des écrans, deux passages | **oui, sur le banc** ; à lire dans les journaux | A1 |
| R7 **fermé** | `buero_kondition_monat` : poser, retirer, reposer, retirer faisait revenir l'ancien salaire dans les mois vides | 5 000 suites au hasard | non ; corrigé, P7 lot 15 | – |
| R8 | « Posten ohne sichere Person » dépend de qui regarde : direction, Teamleiter, Einsatzleiter et QM lisent −5, −12, −17 ; neuf autres profils lisent −33, −56, −56 pour les mêmes données, sans avertissement. Cause probable : ce qu'ils n'ont pas le droit de lire compte comme manquant (R6 au même endroit) | quatre tours, toujours pareil | **oui** | A1 |
| R10 | **Salaire Büro « 2.750 » enregistré 2,75 € par mois**, avec « ✓ gespeichert » (`bueroPersonal.js:209`). La même lecture sert à d'autres champs d'argent (Kaution, Bußgeld, Tankbelege, Nachtrag) : lu, pas rejoué | app montée, 1440 | **oui** ; **corrigé, pas encore en ligne** : P7 (6380f5709dd) et tête réunie, sans clé | – |
| R11 | Mitarbeiter en retard, « Ich bin vor Ort » : au retour du réseau il lit « 1 Eingabe vom Server abgelehnt · Bewertungen, keine Berechtigung ». Son téléphone écrit une note proposée (Pünktlichkeit) que le serveur refuse ; la proposition se perd. Vu après une coupure ; avec réseau, pas essayé | app montée, 390, deux versions | **oui** | MA |
| R9 **fermé** | Sauvegarde de nuit neuve : si la copie de l'ancien magasin dépasse un délai, la photo des tables tombe avec elle | PostgreSQL 16, bloc de même forme | non ; corrigé aux trois endroits, 6b594059bbf (relu ; la forme essayée sur PostgreSQL 16) | – |
| – | Le Postfach dit « danach geht der Leistungsnachweis per E-Mail hinaus » ; avec P5, rien ne part sans le oui du projet | app montée, 390 | non (lots P4 et P5) | P4 |

## Pas vérifié
- Envoi du plan pour la semaine en cours : pas essayé jusqu'ici ; ajouté à l'épreuve pour le lot 2 d'A1.
- P7 : la boîte « Vertrag nicht geändert » et l'archivage des demandes, pas vus à l'écran.
- Hinweis Krank : une maladie annoncée mais pas encore approuvée ne le déclenche pas. À P7 de dire si c'est voulu.
- A6 : bancs de Statistik, Koordination et Zwilling 3 780 verts ; 6 fichiers ne démarrent pas ici (navigateur absent), pareil sur la production.
- Le vrai Microsoft, le vrai Strato, Excel (la bibliothèque d'ici n'est pas celle de la production), un vrai iPhone, le staging.
- La durée réelle des fonctions du serveur : le banc n'est pas la production.
- Le défaut D2 de P2 (l'écran propose un contrôle que le serveur refuse) : pas retrouvé ; par mon chemin, la production grise déjà le bouton.
- P1 : le Baustellen-Register et les pannes de lecture, pas vus à l'écran. Reste un « 2520 Std. » sans point dans une carte de Nachtrag.
- P4 lot 7 : les deux boutons du oui, pas vus à l'écran ; Microsoft est simulé.
- La tête H97 finale (`reprise/c2-h97-tete-1223` @ b4113064682 n'avait que les lots du compte 2) : à rejouer quand tout y sera.
