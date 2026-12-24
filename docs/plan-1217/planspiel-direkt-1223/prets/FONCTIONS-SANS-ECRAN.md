# Les fonctions sans écran · départ pour FONCTIONS-1 et FONCTIONS-2 · 24.12.2026

Mission : `compte4/reprise-1224/CINQ-FENETRES-NEUVES.md`. Cette page est à elles : elles la complètent et la tiennent à jour. Calculé par l'ancien COORD2 à 11:25 sur la production h176 (2cb1d990d49), contre le 22.12. (a638160e5ba) : 6 523 fichiers sont ouverts par un écran, 238 ne le sont par aucun.

## 1. Ce que le calcul apprend

- **Aucun fichier entier n'a perdu son écran depuis le 22.12.** Ce qui a été fermé l'a été **à l'intérieur** des fichiers : une clé, une ligne repliée, une condition, du CSS. C'est donc là qu'il faut chercher, pas dans la liste des fichiers.
- Le compte de ces fermetures : F/`ECRANS-RECETTE.md`, 731 ce matin, 267 avec toute la file. La carte à remettre d'abord : « Heute zuerst » sur la Lage (S5).
- Deux fichiers effacés depuis le 22.12. (`KaskadeListe.jsx`, `kaskadeLeiste.js`) : le bandeau « Löschung unterbrochen », parti sur ordre du Chef. Ne pas remettre.

## 2. Programmées, mais aucun écran ne les ouvre

| Fonction | Fichier | À faire |
|---|---|---|
| « Aufs Handy holen » : aider à recevoir les messages sur le téléphone ; demandée en novembre (« ok fait p3 et p4 ») | `notifications/components/PushAufsHandy.jsx` | FONCTIONS-2 : la brancher |
| Dans Team, le rappel « notifications désactivées sur cet appareil » | `dispoteam/components/TeamPushHinweis.jsx` | FONCTIONS-1 |
| Dans Team, les Aufgaben (Für mich, Von mir vergeben, An Abteilungen, Alle) | `todo/components/TeamAufgaben.jsx` | FONCTIONS-1 |
| Chez le Mitarbeiter, « Deine Lage : heute, 7 und 30 Tage » | `ma-design/MaLage.jsx` | FONCTIONS-2 : était-elle ailleurs le 22.12. ? |
| Chez le Mitarbeiter, les autres Schichten du même jour | `ma-design/MaWeitereSchichten.jsx` | FONCTIONS-2 : pareil |
| La marque « Richtigstellung » sur un jour corrigé | `src/components/RichtigstellungMarke.jsx` | FONCTIONS-1 |
| La carte « Kommunikation : heute automatisch erledigt » | `tagesbericht/components/KommAutopilotKarte.jsx` | JUMEAU-2 |
| Les factures par Baustelle, avec les avoirs et les doubles, dans le jumeau | `v2/ansicht/rechnungen/RechnungenEcht.jsx` | JUMEAU-3 |
| Quatre lectures du jumeau : véhicule parti, lit en double, dossier partiel, heure du serveur | `v2/ansicht/repli22/Repli22Echt.jsx` | JUMEAU-3 |
| Les échanges de Schicht dans le jumeau | `v2/ansicht/tausch/TauschEcht.jsx` | JUMEAU-3 |
| Le bouton « 📊 Quartalsbilanz » de la Statistik, clé `statistik.quartal_sprung` | fiche seule | FONCTIONS-1 |

Avant de brancher : chercher si la même chose existe déjà ailleurs sous un autre nom. Alors l'écrire ici, et ne rien doubler.

**Rien à faire** : `Mobbar.jsx`, `SchirmKopf.jsx`, `SeitenGruppe.jsx`, `MaKopf.jsx` sont d'anciennes versions du menu et de l'entête (l'entête et le menu ne changent pas) ; `bueroTor.jsx` sert à la construction ; les fichiers dans `__vorschau__` sont des aperçus. Le reste des 238 est du calcul sans écran, surtout dans `modules/v2` (94) : JUMEAU-3 le regarde.

## 3. Le bouton est là, mais rien n'arrive au bout

| Fonction | Preuve | Geste |
|---|---|---|
| La cloche « Kraftstoff über der Wochenschätzung » | la clé `kraftstoff:alarm_server` fait taire l'écran, la fonction du serveur `ks-schaetz-waechter` n'est pas en ligne ; 0 cloche en production | retirer la clé (COORD), puis voir la cloche arriver en test |

À chercher de la même façon : chaque clé qui dit « le serveur mène » (`business:lv_alarm_server_1213`, …), chaque message envoyé sans destinataire, chaque bouton qui finit sur « nicht gelesen ».

## 4. Le tableau de travail

| Fonction | Où le 22.12. | Aujourd'hui | Largeurs et profils regardés | Corrigé par | En production à |
|---|---|---|---|---|---|
| | | | | | |

## 4 a. Tableau de FONCTIONS-1 (Lage, Wochenplan, Koordination, Durchführung, Stunden, Abwesenheit, Urlaub, Anträge, Personal, Team, Teamleiter, Lohn, Leistungsnachweise, Projekte, Projektierung, Finanzen, Kosten, Wirtschaft, Rentabilität, Statistik, Bilanz, Zahlen-Cockpit, Josan)

Banc : production h176 (2cb1d990d49) avec les clés de production (KARTE-Z2 sans `kraftstoff:alarm_server`), contre a638160e5ba avec les clés corrigées du 22.12. (KARTE-2212b). Monde inventé. État : **ouvert**, **fermé** (rien à faire, avec la raison) ou **corrigé** (sha).

| Fonction | Où le 22.12. | Aujourd'hui | Largeurs et profils regardés | État, corrigé par | En production à |
|---|---|---|---|---|---|
| Team : rappel « notifications désactivées sur cet appareil » (`TeamPushHinweis.jsx`) | déjà pas branché ; le bandeau est dans la page Team elle-même | pareil : `KommTeam.jsx` (l. 465) montre le même bandeau avec le même geste « aktivieren » | code, les deux versions | **fermé** : existe sous un autre fichier, rien à doubler | — |
| Team : Aufgaben, quatre filtres Für mich, Von mir vergeben, An Abteilungen, Alle (`TeamAufgaben.jsx`) | rubrique « Aufgaben » du rail de Team | pareil : `AufgabenPanel` dans `KommRubriken.jsx`, mêmes quatre filtres (`TEAM_AUFGABEN_FILTER`), même « Für meine Abteilung übernehmen » | code, les deux versions | **fermé** : existe sous un autre nom | — |
| La marque « Richtigstellung » sur un jour corrigé du Wochenplan (`RichtigstellungMarke.jsx`) | déjà partie | partie | code ; essai `n160-die-richtigstellung-erreicht-den-schirm` ⑧ | **fermé** : retirée par le Chef lui-même le 15.11. (« Retire » : chaque marque relisait le Verlauf, 3,5 s). Ne pas remettre. La correction se lit toujours dans le Verlauf | — |
| Le bouton « 📊 Quartalsbilanz » (fiche `statistik.quartal_sprung`) | vue Quartal, à côté de « Übersicht · MA · Wochen », pour qui a Rentabilität ; clé `gf:cockpit_periode` allumée | pareil dans le code (`App.jsx` l. 12727) ; à voir à l'écran | code ; écran à faire | ouvert (écran) | — |

Refaire le calcul : `compte4/reprise-1224/outils-coord2/inventaire/graph.py` (moins d'une minute).
