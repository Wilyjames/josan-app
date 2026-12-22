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

- Causes lues dans le code : B, `belegungAendern.lesen/pruefen` (`handgriffe/wege.js:77-113`) ne lit pas les autres séjours du lit. D, `wennEinsHand1222.js:89` envoie `basis.abwesender`, le geste « besetzen » lit `person` (`ausWenn.js:49` le fait bien).
- **Non joué** : droits retirés pendant la carte, 390.
- **Verdict : pas encore** (A et C vus, B et D en défaut).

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
