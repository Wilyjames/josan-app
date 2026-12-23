# INFO-MA · ce que disent les lignes de l'app du Mitarbeiter (INFO-STANDARD.md) · MA-RECETTE, 23.12.2026, 16:00

**AVANT = la production (h96i @ 7bed6130f5b).** App montée, 390 px, monde inventé, quatre personnes (Schicht de jour, libre, nuit, conducteur). Dix lignes tirées au hasard par écran, graine fixe (`scripts/ma-recette-1223/zeilen.mjs`, branche c4/ma-recette-1223) ; une liste compte rangée par rangée, les simples boutons et titres sont écartés. J'ai noté chaque ligne à la main : c'est mon jugement, pas une mesure de machine.

Les sept réponses : Was · Wen/wie viele · Wann · Warum · Folge · Was tun/wer · Woher.

| Écran | Lignes | Réponses présentes | Sur | Ce qui manque presque toujours |
|---|---|---|---|---|
| Heute | 10 | 14 | 70 | Warum, Folge, Woher |
| Plan | 10 | 30 | 70 | jusqu'à quand répondre, ce qui se passe sans réponse |
| Schicht (feuille ouverte) | 10 | 16 | 70 | Warum, Folge ; deux « — » sans raison |
| Zeiten | 10 | 20 | 70 | qui vérifie, depuis quand |
| Nachweise (Leistungsnachweise) | 10 | 20 | 70 | la raison d'un refus, l'échéance, le geste |
| Abrechnungen | 4 (toutes) | 11 | 28 | montant ou heures payées, question à qui |
| Dokumente (Profil) | 10 | 21 | 70 | le geste ; la Folge n'y est que sur les papiers bientôt finis |
| Anträge | 5 (toutes) | 7 | 35 | qui décide, jusqu'à quand |
| Tank | 10 | 18 | 70 | la raison, l'échéance |
| Chat | 10 | 17 | 70 | à quoi sert l'Abteilung, dernière nouvelle |
| **Total** | **89** | **174** | **623** | **28 %** |

La cloche n'est pas comptée : le monde du banc n'y met aucune ligne au départ. Le Plan n'a que onze sortes de lignes, l'échantillon y est presque complet.

## Les pires lignes, par fenêtre (à prendre dans cet ordre)

| Ligne aujourd'hui | Écran | Il manque | À qui |
|---|---|---|---|
| « KW 53: 4 Schichten warten auf deine Antwort » | Plan | jusqu'à quand, ce qui se passe sans réponse | MA-1 |
| « Ist wird geprüft » | Plan, Zeiten | par qui, depuis quand | MA-1 |
| « 100 SI · A-9003 » | Heute | ce que c'est (ta fonction, le numéro d'ordre) | MA-1 |
| « SAP-NR. — · SHARE-ID — » | Schicht | un « — » sans raison : cacher, ou dire qui le complète | MA-1 |
| « PSA & Kleidung bestätigen · 8 Punkte · vor Beginn » | Heute | l'heure, et ce qui se passe sinon | MA-1 |
| « … 22:00 – 06:00 · Kunde Zwei · Abgelehnt » | Nachweise | la raison du refus, le geste (neu hochladen), jusqu'à quand | MA-2 |
| « … Kunde Zwei · Angefordert » | Nachweise | par qui, jusqu'à quand | MA-2 |
| « Nicht möglich · 4 Schichten » | Nachweise | pourquoi | MA-2 |
| « SiPo-Schein · gültig bis 28.10.2027 · keine Datei » | Dokumente | faut-il faire quelque chose, qui l'a vérifié | MA-2 |
| « November 2026 · bereitgestellt am 02.12.2026 » | Abrechnungen | heures payées, à qui poser une question | MA-2 |
| « Betrag noch nicht berechenbar » | Tank | pourquoi, qui complète | MA-3 |
| « 1 Beleg offen » | Tank | pour quel plein, depuis quand, ce qui se passe sinon | MA-3 |
| « Vorschuss · 300,00 € · beantragt » | Anträge | qui décide, quand | MA-3 |
| « Noch keine Anträge. » | Anträge | quoi faire ici | MA-3 |
| « Kraftstoff · Direkt an die Abteilung » | Chat | pour quelle question, quand on répond | MA-3 |

Bon exemple déjà en place : « SiPo-Schein · gültig bis 01.01.2027 · noch 9 Tage · Sonst fällt deine Schicht am Mo 04.01. weg (und 4 weitere Schichten) ».

## Nombre de touches depuis l'écran d'arrivée (le Plan), chemins vraiment touchés à 360

| Touches | Fonctions |
|---|---|
| 1 | Leistungsnachweis hochladen · Notfallnummern · Glocke |
| 2 | Ich bin vor Ort · Feierabend · Schicht bestätigen · Schicht absagen · Mitfahren zusagen · Zeiten eintragen · Urlaub · Kraftstoffanfrage · Tankbeleg senden · Notfall-Tankung · Material scannen · Team-Chat der Schicht · Disposition schreiben · Lohnabrechnung · Nachweis hinterlegen · Verfügbarkeit · Route · Bautagebuch (Sakra) |
| **3 (trop)** | **Krank melden · Vorschuss · Schicht tauschen · Panne / Schaden** |
| **4 (trop)** | **Unfall melden** |
| introuvable | **Material verloren** : la porte manque en production |

Le compte s'arrête quand la fonction est ouverte ; un texte à écrire et l'envoi viennent en plus.

## APRÈS 5d6a295fe04 (deuxième sha de la tête du Mitarbeiter, pas en production)

- Touches : « Material verloren » revient, à 2 touches. Les cinq autres fonctions trop loin n'ont pas bougé.
- Lignes : seule « Heute » change (Zwilling en texte, « Feierabend », « Beginn 22:00 · „Vor Ort“ ab 19:00 »). Aucune des quinze lignes ci-dessus n'est encore enrichie.

## APRÈS les lots de MA-3 (7ab489a46aa) et de MA-2 (37d1325646d), 16:45, pas en production

Même outil, même graine. Les écrans ont changé, donc les dix lignes tirées ne sont plus toutes les mêmes ; notées à la main comme avant.

| Écran | Avant | Après | Encore absent |
|---|---|---|---|
| Anträge | 7 / 35 | 11 / 35 | quand la réponse arrive |
| Tank | 18 / 70 | 25 / 70 | les tuiles à 0 et les lignes de titre ne disent rien de plus |
| Chat | 17 / 70 | 23 / 70 | dernière nouvelle de chaque groupe |
| Nachweise | 20 / 70 | 23 / 70 | l'échéance (l'app n'en a pas) |
| Abrechnungen | 11 / 28 | 12 / 28 | heures payées (paie, pas touchée) |
| Dokumente | 21 / 70 | 28 / 70 | le geste quand le papier est encore long |
| **Ces six écrans** | **94 / 343 = 27 %** | **122 / 343 = 36 %** | |

Les tirages tombent surtout sur des lignes répétées (88 LN acceptés, par exemple) : le chiffre monte moins que l'utilité. Les pires lignes, une par une :

| Ligne d'avant | Aujourd'hui | État |
|---|---|---|
| LN « Abgelehnt » sans raison | la raison ; sinon « Das LN-Management hat keinen Grund eingetragen. Frag es im Team. Der Tag ist erst nachgewiesen, wenn das neue Blatt angenommen ist. » | FAIT |
| LN « Angefordert » | « Das LN-Management wartet seit Di., 15.12., 14:00 Uhr darauf. Du bist dran: ein Foto vom Blatt genügt. » | FAIT, sans échéance |
| « Nicht möglich · 4 Schichten » | « 1× Schicht noch nicht beendet · 3× Schicht liegt in der Zukunft » | FAIT |
| « SiPo-Schein … keine Datei » | qui a saisi, à qui demander la pièce | FAIT |
| Abrechnung de novembre | « Stimmt etwas nicht? Frag die Lohnbuchhaltung im Team. » | FAIT, sans les heures |
| « Betrag noch nicht berechenbar » | « die Strecke ist noch nicht bekannt. Du kannst trotzdem anfragen. » | FAIT |
| « 1 Beleg offen » | « seit 4 Tagen », le plein, la suite « kann nicht abgerechnet werden » | FAIT |
| « Vorschuss · beantragt » | depuis quand, qui décide | FAIT, sans délai |
| « Noch keine Anträge. » | quoi toucher, où viendra la réponse | FAIT |
| « Kraftstoff · Direkt an die Abteilung » | « Tanken, Geld, Tankbelege », et de même pour les onze Abteilungen | FAIT |
| « Ist wird geprüft » | Zeiten, feuille du jour : « Gemeldet am 23.12. um 06:00 Uhr. Das Büro ist dran. » ; la ligne du Plan reste nue | à moitié |
| Les cinq lignes de MA-1 | sur `c4/ma-info-1223` @ dd85f431bff, texte et comptes dans `MA-1-ARBEIT.md` | livré, à relire par MA-RECETTE |

À corriger après l'ordre du Chef sur la Sperre : Dokumente dit encore « Sonst fällt deine Schicht am Mo 04.01. weg » même si la Sperre n'est pas activée (MA-1, n° 14 de C2-SPERRE ; je n'ai pas vérifié la clé dans mon monde).

## Nombre de touches, 19:45
Sur 53d37a35920 (« Schnell melden » dans Team), depuis Heute : les 27 fonctions comptées demandent deux touches au plus, 3 en une touche et 24 en deux. Compté jusqu'à l'ouverture du bon écran, sans la saisie.
Le compte des informations (36 % sur six écrans) n'est pas refait : les écrans de MA-1 n'y sont pas encore.
