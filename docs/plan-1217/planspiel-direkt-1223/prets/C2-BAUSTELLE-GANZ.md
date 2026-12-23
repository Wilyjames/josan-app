# C2-BAUSTELLE-GANZ : un chantier entier, de l'Anfrage à la Rechnung payée

Branche `c2/baustelle-ganz-1223`, base `reprise/c2-h96h-1223` (c0a636e28fb). Données inventées, app montée, vrais profils.

| N° | Étape · profil | Défaut | Correction | sha | État |
|---|---|---|---|---|---|
| 1 | Rechnung · LN-Manager | Une Rechnung de lundi refusée tant que mardi n'a pas de LN (R9 refuse la semaine entière) | Le RE ne va que sur les jours avec LN ; les autres sont nommés : « RE noch offen: Di, Mi, Do, Fr (LN fehlt) » | fea36cce364 | PRÊT, prouvé à l'écran |
| 2 | Rechnung · LN-Manager | Une Rechnung ouverte de 870 € affichée « 0,00 € » (l'argent reçu) | Montant netto affiché ; sans netto : « … eingegangen » | fea36cce364 | PRÊT |
| 3 | Rechnung · LN-Manager | Première Rechnung et première Baustelle choisies d'avance, sans lien | Baustelle et A-Nr. viennent de la Rechnung ; sans lien sûr, rien n'est choisi | fea36cce364 | PRÊT |
| 4 | LV · Projektmanager | « Alle gestellten Rechnungen bezahlt · OK » sans aucune Rechnung | Sans Rechnung au LV, plus de « OK » ; une Rechnung du Rechnungsausgang avec l'A-Nr. du projet est nommée | e2b4c5e09a6 | PRÊT, prouvé à l'écran |
| 5 | Zwilling Fahrgemeinschaft | « ruhig » alors que des jours n'ont pas de Fahrt | « 7 Baustellen haben Tage ohne Fahrgemeinschaft » | 467cff856b4 | PRÊT, prouvé à l'écran |
| 6 | Fahrgemeinschaft | Abfahrt = début de la Schicht | Abfahrt inconnue = « noch offen », jamais l'heure de la Schicht | 467cff856b4 | PRÊT |
| 7 | LN prüfen | « Eingereicht » et « ohne LN » ensemble | « LN noch nicht angenommen » | fea36cce364 | PRÊT |
| 8 | Wochenplan · Einsatzleitung | Kunde, P-Nr., Share-ID, SAP à retaper | A-Nr. tapée : Kunde et P-Nr. viennent du Projekt | 46689315848 | PRÊT, prouvé à l'écran |
| 9 | Wochenplan | « Übertragen 9 » reste après le transfert | Les marques transférées partent ; elles reviennent si on annule | 46689315848 | PRÊT, prouvé à l'écran |
| 10 | Wochenplan | Le bandeau Wirkung couvre les champs sans rien dire | Le bandeau tient en une ligne | 46689315848 | PRÊT, prouvé à l'écran |
| 11 | RE setzen | La Baustelle n'est pas nommée | Nommée | fea36cce364 | PRÊT |
| 12 | Erlös | Dates 2026-12-21 | TT.MM.JJJJ | fea36cce364 | PRÊT |
| 13 | Plan / Vorschau | 8 Std. ici, 7,5 Std. là | | | À FAIRE |
| 14 | Unterkunft | « Tage in Folge am Steuer » pour des passagers | Rien changé : les passagers connus sont déjà distingués | — | VU, RIEN À FAIRE |
| 15 | LV | « von der Kunde Vier » | Déjà corrigé par P1 (`firmaMit`) | — | VU, RIEN À FAIRE |
| 16 | Rechnung | Refus R9 avec un code technique « 21.12-27.12.26\|4 » | Nom de la Baustelle, semaine, Kasten | fea36cce364 | PRÊT |
| 17 | Cloche · Rechnung | « 0,00 € » dans la Mitteilung | Montant netto | 4405345f27c | PRÊT |
| 18 | Téléphone · Mitarbeiter krank | Une personne krank lit encore « schichtbereit » | Les jours d'absence comptent d'abord | 46689315848 | PRÊT, prouvé à l'écran |
| 19 | Bestätigung | Poser la Rechnungs-Nr. rendait le plan « geändert » pour toute l'équipe ; un jour krank redevenait « offen » | La Rechnungs-Nr. ne compte plus ; le jour krank reste abgesagt | ea67ba4637f | PRÊT, bancs verts, pas encore revu à l'écran |
| 20 | LN accepté après la Rechnung | Le RE du jour restait à poser à la main | Il se pose seul si le Leistungszeitraum de la Rechnung couvre ce jour | d705ef7b010 | PRÊT, prouvé à l'écran |
| 21 | LN repris ou refusé après la Rechnung | Le RE restait seul ; la règle R9 du serveur refuse alors d'écrire toute la semaine | Le RE du jour tombe avec son LN ; la Rechnungs-Nr. reste | d705ef7b010 | PRÊT, reprise prouvée à l'écran et en base ; refus pas encore joué |
| 22 | Rechnungen · Zugeordnet | « RE fehlt » sans jour ni raison, rangé sous « Erledigt » | « Zugeordnet, RE noch offen », jours et raison nommés | d705ef7b010 | PRÊT, prouvé à l'écran |
| 23 | Rechnung payée | « bezahlt 23.12.2026 » à côté de « 0,00 € eingegangen » | Montant netto, et « im Rechnungsausgang noch offen geführt » | d705ef7b010 | PRÊT, pas encore revu à l'écran |

## Décisions prises
- Un jour sans LN reste sans RE, la Rechnung est quand même attribuée. La règle R9 du serveur ne change pas.
- Quatre bancs qui comparent le texte du code ont reçu les lignes voulues, nommées une par une.
- « Krank von » reste vide : prérempli à aujourd'hui, un jour travaillé pouvait être marqué absent.
- Une Rechnung sans Leistungszeitraum couvre tous les jours du Kasten, comme au geste « zuordnen ». Une Rechnung absente du Rechnungsausgang ne pose aucun RE seule.
- Fusion avec `c4/app-entiere-tete-1223` essayée : un seul conflit, la ligne `heuteQuellen` d'App.jsx. Garder la leur et y ajouter `abs`.

## Reste à jouer
Rechnung payée (revoir), Rechnung corrigée, LN refusé, Abruf au LV, lit, matériel, Nachtrag, Feierabend, coûts estimés et réels, clôture du projet.
