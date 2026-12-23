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

La cloche n'est pas comptée : le monde du banc n'y met aucune ligne au départ. Le Plan n'a que douze sortes de lignes, l'échantillon y est presque complet.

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
