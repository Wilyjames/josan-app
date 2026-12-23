# Recette du 22.12. : la fiche ligne par ligne (C2-SPERRE, 23.12.2026)

Point de départ : `RECETTE-129-1223.md` (81872d4ea89) : 130 lignes, 71 OUI, 41 PARTIE, 0 NON, 18 APP. Les 71 OUI ne sont pas repris ici.
Ma part : les lignes « en partie » de 7.10 à I.17. Tout est sur `c2/sperre-1223`, rien n'est encore en ligne.
Les preuves de la page se font sur la copie aux données inventées, à 1440 et à 390. Les 18 lignes « APP » ont été jugées le 23.12. au soir dans la vraie app montée (`reprise/c2-h97c-1223` @ 4ca87019ea1, clés de la production du 23.12. 15:29Z, base d'essai, personnes inventées). Images : `prets/bilder-c2-sperre/`.

## 1. Faites (22 lignes)

| Ligne | Ce qu'on voit maintenant | Où | Preuve | sha |
|---|---|---|---|---|
| 7.10, I.3 | L'histoire de chaque objet, jusqu'à maintenant. | Sous chaque carte : « Zuletzt » | test-40, 15/15 | `5ef994acbf1` |
| 7.13, I.8 | Les six gestes sur chaque point. | Sous chaque carte : « Der Zwilling », « Was wäre, wenn … », « In der Stadt » | test-40, 15/15 | `5ef994acbf1` |
| 2C.3, I.9 | Un clic sur une Schicht allume son chantier, 8 conditions, 7 gares, les profils et l'Ablauf. | « In der Stadt » | test-40, 15/15 | `5ef994acbf1` |
| 2B.3 | Les 17 fonctions : titulaire, remplaçant, qui porte aujourd'hui, retour. | « Wer trägt was? », Funktionen | test-41, 19/19 | `40e7bd1308c` + app `bdae3851b8a` |
| 8.2 | Les sept raccordements : trait plein ou pointillé, dit en mots. | « Wer trägt was? », Verbindungen, et dans la ville | test-41, 19/19 | les mêmes |
| 9.1, 13.4 | Neuf domaines : 52 Arbeitsgebiete, 69 fenêtres, chacun une seule fois ; 17 fonctions. | « Wer trägt was? », Bereiche | test-41, 19/19 | les mêmes |
| 9.5 | La charge de chaque profil, en nombre de tâches (Geschäftsführung : 275 à elle seule). Pas en heures : l'app ne les mesure pas. | « Wer trägt was? », Last | test-41, 19/19 | les mêmes |
| 9.6 | Titulaire absent : combien de lignes partent, chez qui, et le retour. | « Wer trägt was? », toucher un profil | test-41, 19/19 | les mêmes |
| 10.1 | QM, Fahrgemeinschaft et Unterkunft ont leur Ist : le moteur lit lui-même Einweisung, Fahrt et Unterkunft. « Nicht gelesen » reste seulement si la source manque. | La boucle de chaque profil | 6 tests, `nachmessen-1223` | app `db736220f01` |
| 11.1 | Le goulot est devant : « Engpass: Zusagen 35,2 Std. fehlen ». | En haut de la ville | test-43-engpass, 5/5 | `7a797beb31a` |
| R.1 | Les réglages commencent par le but. | « Einstellen » | test-42-einst-vorn, 10/10 | `3afd9842509` |
| R.4 | Trois réglages devant, le reste derrière « Mehr ». | « Einstellen » | test-42-einst-vorn, 10/10 | `3afd9842509` |
| R.6 | Chaque objet mène à ses réglages. | Dernière ligne sous chaque carte | test-42-einst-vorn, 10/10 | `3afd9842509` |
| R.8 | Une ligne par profil, le concept point par point, un objectif avec ses valeurs côte à côte, et les six contrôles avant chaque geste. Détail sous la table. | « Einstellungen auf einer Seite », quatre onglets | test-44, 19/19 ; test-47-pruefgang, 14/14 | `4276e963029` + `57b170dd2b9` |
| 4.5 | Un seul chemin : Unternehmen → Abteilung → Funktion → Ablauf → Schritt, avec sa tâche et son signal. Le chemin reste écrit en haut, on revient d'un clic. | Recherche et légende : « Vom Unternehmen zum Schritt » | test-45-achse, 19/19 | `414f5a67398` |
| 4.8 | Un accident ouvert est tout en haut chez la Geschäftsführung (et chez la Verwaltung, qui le traite) : chantier, jour, qui agit, et le chemin à suivre. Jamais la personne ni la blessure. | Bande dans la ville et première carte ; « Unfall-Alarm als Probe » le montre sans vrai accident | test-46-alarm, 11/11 | `414f5a67398` |
| I.1 | Les 19 sortes d'objets ont chacune leur dessin dans la légende. Regardées à l'œil : toutes se distinguent. | Légende, « In den Gebäuden » | test-44-einseite, 19/19 | `6bd2959f969` |
| I.5 | Les Einweisungen sont lues dans le Wochenplan ; l'app ne dit plus « noch nicht in der App ». | Maison QM | test `innen-grund` | app `db736220f01` |

Ce que ces lignes ne disent pas :
- **9.1, 13.4 : « 73 modules »** est le nombre de dossiers de code du 13.12. (`INVENTAR-1222.md`). La page compte ce qu'une personne peut ouvrir : 52 Arbeitsgebiete.
- **4.5** : l'app rattache un Ablauf à l'Abteilung, pas à une seule fonction. La page le dit là où ça compte. Deux fonctions n'ont pas de profil dans l'app : elles sont sous « Keiner Abteilung zugeordnet ».
- **4.8** : vu avec un accident inventé, pas avec un vrai. La cloche du serveur est à part : clé `zwilling:unfall_alarm_1223`, absente en production.
- **R.8, comparé au concept V2, ligne par ligne :**

| Concept V2 | Dans la page |
|---|---|
| 10.6 : quatre choix sur la première page | oui : Ziele ; Wer macht es, wer springt ein ; Regeln und Fristen ; Wie selbstständig |
| 10.6 : vue avancée et recherche | oui : « Alle Einstellungen » |
| 10.6 : ce que montre une modification préparée (règle, changement, données rejouées, conséquences, limites) | dans l'app, fenêtre « Regler » (rejeu sur quatre semaines, lu dans le code, pas rejoué) ; la page montre l'effet quand elle sait le calculer |
| 10.6 : quatre valeurs pour le même objectif | oui pour l'objectif, la capacité calculée et la capacité en cas de panne. **La meilleure valeur du passé manque** : la page dit « nicht gelesen ». L'app l'a déjà (Zwilling-Steuerung : 450 Std. dans l'exemplaire), elle ne l'envoie pas à la page |
| 14.6 : cinq niveaux, et d'où vient le niveau qui vaut | oui : de la direction, du domaine, ou comme partout ; avec le plafond de l'Ablauf |
| 14.6 : l'ordre des six contrôles, et ce qui empêche | oui, pour les 633 Abläufe hors paie : « Darf er das? » |
| 14.6 : Lexoffice, toujours un humain | oui : les 4 Abläufe Lexoffice, plafond 3 ou 1 |
| 14.6 : la paie, jamais | oui : 72 Abläufe nommés, jamais ouverts |
- **10.1** : la copie inventée montre encore « nicht gelesen », car elle date d'avant. À revoir dans l'app après la pose.

## 2. Encore « en partie », dans ma moitié

| Ligne | Ce qui manque | Qui | État |
|---|---|---|---|
| 7.11 | Une prévision arrivée à son terme. La mesure est prête ; aujourd'hui aucune n'est échue. | personne : le temps | à relire quand la première échoit |
| I.14 | La même chose, sur la vraie semaine. | personne : le temps | à relire en même temps |
| 7.12 | La réponse à « Frage an Josan » : elle se juge dans l'app. | C2-ANTWORTEN | pas vérifié ici |
| 12.5 | « Soll 0 Std. » disparaît avec l'app `be16d63c59c`. | C2-SIM-FREI (fait), COORD2 pose | attend la pose |
| 13.7 | Le Leistungsnachweis et le trajet dans le récit du lundi. | C2-SIM-FREI | je le leur ai laissé |
| 13.8 | Mots techniques ; vitesse. | C2-EINSTELLEN (mots), G21 (vitesse) | en cours chez eux |
| I.17 | À 320 × 640, « menue » déborde sur le côté : 6 rouges dans test-39, avec et sans mes fichiers. | C2-PREMIUM-TELEFON | transmis par COORD2 |

## 3. Encore « en partie », dans l'autre moitié (V.1 à 7.9)

Je n'ai pas rejugé ces lignes. « Pris » : C2-SIM-FREI me l'a écrit le 23.12.

| Ligne | Ce qui manque | Qui |
|---|---|---|
| V.1, V.3 | Rien à construire : la page neuve remplace l'ancienne, voulue par le Chef le 22.12. | COORD2 : à dire au Chef |
| V.4 | L'ouverture aux 13 autres profils. | C2-ROLLEN16 (migrations 160000 et suivantes) |
| 2A.5 | L'Observateur s'appelle « geschätzt » à l'écran. | C2-SIM-FREI : remplacé, dit dans la recette |
| 4.3 | « Trois actions au plus » est devenu « Zuerst bei dir », trois à cinq lignes. | C2-SIM-FREI : remplacé, dit dans la recette |
| 2B.5 | Les liens « meldet » et « ergänzt ». | C2-SIM-FREI (pris) |
| 4.2 | « Nachtrag nötig oder nicht » sur un projet. | C2-SIM-FREI (pris) |
| 5.4 | Étape sautée ; goulot par titulaire. | C2-SIM-FREI (pris) |
| 5.5 | L'app doit envoyer `kz.fristen` ; la place est prête. | C2-ANTWORTEN |
| 5.6 | Les dix chaînes, nommées. | C2-SIM-FREI (pris) |
| 5.7 | Le retard d'un Ablauf, en heures. | C2-SIM-FREI (pris) |
| 7.5 | D'autres anomalies que les écarts et les retards. | C2-SIM-FREI (pris) |

## 4. Les 18 lignes « APP », jugées dans l'app montée

**10 oui, 7 en partie, 1 non.**

| Ligne | Verdict | Ce qui a été vu | Ce qui manque, et la cause |
|---|---|---|---|
| 6.11 | **en partie** | Einsatzleitung, « Ida Fantasius springt ein » : la liste dit ce qui reste ouvert, 2 étapes sur 2 faites en 2 à 4 s, écrites par les portes de l'app, tracées au Verlauf. | Aucun dossier de décision n'est créé (`zwilling_entscheidungen` : 0 ligne avant, 0 après). Le journal ne gardait ni le chemin ni la raison : `GesteEmpfang.jsx` ne les passait pas. **Corrigé** : app `2e92019c09c`, revu dans l'app, sans nom de personne. |
| 7.9 | **oui** | Le remplaçant est dans le Wochenplan, la tâche « Bett fehlt » est chez Unterkunft. | |
| 8.3 | **oui** | Voir 13.5 : même chiffre partout. | |
| 8.5 | **oui** | Le geste passe par la chaîne « Ersatz » et par `plan_woche_schreiben_zeile`, comme dans le Wochenplan. | Un seul geste essayé (remplacer + tâche). |
| 9.2 | **en partie** | Planspiel → module : oui. | Module → Planspiel : aucun bouton (Wochenplan, Projekte, Unterkunft, Material regardés). La barre du haut (`App.jsx`) n'en a pas, et la page ne sait pas encore s'ouvrir sur une maison donnée. |
| 10.2 | **en partie** | « Meine Aufgaben heute » : 2 ; le code en montre 3 au plus. « Alles erledigt » n'apparaît pas tant qu'une source n'est pas lue (« 2 Quellen nicht gelesen »). | « Mein Zwilling » reste un onglet à côté du Planspiel, pas le Planspiel filtré. |
| 11.6 | **en partie** | Le Verlauf de la ville montre « Im Planspiel ausgeführt », « Ketten-Schritt erledigt », « Aufgabe angelegt ». | Il disait en même temps « nichts geändert » : ces lignes ne nomment aucun chantier. **Corrigé** : `9da3d10cc61`. Le dossier de décision manque (6.11). |
| 12.3 | **oui** | Test de base `geld-lexoffice-nie-automatisch` vert ; dans l'app, les 4 Abläufe Lexoffice ne montent pas au-dessus de « nach deinem Ja ». | Aucun envoi essayé à l'écran. |
| 12.4 | **oui** | Chaque ligne porte la bonne personne et son rôle, à l'aller et au retour. | « schicht_offen » au nom de l'employée (h94) : pas revu, ce geste n'a pas été rejoué. |
| 13.5 | **oui** | 255 Std. beauftragt à la Lage, au Zahlen-Cockpit, à la Zwilling-Steuerung et à la Tagesübersicht ; bestätigt 217,5 partout où il est écrit ; semaine entière 397,5 au Planspiel = 397:30 à la Tagesübersicht. Rouge à h90. | Josan n'a pas été interrogé. |
| 13.6 | **oui** | La ville change 3,6 s après le Ja, dont 1,4 s après l'écriture. | |
| R.7 | **oui** | « Alles rückgängig » : plan et tâche rendus, « Alles ist zurückgenommen », bonne date, bon auteur. | Le retour demande deux clics quand on commence par une seule étape. |
| I.6 | **oui** | Tout se fait par-dessus la ville : raison, points ouverts, Ja, résultat, retour. | |
| I.7 | **en partie** | = 6.11 | = 6.11 |
| I.15a | **en partie** | Le code est là, ses clés sont allumées, ses tests sont verts. | Ni « même cause » ni « quatre dates » trouvés sur les écrans visités (Lage, Projekte, Überwachung, ancienne ville). La ville neuve ne les montre pas. |
| I.15b | **en partie** | Droits par chantier : clé allumée, tests verts. Journal des lectures : visible sous le Verlauf avec sa clé. | `concept:v2_lesejournal_1222` est absente en production. Chantier simulé → projet et site masqué : pas trouvés à l'écran. |
| I.15c | **non** | En production : « Art des Auftrags … keine Quelle ». Avec la clé : « 10 nicht hinterlegt », et la saisie est dans Projekte. | `planspiel:konzept_auftrag_daten_1222` est absente en production. La migration 20261223180000 y est déjà : **il reste à allumer la clé**, puis à saisir. |
| I.16 | **oui** | 3.3, 3.4, 4.1, 5.4 et 7.8 sont OUI dans la recette ; 15.2 vu par C2-PLAN-ABNAHME (la leçon lit les trajets). | 15.2 : pas de taux de réussite mesuré. Je n'ai pas rejoué ces six points. |

## 5. Compte

Les 41 lignes « en partie » : 22 faites, 7 encore ouvertes dans ma moitié (2 attendent le temps, 5 sont chez d'autres), 12 dans l'autre moitié.
Les 18 lignes « APP » : 10 oui, 7 en partie, 1 non.

## Pour SEITE : un seul patch pour la page

`prets/C2-SPERRE-SEITE-1223.patch`, fait contre le bus `664a939b4d5` : `git apply --3way` depuis la racine. Il réunit les fichiers de page de `414f5a67398`, `57b170dd2b9` et `9da3d10cc61` avec la page actuelle (reihenfolge.txt, b8-verlauf.js, test-23 et test-44 gardent les lignes de SEITE).

Page reconstruite avec ce patch, 1440 et 390 : test-07, 08, 23, 26, 28, 41-aufbau, 43-engpass, 44-einseite, 45-achse, 46-alarm, 46-wissen, 47-pruefgang, 51-dahinter, 51-selbst-waehlen, tout est vert. Pas relancé sur cet état : le reste de la série.
