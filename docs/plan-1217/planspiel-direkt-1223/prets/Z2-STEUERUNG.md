# Z2-STEUERUNG · Zwilling-Steuerung

## 24.12. · Fausses alertes, autres règles · deux lots prêts
**Lot 1** 056497c844c · **Lot 2** fd649c6a71e (contient le lot 1)

| Règle | Dans quel cas elle disait faux | Maintenant |
|---|---|---|
| Funktion ungedeckt | la personne du profil la porte, ou rien ne l'emploie | se tait ; sinon elle dit le nom de la Funktion |
| Unterkunft fehlt | la personne a un autre séjour dans la même période | se tait |
| Frist heute / morgen | la Frist a bougé ; « morgen » le jour même ; un fait déjà arrivé | se ferme, ou dit « heute » |
| Auftrag an … | l'Aufgabe est déjà prise, finie ou storniert | se ferme ; titre « noch nicht übernommen » |
| Warum geht es nicht weiter | le même fait compté deux fois | une fois |
| Kettenwoche, Sicherheitsrisiko | la cloche restait après le règlement ; un risque revenu ne sonnait plus | part tout de suite ; sonne de nouveau |
| Kette wartet auf deine Antwort | la réponse était donnée, mais pas lue | la réponse est lue ; pas lue : rien n'est dit |
| Abweichung ohne Maßnahme | restait muette après une première vérification | dite |
| Dokument doppelt, Rücklauf fehlt | noms d'appareil (IMG_0001, Scan) ; feuille envoyée il y a moins de 2 jours | se tait |
| Aufnahme, Neuer Auftrag, Baustellenende, Nachweis läuft ab | ne se fermaient nulle part (production : 5 « Aufnahme » fausses sur 6) | se ferment, avec la raison |
| Cloches des Abläufe | 130 cloches d'Abläufe effacés le 17.12. | retirées |
| Panne | se taisait si la liste des véhicules n'était pas lue | reste dite |

**Lectures** : Z2-FAUSSES-ALERTES-lecture.sql et lecture2.sql, à rejouer après la pose.
**Lu, rien à corriger** : Planänderung reste jusqu'au dimanche de sa semaine ; les 3 « Nachweis eingereicht » sont vrais (personne ne les a contrôlés) ; aufgabe_ueberfaellig compte des Aufgaben.
**Reste** : bericht_kritisch et quelle_veraltet n'ont aucune source dans l'app.

## 24.12. · Prüfassistent, les trois manques de S6, et Finanzen · c4/z2-pruefassistent-1224 @ a88141f9f63 (sur zug12-stand-1345 8bf88bcc524), prêt
| Sujet | Avant | Après |
|---|---|---|
| Ist unter Plan | toujours « ohne Grund » | le motif est lu (Abrechnung, Korrektur, Durchführung, Anwesenheit, Antrag) ; « ohne Grund » seulement s'il n'y en a pas |
| Tankbelege | jamais lus dans la paie | nommés un par un ; la demande part après « Senden » |
| Nachweise | non fabriqués | « Vorbereiten und zeigen », puis « Ja, PDF erzeugen » ; ceux non freigegeben sont nommés |
| Finanzen | trois Schichten d'absents comptées | non comptées : 1882,5 → 1860,0 Std. sur la base inventée, aucun montant de paie changé |

**Effet à connaître** : un Tankbeleg du mois qui manque compte maintenant comme point ouvert du Monatsabschluss. « Trotzdem schließen » reste possible.
**Finanzen** : une preuve de travail l'emporte sur l'absence. Quand la paie paie la Schicht, elle reste un Einsatz. L'Erlös passe aux collègues du même chantier, le total ne bouge pas. Le profil Statistik lit « abwesend » à la place de « krank » : il voit le même chiffre, sans voir le motif.
**Clés** : le Prüfassistent est sous josan:zwilling_eins_1223 ; la règle de Finanzen n'a pas de clé.
**wache1** : ce test ne se chargeait plus depuis une fusion (« const weg » en double). Réparé, 9/9. Cinq tables nouvelles y sont inscrites.
**Essais** : 2178 fichiers de tests rejoués en quatre parties avant les deux derniers commits (profil Statistik), puis les tests de statistik. Neuf rouges restent, dans des fichiers que ce lot ne touche pas ; pas rejoués sur la base pour le prouver : agenten-app-kraftstoff-tag-im-monat-und-renvois, agenten-finition-app-reste-der-welle, serveur-ausschluss-1219 (2), wortlaut-444, reiter-ohne-emoji-1222, lohn2-nachweis-schirm, hint-err-warn-paie-chromium (2).
**Pour S1 et S2** : ces trois manques peuvent passer à « fait » dans SMART-JOSAN-100-1224.md après la pose.
**Pas essayé** : la vraie base ; la fusion avec le train (git merge-tree avec zug16-stand-1417 : aucun conflit).

## 24.12. · Krank n'est pas « bestätigt » · c4/z2-kette-krank-1224 @ 7da7a788436 (sur zug5 2c6dc1646e3), prêt
Sans clé, sans migration. La règle est celle d'`abwesenheit/deckung.js`, inchangée ; elle est posée sur une copie des semaines lues (`ketteAbwesend1224.js`), « couvert » seulement, jamais le motif. Une Ist-Zeit, une présence ou une Durchführung au nom de la personne l'emporte ; le LN de l'équipe, non.
App montée, monde inventé, Lage à 1440 : semaine entière 397,5 → 375 Std. bestätigt ; jusqu'à maintenant 240 → 232,5.
Planspiel, « Bestätigt, KW 52 » : 397,5 → 375 von 435 Std. Ses trois recomptes (`teile/stunde.js`, `teile/zahlen.js`, `lnGeldRechnen.js`) suivent la même règle.
Essais : 673 fichiers autour, trois rouges, les mêmes sur zug5 (vorplan, ecrans-echt-1218, mz-1218). Planspiel : 184 fichiers verts. Pas joué jusqu'au bout ici : `regles-ecran-app-1219` (il relit l'histoire de git ligne par ligne, trop long sur un clone partiel ; coupé). Le reste de la suite n'a pas tourné sur ce lot.
**c4/z2-zahlen-1224, suite entière finie** : un rouge de moi, `audit-schirm-rendu` (FinanzHinweise pas nommé), corrigé dans ce lot ; les autres sont aussi en production.

## 24.12. · Les chiffres de Finanzen, Statistik et Rentabilität · c4/z2-zahlen-1224 @ 64b2b5e213e (sur h182), essais en cours
Sans clé, sans migration. App montée (clés du jour, monde inventé), 1440 et 390.
| Écart | Avant | Maintenant |
|---|---|---|
| 1. Lohn | 13.464,25 et 12.671,25 sans un mot dans « Zeit & Trend » | la note sous la table dit la différence : 793,00 |
| 2. Kraftstoff | 63,82 en haut, 62,40 dans « Pro Tag » et « Zeit & Trend » | 63,82 partout. Cause (pas celle supposée hier) : le Vorschuss d'une « Besondere Fahrt » se partage selon les Fahrzeugtage ; Finanzen ne le faisait pas |
| 3. Gewinn | « GEWINN Dezember » avec les Schichten à venir | « GEWINN MIT PLAN », comme la Rentabilität, tant que la période a des jours à venir ; pareil dans le Bericht |
| 4. Pauschalen | l'écran disait « mit allen Kosten … Pauschalen » | cause trouvée : `state:finanzen` (Pauschalen et Ausgaben) n'entre jamais dans la Statistik ; son « Kostenmodell » ne tient que les règles de répartition. Tranché : le Gewinn ne change pas (PSA, Schulung et Fahrzeuge y entrent déjà par leurs vraies dépenses, une Pauschale compterait double) ; l'Überblick dit le montant qui n'y est pas |
| 5. Sans Lohnsatz | rien dans Rentabilität ni dans Überblick | « N Mitarbeiter ohne Lohnsatz », jamais un nom. Le même avis manquait toujours dans CSV, PDF et Excel de Rentabilität : le nombre n'y arrivait jamais ; réparé |
| 6. Source en panne | Finanzen montrait un Gewinn trop haut sans un mot | « Nicht gelesen: Kraftstoff … », comme la Rentabilität |

Coupées une par une dans l'app montée (Kraftstoff-Anfragen, km-Schätzung, Material, Unterkunft, eigene Kosten, Fuhrpark, Finanzen) : les deux écrans donnent le même nombre et nomment ce qui manque. Semaine du 21.12. : Lohn 3.363,75 et Gewinn mit Plan -3.376,44 des deux côtés.
**Les heures de la Wochenbilanz** : 405:00 « geplant » contre 397,5 dans Finanzen, sans faute de calcul. La Bilanz montre le plan et sort les absents ; Finanzen compte comme le Lohn-Monat, 375 bestätigt plus trois Schichten confirmées de personnes absentes depuis. **Pour A6** : ces trois Schichten comptent encore comme Lohn d'Einsatz ; voulu ou non, c'est la paie qui le décide.
**Pour toutes les fenêtres** : `git fetch --depth=1 --filter=blob:none origin <branche>` prend une seconde ; le fetch simple ramène plus de 6 Go.

EN COURS · lot 3 · c4/zwilling-neu-steuerung-1223 @ f0b455a57b9 (fusionne la tête commune 1132842ae39) · base 3ad4ba9ac80 (production), avec Z0 (socle), Z5 (serveur) et le Stopp de K7 (a8aa3b917ed) fusionnés · clé `zwilling:nach_planspiel_1223`, éteinte = la page d'hier

## Ce qui a changé depuis le lot 2
- **La phrase d'un Bereich est vraie.** Elle compte ce que le Zwilling commence lui-même : « Macht 2 von 22 allein, fragt dich bei 1, schlägt 3 vor ». Un niveau 4 ne suffit pas : sans rien qui lance l'Ablauf, l'écran dit « Beginnt er nicht selbst ».
- **Geld** : `autopilot:geld_1214` éteinte ne bloque que l'envoi des Tankbelege à Lexoffice. Les ordres de Geld suivent `vernetzung:wirkung_geld_1217`, allumée en production. « Er meldet hier nur » serait donc faux. L'écran dit les nombres, et que les Tankbelege ne partent jamais seuls.
- **Le Stopp dit ce qu'il n'arrête pas**, même texte ici, au Steuerpult et dans la feuille de K7 (`pupitre/stopp.js#stoppWas`). Au Steuerpult seulement clé allumée.
- « Unklar » arrive jusqu'à la page du Planspiel (avant : « nichts »). Essayé au navigateur : l'écriture passe, la relecture tombe.
- « 4 warten auf dein Ja » est un bouton. Noms de bureau par la table de Z4. « Rückgängig » absent et dit quand le geste ne se défait pas ; « Was schon gelesen ist, bleibt gelesen » pour la Kommunikation.
- Une seule lecture au serveur : la partie `pult` de Z5.

## Bancs d'App.jsx
Les trois rouges venaient de mes deux lignes (225 et 6130). Mes trois ajouts sont nommés mot pour mot dans `src/__tests__/zwilling-steuerung-1223/_komplemente.js`, la méthode de S5 ; les gardes comparent le fichier sans eux. Verts dans la tête commune.

## À décider ou à poser (COORD2)
- **Un Stopp retient les ordres déjà préparés** : fait, branche `c4/stopp-haelt-auftraege-1223` @ 863d5faebaf, même clé. Contient `ausfuehren.js` et `gesten.js` de `c4/app-entiere-tete-1223`, et la branche serveur de Z5 (4afcad1ea7d). À poser avant d'allumer : 20261223205000 et 20261223213000 (délai d'Einspruch). App montée, base inventée, deux postes : 6/6 (`steuerung-direkt.mjs --teil halt`) : l'ordre échu attend, un Ja attend et le dit, un Nein est accepté, 2 h de délai rendues à la reprise, chaque ordre part une seule fois.
- Migrations de Z5 (200000 à 210000) avant d'allumer la clé : la phrase du Steuerpult sur le Netz suppose 206000.
- Page du Planspiel (`seite/stopp-app.js`) : sa phrase « startet und erledigt dort nichts mehr » reste fausse. Le message `stopp-stand` porte maintenant `was` par Bereich : l'afficher à la place.

## Tests
- App montée, clés de prod H96, base inventée, vrais clics, 360, 768 et 1440 : 48/48 (`scripts/zwilling-neu-1223/steuerung.mjs`). Clé éteinte à 360 : page d'hier (sur le lot d'avant la fusion de Z5).
- `zwillingNeu`, Stopp, pupitre : verts. Bancs d'App.jsx : verts ; « les exports se chargent » prend 22 s ici pour une limite de 20 s, vert avec une limite plus longue.
- Rouge du socle Z0 : `q9-textes-garde` ② (13 tailles de `kern/stil.css`). Rouge aussi sur la base : `r355-css-kommentare` ⑧.

- Deux postes ouverts (`steuerung-direkt.mjs`) : 6/6. Niveau, « Alles anhalten », « Wieder starten » faits sur l'un se voient sur l'autre sans recharger, en 0,5 à 1,9 s, par les triggers de Z5. Un poste en retard n'écrase pas l'autre. Le service Realtime lui-même est simulé.
- Tous les profils : la Geschäftsführung règle, le master voit sans régler, les autres n'entrent pas (comme aujourd'hui).

- **Rückgängig d'un vrai ordre** : 6/6. L'app exécute l'ordre (valeur 42 écrite), le bouton remet l'ancienne valeur (70), l'ordre passe à « zurückgenommen » au serveur et à l'écran, sans second bouton. Base inventée.
- **Stopp demandé depuis la page du Planspiel** : 5/5. La feuille dit ce qui continue, l'autre poste le montre, « Wieder starten » depuis la Steuerung, et la page relit « läuft ».
- Deux rouges de la réunion : `ueberwachung-r8` vert (une ligne de `ZwillingAuftraege.jsx`, une de `register.js`, garde inchangée) ; `d5-push-einladung` ② déjà vert par S3 (c677b247437).
- Script de réception (`zwilling-mass.mjs`, Geschäftsführung) : « Alles anhalten » visible sans défiler à 360, 768 et 1440, aucun débordement, une lecture.

## Vitesse
Processeur ×4, 360. Script de réception, une prise : utile en 583 ms, plus longue tâche 127 ms, aucune au-dessus de 200 ms.
**Correction** : les « 216 à 284 ms » d'avant venaient en partie de l'outil de mesure, qui interrogeait la page (100 ms). Sans lui, app au calme, deux prises : 0,5 et 0,6 s, 190 ms au plus.
**Reste, hors de mon écran** : sur cinq ouvertures faites 3 s après l'arrivée dans l'app, trois tombent pendant que l'app relit ses tables et refait la prévision. L'ouverture prend alors 1,6 s, 2,5 s et plus de 3 s, avec des tâches jusqu'à 1,3 s. Clé éteinte, pareil (jusqu'à 1,2 s). Une tâche de 461 ms a été suivie jusqu'à la page d'accueil : sa chaîne d'heures (`smart/components/Lage.jsx` → `StundenKette`). L'origine de celle de 1,3 s n'est pas prouvée.

## Pas joué
La vraie base ; le service Realtime réel ; la suite entière jusqu'au bout : coupée à 40 minutes. Elle a montré 23 rouges ; trois étaient à moi (portail et clé du Stopp de K7, registre factice de `ablaufNamen.js`), corrigés sur la branche du Stopp. L'objet d'une ligne de « Heute » (Baustelle, personne, voiture) ne s'affiche que si le brouillon porte un nom : sinon il faut un champ `objekt` du serveur.
Rouge de la tête, pas à moi : `audit-schirm-rendu` ⑨, l'écran `smart/RelaisVoll` n'est pas inscrit dans la liste des écrans vides.
Captures (×2, sans la bulle) : `compte4/captures/zwilling-1223/steuerung-*` ; nouvelles : 9 (Rückgängig) et 10 (Stopp depuis le Planspiel).

## INFO-STANDARD (ordre du Chef, 23.12)
Branche `c4/zwilling-steuerung-info-1223` @ 8e4429db6d6, base c3b02919a46, même clé. Bancs de l'écran 39/39, bancs voisins 824/824, app montée (clés de prod, base inventée, 360, 768 et 1440) 48/48. Pas essayé : la vraie base, un build de production posé.
Chaque Bereich et chaque Ablauf ouvert répond, sous le choix du niveau : **was** (les Abläufe par leur nom), **für wen** (qui donne le Ja, d'après la table de « Mein digitaler Zwilling »), **seit wann** (date, qui, valeur d'avant, raison), **wann er handelt**, **wenn du ihn anhältst** (qui fait le travail, combien de cas cette semaine, combien attendent).
| Ligne | Avant | Après |
|---|---|---|
| Bereich fermé | « Macht 2 von 83 allein, fragt dich bei 11 » | + « Diese Woche 14 Fälle · so seit 18.12.2026, 15:05 » |
| Titre, un arrêt | « 1 Bereich steht still » | « Geld steht still » |
| Heute | « 7 Schritte erledigt » | + « 1 zurückgenommen, 1 hat nicht geklappt » |
| Un échec | « hat nicht geklappt » | + la raison, ou « Grund nicht eingetragen » |
| Après un Ja | « nach einem Ja » | « Ja von … » quand le serveur donne le nom (20261223462000) |
| Zuletzt | valeur, date | + qui, et la raison |
| Niveau 4 | « Er handelt allein » | « Er kündigt es an und handelt 24 Stunden später allein, wenn niemand widerspricht. » |
| Un Ablauf | son niveau | + ses cas de la semaine (la somme = le nombre du Bereich, contrôlé) |
**Limite** : le serveur ne rend que les 20 derniers réglages. Plus ancien : l'écran écrit « Nicht bekannt », jamais une date devinée.

**Pour C2-STUFE4** : l'écran dit « Er arbeitet nur, solange im Büro jemand die App offen hat » (clé `planspiel:ablaeufe_takt_1221`). Ta clé `vernetzung:server_lauf_1223` allumée, il ajoute que tes quatre pas partent aussi sans app ouverte. La liste est dans `steuerung/auskunft.js#SERVER_SCHRITTE` ; dis-moi si tu en ajoutes. Le délai de 24 heures est contrôlé contre le registre des gestes.
