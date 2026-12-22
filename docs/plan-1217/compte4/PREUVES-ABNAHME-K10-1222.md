# Fiches de preuve, testeur K10 (AU-3.9, 5.15, 5.16, 8.2, 8.5, 8.7, 10.C11)

Auteurs des lots : K5, K11, K12. K10 ne juge aucun de ses lots. Même forme que `compte2/PREUVES-ABNAHME-1222.md`. Un essai non joué est écrit « non joué ».

**Version, sauf mention contraire** : `c4/banc-h94-rapide-1222` @ e2b479551c4 (= h94 50f7da4be46 + deux correctifs de vitesse). **Clés** : `controle/CLES-CONTROLE-H94.tsv`. **Semaine** inventée KW 52, mardi 22.12.2026. **Rôle** : chefin, 1440, app montée, vrais clics. « Relecture » = lu dans la base du banc après le geste. Images : `compte4/captures/abnahme-k10/`.

## AU-8.2 · Un lit change pendant que la carte est ouverte

**Départ** : « Überblick » › « Was abläuft » › « Alle 24 zeigen ».

| Essai | Clics | Attendu | Obtenu | Relecture |
|---|---|---|---|---|
| A. Le séjour lui-même change | « Bett für Bruno … behalten » › « Bett bis 01.01.2027 verlängern ». Carte ouverte : un autre poste met Bruno en Bett 4, fin le 23.12. Puis « Ja » | changement montré, nouvel accord | **bon** : « braucht ein neues Ja », « Bis: 25.12. → 23.12. », « Bett 2 → Bett 4 », « Noch ist nichts passiert » | rien d'écrit |
| B. Le lit est donné à une autre personne | suite de A : « Trotzdem zustimmen ». Hanno reçoit Bett 4 du 24.12. au 05.01. Puis « Ja » | changement montré avant l'écriture | **pas bon** : la carte écrit tout de suite, le serveur refuse (« Bett „bett 4“ ist … schon belegt »). « Offene Schritte neu prüfen » répond encore **« bereit »**, sans parler de Hanno | pas de double occupation |
| C. La maison se remplit | « Vertrag für Pension Probe … » › « Person einziehen lassen » › Gesa, 28.12. au 05.01. Carte « Belegt: 0 von 2 ». Deux personnes prennent les deux lits. Puis « Ja » | changement montré, recalculé, nouvel accord | **bon** : « Belegt: 0 → 2 », « überbelegt », nouveau Ja demandé ; « Andere Lösung suchen » propose deux autres maisons, le choix refait la carte | rien d'écrit avant l'accord |
| D. Rien n'a changé | « Wenn? » › Gesa, Linus, Falk absents › « Übernehmen » | aucun changement annoncé | **pas bon** : 9 étapes « Person einplanen » demandent un nouveau Ja, « Gesa Platzhalter → leer ». Le plan en base porte toujours Gesa | plan inchangé |
| D rejoué @a4053eda10 (base 3dc37a0518c + deux réunions) | mêmes clics | aucun changement annoncé | **bon** : « 15 von 15 Schritten werden jetzt wirklich gemacht », plus aucun « leer », un seul bloc de résultat | non cliqué sur « Ja » |

- Causes lues dans le code : B, `belegungAendern.lesen/pruefen` (`handgriffe/wege.js:77-113`) ne lit pas les autres séjours du lit. D, `wennEinsHand1222.js:89` envoie `basis.abwesender`, le geste « besetzen » lit `person` (`ausWenn.js:49` le fait bien).
- **Non joué** : droits retirés pendant la carte, 390.
- **Verdict : pas encore** (A, C et D bons ; B en défaut).

## AU-8.5 · Double clic, coupure, étape 2 en échec, reprise du reste

| Essai | Clics | Attendu | Obtenu | Relecture |
|---|---|---|---|---|
| Double clic sur « Ja » | séjour d'une personne, deux fois joué | une seule écriture, résultat visible | une seule écriture, mais **la carte disparaît** : ni « Erledigt » ni « Rückgängig ». Pendant l'écriture le bouton devient « Läuft … », plus court ; le deuxième clic tombe sur « Abbrechen », qui reste ouvert | 1 séjour |
| Clic simple, puis double clic sur « Rückgängig » | témoin | « Erledigt », puis retour | **bon**, 1,2 s et 0,8 s | 0 séjour après retour |
| Serveur en panne (503) pendant « Ja » | Enno, 14. au 16.01. | dit que ce n'est pas parti, puis part une fois | **bon** : « wartet auf Netz », 0 von 1 erledigt ; envoyé une fois la panne finie. La carte garde « wartet auf Netz » après l'envoi | 1 séjour |
| Écrit, mais réponse perdue | Linus, 14. au 16.01. | pas de doublon au renvoi | **bon** | 1 séjour |
| Échec à l'étape 2 sur 5 | « Wenn? » à trois absents ; le serveur refuse la deuxième écriture du plan | faite, fautive, suspendues | **bon** : « 1 erledigt, 1 nicht bestätigt », les suivantes « Nicht begonnen, weil ein Schritt davor nicht ging », « Plan senden » attend | étape 1 seule en base |
| Reprendre le reste | « Offene Schritte neu prüfen » | l'étape fautive et les suspendues | **pas bon** : l'étape 1 n'est pas refaite, mais **l'étape fautive (Hanno statt Linus) n'est plus dans la liste**. Elle est ensuite écrite avec l'étape suivante, sans que la carte le dise | Hanno en base, sans annonce |

- Cause lue : `HandUebernehmen.jsx`, `offen` écarte l'état `unklar` ; le bouton « Abbrechen » n'est pas fermé pendant l'écriture (ligne 86).
- Petit défaut : avec 3 étapes d'accord sur 15, la carte écrit « 11 Schritte werden gerade gemacht ». Trois étapes ont pris 26,6 s.
- **Non joué** : 390.
- **Verdict : pas encore** (pas de doublon dans tous les essais ; double clic et reprise en défaut).

## AU-5.16 et AU-10.C11 · De l'absence au retour (chefin, Materialwirtschaft, Fuhrpark, 1440)

**Départ** : le Fuhrpark est absent du 21. au 24.12., suppléance : Materialwirtschaft. Chaque profil dans sa propre session.

| Étape | Clics | Obtenu | Relecture |
|---|---|---|---|
| Ouvrir la passation | bâtiment Fuhrpark › « Übergabe » | **pas bon** : la pièce est vide et les onglets sont collés (« ÜbergabeDossiers 3Was Josan darf… »). Deux paquets posent le même style | |
| *Suite jouée avec le style de K5 ajouté à la main dans la page, pour juger le reste* | | | |
| Le titulaire écrit sa note | Fuhrpark : texte › « Speichern » | **bon** : « 1 Notiz geschrieben », tout de suite | 1 note |
| La suppléance la voit | Materialwirtschaft, bâtiment déjà ouvert | **pas bon** : « Noch keine Notiz geschrieben » 20 s plus tard. Visible après avoir quitté et rouvert | |
| Lire et reprendre | « Gelesen und übernommen » | **bon** : « Die Vertretung hat die Notiz gelesen » | 1 reçu |
| Travailler à la place du titulaire | « Dossiers » › étape Fuhrpark bloquée | **pas bon** : « Weitermachen kann nur das verantwortliche Profil ». La suppléante du moment est refusée | rien d'écrit |
| Note de retour | texte › « Speichern » | **bon** | 1 note |
| « Mein Platz » de la suppléante | bouton « Mein Platz » | **pas bon** : « Rückgabe heute um 24 Uhr · 0 offen gehen mit », alors que la passation dit « bis 24.12.2026 · 1 Dossier offen » | |
| Retour du titulaire | fin de l'absence avancée au 21.12. ; quitter la ville et y revenir | **pas bon** : toujours « Läuft », « noch nicht gelesen », et dessous la note de retour déjà là. Faux tant que la page n'est pas rechargée | |
| Même retour, page rechargée | | **bon** : « Zurück », « Wieder da ab 22.12.2026 », résumé ; la suppléante n'a plus la passation ; la chefin lit pareil | aucune tâche n'a changé de porteur |

- Causes lues : style, `ville-propagation/stadt.js:175` et `ville-passation/teil.js:97` prennent le même identifiant `vp1222-stil` ; `ville-propagation/stil.js:36` cache `.vp-karte`. Refus, `ville-passation/wieder.js:17` attend `abwesend === true`, que le serveur ne donne qu'à la direction (`null` pour les autres).
- **Non joué** : urgence critique droit à la direction, 390, urgence pendant l'absence de la suppléante.
- **Verdict AU-5.16 : pas encore.**
- **Verdict AU-10.C11 : pas encore** : le porteur ne change qu'une fois (bon), mais l'écran ne le montre qu'après rechargement et sans style.

## AU-8.7 · Les sept états dans le même dossier (chefin, 1440)

**Départ** : après trois reprises réelles depuis « Wenn? ».

| État demandé | Où je l'ai vu | Obtenu |
|---|---|---|
| gain simulé | bâtiment Gedächtnis › « Was wurde hier entschieden? » | « Erwartet waren 97,5 Std. weniger », écrit **trois fois** pour une seule simulation, même quand 1 étape sur 10 est faite |
| tâche transmise, acceptée | bâtiment du profil › « Getan oder geschafft » | Angefragt, Angekommen, Antwort da, Geprüft : bon, une marche n'est jamais sautée |
| couverture vérifiée | même endroit, LN-Management | « Abgedeckt: nicht gelesen » (dit honnêtement) |
| travail constaté | pas trouvé | absent |
| preuve acceptée | LN-Management, « Freigegeben 31 » | par feuille, pas lié à la décision |
| effet en euros | pas trouvé | absent ; seul l'effet en heures est lu |

- Trois endroits différents, aucun dossier ne porte les sept. L'auteur est écrit « p-rolle-chefin@ » : un compte, pas un nom.
- **Verdict : pas encore.** 390 non joué.

## AU-3.9 · Responsabilités et dépendances, aller et retour (chefin, 1440 et 390)

**Version** : a4053eda10 (base 3dc37a0518c + deux réunions). **Départ** : ville ouverte, KW 52.

| Contrôle | Clics | Obtenu |
|---|---|---|
| Les cinq modes se touchent | centre de chaque bouton | **bon** à 1440. À 390, « Organisation » se trouve en faisant glisser la barre ; rien n'indique qu'elle glisse, sauf un « O » coupé. (Sur e501a72ff2c : clic impossible.) |
| Dépendances d'une Baustelle | « Karte » › « Testdorf BÜ » | **bon** : les liens et les bâtiments concernés restent clairs, la ville s'atténue ; Funktionen, Bestätigungen, Fahrer und Fahrzeug, Material, Unterkunft |
| Une Schicht allume aussi position LV, personnes, étapes, preuves | même écran | **pas trouvé** |
| Aller et retour | « Organisation », puis « Karte » | semaine **gardée**, zoom et position **identiques** ; **la Baustelle choisie est perdue** (« Alle Baustellen »), à 1440 et à 390 |

- Cause lue : `ville-modi/zustand.js`, `modusSetzen` remet tout à vide sauf l'horizon.
- **Verdict : pas encore.**

## AU-5.15 · Une place par rôle (16 rôles, 1440)

**Version** : a4053eda10. Chaque rôle dans sa propre session, clic sur « Mein Platz » ; puis page rechargée, chaque lecture retardée de 1,5 s.

| Contrôle | Obtenu |
|---|---|
| Une place pour chaque rôle | **bon** pour 14 rôles. Lohnbuchhaltung : ce bloc n'existe pas (voulu dans le code). Mitarbeiter : pas de Planspiel (droits existants) |
| Trois priorités au plus, le reste derrière un bouton | **bon** partout : « Alle anzeigen (22, 5 weitere dringend) » |
| Jamais « tout est fait » pendant une ouverture lente | **bon** : le bloc dit « Mein Tag · wird gelesen … », jusqu'à 49 s ; aucun « Alles erledigt » |
| Un zéro vrai | **pas bon** : Kraftstoff lit « Keine eigene Aufgabe offen », et juste dessous « 4 Fälle offen, 4 zu viel, Maßnahme 2 bereit ». Qualitätsmanagement lit la même phrase alors qu'une tâche à son nom (« Einweisung Tunnel vorbereiten », 25.12.) est ouverte |
| Toutes les tâches du rôle | **pas bon** : les tâches simples de la Koordination manquent. Fuhrpark : « Ersatz für Bus 5 stellen », due aujourd'hui, absente. LN-Management : « LN Beispielhausen nachfordern », en retard d'un jour, absente |
| Une seule échéance par tâche | **pas bon** : « LN anmahnen » est due le 18.12. dans la tâche, « Frist 30.12. » dans « Mein Platz ». « Fahrzeugbedarf decken » : 24.12. dans le bâtiment, 01.01. ici. Le banc pose la date de la tâche à la main ; à confirmer avec une tâche née dans l'app |
| Tri urgence, gain net, échéance | urgence puis échéance (`v2/audit104/erster.js`, `ordnen`) ; le gain net n'entre pas dans le tri |

- Observation, cause non établie : le profil Qualitätsmanagement a été ramené à « Lage » quelques secondes après l'ouverture de la ville, trois fois sur trois au premier passage ; la deuxième ouverture tient. Peut venir du banc.
- « Verwaltung » : le bouton « Mein Platz » n'a pas répondu pendant 30 s au premier essai, il a répondu au second.
- **Non joué** : 390.
- **Verdict : pas encore.**
