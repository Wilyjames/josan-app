# netz:nicht_warten_1226 — un geste n'attend pas le réseau, et rien ne se perd en le fermant (Z3, 26.12.2026)

**Clé** : `read_from["netz:nicht_warten_1226"] = "an"` — **livrée AUS** (absente). Client seulement ; aucune migration.
**Empfehlung: an.**

**Retour / Rückweg** : « aus » ou absente → l'attente d'hier (30 secondes).

## Mesuré au banc (`scripts/netz-1226`, téléphone 390)

- Tunnel, « Abweichung » meldée, app fermée après 4 secondes : **la saisie disparaissait**. Le geste relit d'abord sa liste ; cette lecture restait 30 secondes sans réponse, et rien n'était encore gardé.
- La même fois, la cloche à la Qualitätsstelle se perdait aussi.
- Réponse lente : le dialogue restait ouvert et figé jusqu'à 30 secondes.

## Clé AN

- La lecture d'un geste attend 2,5 secondes, puis prend la copie datée du téléphone, comme hors ligne. La date part avec l'écriture : si un collègue a écrit entre-temps, le serveur refuse, l'app relit et rejoue. Sa ligne reste.
- L'écran est rendu après 3 secondes ; l'envoi continue derrière et l'écran dit « Noch nicht gesendet ».
- Une cloche est gardée sur le téléphone avant de partir, et oubliée quand le serveur l'a. Rejouée, elle redemande qui doit l'entendre : une Panne dite sans réseau ne sonnait que chez une personne sur deux.
- Dans un tunnel, le mois clos se juge comme sans réseau : la copie datée de l'appareil, et le mois en cours (il ne ferme qu'après sa fin) est ouvert. Avant, une Panne était refusée après 30 secondes, « Monatsabschluss nicht gelesen », et le texte écrit était perdu. Un mois passé sans copie reste fermé.

- La personne ferme l'app pendant une réponse lente : au moment où l'app passe en arrière-plan, la suite du geste (cloche, ligne du Verlauf) se dépose sur l'appareil. Avant, la demande arrivait et personne n'était prévenu.

## Sans la clé, corrigé tout de suite

- Une réponse après 30 secondes ne dit plus « Nicht gespeichert » alors que la saisie est arrivée ou attend dans la file.
- « Meine Meldungen » ne dit plus « Gesendet am … » tant que la demande est encore sur le téléphone.
- Une ligne du Verlauf gardée dans le tunnel repart dès que la saisie est passée, et non à la prochaine ouverture.
- Le dialogue « Abweichung melden » n'attend plus le rechargement de la liste pour se fermer.

## Ajouté le 26.12. au matin, sous la même clé

- « Nicht durchgeführt » (et toute porte du plan) : la relecture du plan avant l'écriture ne coûte plus 4 s muettes ; si la personne ferme l'app, le constat est déjà déposé.
- Schicht-Tausch, Vorschuss : le bouton « Wird gesendet … » ne reste plus figé 30 s quand le geste lit d'abord autre chose.
- Sans réseau, un doute de version ne dit plus « Abgelehnt … zwischenzeitlich geändert » : la saisie attend, sa cloche et sa ligne du Verlauf aussi.
- Tagesbericht tapé sans réseau, app fermée : il part à la prochaine ouverture de l'app, sans qu'on rouvre ce jour. Si le jour a changé au serveur, rien n'est écrasé : l'éditeur propose la saisie.

- Une photo ou un PDF (Beleg, AU, LN, Chat, Schaden …) est gardé sur l'appareil AVANT de partir. Au bout de 5 s sans réponse, l'écran continue et la pièce part toute seule. Avant : 30 s figées, et l'app fermée pendant ce temps, photo et texte étaient perdus.

- Schaden, PSA-Unterschrift, Rückgabe et les autres gestes « liste d'attente » : la ligne est sur l'appareil AVANT l'envoi, l'écran dit « wartet » au bout de 3 s, et un essai repart de temps en temps même si le téléphone croit être en ligne.
- Un Schaden arrivé dont la réponse s'est perdue : la cloche du Fuhrpark et la ligne du Verlauf partent quand même au nouvel essai, une seule fois.
- Une ligne du Verlauf ne retient plus la suite du geste au-delà de 3 s.
- Wochenplan (aussi la colonne Material) : une case tapée dans un tunnel, app fermée, est gardée avec sa base et fusionnée à la réouverture.
- Tankgeld anfragen : le contrôle des adresses tient le bouton 2,5 s au plus ; sans réponse, la demande part avec « Adresse ungeprüft » (comme pour une source en panne). Avant : 30 s figées, et l'app fermée pendant ce temps, la demande était perdue.
- Problem melden : une seule cloche par personne, même si l'envoi est repris depuis l'appareil (avant : deux ou trois).
- Bautagebuch : la journée écrite est sur l'appareil AVANT l'envoi ; sans réponse au bout de 2,5 s, la feuille dit « wartet » et un essai repart toutes les 30 s. Avant : 30 s « Wird gespeichert … », et l'app fermée pendant ce temps, tout était perdu.
- Matériel dans le Wochenplan : le Material-Manager qui ferme l'app dans un tunnel garde sa case (avant : la garde des droits refusait le dépôt sur son propre appareil). Le serveur contrôle l'envoi comme avant, aucun droit ne change.
- Retour de matériel (« Zurückbringen ») : gardé sur l'appareil avec sa ligne de Verlauf et sa cloche AVANT l'envoi ; au bout de 2,5 s, l'écran dit « Nicht gesendet — liegt nur auf diesem Gerät » et l'envoi continue. Avant : 30 s figées, puis tout perdu si l'app était fermée, ou un retour arrivé sans trace au Verlauf.
- Wochenplan : la saisie gardée ne se pose pas une deuxième fois quand l'envoi était en fait arrivé (mesuré : la position de matériel y était deux fois).
- Sakra-Kanal depuis l'app (avec `ln:sakra_schreibt_1226`) : le mot est gardé sur l'appareil avant l'envoi et se voit dans le fil, « wartet auf Netz » ; il part tout seul, une seule fois. Avant : 30 s puis « Senden fehlgeschlagen », et tout perdu si l'app était fermée.
- « Ich bin vor Ort » : le contrôle de la Schicht et de l'Urlaub ne retient plus l'écriture que 2,5 s ; le check-in ET le statut sont sur le téléphone dès l'appui. Avant (mesuré, tunnel, app fermée après 4 s) : ni l'un ni l'autre n'arrivait.
- Le check-in et l'état « Unterwegs / Vor Ort / Feierabend » de la présence sont rangés sur l'appareil dès l'appui, avant toute lecture (lib/zuerstGelegt1226.js). Avant (mesuré, réseau muet, téléphone éteint 2 s après) : le statut arrivait, mais ni l'heure du check-in ni « Feierabend » dans la présence. Repris une fois, à l'heure de l'appui ; un état posé entre-temps par quelqu'un d'autre reste.
- Unterwegs, Vor Ort, Feierabend : gardés avec leur heure AVANT l'envoi, plus 4 s après ; retirés à la réponse, oui ou non.
- Arbeitsunfall : la déclaration est sur l'appareil AVANT l'envoi (et avant sa photo) ; sans réponse au bout de 3 s l'écran le dit et l'envoi continue, une seule déclaration, une cloche par poste. Avant : 30 s « Wird gesendet … », et l'accident perdu si l'app était fermée.
- Arbeitsunfall avec photo : la déclaration gardée nomme déjà sa photo. Avant (mesuré, téléphone éteint pendant l'envoi) : la photo arrivait seule, sans déclaration, donc hors de la protection du Verbandbuch.
- « Nicht durchgeführt » dans un tunnel : seule une vraie réponse du réseau lève le silence constaté. Avant (mesuré, 2 fois sur 6) : une réponse de l'appareil un peu lente suffisait, la lecture suivante attendait de nouveau 30 s, et l'app fermée, le constat n'était nulle part.
- Le constat de la Durchführung (« Durchgeführt », « Nicht durchgeführt », « zurücknehmen ») est rangé sur l'appareil dès l'appui, avant toute vérification. Avant (mesuré, machine chargée, 1 fois sur 5) : le plan, le mois et la Kontrolle étaient demandés d'abord, et l'app fermée pendant ce temps, rien n'était gardé. À la réouverture il repasse par la même porte, seulement si la Schicht est restée comme la personne l'avait vue ; un refus se lit dans le Durchführungs-Board, avec sa raison, jusqu'à « Verwerfen ».
- La suite d'un « Nicht durchgeführt » (note, Krankmeldung, conducteur manquant) est rangée sur l'appareil dès que le constat est posé, et reprise à la prochaine ouverture ; rien ne se fait si le constat a été retiré entre-temps. Prouvé en essai unitaire (appareil qui n'a jamais lu la liste des notes) ; pas vu au banc.
- « Team melden (Sakra) » : ce que le Sakra dit de son équipe (abwesend, gekommen, Zeiten) est rangé sur l'appareil dès l'appui, avec sa cloche à l'Einsatzleitung. Avant (mesuré, réseau muet, téléphone éteint 2 s après) : rien n'arrivait, ni l'état, ni la ligne du Verlauf, ni la cloche. Repris une seule fois, sauf si un état plus récent est déjà posé ; un refus du serveur le dit à l'Einsatzleitung.
- Zeiterfassung au bureau (Präsenz, « Alle anwesend », heures réelles, Durchführung, « Kasten durchgeführt ») : rangés sur l'appareil dès l'appui, toutes les lignes d'un geste de masse d'un coup. Avant (mesuré, réseau muet, PC éteint 2 s après) : rien n'arrivait. Chaque appui a son numéro au Verlauf : la reprise écrit seulement ce qui manque, jamais deux fois.
- Le réseau revient : la cloche gardée part tout de suite (avant : une pause de 30 à 60 s la retenait).

## Ce que la clé ne change pas

Sans copie datée sur le téléphone, ou après un refus pour collision : l'attente d'avant (on n'écrit jamais une liste vide par-dessus).

Bancs : `src/modules/zeitbefund/__tests__/zeitbefund-zuerst-gelegt-1226.test.js`, `src/modules/durchfuehrung/__tests__/befund-zuerst-gelegt-1226.test.js`, `src/modules/durchfuehrung/__tests__/folgen-warten-1226.test.js`, `src/modules/arbeitsunfall/__tests__/t01-arbeitsunfall-client.test.jsx`, `src/modules/antraege/__tests__/status-zuerst-gelegt-1226.test.js`, `src/modules/arbeitsunfall/__tests__/unfall-zuerst-gelegt-1226.test.js`, `src/__tests__/sakra-schreibt-1226/sakra-warten-1226.test.js`, `src/lib/__tests__/schon-angekommen-1226.test.js`, `src/modules/material/__tests__/rueckgabe-zuerst-gelegt-1226.test.js`, `src/modules/bautagebuch/__tests__/zuerst-gelegt-1226.test.js`, `src/data/__tests__/letzter-atem-material-1226.test.js`, `src/modules/notifications/__tests__/vorab-ohne-pause-1226.test.js`, `src/lib/__tests__/warteliste-nicht-warten-1226.test.js`, `src/lib/__tests__/plan-letzter-atem-1226.test.js`, `src/lib/__tests__/datei-nicht-warten-1226.test.js`, `src/modules/tagesbericht/__tests__/entwurf-senden-1226.test.js`, `src/lib/__tests__/netz-nicht-warten-1226.test.js`, `src/modules/notifications/__tests__/vorab-depot-1226.test.js`.
