# Blocages « An 263 Stellen geht es nicht weiter, 1934 warten » : causes, nombres, réparations

Fourche STAU de COORD2, 23.12.2026, **version 3** (14:12). Neuf : la section 8, « Ohne Sperre kein Blockieren » (règle du Chef, 14:00). Elle corrige les points D et F et la section 5. Lecture de production du Chef de 12:50 et comptages SQL en lecture seule entre 12:55 et 13:20. Nombres et causes seulement : aucun nom, aucun motif, aucun montant. Rien n'a été codé, rien n'a été écrit en base.

## 1. En bref

- **263 rouges → 12 vrais** (13 dans la version 2 : le Nachweis compté comme vrai ne bloque aucune Schicht, section 8). 206 sont des messages de la cloche, 28 des dossiers d'Abläufe que le Chef a fait supprimer le 17.12., 16 des Nachweise expirés de gens qui n'en ont pas besoin cette semaine.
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

### D. Nachweise expirés : 17 rouges, tous faux pour cette semaine
- `src/modules/planspiel1215/host/plan1222/motor/befunde.js:23` met en rouge tout Nachweis expiré (le plus ancien : 2021), que la personne travaille ou non.
- La maison Verwaltung sait déjà faire la différence (`modell1222/domaenen/verwaltung.js:42`) : 9 concernent des gens sans Schicht cette semaine, 4 ne sont pas demandés pour les Schichten de la semaine. Celui que la version 2 comptait comme vrai ne bloque aucune Schicht non plus : la Sperre activée vaut pour une autre fonction (section 8).
- Réparation : rouge seulement si la Sperre activée bloque une Schicht de la semaine, sinon un rappel chez la Verwaltung.

### E. Propositions du Zwilling : 202 affichées, 332 en réalité. Vrai trou
- 329 ordres du 21. et du 22.12. et 3 rappels du 7. au 10.12. ; 0 décidé, 0 exécuté avec succès.
- Pourquoi personne ne tranche : ① la carte avec le bouton « Ja » n'est plus montrée : `src/modules/tagesbericht/components/MeinZwilling.jsx:154` passe devant (clé `zwilling:mein_fokus_1208`) ; ② le Planspiel les montre sans bouton ; ③ personne n'est prévenu et aucun profil n'en est chargé (tout compte de bureau peut dire oui) ; ④ la lecture s'arrête à 200 lignes (`zwilling_auftraege_lesen`, migration `20261217120400`, ligne 98), 130 sont donc invisibles ; ⑤ aucune date de fin.
- Ce sont 8 questions, pas 332 : demander 94 documents à 50 personnes ; heures par semaine de 104 personnes ; date d'entrée ou numéro DATEV de 104 personnes ; 11 types de documents inutilisés ; 10 documents remplacés ; 4 archivages ; 3 rappels du Monatsabschluss ; 2 demandes de carburant.
- Pour les 208 sur le personnel, un « Ja » ne sert à rien : la valeur manque, il faut une liste (dates d'entrée, heures, numéros).
- Réparation : une question par sorte, un seul « Ja » pour le groupe, un profil responsable, montée à la Geschäftsführung après 7 jours, fin après 14 jours. En cours chez Z1 (`zwilling:nach_planspiel_1223`) et P3.

### F. Obligations avant un Einsatz : 6 rouges aujourd'hui, 3 demain. Faux blocage (corrigé en version 3)
- 6 pour les Einsätze du 23.12., 3 pour le 24.12. : dans les 9 cas, le Prüfungsschein **manque**. Un papier qui manque ne bloque personne, la Sperre n'est pas réglée pour ça. À montrer comme un rappel, pas en rouge (section 8, point 1).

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

## 8. Ohne Sperre kein Blockieren (règle du Chef, 23.12., 14:00)

**La règle.** Un papier ne bloque une personne que si la Sperre est activée pour ce papier **et** pour la fonction prévue. Un papier qui manque ne bloque personne. Tout le reste est un rappel : pas de rouge, pas de « blockiert », et la personne n'est pas calculée comme absente.

**L'état réel en production.** Réglage : Verwaltung › Dokumente › PLANSPERRE — JE FUNKTION. 16 des 32 sortes de documents (les Prüfungsscheine par fonction) sont au niveau « sperrt (abgelaufen / ungeprüft) ». Aucune au niveau « sperrt auch wenn fehlt », aucune « Pflicht », régime de la maison « nur_abgelaufen ». L'app et la table du serveur (`dokument_typen`) disent la même chose.

Précision : « sperrt » ferme aussi pour un papier présent dont le contrôle est « unklar » ou pas encore fait, pas seulement pour un papier échu.

### 8.1 Aujourd'hui : 27 choses rouges, 5 par la Sperre, 22 sans
Règles de l'app rejouées sur les données de production de 13:36, avec les clés de production. Les lignes « Planspiel » viennent de la lecture du Chef de 12:50. Les 27 : 9 obligations, 17 papiers échus, 1 contrôle « unklar ».

| Endroit | Bloqué ou rouge | Par la Sperre activée | Sans Sperre |
|---|---|---|---|
| Wochenplan, 85 Einsätze du 23. au 27.12. (porte de l'app) | 0 | 0 | 0 |
| Envoi du plan | 0 | 0 | 0 (mais mauvaise règle, 8.3 point 5) |
| Remplaçants, 540 essais personne × fonction × jour | 0 | 0 | 0 (60 dits « kein Schein eingetragen », gardés dans la liste) |
| Zwilling / Signale : « Pflicht nicht gedeckt vor dem Einsatz » | 9 | 0 | **9** |
| Planspiel : « Nachweis abgelaufen » | 17 | 4 | **13** (8 Arbeitserlaubnis, 5 autres) |
| Zwilling / radar : « Mitarbeiter nicht planbar » | 5 personnes | 5 (les 4 ci-dessus et 1 contrôle « unklar ») | 0 |
| Planspiel : Fall « Pflicht vor dem Einsatz » | 1 (les 9 ci-dessus) | 0 | **1** |
| Lage | 0 | 0 | 0 |
| Autopilot, 312 écritures en 30 jours | 0 | 0 | 0 |
| Führerschein | 0 (1 rappel : un conducteur du 23.12. sans permis saisi) | pas de Sperre réglable | 0 |
| Schulung | 0 (seuls les jours de formation comptent, comme une absence) | | 0 |

Des 5 personnes bloquées, une seule est planifiée cette semaine, dans une autre fonction : aucune Schicht perdue. Le serveur en compte 4 : il ne regarde que la date, pas le contrôle.

### 8.2 Au 01.01.2027
- **48 personnes vraiment bloquées** par la Sperre activée (47 papiers échus, 1 contrôle « unklar »), chacune seulement pour la fonction de ce papier : 29 Sipo, 25 BAE, 13 SA, 4 HIB, 3 BÜP. Une seule l'est pour toutes ses fonctions.
- 22 d'entre elles ont été planifiées en décembre, 11 cette semaine. Avec la même équipe que cette semaine, 29 Einsätze sur 85 seraient refusés (8 personnes).
- **Seulement un rappel** : 29 personnes (36 lignes de la liste). 10 d'entre elles ne sont bloquées pour rien, les 19 autres aussi par un autre papier.

### 8.3 Les endroits qui bloquent sans regarder la Sperre
Lignes de la version 2be00040a3f.

1. **La source des 9 rouges.** `src/modules/datencenter/deckungLage.js:198` ouvre un cas pour tout papier manquant, alors que `src/lib/dokument/deckung.js:388` dit déjà qu'il ne bloque pas (`blockierend: false`). La règle est écrite « rot » en fixe : `src/lib/entscheidungen.js:611-616`. → Cas rouge seulement si `r.blockierend === true` ; sinon un rappel. Attention : `deckung.js` ne lit pas le niveau « sperrt auch wenn fehlt » (`fehltSperrtFuerFunktionen`) ; il doit le lire, sinon ce niveau bloquerait le plan sans être rouge ici.
2. **Le Fall du Planspiel.** `src/modules/planspielFassung/direkt/faelle/betrieb.js:43-47` écrit `zustand: 'blockiert'` en fixe et calcule la personne comme absente ; `src/modules/planspielFassung/direkt/kern/faelle.js:12-13` et `:25-31` font de même pour « Pflicht vor dem Einsatz » et « Nachweis abgelaufen ». → Fall et calcul d'absence seulement si la porte (`maPlanbar`, au jour et pour la fonction de la Schicht) refuse.
3. **Les 17 rouges.** `src/modules/planspiel1215/host/plan1222/motor/befunde.js:23-24` : tout papier échu est « rot ». → « rot » seulement si la porte refuse une Schicht de la semaine, sinon rappel. La lecture existe : `src/modules/planspiel1215/host/nachweisGilt1223.js`.
4. **Le calcul des conséquences.** `src/modules/planspiel1215/host/plan1222/simkern/signale.js:17-18` : `pflicht_vor_einsatz` et `ma_nicht_planbar` valent « ausfall », comme si la personne manquait. → Seulement si une Schicht prévue est refusée.
5. **L'envoi du plan.** `src/modules/einsatzsteuerung/nachweisSperre1213.js:41` (appelé par `planSenden.js:875`, clé `business:nachweis_abgelaufen_sperre_1213` = an) retient une Schicht d'après l'ancien registre `state:qualis`, sans regarder la Sperre. Ce registre n'a que 9 Scheine d'une seule personne, le premier finit en avril 2027 : aucun effet aujourd'hui, un faux blocage plus tard, et les vrais cas de la Sperre passeraient sans être vus. → Juger avec `maPlanbar`.
6. **Prévision et faisabilité.** `src/lib/bedarfsprognose.js:384-385` et `src/lib/zwilling/machbarkeit.js:466-467` excluent sur le même ancien registre. La clé `hotfix:abdeckung_1214` (an) neutralise « fehlt », pas « abgelaufen ». → N'exclure que si `maPlanbar` refuse.
7. **La maison Verwaltung.** `src/modules/planspiel1215/lesen/innen/modell1222/domaenen/verwaltung.js:33-34` : si la liste des Schichten refusées n'est pas lue, chaque Schicht d'une personne au papier échu compte comme bloquée. → « nicht gelesen », pas « blockiert ».
8. **Schicht sans fonction.** `src/modules/einsatzsteuerung/logic.js:538` juge alors toutes les fonctions de la personne, et le serveur (`plan_sperre_ma_gesperrt`) refuse tout. 0 cas à partir d'aujourd'hui, 4 Einsätze sans fonction en décembre. → Rappel « Funktion fehlt », pas un blocage.
9. **Les mots.** « Nachweis fehlt » est faux tant qu'un papier manquant ne bloque pas : `src/lib/entscheidungen.js:315-316`, `src/modules/verwaltung/repository.js:3810`, `src/modules/papierkorb/logic.js:129`, et les messages des fonctions `plan_sperre_pruefen` et `plan_sperre_tabelle_pruefen`. → « Schein abgelaufen oder nicht geprüft, Sperre eingeschaltet ».

Déjà juste, ne pas changer : la porte du Wochenplan et des remplaçants (`maPlanbar`), le moteur V2 et la Lage (`v2/personal/motor.js:181-187` : « laut App nicht gesperrt, bitte bestätigen »), la maison Fahrgemeinschaft (rappel).

### 8.4 À ne pas changer sans une réponse du Chef : le Führerschein
Il bloque sans réglage possible : attribution d'un véhicule (`src/modules/fuhrpark/repository.js:418-426`), remise des clés (`FahrzeugProtokollSheet.jsx:247`), création et propositions de Fahrgemeinschaft (`src/modules/fahrgemeinschaft/logic.js:344, 547, 756, 773, 977`), garde du serveur (`fuhrpark:fs_sperre_server_1130` = an). C'est sa propre décision du 07.08. et du 26.08. (pas de véhicule sans permis valable). Aujourd'hui il n'arrête personne : les 9 conducteurs attitrés ont un permis valable.

### 8.5 Épreuve qui garde le résultat
Mêmes données, trois réglages : tout sur « nicht verlangt » → 0 rouge à cause d'un papier, partout ; réglage d'aujourd'hui → 5 personnes et 0 Schicht ; « sperrt auch wenn fehlt » pour les fonctions des 9 cas → les 9 redeviennent rouges, au Wochenplan, à l'envoi et dans le Planspiel, avec le même nombre.
