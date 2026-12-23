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
| 13 | Plan / Vorschau | 8 Std. ici, 7,5 Std. là | « 8 Std. laut Plan mit Pause » : on lit d'où vient l'écart | d4eb410932b | PRÊT |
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
| 35 | **GF-Cockpit, Erlös je Schicht, Wochenplan, Dossier** | Une Rechnung payée au LN-Management y restait « offen » | Tous lisent le paiement de la même façon | dd30eb55a69 | PRÊT, prouvé à l'écran (Wochenplan = Finanzen = 1.900,00 €) |
| 36 | Wochenplan · Geld | Une Gutschrift ne diminuait pas l'argent de la semaine | Elle le diminue, comme dans Finanzen | dd30eb55a69 | PRÊT, prouvé à l'écran |
| 37 | Finanzen | Une Gutschrift était proposée comme Rechnung à encaisser | Plus proposée | dd30eb55a69 | PRÊT |
| 38 | LV · Storno après paiement | Le LV disait encore « bezahlt » | « Rechnung … ist storniert », RE fehlt ; la nouvelle Rechnung est nommée ; une fois inscrite, « Rechnungen offen » puis « bezahlt » | dd30eb55a69 | PRÊT, prouvé à l'écran jusqu'à la nouvelle Rechnung |
| 39 | Baustellen-Postfach | « 0,00 € » pour une Rechnung ouverte | Montant netto | dd30eb55a69 | PRÊT |
| 40 | **Verwaltung · Lage** | Une Schicht avec trois preuves manquantes comptait trois fois : « 405 Std. » à la Lage, « 135 Std. » dans la bande | Une Schicht compte une fois, comme sur les tuiles (clé `hotfix:stunden_einmal_1215`, déjà « an ») : 105 en retard + 30 dans les temps = 135 | 4958fb74b81 | PRÊT, prouvé à l'écran |
| 41 | Personal · Dokumente | « Falk … öffnen », « Erneuerung prüfen » et les lignes ouvrent l'Unterlagenkasten 3.000 pixels plus bas, sans rien montrer | Les six portes amènent le dossier sous les yeux, focus dedans | 4958fb74b81 | PRÊT, prouvé à l'écran |
| 42 | **Nachweis renouvelé et contrôlé** | L'aperçu disait toujours « Die Erneuerung ist nicht dokumentiert » et proposait de chercher un remplaçant pour 10 Schichten | Un document contrôlé ferme le cas, comme à la porte du plan ; pas encore contrôlé : « Eine Erneuerung liegt vor — sie ist noch nicht geprüft » (phrase écrite, jamais affichée) | 4958fb74b81 | PRÊT, prouvé à l'écran |
| 43 | Dossier du personnel pas lu | Lecture tombée : « 24 Mitarbeiter nicht planbar », partagé avec tous | Source laissée de côté, « nicht gemessen » | 4958fb74b81 | PRÊT, bancs verts |
| 44 | **Zwilling · fait partagé** | Un cas réglé restait en tête de la Lage tant qu'un autre compte, parti depuis des heures, l'avait signalé | **Migration 20261223146000** : un témoin muet depuis 45 min ne retient plus un cas qu'un autre témoin a vu réglé ; s'il revient et le voit encore, il le rouvre | 4958fb74b81 | PRÊT À POSER, prouvé à l'écran et au banc |
| 45 | Personal · Kosten | « 0 € vorhergesagt » alors que chaque ligne dit « keine Prognose » | « Prognose noch nicht möglich », mêmes mots que pour les véhicules | 4958fb74b81 | PRÊT, banc vert |

## Vus, non corrigés
- **Droits** : une personne krank garde son lit « utile ». Le profil Unterkunft ne lit pas les absences ; il faudrait lui donner « abwesend » sans le motif. Pas fait seul.
- Téléphone : « 5 Einsätze · 37:30 h » alors que 7 sont listés (les Schichten passées non confirmées ne comptent pas, règle de paie). Même effet au Controlling : « +39 noch nicht konstatiert » compte aussi des Schichten futures non confirmées.
- Projekt : « Marge nicht messbar — kein Erlös erfasst » reste affiché quand une Rechnung existe. Aucun écran ne saisit ce champ.
- Cockpit GF : « Nachgewiesen 90 Std. » plus petit que « Freigegeben 97,5 Std. ».
- Cloches TÜV en double côté serveur (`:sv2:`).
- Nachtrag eingereicht absent des « Entscheidungen » de la GF.
- Confirmation de la Krankmeldung sans lien vers les Schichten touchées.

## Rouges de la base, pas à nous
keine-quelle-1221 (4), w4-rechte-listen-gleich-katalog, motor-id-1217, c3-dossier-audit-3-1219 ③, dossier-warum-1219, ma-optionen-1219, d1-premium-1213, k713-1215 ⑥, ueberwachung-r8 (registre), c2-nach-vollstaendig (14 lignes manquaient déjà à NACH ; ajouter aussi `20261223146000_zwilling_stiller_zeuge_1223.sql` à la pose).

## Décisions prises
- Un jour sans LN reste sans RE, la Rechnung est quand même attribuée. La règle R9 du serveur ne change pas.
- Quatre bancs qui comparent le texte du code ont reçu les lignes voulues, nommées une par une.
- « Krank von » reste vide : prérempli à aujourd'hui, un jour travaillé pouvait être marqué absent.
- Une Rechnung sans Leistungszeitraum couvre tous les jours du Kasten, comme au geste « zuordnen ». Une Rechnung absente du Rechnungsausgang ne pose aucun RE seule.
- Fusion avec `c4/app-entiere-tete-1223` essayée : un seul conflit, la ligne `heuteQuellen` d'App.jsx. Garder la leur et y ajouter `abs`.
- Témoin muet : 45 minutes, car un navigateur ouvert se redit toutes les 30. `zwilling_fakten_melden` (SRV2) n'est pas touchée : deux déclencheurs et deux petites tables.
- Fusion avec la tête du compte 4, en plus : `lib/vorschauAblauf.js`, bloc « ③ LES TITRES » : garder leur boucle A3 et y passer `gedeckt` en dernier argument de `scheineJeStueck`.
- L'Erlös se compte en netto. Si la colonne « offen » du registre est déjà en netto, elle est reprise telle quelle.
- Un paiement saisi au LN-Management vaut pour tous les écrans d'argent ; l'import Excel, lui, compare et remplace toujours le registre brut.

## Joué
Demande et LV, Nachtrag jusqu'à genehmigt, Bedarf, Wochenplan, équipe, Fahrt, lit (deux personnes logées, prévenues, visible au téléphone), matériel, envoi et confirmation, Schicht au téléphone, LN accepté / refusé / repris, Rechnung / stornée / corrigée / payée, LV, rentabilité, archivage.

## Reste à jouer
Rien de prévu sur la chaîne d'une Baustelle ; la Verwaltung est jouée (AU, preuve renouvelée, contrôle).

## Bandeau « Löschung unterbrochen – prüfen » (23.12., lot seul, sans clé)
Patch : `prets/c2-kein-loeschband-eb3640bce1d.patch`, parent `reprise/c2-h97c-1223` @ 3fa9753750d (`git am` vérifié : même arbre).

| Cas, relu dans le plan, les listes et les tables | Avant | Après |
|---|---|---|
| Partie partout | bandeau jusqu'à une main humaine | fermée seule « erledigt », une ligne au Verlauf |
| Restée entière | bandeau, « Prüfen » refusait | fermée seule « nicht gelöscht, die Baustelle bleibt », une ligne au Verlauf |
| À moitié | bandeau pour Administrator et GF | une ligne calme pour l'Administrator, dans « Mein Zwilling », sept réponses, « Fertig löschen » ou « Behalten » |
| Une source n'a pas répondu | — | rien n'est conclu, relu à l'ouverture suivante ; aucun message |

Décisions prises :
- Jamais un effacement tout seul. Une suppression de moins de 15 minutes n'est pas jugée : un autre appareil efface peut-être encore.
- Si des Chats ou des heures ont déjà été décalés, l'entrée n'est **pas** fermée seule, même si la Baustelle est encore au plan : c'est elle qui empêche un second décalage (06.11.). « Behalten » la ferme et garde cette borne tant que la Baustelle est au plan. **À savoir si tu fermes les sept de préproduction à la main.**
- « Fertig löschen » ne marche que si la Baustelle est déjà hors du plan ; sinon l'écran dit quoi faire. Avant, il refusait toujours dans ce cas.
- La clé `ui:kaskade_leiste_kompakt` n'est plus lue ; le repli de l'ancien bandeau et ses deux bancs sont retirés avec lui.

Preuves : `loeschreste-fakten-1223` 20/20 ; 353 verts sur les bancs touchés ; joué dans l'app montée avec les vraies fonctions du serveur, 1440 et 390 (quatre entrées : deux réglées seules, deux en ligne, les deux gestes faits). Berlin pas encore passé. Deux rouges de la base h97c vus au passage : `app-kopplung` (empreinte d'AuthGate.jsx) et `beiseite-verweigert-ui-angebot` (ligne de notifications/hooks.js).

## La barre du haut, message par message (point 3)
Dans `c2/baustelle-ganz-1223`, déjà réunie avec h97c. Fermée, la barre fait 2,5 rem, soit 40 px mesurés à 1440 et à 390.

| Message | Quand, et est-ce vrai ? | Se règle seul ? | Avant | Après |
|---|---|---|---|---|
| Löschung unterbrochen | suppression coupée ; souvent faux, il n'y avait plus rien à faire | oui, sauf à moitié faite | toujours là | parti (lot ci-dessus) |
| Eingabe vom Server abgelehnt | refus de droit ; vrai | non, la saisie serait perdue | plusieurs lignes | une ligne, **la première** ; « Kopieren » et « Verstanden » visibles |
| Eingabe konnte nicht gesendet werden | refus au rejeu ; vrai | seulement si la cause disparaît | plusieurs lignes | une ligne, « Erneut versuchen » visible |
| Plan-Woche nicht übernommen | semaine rejouée non prise ; vrai | non | plusieurs lignes | une ligne, gestes sous « Mehr » |
| Quelle fehlt | lecture tombée en ligne ; vrai | oui, l'app relit déjà seule | ne le disait pas | une ligne, elle le dit |
| Keine Verbindung zum Server | plan servi par l'appareil ; vrai | oui | une ligne | une ligne, la dernière |
| Eingeschränkte Sicht | le droit du profil ; vrai, mais permanent et sans geste | non, ce n'est pas un défaut | toujours là | **plus de barre** |
| Kein Netz / Netz antwortet nicht | hors ligne ; vrai | oui | jusqu'à 99 px au téléphone | une ligne |

- Avant, plusieurs barres s'empilaient. Maintenant une seule paraît, la plus grave ; la suivante vient quand elle est réglée.
- **À relire** : enlever « Eingeschränkte Sicht » revient sur une décision d'octobre (K4). Si tu veux la garder, dis-le, je la remets en dernière.
- Bancs adaptés parce que la règle change : `quelle-fehlt-lesematrix`, `quelle-fehlt-recht`, `beiseite-verweigert-ui-angebot`, `dark-inline-styles`, `hotfix-anzeige-1214`. Neuf : `off-eine-zeile-1223`.

## Réunion avec h97c : 7b5379294bc
Douze conflits tranchés, 1 114 verts sur les 39 fichiers concernés. Ma branche d'avant est passée à Berlin : 17 787 verts, 6 rouges, tous de la base. La suite réunie à Berlin tourne encore.

## FINI, 23.12. : les messages que l'app montre d'elle-même (point 3)
À prendre sur h98, dans l'ordre : `59164982bc0` (migrations) puis `877dea0c7bb` (corrections). Les deux se posent sans conflit.

Mesure : 241 vues, quatre profils (master, chefin, einsatzleiter, verwaltung), 1440. Quand un texte de ce genre paraît, on attend 12 s et on relit. 116 vues datent du premier passage (avant les corrections), 125 du second (une partie des corrections déjà dedans). Une vue n'a pas pu être lue (le favori du menu de master). Le tableau ne compte que ce qui est encore là après 12 s.

| Message | Où, combien de vues | Vrai ? | Fait |
|---|---|---|---|
| Stunden im Spiel : nicht gemessen | bande de chaque module, 77 | sans objet : aucun point n'a d'heures | **supprimé** quand il n'y a pas d'heures ; un vrai 0 reste |
| N Quellen nicht gelesen | Mein Zwilling, 4 profils | **faux** : 15 sources lues sur 15, deux se contredisent | **remplacé** : « Bitte prüfen: Wochenplan (Widerspruch), Abwesenheiten (Widerspruch) » + « Quellen zeigen » |
| noch nicht lesbar | Assistent, une ligne par phrase | vrai | **replié** par domaine, avec sa raison quand elle est connue |
| Dieser Bereich konnte nicht geladen werden (HTTP …) | Personal, comptes | vrai (sur le banc, la fonction manque) | **remplacé** : « Konten nicht gelesen » + « Erneut laden » |
| Der Plan zu dieser Schicht ist nicht lesbar | Anträge, Tausch, 4 | faux mot : la Schicht n'est pas dans le plan | **remplacé** : ouvrir la semaine ; sinon refuser l'Antrag |
| Noch nicht gemessen — keine Prognose | Kosten, Rentabilität, Fahrzeugkosten, 5 | vrai | **remplacé** : dit ce qu'il faut saisir |
| Les barres du haut | partout | voir plus haut | **une seule, une ligne** ; « Eingeschränkte Sicht » retirée |
| Bilanz : nicht gemessen | Lage, Cockpit, chaîne des heures | vrai, l'app ne mesure pas ce maillon | gardé : cacher le maillon ferait croire la chaîne finie |
| nicht gemessen / nicht gelesen dans la Lage | Lage, Leitstand | vrai, état d'une donnée | gardé ; le geste est le bouton du bas de page |
| Schichten unvollständig, unvollständig | Wochenplan, Personal, Rentabilität | vrai | gardé : « Nächste ↓ » ou la liste est à côté |
| Ist-Zeit, Quelle : nicht gemessen | Cockpit, 3 | vrai (décision 497) | gardé : confirmer ou refuser est sur la ligne |
| Nicht geladen, Archiv | Unterkunft | vrai | gardé : « Archiv laden » est à côté |
| Leitfäden, Pflicht-Unterweisungen : nicht hinterlegt | Dokumentation, Schulungen | vrai, donnée absente | gardé, à saisir par la Verwaltung |
| Lädt … | Konto, Team & Rollen | normal : la liste se lit quand on y descend | gardé |

Contrôle : 132 fichiers de bancs à Berlin, puis les bancs touchés en UTC. Restent rouges sept bancs, tous rouges aussi sur h98 sans mon lot : beiseite (Hook der Glocke), ecrans-echt-1218, warum-1218, n301 ④, konten-hotfix (six ajouts), sim5-t5 (401), F5B App.jsx. `urgence-2210` tombe par dépassement de temps, avec et sans mon lot. La suite entière n'a pas été jouée sur h98.

## Reste ouvert
- **Les lots 2 à 5 (4958fb74b81) ne sont pas dans h98**, seulement dans h97b (940d76f1ef8). Ils corrigent de l'argent : une Rechnung payée comptée deux fois, une Rechnung ouverte comptée en brutto.
- Migration 146100 : écrite, posée nulle part. 146000 est posée en préproduction et n'était pas dans h98 ; elle est dans 59164982bc0.
- « Eingeschränkte Sicht » retirée : revient sur une décision d'octobre (K4), à relire.
- Konto, liste des comptes en erreur : pas encore de « Erneut laden » (la ligne est dans App.jsx).
- Pas commencé : la carte d'une Baustelle aux sept questions, les données absentes (adresse, budget, facture, prix), les plans de sécurité lus par la Baustelle, la preuve sur 11 Baustellen.
- « Vus, non corrigés » plus haut dans cette fiche : inchangé.
