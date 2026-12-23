# C2-BAUSTELLE-GANZ : un chantier entier, de l'Anfrage à la Rechnung payée

Branche `c2/baustelle-ganz-1223`, base `reprise/c2-h96h-1223` (c0a636e28fb). Données inventées, app montée, vrais profils.

| N° | Étape · profil | Défaut | Correction | sha | État |
|---|---|---|---|---|---|
| 1 | Rechnung · LN-Manager | Une Rechnung de lundi refusée tant que mardi n'a pas de LN (R9 refuse la semaine entière) | Le RE ne va que sur les jours avec LN ; les autres sont nommés : « RE noch offen: Di, Mi, Do, Fr (LN fehlt) » | fea36cce364 | PRÊT, prouvé à l'écran |
| 2 | Rechnung · LN-Manager | Une Rechnung ouverte de 870 € affichée « 0,00 € » (l'argent reçu) | Montant netto affiché ; sans netto : « … eingegangen » | fea36cce364 | PRÊT |
| 3 | Rechnung · LN-Manager | Première Rechnung et première Baustelle choisies d'avance, sans lien | Baustelle et A-Nr. viennent de la Rechnung ; sans lien sûr, rien n'est choisi | fea36cce364 | PRÊT |
| 4 | LV · Projektmanager | « Alle gestellten Rechnungen bezahlt · OK » sans aucune Rechnung | | | À FAIRE |
| 5 | Zwilling Fahrgemeinschaft | « ruhig » alors que des jours n'ont pas de Fahrt | | | À FAIRE |
| 6 | Fahrgemeinschaft | Abfahrt = début de la Schicht | | | À FAIRE |
| 7 | LN prüfen | « Eingereicht » et « ohne LN » ensemble | « LN noch nicht angenommen » | fea36cce364 | PRÊT |
| 8 | Wochenplan · Einsatzleitung | Kunde, P-Nr., Share-ID, SAP à retaper | | | À FAIRE |
| 9 | Wochenplan | « Übertragen 9 » reste après le transfert | | | À FAIRE |
| 10 | Wochenplan | Le bandeau Wirkung couvre les champs sans rien dire | | | À FAIRE |
| 11 | RE setzen | La Baustelle n'est pas nommée | Nommée | fea36cce364 | PRÊT |
| 12 | Erlös | Dates 2026-12-21 | TT.MM.JJJJ | fea36cce364 | PRÊT |
| 13 | Plan / Vorschau | 8 Std. ici, 7,5 Std. là | | | À FAIRE |
| 14 | Unterkunft | « Tage in Folge am Steuer » pour des passagers | | | À FAIRE |
| 15 | LV | « von der Kunde Vier » | | | À FAIRE |
| 16 | Rechnung | Refus R9 avec un code technique « 21.12-27.12.26\|4 » | Nom de la Baustelle, semaine, Kasten | fea36cce364 | PRÊT |

## Décisions prises
- Un jour sans LN reste sans RE, la Rechnung est quand même attribuée. La règle R9 du serveur ne change pas.
- Quatre bancs qui comparent le texte du code ont reçu les lignes voulues, nommées une par une.
