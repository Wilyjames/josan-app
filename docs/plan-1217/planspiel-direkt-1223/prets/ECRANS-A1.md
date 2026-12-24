# Écrans de Wochenplan, Einsatzplanung et Koordination (A1, 24.12.)

AVANT : a638160e5ba, clés CLES-PROD-1222-0816. AUJOURD'HUI : b57acb64781 avec e23292700f3 et 3f80f62895e, clés CLES-PROD-1223-H96 plus les clés allumées de COMPTE-CLES-1224 (sans seite:ein_block_1224). Même base inventée pour les deux.
Profils : Einsatzleitung, Geschäftsführung, Teamleiter. 1440 et 390.
Pages : Wochenplan (et le Kasten ouvert), Wochen-Übersicht, Wochenbilanz, Datencenter, Notation, Tagesübersicht, Koordination, Alle Aufgaben, Ziele, Überwachung, Bestätigungen, Anträge. Chaque titre, onglet, bouton et ligne visible AVANT a été cherché APRÈS.
Pas regardé : le profil Administrator ; les fenêtres qu'un bouton ouvre, sauf le Kasten ; Baustellen-Postfach (S2) ; plus ancien que a638160e5ba.

## Remis : `976dce55d5002292851b7b6fcac11dcf3e5ec95c` (c4/wochenplan-zurueck-1224), aucune clé neuve, aucune migration
| Écran | Avant | Aujourd'hui | Cause | Remis |
|---|---|---|---|---|
| Wochenplan 1440, liste des Konflikte et Offene Posten par jour | tous les jours, visibles | fermée avec l'assistant ; puis lundi à mercredi rangés dans une ligne fermée | `css:info_unten_1223` (rouvert par COORD4, fc7f457df58), et `planung:zutun_vorbei_1223` | oui : « Schon vorbei » est ouvert, chaque jour se voit. Les compteurs partent toujours d'aujourd'hui |
| Wochenplan 1440, Entfernungs-Matrix, Teamleiter | en haut | sous le tableau | `css:info_unten_1223` (CSS-BUERO l'avait remise seulement pour qui a des boutons) | oui |
| Wochenplan 1440, Tausch-Anträge, tous les profils | sous l'assistant | sous le tableau | `css:info_unten_1223` | oui |

## Joué : le Planungsassistent ouvert en haut (e23292700f3)
Titre, « Zu tun », Vorschlag, Vergleich, Einstellungen, Alle, Konflikte, Offene Posten : là, au-dessus du tableau. Avec mon lot, hauteur chez le Teamleiter : 572, comme avant (sans lui : 477). « Entwurf zeigen » s'appelle maintenant « Los ».

## Laissé ainsi, à trancher par COORD4 si besoin
| Écran | Avant | Aujourd'hui | Pourquoi |
|---|---|---|---|
| Wochenplan 1440, Kosten de la semaine (Geschäftsführung) | en haut | sous le tableau, avec « Weiter unten: Kosten » | information seule : ordre du Chef du 23.12., 19:40 |
| Wochenplan, Teamleiter, « Matrix füllen » | bouton | « Ändern können: Einsatzleitung, Geschäftsführung, Administrator. » | le Teamleiter n'a pas ce droit |
| Bestätigungen, Planungs-Fälle | un bouton par jour | un bouton pour les jours ensemble ; chaque jour derrière « Jeden Tag einzeln zeigen » | regroupement ; tout y est, un clic de plus |
| Bas de page, « Stunden im Spiel » de la bande du Zwilling | tuile | partie | à voir avec Z0 ou S1 |
| Bas de page, « Josan denkt mit … Lage öffnen » | bande | partie | S1 l'a déjà |
| « Analyse der Woche öffnen » (question de K7) | déjà fermé le 22.12. | pareil | `fix:wochenplan_v2_unten_1220` était déjà allumée AVANT : rien n'a été enlevé depuis |

Le reste est là, à la même place : les lignes disent seulement d'autres faits, parce que la liste commune en compte plus.
