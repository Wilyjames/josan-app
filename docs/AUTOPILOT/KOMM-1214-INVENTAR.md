# AUTO-KOMM 1214 · Inventaire Kommunikation & Smart

Ordre de la propriétaire (14.12.2026) : « tout le système tourne seul, von allein, sauf la paie ».
Clé : `autopilot:kommunikation_1214`, avec la clé maîtresse `zwilling:autopilot_1214`. Les deux AUS = l'app d'aujourd'hui.
Sources lues : migrations `tagesbericht_*`, `netz_motor_*`, `glocke_*`, les modules src/modules/{tagesbericht, dispoteam,
chat, notifications, koordination}, KONZEPT §6 et §7, SMART-INVENTAR-1213.

## Où le système attend un humain

| # | Endroit | Ce qui attend | Décision | Lot |
|---|---|---|---|---|
| 1 | `tagesbericht_uebergabe_glocken` (Vertretung) | Les cloches « Funktion … heute zu vertreten » (porteur du jour) et « … ungedeckt » (Leitung) : aucun job ne les appelle | **automatique** (A1), tout de suite : rien d'irréversible | 1 ✅ |
| 2 | Cloches du moteur du Netz `netz:motor:<aktion>` | Restent allumées après la clôture de l'étape ; personne ne les éteint (concept §6 : « elle s'éteint seule ») | **automatique** (A2), tout de suite | 1 ✅ |
| 3 | Tagesbericht › Weitergabe (`tagesbericht_weitergabe_entscheiden`) | L'offre attend « Annehmen / Ablehnen » jusqu'au jour J, puis pourrit | **automatique** (A3, délai de la propriétaire 14.12) : absente → refusée tout de suite ; sinon Erinnerung +24 Std., dernière cloche +48 Std., acceptée à 72 Std. ; toute réponse arrête la chaîne ; plafond 3 / jour. Pendant le délai, la personne garde ses boutons (Einspruch) | 1 ✅ |
| 4 | Cloches d'une Weitergabe décidée ou passée | Restent dans la cloche | **automatique** (A2) | 1 ✅ |
| 5 | Tagesbericht › rappel « Tagesbericht ausfüllen » (`tagesbericht_auto_erinnerung_1128`) | Rien : déjà automatique (cron 06:30/07:30 et 14:00/15:00), se retire seule, jamais la GF | déjà automatique (clé `tagesbericht:auto_erinnerung_1128` an en prod) | — |
| 6 | Übergabe-Notiz « Gelesen und übernommen » (`tagesbericht_uebergabe_quittieren`) | L'accusé de lecture de la Vertretung | **reste humain** : un accusé de lecture ne se signe pas à la place de la personne. Automatique (A4) : relance de la Vertretung qui n'a pas quittiert, une par note et par jour, dès 10:00, jours ouvrés, UN profil ; s'éteint une fois quittiert | 2 ✅ |
| 7 | Rückgabe-Notiz (fin de fenêtre) | Le remplaçant doit penser à l'écrire | **automatique** (A5) : rappel unique aux personnes qui ont remplacé, dans les 7 jours après la fenêtre ; le texte reste humain ; s'éteint une fois écrite | 2 ✅ |
| 8 | Fenêtre de Vertretung terminée, cloches de Vertretung du jour | Déjà retirées par `tagesbericht_uebergabe_glocken` (non dues) | déjà automatique dès que A1 tourne | 1 ✅ |
| 9 | « Kann nicht vertreten » (`tagesbericht_kann_nicht`) | Le rang suivant n'est prévenu qu'au prochain appel | **automatique** par A1 (tic toutes les 30 min) | 1 ✅ |
| 10 | Dialog GF ↔ Büro (cloches de fil) | `tagesbericht_dialog_glocken_aufraeumen` existe | à vérifier qu'un job l'appelle ; sinon même voie que A2 | 2 |
| 11 | Koordination › Aufgaben (`state:koordination`, eskalation_server_1130) | Une tâche dont l'écart a disparu reste ouverte (concept §6 Koordination : « se proposent à la clôture ») | **automatique** (K1, lot 3) : Aufgabe née d'une mesure (`auto_vorschlag`) dont le fait n'est plus revu depuis 14 jours → erledigt « automatisch », tout de suite (réversible : Wiederöffnen) ; les tâches confiées par une personne restent humaines | 3 ✅ |
| 12 | Dispoteam / KommTeam : listes | Non triées par heures en jeu (concept §5, §6) | **automatique** à l'écran : KommTeam, côté Baustellen, par heures planifiées de l'équipe (`nachEffektSortieren`, inconnues après = « ohne Stundenwert ») ; DispoTeamPanel ne liste que des collègues, sans heures en jeu : ordre d'hier (rien à inventer) | 2 ✅ |
| 13 | Notifications du Zwilling (sorties `zwilling_fakten`) | Aucune cloche ne s'éteint quand le fait disparaît (demande Z1) | Les cloches liées à un fait (`netz:motor`, `lv-verbrauch`, `bg-frist`, `kette-woche`) : netz:motor fait par A2, les trois autres se retirent déjà seules. Reste : toute cloche future d'un fait → retrait quand `zwilling_fakten.offen = false` | 1 ✅ (partie Netz) / 2 |
| 14 | Chat › problème déclaré | Ne devient pas un événement de la boucle (concept §6 Chat) | **automatique** (K2, lot 3) : fait `zwilling_fakten` (`ereignis`/`chat_problem`), titulaire `einsatzleiter`, sans texte ni nom ; fermé dès que le message est lu. Seulement hors `zwilling:q2_konzept_1213` (sous Q2 le navigateur publie déjà) | 3 ✅ |
| 15 | Verfügbarkeit fragen, Veille, Dauerauftrag « wartet auf Ja » | Josan prépare, attend « Ja » | hors paie : passe au niveau autonome via le moteur existant (AUTO, §14) ; je ne crée pas de second moteur | AUTO |
| 16 | Cloches de paie (Lohn, Stundenzettel, Abwesenheiten côté paie) | — | **restent humaines**, intouchées | — |

## Projekte (ordre de la propriétaire, 14.12)
Rien dans ces lots n'agit seul sur Projekte, LN, LV, Abrufe, Nachträge, Baustellen ou la Projekt-Doku. K1 exclut toute Aufgabe dont le fait vise ces écrans (ou la paie) : elle reste au Teamleiter.

## Reste humain (et à qui)
- tout ce qui touche la paie (aucune cloche de paie lue ni retirée par ce lot) ;
- l'accusé « Gelesen und übernommen » : la personne qui porte la fonction, elle seule ;
- le texte d'une Übergabe- ou Rückgabe-Notiz : son auteur·e ;
- la Geschäftsführung n'écrit pas de Tagesbericht : elle ne reçoit ni rappel, ni Weitergabe (déjà exclue côté serveur).

## Plafonds
- Vertretung : une cloche par (fonction, jour, personne) ; ungedeckt : la Leitung (sonder.vollzugriff), jamais tout le monde ;
- Weitergabe : une cloche à l'offrant, une à la personne, par offre ; les cloches d'hier sont retirées ;
- aucune cloche aux 17 Funktionen.

## Écran
`KommAutopilotKarte` (src/modules/tagesbericht/components) : « Heute automatisch erledigt: n », détail par sorte, et en
« wartet auf dich » seulement les offres de Weitergabe encore dans le délai. Clés AUS : rien rendu. Le montage dans le
Cockpit/Leitstand est laissé à AUTO (son écran) ou à FUSION : une ligne `<KommAutopilotKarte />`.
