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
| 21 | LN repris ou refusé après la Rechnung | Le RE restait seul ; la règle R9 du serveur refuse alors d'écrire toute la semaine | Le RE du jour tombe avec son LN ; la Rechnungs-Nr. reste | d705ef7b010 | PRÊT, reprise et refus prouvés à l'écran |
| 22 | Rechnungen · Zugeordnet | « RE fehlt » sans jour ni raison, rangé sous « Erledigt » | « Zugeordnet, RE noch offen », jours et raison nommés | d705ef7b010 | PRÊT, prouvé à l'écran |
| 23 | Rechnung payée | « bezahlt 23.12.2026 » à côté de « 0,00 € eingegangen » | Montant netto, et « im Rechnungsausgang noch offen geführt » | d705ef7b010 | PRÊT, prouvé à l'écran |
| 24 | **Rentabilität** | Une Rechnung non payée compte en brutto (966,28 €) dans un Erlös annoncé « netto » : marge trop belle de la TVA | 812,00 € netto, partout pareil (Rentabilität, Wirtschaft, alarme) | 391270ce5a6 | PRÊT, prouvé à l'écran |
| 25 | **Rentabilität** | Une Rechnung payée au LN-Management compte **deux fois** (1.624 € au lieu de 812 €) tant que l'Excel n'est pas réimporté | Payée = plus rien d'offen ; 812,00 € avant comme après le paiement | 391270ce5a6 | PRÊT, prouvé à l'écran |
| 26 | Finanzen, Cockpit | « noch nichts eingegangen » pour une Rechnung payée au LN-Management | « 812,00 € eingegangen · bezahlt » | 391270ce5a6 | PRÊT ; Finanzen prouvé à l'écran, Cockpit par le même calcul |
| 27 | LV · Projektmanager | « im LV eintragen » sans dire où ; LN, numéro et date à retaper | Bouton « Leistungsnachweis erfassen » : saisie ouverte et préremplie ; après, « Rechnungen offen 812,00 € », puis « bezahlt » tout seul | 48733aa554e | PRÊT, prouvé à l'écran |
| 28 | LN refusé · cloche et téléphone | Date 2026-12-21 ; la note du refus n'arrive pas à la personne | TT.MM.JJJJ ; motif et note au téléphone | d0b08d6c838, 8960ef3b7a9 | PRÊT, prouvé à l'écran |
| 29 | Projekt archivieren | Rien ne dit ce qui reste ouvert | « Noch offen » : jours planifiés, jours sans LN, Rechnungen non payées | 8960ef3b7a9 | PRÊT, prouvé à l'écran |
| 30 | Nachtrag | Un seul Los, il fallait quand même le choisir ; « Offen » pour « Beantragt » | Los déjà choisi ; « Beantragt » | 8960ef3b7a9, 2926a401232 | PRÊT, prouvé à l'écran |
| 31 | Cloche | La même Meldung deux fois pour un seul compte | Une fois | 2926a401232 | PRÊT, prouvé à l'écran |
| 32 | Cloche · Nachtrag | Elle ouvre la liste, pas le Projekt ; un nouvel envoi reste muet | Elle ouvre son Projekt ; « 3. Einreichung » sonne | 9b8003b12b5 | PRÊT, prouvé à l'écran |
| 33 | Nachtrag sans Position, genehmigt | Le Budget du LV ne bouge pas (18.700 €, Auftragswert 18.984 €) | Les deux disent 18.984 € | 9b8003b12b5 | PRÊT, prouvé à l'écran |
| 34 | Wochenplan · Wirkung | Mon bandeau court (n° 10) pouvait dire « Keine Folgen … LV » sans avoir lu les projets ; au téléphone, la phrase était cachée | Il ne parle que si les projets sont lus ; phrase visible | 657de2213c8 | PRÊT, bancs verts |

## Vus, non corrigés
- **Droits** : une personne krank garde son lit « utile ». Le profil Unterkunft ne lit pas les absences ; il faudrait lui donner « abwesend » sans le motif. Pas fait seul.
- Téléphone : « 5 Einsätze · 37:30 h » alors que 7 sont listés (les Schichten passées non confirmées ne comptent pas, règle de paie). Même effet au Controlling : « +39 noch nicht konstatiert » compte aussi des Schichten futures non confirmées.
- Projekt : « Marge nicht messbar — kein Erlös erfasst » reste affiché quand une Rechnung existe. Aucun écran ne saisit ce champ.
- Cockpit GF : « Nachgewiesen 90 Std. » plus petit que « Freigegeben 97,5 Std. ».
- Cloches TÜV en double côté serveur (`:sv2:`).
- Nachtrag eingereicht absent des « Entscheidungen » de la GF.
- Confirmation de la Krankmeldung sans lien vers les Schichten touchées.

## Rouges de la base, pas à nous
keine-quelle-1221 (4), w4-rechte-listen-gleich-katalog, motor-id-1217, c3-dossier-audit-3-1219 ③, dossier-warum-1219, ma-optionen-1219, d1-premium-1213.

## Décisions prises
- Un jour sans LN reste sans RE, la Rechnung est quand même attribuée. La règle R9 du serveur ne change pas.
- Quatre bancs qui comparent le texte du code ont reçu les lignes voulues, nommées une par une.
- « Krank von » reste vide : prérempli à aujourd'hui, un jour travaillé pouvait être marqué absent.
- Une Rechnung sans Leistungszeitraum couvre tous les jours du Kasten, comme au geste « zuordnen ». Une Rechnung absente du Rechnungsausgang ne pose aucun RE seule.
- Fusion avec `c4/app-entiere-tete-1223` essayée : un seul conflit, la ligne `heuteQuellen` d'App.jsx. Garder la leur et y ajouter `abs`.
- L'Erlös se compte en netto. Si la colonne « offen » du registre est déjà en netto, elle est reprise telle quelle.
- Un paiement saisi au LN-Management vaut pour tous les écrans d'argent ; l'import Excel, lui, compare et remplace toujours le registre brut.

## Joué
Demande et LV, Nachtrag jusqu'à genehmigt, Bedarf, Wochenplan, équipe, Fahrt, lit (deux personnes logées, prévenues, visible au téléphone), matériel, envoi et confirmation, Schicht au téléphone, LN accepté / refusé / repris, Rechnung / stornée / corrigée / payée, LV, rentabilité, archivage.

## Reste à jouer
Verwaltung ; défaut 13 (8 Std. contre 7,5) ; une Rechnung qui couvre plusieurs Baustellen.
