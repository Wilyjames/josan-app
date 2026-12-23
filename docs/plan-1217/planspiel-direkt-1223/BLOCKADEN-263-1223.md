# Blocages « An 263 Stellen geht es nicht weiter, 1934 warten » : causes, nombres, réparations

Fourche STAU de COORD2, 23.12.2026, **version 2** (13:50). Lecture de production du Chef de 12:50 et comptages SQL en lecture seule entre 12:55 et 13:45. Nombres et causes seulement : aucun nom, aucun motif, aucun montant. Rien n'a été codé, rien n'a été écrit en base.

## 1. En bref

- **263 rouges → 13 vrais.** 206 sont des messages de la cloche, 28 des dossiers d'Abläufe que le Chef a fait supprimer le 17.12., 16 des Nachweise expirés de gens qui n'en ont pas besoin cette semaine.
- **1 934 en attente → environ 177.** 1 340 sont des messages, 234 des écarts d'heures d'octobre et novembre, 202 des propositions à regrouper en 8 questions.
- **Il y a de vrais trous**, dans cet ordre :
  1. les propositions du Zwilling (332) n'ont aucun bouton « Ja » que quelqu'un puisse voir ; aucune n'a jamais été décidée ;
  2. le bureau ne lit pas la cloche : 12 662 messages depuis octobre hors compte du Chef, 99 lus (0,8 %) ;
  3. la suppression des anciens Abläufe est restée à moitié faite ;
  4. le remplaçant de l'Einsatzleitung et de la Geschäftsführung est la Teamleitung, dont le seul compte actif n'a jamais été ouvert.

## 2. Ce que la phrase compte

`echt.js:39` additionne chaque ligne de chaque pièce de la maison et appelle cela « Stellen ».

| Pièce | Rouge | En attente | Ce que c'est | Rouge après | En attente après |
|---|---|---|---|---|---|
| Sinne | 206 | 1 340 | messages de la cloche du compte connecté | 0 | 0 (à part : « 22 Meldungen an dich », dont 5 en retard) |
| Hände | 30 | 1 | étapes d'Ablauf hors délai | 2 | 1 |
| Störungen | 27 | 361 | constats | 11 | 138 |
| Vorschläge | 0 | 202 | propositions | 0 | 8 questions |
| Vorausschau | 0 | 30 | échéances à venir | 0 | 30 |
| **Somme** | **263** | **1 934** | | **13** | **177** |

Les mêmes messages reviennent dans la maison Administrator (206 / 1 340), dans la maison Signale (206 / 1 340) et dans le « Vorzimmer » de la Geschäftsführung (206). Ils n'étaient pas dans la lecture de 12:23 parce que chaque compte lit **sa** cloche : le compte d'essai en a peu, celui du Chef 1 959 (profil Administrator : il reçoit les messages de tous les profils).

Ville entière, sans les messages et chaque chose une seule fois : 102 rouges (au lieu de 962 lignes), 959 en attente (au lieu de 5 631 lignes). Sans les faux rouges des causes B, D et H : environ 70.

## 3. Les causes, par nombre

### A. Messages de la cloche : 206 rouges, 1 340 en attente. Faux blocage, et un vrai trou derrière
- Règle du Planspiel : un message reste ouvert tant qu'il n'est pas « bestätigt » (`src/modules/planspiel1215/lesen/innen/modell1222/domaenen/signale.js:63` ; même règle dans `lesen/innen/signale.js:125` et `host/innenSignale1220.js:79`). Depuis octobre, 73 messages sur 21 204 ont été confirmés.
- Règle de l'app (`src/modules/notifications/logic.js:228`, `istOffen`) : une information ne bloque jamais, un message important attend jusqu'à ce qu'il soit lu, un message critique jusqu'à ce qu'il soit confirmé.
- Compte du Chef : 1 959 messages ouverts, dont 1 925 **déjà lus**, 1 443 de simples informations, 1 229 de plus de 30 jours, 1 seul des 7 derniers jours. Rejoué avec le vrai modèle et la règle de l'app : **22 messages, 5 en retard**.
- Le vrai trou : 9 sortes ne se retirent **jamais** quand l'affaire est réglée (0 retrait depuis octobre) : réponses au plan 4 232 ouvertes, Tankfreigabe 1 341, Unterkunft 923, Anträge 302, statistique 207, protocole de véhicule 118, évaluation 116, Absage 95, Nachweis reçu 36. Le message ne porte que l'écran à ouvrir, pas l'objet. Une sorte se retirait et a cessé : l'écart d'heures (dernier retrait le 30.11., les 15 messages de décembre restent). Le message « Tankbeleg reçu » se retire bien, mais aucun reçu n'a été vérifié depuis le 14.12.
- Réparation : ① même règle que l'app aux trois endroits ; ② les messages ne sont plus des « Stellen » : une ligne à part ; ③ retrait automatique quand l'objet est tranché, par la fonction déjà utilisée ailleurs (`glocke_zurueckziehen`, `notificationsRepository.zurueckziehenAlle`) ; ④ une information part dans le résumé du jour, pas un par un.
- Attention : ① seul suffit pour le Chef, pas pour les autres. Einsatzleitung : 87 / 1 024 aujourd'hui, 45 / 206 avec la règle de l'app, parce que rien n'y est lu.

### B. Dossiers d'anciens Abläufe : 28 rouges. Faux blocage
- 30 dossiers ouverts du 02. au 06.12., 29 arrêtés à l'étape 2, aucun touché depuis le 12.12. : véhicule 13, Krankmeldung 9, dommage 5, Projekt-Controlling 1, Monatsabschluss 2.
- Le 17.12., sur ordre du Chef, 52 anciens Abläufe ont été retirés (`hotfix:alt_weg_1217`, migration `20261217201900`). Le nettoyage a vidé trois tables, mais **pas** le magasin des dossiers (`state:ketten`) ni les 30 tâches qui en viennent (`state:koordination`).
- Les mêmes 30 dossiers font aussi les rouges des maisons Ketten (30), Netz (30) et Abläufe (37 = 30 + 7 répétés).
- Ils font encore du bruit : 30 rappels dans la nuit du 22.12., 131 escalades en une semaine (jusqu'au 19.12.), 6 des 11 cas « personne sans droit ».
- L'ancien lanceur tourne toujours toutes les 15 minutes ; ses 21 propositions sont refusées par la base à chaque passage et comptées « schon da » (compteur faux).
- Réparation, app : filtrer avec `istAltAblauf` (`src/lib/altWeg1217.js:20`) dans `src/modules/tagesbericht/ablaufRepository.js:266` (`liste`) et `:279` (`meine`). Serveur : la même porte dans `zwilling_netz_spiegeln()` et `n3_traeger_ohne_recht()`, arrêt de l'ancien lanceur. Données : fermer 28 dossiers et leurs tâches (garder les 2 Monatsabschluss, paie).

### C. Heures réelles différentes du plan : 234 en attente. Constat, pas un blocage
- Tous d'octobre (137) et de novembre (97), aucun de décembre.
- Le constat ne se ferme que si la Lohnbuchhaltung passe l'écart en paie (`src/lib/kompass.js:98`). Aucun mois n'a encore été clos dans l'app (tables de clôture vides) et le compte Lohn n'a pas servi depuis 22 jours. Donc il ne se fermera jamais seul.
- Réparation : une seule ligne « Stunden Oktober und November prüfen » avec le nombre, chez la Lohnbuchhaltung. Aucun calcul de paie touché.

### D. Nachweise expirés : 17 rouges, dont 16 faux
- `src/modules/planspiel1215/host/plan1222/motor/befunde.js:23` met en rouge tout Nachweis expiré (le plus ancien : 2021), que la personne travaille ou non.
- La maison Verwaltung sait déjà faire la différence (`modell1222/domaenen/verwaltung.js:42`) : 9 concernent des gens sans Schicht cette semaine, 4 ne sont pas demandés pour les Schichten de la semaine, **1 compte vraiment**.
- Réparation : rouge seulement si une Schicht de la semaine l'exige, sinon « en attente » chez la Verwaltung.

### E. Propositions du Zwilling : 202 affichées, 332 en réalité. Vrai trou
- 329 ordres du 21. et du 22.12. et 3 rappels du 7. au 10.12. ; 0 décidé, 0 exécuté avec succès.
- Pourquoi personne ne tranche : ① la carte avec le bouton « Ja » n'est plus montrée : `src/modules/tagesbericht/components/MeinZwilling.jsx:154` passe devant (clé `zwilling:mein_fokus_1208`) ; ② le Planspiel les montre sans bouton ; ③ personne n'est prévenu et aucun profil n'en est chargé (tout compte de bureau peut dire oui) ; ④ la lecture s'arrête à 200 lignes (`zwilling_auftraege_lesen`, migration `20261217120400`, ligne 98), 130 sont donc invisibles ; ⑤ aucune date de fin.
- Ce sont 8 questions, pas 332 : demander 94 documents à 50 personnes ; heures par semaine de 104 personnes ; date d'entrée ou numéro DATEV de 104 personnes ; 11 types de documents inutilisés ; 10 documents remplacés ; 4 archivages ; 3 rappels du Monatsabschluss ; 2 demandes de carburant.
- Pour les 208 sur le personnel, un « Ja » ne sert à rien : la valeur manque, il faut une liste (dates d'entrée, heures, numéros).
- Réparation : une question par sorte, un seul « Ja » pour le groupe, un profil responsable, montée à la Geschäftsführung après 7 jours, fin après 14 jours. En cours chez Z1 (`zwilling:nach_planspiel_1223`) et P3.

### F. Obligations avant un Einsatz : 6 rouges aujourd'hui, 3 demain. Vrai blocage
- 6 obligations non couvertes pour les Einsätze du 23.12., 3 pour le 24.12. La maison Einsatzleitung ne les montre pas sur la Schicht : à relier.

### G. Le reste des Störungen : vrai travail, à la bonne personne
| Nombre | Quoi | Qui |
|---|---|---|
| 44 | Tankbeleg manquant (16 depuis plus de 10 jours) ; plus 18 reçus à vérifier, dernière vérification le 14.12. | Mitarbeiter, puis Kraftstoff |
| 47 | Rechnung manquante (30 + 17 à venir) | aucun responsable affiché : 15 profils à la fois |
| 14 | Rücklauf de feuille à vérifier | Leistungsnachweise |
| 11 | personne sans droit pour son étape, **5** sans les anciens Abläufe | Administrator |
| 8 | anomalies dans les documents | Verwaltung |
| 7 | TÜV (6 dates manquantes, 1 expiré) | Fuhrpark |
| 5 | heures sans position LV | Projektmanager |

### H. Vu en passant, hors de la phrase
- Fuhrpark : 11 des 13 véhicules rouges disent « Versicherung läuft nicht mehr ». Les 33 contrats enregistrés vont tous du 01.09. au 01.10. : c'est la période d'une facture importée le 27.10., pas la fin du contrat (`modell1222/domaenen/fuhrpark.js:107`). Faux rouge, à remplacer par « Ende des Vertrags fehlt ».
- Unterkunft : 26 lits « à clarifier » attendent l'adresse de **5 Baustellen**. Cinq adresses saisies les débloquent.
- Zeit : les colonnes 7, 30 et 90 jours contiennent les mêmes choses ; elles ne s'additionnent pas.
- Fermeture d'un constat (`zwilling_fakten_melden`) : il ne se ferme que lorsque **chaque** compte qui l'a signalé rouvre l'app. 74 constats sur 506 ne sont plus confirmés mais restent ouverts en base (cachés à l'écran après 24 heures). `zwilling_fakt_schliessen` existe, aucun écran ne l'appelle.

## 4. Qui reçoit

- Les cinq profils sans compte principal (Kraftstoff, Fuhrpark, Unterkunft, Fahrgemeinschaft, Statistik) ont **bien** un porteur depuis le 13.12., et il se sert de l'app. Ma supposition de la version 1 était fausse.
- Le vrai trou est la **Teamleitung** : un seul compte actif, jamais ouvert, alors que la table des remplaçants la désigne pour l'Einsatzleitung **et** pour la Geschäftsführung.
- La **Lohnbuchhaltung** n'a pas ouvert l'app depuis 22 jours et n'a pas de remplaçant.
- Depuis le 16.12. : 849 messages aux profils du bureau, 2 lus, 0 confirmé. Les comptes sont pourtant ouverts chaque jour : ce n'est pas l'accès, c'est la quantité (un compte de l'Einsatzleitung reçoit 34 messages par jour, surtout des réponses au plan).

## 5. Ce qui coûte une Schicht cette semaine

| Nombre | Quoi | Qui |
|---|---|---|
| 5 | Schichten sans personne, du 23. au 27.12. | Einsatzleitung |
| 2 | Schichten avec une personne en moins, 26. et 27.12. | Einsatzleitung |
| 2 | Schichten refusées par la personne, 25. et 26.12. | Einsatzleitung |
| 1 | véhicule au TÜV expiré, nuit du 27.12. | Fuhrpark |
| 9 | obligations non couvertes, 23. et 24.12. | Verwaltung |
| 1 | lit à trouver pour aujourd'hui | Unterkunft |

En plus : 4 demandes de congé dont le début est passé sans réponse (13.10. à 21.12.), 29 Schichten où il manque un accord.

## 6. Ordre des réparations

1. Règle des messages et phrase sans messages (A ①②) : 263 / 1 934 → 57 / 594. App et page, aucune donnée touchée.
2. Anciens Abläufe filtrés à la lecture, app et serveur (B) : → 29 / 588.
3. Nachweise selon la semaine (D), heures groupées (C), propositions groupées (E) : → **13 / environ 177**.
4. Bouton « Ja » visible, un responsable, montée après 7 jours, fin après 14 (E).
5. Retrait automatique des 9 sortes de messages quand l'affaire est réglée (A ③), résumé quotidien pour les informations (A ④).
6. Épreuve qui garde le résultat : aucune maison ne compte un message comme un blocage ; aucun Ablauf supprimé à l'écran ; aucune proposition sans bouton, sans responsable ou de plus de 14 jours.

## 7. Ce qui demande le oui du Chef

1. **Anciens Abläufe** : fermer pour de bon les 28 dossiers et leurs tâches (son ordre du 17.12. les visait déjà ; données de production).
2. **Vieux messages** : retirer une fois ceux du bureau de plus de 14 jours dont l'affaire est réglée (7 763 messages ouverts ont plus de 14 jours). Ils restent dans la base, seulement marqués retirés.
3. **Remplaçants** : qui remplace l'Einsatzleitung et la Geschäftsführung à la place de la Teamleitung ? Et qui tient la Teamleitung ?
4. **Heures d'octobre et de novembre** : la Lohnbuchhaltung les vérifie dans l'app, ou il les déclare réglées hors de l'app.
5. **Personnel** : une liste avec date d'entrée, heures par semaine et numéro DATEV pour 104 personnes.
6. **Données manquantes** : adresse de 5 Baustellen, fin réelle des contrats d'assurance des véhicules, 6 dates de TÜV.

Sans son oui, les points 1 à 6 de la section 6 peuvent se faire : ils ne changent que la lecture et l'affichage, sauf le retrait automatique (point 5), qui ne vaut alors que pour les affaires réglées à partir de sa pose.
