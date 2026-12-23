# Droits et réglages de l'app : sont-ils tous bien réglés ?

Fourche RECHTE de COORD2, 23.12.2026, mesuré entre 12:58 et 13:52. Question du Chef (12:55) : « est ce que tt les parametres rechtes st bien eingestellts? ».
Production lue en lecture seule. Nombres, profils et clés seulement : aucun nom, aucune adresse, aucun montant. **Rien n'a été changé**, ni droit, ni réglage, ni clé.

## 1. Réponse

**Non, pas tous.** La base est saine : 348 droits au catalogue, 16 profils, aucun menu qui s'ouvre sur un refus, 15 portes du serveur sur 15 armées, aucun profil sans destinataire. Il reste **11 défauts certains** (8 par SQL, 3 dans le code) et **10 choix que seul le Chef peut faire**.

Le plus grave :
1. Le Sakra ne peut pas corriger son Leistungsnachweis, alors que la clé est allumée depuis 36 jours (C1).
2. Quand tout un profil est absent, son remplaçant reçoit le travail sans le droit de le faire (C2). Prochain cas : Unterkunft, du 28 au 31.12.
3. La Teamleitung remplace la Geschäftsführung et l'Einsatzleitung, mais son seul compte n'a **jamais** été ouvert (W2).
4. Le Teamleiter a encore 5 droits d'écriture dans la paie, contre la décision du 14.11. « nur lesen » (C5).
5. Un clic sur 303 messages personnels en 30 jours ouvre le mauvais écran (K2) ; les messages d'un deuxième profil ne se voient pas (K1).

## 2. Défauts certains

Les fichiers SQL sont prêts et **pas exécutés** : `prod/rechte/sql/` dans le dossier de travail de COORD2, un fichier aller et un fichier retour pour chacun. « Voie dans l'app » : la même chose à la main, à préférer, parce que le journal garde alors le nom de la personne.

| N° | Ce qui ne va pas | Effet sur le travail | Correction | Fichier |
|---|---|---|---|---|
| **C1** | Le droit `ln.sakra_aendern` n'est chez personne. La clé `ln:sakra_aendern` est allumée depuis le 17.11., l'étape 2 de sa fiche n'a jamais été faite | Le Sakra n'a pas le bouton « Bearbeiten » et le serveur refuse | Donner le droit à Mitarbeiter et Administrator. Voie : Stammdaten › Alle Rechte › Mitarbeiter | C1, staging et production |
| **C2** | La clé `fix:vertretung_recht_1217` est allumée, mais aucune horloge n'appelle la fonction qui donne les droits du jour : 0 droit donné. Le menu de l'écran remplacé n'est pas branché non plus (K3) | Profils entièrement absents depuis le 23.11. : Fuhrpark et Fahrgemeinschaft 12 jours ouvrés, Unterkunft 9 (et du 28 au 31.12.), Projektmanager 8, Statistiker 2. Les remplaçants sont nommés depuis le 19.12. : ils ont le travail, pas les droits | Une horloge par heure. À faire après W2 | C2, staging et production |
| **C3** | La personne choisie pour Fahrgemeinschaft ne porte pas ce profil | Il lui manque 8 droits (Abwesenheiten, Unterkunft, présence, Einsatzsteuerung, règles…) et elle ne peut pas passer sur ce profil | Lui ajouter le profil, ou W3. Voie : Mein Konto › Dispo-Konten | C3, production |
| **C4** | Le staging n'est pas réglé comme la production : 18 droits en trop, 3 portes du serveur pas armées (`e19_01`, `e21_02`, `e23`), 0 remplaçant | Un essai en staging ne prouve pas ce que fera la production | Mettre le staging comme la production | C4, staging seulement |
| **C5** | 5 droits d'écriture de paie donnés à la main au Teamleiter le 30.10. (Freigabe, Abzüge, Export, Abschluss, Büro-Stunden), jamais retirés après la décision du 14.11. « Teamleiter und Lohn : NUR LESEN » | L'app lui montre les boutons ; pour 12 magasins de paie sur 18 le serveur refuse ensuite, mais il accepte encore les corrections et réglages du Zeitkonto. 1 compte touché | Retirer ces 5 droits ; ses 41 écrans et ses lectures restent. Voie : Stammdaten › Alle Rechte › Teamleiter | C5, staging et production |
| **C6** | 2 remplaçants du Tagesbericht (LN-Ausgang, Tank/LN) n'ont l'écran dans aucun de leurs profils | Ils reçoivent l'étape et ne peuvent pas l'ouvrir | Enlever ces 2 remplacements (il en reste d'autres), ou donner le profil. Voie : Tagesberichte · Team › Stamm | C6, production |
| **C7** | 20 comptes du bureau sur 21 ne sont pas reliés à leur fiche du personnel ; 7 ont une seule fiche possible, dont 6 portent déjà un compte Mitarbeiter | Leur congé approuvé n'est pas vu, le travail continue d'arriver. Aucun congé concerné aujourd'hui | Migration proposée : lire aussi la fiche unique, sans rien relier. À numéroter et à passer par le banc du dépôt | C7, staging et production |
| **C8** | 1 compte QM porte encore la rôle « mitarbeiter » | Aucun aujourd'hui ; après C1 il recevrait le droit du Sakra | Remettre la rôle du profil, **avant C1** | C8, production |
| **K1** | L'écran ne montre que les messages du profil **actif** (`src/modules/notifications/logic.js:130`, `repository.js:1187`). Kraftstoff, Fuhrpark et Statistiker ne sont le profil principal de personne | Depuis le 14.12. : 169 messages en cours, 168 jamais lus, dont 61 importants (Kraftstoff 53, Fuhrpark 8) | Code : montrer les messages de tous les profils du compte, avec le nom du profil et « Profil wechseln » | code |
| **K2** | `sicheresZiel` (`logic.js:206`) juge avec la table des droits, pas avec le vrai menu ; les écrans ajoutés après (« tagesbericht ») sont jugés interdits. Deux cibles n'existent pas : `dispo` (Check-in fehlt, migration `20261214140100`, l. 356) et `notifications` (Sammelmeldung, `20261216300000`, l. 252) | 303 messages personnels en 30 jours ouvrent la Monatsübersicht ou les Finanzen : Tagesbericht 178, Check-in fehlt 74, Sammelmeldung 51. Rejoué avec le code de l'app | Code : passer le menu de la session à `sicheresZiel` (`src/legacy/App.jsx:5581`) ; corriger les 2 cibles au serveur | code |
| **K3** | Le menu du remplaçant : `meine_vertretung_rechte()` n'est lue que par `src/lib/refusVorab1218.js` | Même avec C2, l'écran du profil remplacé ne s'affiche pas | Code : l'ajouter au menu de la session (`src/legacy/App.jsx:4037`) | code |

## 3. Choix du Chef

| N° | Question | Aujourd'hui | Proposition | Fichier |
|---|---|---|---|---|
| **W1** | À partir de quand proposer un lit ? | 1 500 km ou 300 heures de route, saisi le 24.10. ; alertes carburant à dix fois le standard ; 4 raisons sur 5 éteintes. La plus longue distance connue est 410,7 km : jamais un lit | 400 km ou 3 heures, 5 raisons allumées | W1 |
| **W2** | Qui remplace qui ? | Geschäftsführung et Einsatzleitung → Teamleitung (compte jamais ouvert) ; Unterkunft ↔ Fahrgemeinschaft (absentes ensemble 7 jours) ; Lohn → personne, son compte n'a pas été ouvert depuis le 01.12. | Geschäftsführung → Administrator, Einsatzleitung → Geschäftsführung, Unterkunft → LN-Management, Fahrgemeinschaft et Material → Einsatzleitung, Statistiker → Geschäftsführung | W2, avant C2 |
| **W3** | Une deuxième personne pour Fuhrpark, Fahrgemeinschaft et Unterkunft ? | Une seule personne pour chacun ; la même tient Fuhrpark et Fahrgemeinschaft | Pour chacun, exactement une autre personne a déjà le profil et se sert de l'app | W3 |
| **W4** | La Geschäftsführung doit-elle voir Unterkunft ? | Écran fermé à la main le 30.10., mais droit de lire et d'écrire gardé ; 3 lignes du Zwilling lui parlent de l'hébergement | Rouvrir l'écran | W4 |
| **W5** | Le QM doit-il pouvoir lire les chiffres d'argent ? | 14 écrans retirés le 29.10., mais 4 lectures restent au serveur (Rentabilität, Statistik, Personalkosten je Baustelle, alle Aufgaben) | Fermer aussi ces 4 lectures ; ses 54 écrans restent | W5 |
| **W6** | L'Einsatzleitung doit-elle voir Projekte, Leistungsnachweise, Kraftstoff et Urlaubskonto ? | Elle a le droit de les écrire, pas les écrans ; le Zwilling lui confie 14 décisions « Projektierung » | Ouvrir les 4 écrans (Projekte montre budget et prix) | W6 |
| **W7** | « Nur lesen » vaut-il aussi pour 3 autres gestes de paie du Teamleiter ? | Il peut encore : Vertragsstunden pflegen, Zeiten abrechnen, Woche als abgerechnet markieren (donnés le 30.10.) | Retirer | W7 |
| **W8** | Quelles sont les valeurs de l'entreprise ? | Voir la section 5 | Les donner, l'app ne peut pas les deviner | — |
| **W9** | Quels objectifs ? | Aucun objectif posé : but global, par profil, par réglage, Ziele du Tagesbericht | But global 95 % (recommandation de l'app) | — |
| **W10** | Qui remplace le responsable des mails de Leistungsnachweise ? | 4 projets réglés, 0 remplaçant | Une personne par projet | — |

## 4. Les 16 profils

« Écrans » : calculé avec le code de l'app et les droits de production. « Reçoivent » : comptes qui reçoivent les signaux du profil. 21 comptes actifs au bureau : 13 ouverts ces 7 jours, 20 ces 30 jours, 1 jamais.

| Profil | Droits | Écrans | Reçoivent | Ouverts en 7 jours | Remplaçant | À régler |
|---|---|---|---|---|---|---|
| Administrator | 347 | 69 | 2 | 1 | Geschäftsführung | — |
| Geschäftsführung | 320 | 66 | 3 | 1 | Teamleitung | W2, W4 |
| Teamleiter | 210 | 41 | 1 | **0, jamais** | Einsatzleitung | C5, W2, W7 |
| Einsatzleitung | 165 | 36 | 3 | 2 | Teamleitung | W2, W6 |
| Qualitätsmanagement | 141 | 54 | 2 | 1 | Verwaltung | C8, W5 |
| Verwaltung | 116 | 27 | 3 | 2 | Qualitätsmanagement | — |
| Lohnbuchhaltung | 108 | 24 | 1 | **0**, le 01.12. | **aucun** | W2 |
| LN-Management | 83 | 18 | 3 | 3 | Projektmanager | — |
| Statistiker | 81 | 20 | 1 (Administrator) | 1 | Projektmanager | W2 |
| Fuhrpark | 75 | 26 | 1 (Material) | 1 | Kraftstoff | K1, W3 |
| Kraftstoff | 74 | 26 | 2 (Material, Verwaltung) | 1 | Fuhrpark | K1 |
| Projektmanager | 64 | 16 | 1 | 1 | LN-Management | — |
| Fahrgemeinschaft | 62 | 19 | 1 (Material) | 1 | Unterkunft | C3, W2, W3 |
| Unterkunft | 60 | 17 | 1 (LN-Management) | 1 | Fahrgemeinschaft | W2, W3 |
| Materialwirtschaft | 59 | 16 | 2 | 2 | Fuhrpark | W2 |
| Mitarbeiter | 0 | l'app Mitarbeiter | — | — | — | C1 |

- **Aucun compte n'a pour profil principal** : Fahrgemeinschaft, Fuhrpark, Kraftstoff, Statistiker, Unterkunft. Tous ont un porteur choisi à la main le 13.12. : rien ne part dans le vide. 7 profils sur 15 reposent sur une seule personne.
- **Teamleitung** : 342 messages en 30 jours, 35 lignes du catalogue du Zwilling qui ne vont qu'à elle, 1 fonction du Tagesbericht, 4 étapes d'Ablauf ; personne n'ouvre ce compte.
- **Lohnbuchhaltung** : 62 lignes du catalogue qui ne vont qu'à elle, 16 étapes d'Ablauf ; dernier passage le 01.12.
- Écarts au standard du code : 16 droits retirés, tous à la main par l'Administrator (QM 14 le 29.10. ; Geschäftsführung 1 et Teamleiter 1 le 30.10.). Rien n'a été changé à la main depuis le 30.10.

## 5. Les réglages

| Réglage | État | Quand c'est vide ou faux |
|---|---|---|
| `netz_motor_einstellungen` (moteur des Abläufe) | réglé par une personne, 06.12., version 5 : test éteint, niveau 3 au plus, objection 24 h, 25 actions et 10 messages par passage, 3 messages par personne et par jour | bon |
| `netz_motor_stufen`, `netz_signal_schwellen`, `netz_signal_regler`, `dokumentation_schwellen`, `zwilling_stufe5` | vides : le standard du code vaut | sans dommage |
| `zwilling_schutz_regler` (394), `zwilling_ablauf_stufe` (168), `zwilling_autonomie` (1 483) | standard du code, rien à la main ; 62 lignes d'Ablauf au niveau 3 (attendent un oui) | bon ; les 52 lignes sans niveau sont toutes de la paie, voulu |
| `tagesbericht_einstellungen`, `tagesbericht_fristen` | réglés par une personne (09:00 à 17:30 ; 5 délais) | bon |
| Tagesbericht : 17 fonctions, 53 Abläufe, 252 étapes | toutes ont un titulaire et un destinataire ; Buchhaltung est la seule sans remplaçant | C6 |
| `zwilling_regler_soll`, `zwilling_profilziel_soll`, `ziele`, `tagesbericht_ziele` | **vides** ; seulement 2 valeurs de départ dans `zwilling_soll` | aucun objectif : l'app mesure, mais ne peut pas dire si c'est assez (W9) |
| `ln_mail_einstellungen` | 4 projets réglés, 0 remplaçant | responsable absent : personne ne prend la suite (W10) |
| Règle du lit | réglée à la main le 24.10., très loin du standard | jamais un lit proposé (W1) |
| Prix d'une nuit, coût au km, frais de trajet | **vides** ; 0 logement, 0 lit, 0 contrat saisis | la comparaison « lit ou trajet » n'a pas de prix (W8) |
| Prix du matériel | **0 article sur 16** ; stock minimum 1 sur 16 | aucun coût de matériel, pas d'alerte de stock (W8) |
| Consommation des véhicules | **0 sur 21** | même valeur moyenne pour tous (W8) |
| Prix par fonction dans les 4 projets | seulement les fonctions 100 et 150 | 59 postes sur 440 de décembre et janvier sont sans prix (W8) |
| Changement de véhicule | aucune valeur, aucun champ | coût compté à zéro (W8) |
| Budget carburant du mois | 0 = éteint | pas d'alerte de budget (W8) |
| Téléphone de la Geschäftsführung | **vide** | le bouton « Geschäftsführung anrufen » manque chez les Mitarbeiter (W8) |
| Prix du litre | rempli **deux fois** (Stammdaten et `app_config`), deux valeurs différentes | le calcul prend les Stammdaten ; à ramener à un seul (code) |
| `lohn_konfig` | rempli | bon |
| `app_config`, Stammdaten (confirmation 24 h, repos 11 h, congés, pauses, tolérance) | valeurs de départ, remplies | bon |
| `rechte_nur_aktives_profil` | absent : le serveur additionne tous les profils du compte | voulu (décision du 16.12.) |

**Faux écart à ne pas corriger** : la fiche `REGLAGES-ETAT-1222.md` parle de 11 délais manquants (point E1, « 1 jour »). Ils valent 0, c'est-à-dire **le jour même** (accident, chauffeur absent, panne, matériel perdu…). Mettre 1 jour les rendrait plus lents. Seul l'affichage « ohne Frist » est faux.

## 6. Pour les autres fenêtres

- **COORD4** : `e21_02` est armée en production (et `verlauf:antraege_wie_bildschirm` allumée) : le QM ne lit pas au Verlauf les demandes des autres. En staging elle ne l'est pas (C4).
- **STAU** : les 30 constats `kette_schritt_wartet` sans responsable sont les 30 dossiers des anciens Abläufe (votre cause B). Rien à régler dans les droits.

## 7. Ordre proposé, après le oui du Chef

1. Staging : C4, puis chaque fichier marqué « staging ».
2. Production : C8, C1, C5, C3, C6 ; W2, puis C2 ; puis les autres choix du Chef.
3. C7, K1, K2, K3 : lot de code avec banc et clé.

## 8. Comment c'est vérifié

- Droits, comptes, réglages : `SELECT` en production et en staging ; journal des droits depuis le 29.10.
- Écrans, écritures et clics : le code de l'app (309f79cdf0e) rejoué avec les droits de production ; la seule différence entre la table et le menu est la paie du Teamleiter (clé `lohn:teamleiter_lesen`).
- Les 30 fichiers SQL (15 allers, 15 retours) : joués dans une base jetable en mémoire avec des comptes inventés. 71 contrôles sur 71 verts : bon nombre de lignes, deux fois sans doublon, retour égal au départ, arrêt sur la mauvaise base. Limite : tables réduites ; les nombreuses gardes de `app_state` (W1) n'y sont pas.
- Pas fait : aucun écran ouvert dans un navigateur.
