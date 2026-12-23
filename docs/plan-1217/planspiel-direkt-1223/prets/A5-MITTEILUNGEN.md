# A5 · Mitteilungen, Chat, cloche — fiche

Branche `c4/app-a5-mitteilungen-1223`, partie de `c4/app-entiere-tete-1223` @ c66425ea737. Tête : **085bbca8fd0** (tête réunie 78803576bb2 fusionnée, gardes réparées en 01f7294d501).

## Trouvé et corrigé
1. **Lot 1 (9983052f36e)** : Umfrage, Termin ou Sprachnachricht comme premier message d'un fil était refusé (403). Le fil naît maintenant d'abord. La carte se montre tout de suite et se vote aussi dans le fil du jour. Aucune clé, rien au serveur.
2. **Lot 2 (9563903711d)** : un message privé écrit depuis une Baustelle n'arrivait nulle part chez le collègue (ni ligne, ni pastille, ni cloche). Il a maintenant sa ligne dans Team, compte dans la pastille et dans « Neu in Team », et le clic d'une cloche ouvre CE fil (« Neue Mitteilung » ouvre la Disposition).
3. **Lot 2, cause cachée** : le serveur coupe l'identifiant d'une cloche à 160 signes. Pour un message privé, le destinataire, écrit à la fin, tombait : cloche refusée. L'identifiant est raccourci quand il est trop long.

4. **Lot 3 (2c55740f8b4)** : au bureau, le clic d'une cloche Tagesbericht, Tagesberichte Team, Mein Zwilling ou Kraftstoff ouvrait « Finanzen » ou « Monat ». Il ouvre maintenant l'écran nommé, si cet écran est au menu de la personne. Droits inchangés.
5. **Lot 4 (c492bb7bf89)** : au bureau, « Neue Nachricht: <Baustelle> » s'arrêtait sur « Wähle einen Chat aus ». La conversation s'ouvre.
6. **Lot 5 (4a624e17d72)** : « Neuer Aushang » ouvre le Schwarzes Brett, au bureau et chez le Mitarbeiter, au lieu de la liste.
7. **Lot 6 (71a14393ef4)** : le clic relit le fil qu'il ouvre. Quand le temps réel est coupé, le message annoncé manquait.
8. **Lot 7 (085bbca8fd0)** : « Pflichtdokument geprüft » ouvre le Plan (Lohn, Einsatzleitung) et l'alarme KV-Spiegel ouvre le Verlauf (Geschäftsführung), car ces personnes n'ont pas l'écran visé. Droits inchangés.

## `notify` appelé 106 fois en une minute

**Cause reproduite** (K11 trouve la même) : quand les réglages (`app_config`) ne se lisent pas à l'ouverture, l'app prend l'ancien chemin. Il fait un appel par cloche posée ou retirée. Que ce soit bien arrivé au téléphone de 10:56 n'est pas prouvé : seuls les journaux de la production le diront (un `app_config` en échec juste avant ?).

Deux branches au choix, sans clé ni migration, la fonction `notify` ne change pas :
- **c4/app-notify-einmal-1223 @ cbada1bce1c** : la branche courte, sur h96g (309f79cdf0e). Les cloches partent en lot.
- **c4/app-notify-einmal-k5-1223 @ ce7b2654401** (conseillée) : la même, réunie avec K5 (45d9150008e, jugée bonne). « Réglages pas encore lus » n'est plus l'ancien mode : la cloche d'une personne attend sur l'appareil, même si l'app est fermée, puis part dans la table.

| Geste, réglages non lus | Avant | Courte | Avec K5 |
|---|---|---|---|
| Une vue qui émet 106 cloches | 106 | 2 | 0, puis 2 à l'arrivée des réglages |
| 106 cloches, une par une | 106 | 4 au plus | 0, puis 2 |
| 106 retraits, un par un | 106 | 4 au plus | non mesuré |
| La même vue dans deux onglets | 212 | 4 au plus, chaque cloche une fois | non mesuré |
| Serveur en panne, 50 cloches | 50, puis perdues | 6 essais au plus, gardées, puis rejouées une fois | non mesuré |

App montée, réglages en panne, ouverture et huit écrans : Administrator et Geschäftsführung 32 appels → 4 ; Einsatzleitung 28 → 4 ; les autres profils du bureau de 9 à 25 → 2 ; Mitarbeiter 0. Avec K5 : 0 pendant la panne (Geschäftsführung, Einsatzleitung, Mitarbeiter). Réglages lus : 0 appel à `notify`, avant comme après.

**Trouvé en plus, corrigé dans les deux** : un serveur en panne (503) qui répond avec un code était pris pour un refus, et la cloche était perdue, aussi sur le chemin normal. La file de l'appareil repart en lots de 100, plus un appel par geste.

**Pour COORD2** : `prets/A5-NOTIFY-COORD2.sql`, lecture seule, des nombres seulement : cloches des 14 derniers jours dans l'ancienne copie et absentes de la table.

**Essais** : cloches et file 793 verts (courte) ; avec K5 848 verts. `dossier-audit-3-1219` a un rouge sur `src/styles.js`, déjà là sur 309f79cdf0e.


9. **Lot 8 (f0fe9dc2a4c)** : « Foto hinzugefügt » ouvre la Baustelle et la semaine nommées dans le Baustellen-Postfach. Avant : toujours la première Baustelle de la semaine en cours. Vu à 1440 et 390.
10. **Lot 9 (69db723a635)**, clé `glocke:ma_nachricht_buero_1223`, éteinte : un message d'un Mitarbeiter à la Disposition sonne à l'Einsatzleitung. Le clic ouvre son fil ; le lire au bureau, ou supprimer le message, ferme la cloche. Vu à 1440 et 390, dans le monde inventé.
    Le plan ne nomme pas d'Einsatzleiter par Baustelle : la cloche va donc à toute l'Einsatzleitung. Une réponse au Thema Lohn, Kraftstoff, Material ou LN va à ce service, car l'Einsatzleitung n'a pas le droit de la lire.
11. **Lot 10 (b2b07dd4583)** : les conflits d'Abwesenheit partent en un seul appel. App montée, Einsatzleitung : 10 appels avant, 3 après, pour les mêmes 10 cloches.

Regardés sans défaut à corriger :
- vitesse, avec 2 000 cloches inventées : ouvrir la cloche 0,2 s au bureau, 1,1 s à 390 ; « Alle als gelesen markieren » 1,3 s ;
- réglages (Mein Konto, bureau 1440) : écran et textes. Les états « aktiv », « Testbenachrichtigung » et « Nicht stören » n'ont été lus que dans le code et leurs bancs : le banc n'a pas de push.

Ce qui ferme chaque sorte de cloche : `inventaire/A5-CLOCHES-FERMETURE.md`.

## À poser (COORD2 seul)
`supabase/migrations/20261223540000_a5_glocke_privat_baustelle_1223.sql`, retour `supabase/rollback/20261223540000_a5_glocke_privat_baustelle_1223_inverse.sql`.
Elle remplace une fonction (`glocke_kollegen_sachverhalt`), sans table ni donnée. Elle s'arrête si le corps en place n'est pas celui de 20261121030000 (md5 4262733281895459d13b72e375c9be13).
Sans elle, le lot 2 marche sauf la cloche du message privé d'une Baustelle, qui reste refusée comme aujourd'hui.

## Preuves
App montée sur données inventées, tableau `inventaire/A5-MITTEILUNGEN.md`, images `prets/bilder-A5-MITTEILUNGEN/`. Lots 1 et 2 regardés à 360, 390 et 1440. Lots 3, 6 et 7 : adresse et texte lus dans l'app, sans image. Lot 4 : 1440 et 390. Lot 5 : bureau à 1440, Mitarbeiter à 390.

Vérifié juste, rien à corriger : une cloche par personne pour un message de Baustelle, d'Abteilung, de groupe, d'« Alle » et pour une Mitteilung ; lire une conversation retire toutes ses cloches ; l'adresse ouverte par un push (`/?notif=`) mène au bon écran, au bureau et chez le Mitarbeiter. Aucun vrai push n'a été envoyé : l'arrivée sur un vrai téléphone n'est pas prouvée.

## Reste
- Baustellen-Postfach : photo, cloche et clic regardés ; les LN qu'il contient sont à P4.
- Les autres types de cloches n'ont été comparés au menu que par lecture automatique du code, sans clic.

## Lot 11, une semaine de Lohn (ligne de la Réserve)
Affichage seulement, sans clé ni migration. Bancs : `lohn/__tests__/a5-lohn-monat-erklaert-brutto-1223`, puis la série Lohn, Statistik et gardes : 6 881 verts, les deux rouges suivaient l'ancien texte du code et sont adaptés.
Rouge qui n'est pas à A5 : `ma-optionen-1219` (④) à cause du commit 049bdae7342 (« Anträge », feuille du téléphone), à nommer dans la liste fermée de son auteur.

## notify, le reste (23.12., 14:35) : `c4/app-notify-einmal-k5-1223` @ ce7b2654401
Panne 500 qui dure : la file attend 2, 6, 18, 54 puis 120 s ; un lot refusé se coupe en deux, huit fois au plus. Mesuré au banc : 44 appels en une minute (296 avant). Les cloches posées une par une dans le même tour partent ensemble.
Tests : notifications 761 verts ; 12 893 verts dans les 1 273 fichiers qui touchent aux cloches, 7 rouges déjà rouges sans ce changement, un réparé (q21). Restent : sim5-fuhrpark-o7 ⑥, p72-d1-20 ④, n316 ⑦, n318 ⑫, perf-wp1, banc-spielen.

## Lot 12 (01c36446730), clé `glocke:erledigt_sieben_1223`, éteinte
Sept sortes de cloches se ferment quand l'affaire est réglée, chez tout le monde ; rien n'est effacé. Le détail : `inventaire/A5-CLOCHES-FERMETURE.md`, première table.
On ne juge que ce qui est lu : un message, un Antrag ou une semaine absents ne ferment rien. Le 🚨 Notfall n'est jamais touché.
Essai dans l'app montée, monde inventé, 19 cloches posées à la main : au premier écran de l'Einsatzleitung (1440), les 5 affaires réglées se sont fermées chez tous leurs destinataires et celle d'une pièce déjà tranchée aussi ; les autres sont restées. Postfach : ouvrir la Baustelle ferme sa photo, pas celles d'à côté ; un autre profil qui regarde ne ferme rien.
Pas joué dans l'app montée : le message « Problem » supprimé au téléphone, l'ouverture de l'AU par la Verwaltung ; vus au banc ou dans le code seulement.
Bancs : 16 cas neufs ; gardes, Bestätigung, Projekte, Dateien : 2 630 verts.

**Après relecture (0b2756b2114)** : un 🚨 Notfall supprimé par la personne garde sa cloche ; ma première version l'aurait fermée.

## Lot 13 (ae4fe4fc165), INFO-STANDARD pour la cloche, clé `glocke:info_standard_1223`, éteinte
Fiche : `docs/schalter/glocke-info-standard-1223.md`. Une phrase en haut, quatre groupes (Passiert gerade, Heute noch, Diese Woche, Später), et par cloche la Schicht, la suite si personne ne fait rien, et « Warum und was tun? » avec les réponses.

Preuve du § 6 :
1. Dix cloches des vraies fabriques, réponses présentes sur les sept (seit et bis comptent pour une) : avant 3 2 2 4 4 3 3 3 3 2 = **29 sur 70** ; après, carte ouverte, 7 6 5 7 5 7 5 5 5 4 = **56 sur 70**. Les 14 qui manquent se taisent : l'app ne les a pas. Les dix ont été choisies, pas tirées au hasard : Absage, Problem, Notfall, Abwesenheit (bureau et personne), Antwort, neue Schicht, Änderung, Material, Foto.
2. Nombres : 5 choses à faire + 3 infos = 8 sur la pastille ; le compte de chaque groupe = ses lignes. Lu dans l'app montée.
3. Clics : aucun de plus. Ouvrir la cloche, 1 ; toutes les réponses, 2.
4. Images 1440 et 390, monde inventé : `prets/bilder-A5-MITTEILUNGEN/lot13-*`. L'image « avant » a d'autres cloches que « après ».
5. Ouvrir la cloche avec 30 cloches de plus : 44 à 57 ms sans la clé, 60 à 78 ms avec. Un peu plus lent, environ 15 ms.

Pas couvert : 23 sortes sont décrites, sur environ 190 ; les autres n'ont que « seit wann » et leur Frist. Le Postfach et le Chat suivent.

## 9ac77b78cfc
Lohn-Einstellungen, « Ändern » propose le mois en cours (accord de COORD4). Aucun montant enregistré ne change.
Gardes de forme rouges à cause de mes lots 1, 2 et 12, nommées ou rétablies : `sim5-schulung` (deux fichiers), `dossier-audit-1219-lot2`, `ba01-app-heute-tueren`, `audit-schirm-rendu`.
Rouges d'autres fenêtres, vus dans la grande série : `ma-optionen-1219` ④, `praefixliste-faellt-nicht…` (clé `josan-planspiel-stopp-an`), `keine-nativen-felder` (AbwesenheitenView, 0bd05a4f61e), `q8-ma-app-1213/ma-krank-empfaenger`.

## Lot 14 (b5e7fe9716d), INFO-STANDARD pour le Chat, clé `komm:ohne_antwort_1223`, éteinte
Fiche : `docs/schalter/komm-ohne-antwort-1223.md` (dans l'app). Team › Chats, au bureau : une phrase en haut, « 3 Personen warten auf Antwort, zuerst … » ; un clic montre ces personnes. Sous chacune : depuis quand elle attend et sa Schicht du jour. Notfall d'abord, puis Problem, puis le plus ancien.
Avant : un message lu mais resté sans réponse ne se voyait plus dans la liste.

Preuve du § 6 :
1. Une ligne répondait à deux questions (Wen, Was) ; elle répond à trois (avec « seit wann »), plus la Schicht. Folge, Warum et Woher ne sont pas dans la ligne : l'app ne les sait pas d'un message libre. Trois lignes regardées, pas dix : le monde inventé n'a que trois personnes qui attendent. Le compte est le même pour chaque ligne.
2. Nombre annoncé = lignes montrées : 3 = 3, à 1440 et à 390.
3. Clics pour voir qui attend : 1. Avant, il fallait ouvrir les fils un par un.
4. Images : `prets/bilder-A5-MITTEILUNGEN/lot14-nach-1440.png` et `lot14-nach-390.png`.
5. Ouvrir la liste, 24 fois : milieu 95 ms sans la clé, 99 ms avec.

Limite : l'app ne sait pas si un message demande une réponse. « Plan gesehen, passt. » compte jusqu'à une réponse.

Gardes rougies par mes lots 9, 11 et 13, nommées : `t36/e1-maplan`, `t36/e1-msgs`, `hint-err-warn-paie` (les espaces devant « ; » dans ZuschlagSaetze ; mon commit du lot 11 y est nommé, donc cette garde ne le regarde plus), `hint-fehler-paie`.
Encore rouges, pas à A5 : `hint-err-warn-paie` ⑥ (deux cas, AbwesenheitenView, 0bd05a4f61e, A3), `t36/e2-stammdaten` (six cas, à dire à A6), `n301-das-kreuz` ④ (StoppEmpfang.jsx, un portail de plus), `s97-zwei-haende` (supabase.js), `audit-g2/g2-app-quelle`.

## Lot 15 (92cac00b3b5), 67 sortes de cloches décrites, même clé `glocke:info_standard_1223`, éteinte
Avant : 23. En plus : Chat, Aushang, Aufgaben, Tausch, Fahrgemeinschaft, TÜV, Führerschein, Tankbeleg, Leistungsnachweis, Material, Unterkunft, Anwesenheit.
Corrigé en même temps : sous la clé, une Schicht retirée ou annulée se lisait comme une Schicht à faire (« Schicht morgen, 07:00–15:00 »). Elle dit maintenant « Du arbeitest nicht: … ».

Preuve du § 6 :
1. Dix cloches des vraies fabriques : **26 réponses sur 70** avant, **47 sur 70** après, carte ouverte. Choisies parmi les nouvelles sortes, pas tirées au hasard. « Bis wann », « Warum » et la suite manquent quand l'app ne les a pas.
2. Nombres, clics : rien n'a changé depuis le lot 13. Le Mitarbeiter lit « 4 Sachen warten auf dich », sa pastille dit 4.
3. Images : `lot15-1440.png`, `lot15-ma-390.png`.
4. Temps d'ouverture : pas mesuré à nouveau, la description vient d'une table en mémoire.
Reste : environ 120 sortes sans suite ni geste. Beaucoup informent seulement ; elles gardent « seit wann » et leur Frist.

## Lot 16 (4480312697e), Baustellen-Postfach, clé `ln:postfach_je_baustelle_1223`, éteinte
Carte « Erwartete Leistungsnachweise » : une ligne par Baustelle au lieu d'une par jour, la plus grande perte d'abord, et « Baustelle öffnen ». Ce qui est dans les temps tient en une ligne. Les règles et les nombres de P4 ne changent pas.

Preuve du § 6 :
1. Le monde inventé donne douze lignes avant (six visibles, « Alle zeigen (12) »), trois après. Une ligne en retard répondait à trois questions (Was, Wen, Seit wann), à quatre avec « Warum? » ; elle répond maintenant à six (en plus : la suite, écrite une fois en haut ; quoi faire ; la source, sous « Warum? »).
2. Tuile « 6 jetzt nachfassen » = 4 + 2 ; tuile « 6 im üblichen Zeitraum » = 6.
3. Ouvrir la Baustelle d'un LN qui manque : 1 clic. Avant, il fallait la chercher dans la liste.
4. Images : `lot16-vor-1440.png`, `lot16-nach-1440.png`, `lot16-nach-390.png`. La carte passe de 639 à 428 px de haut à 1440, de 836 à 701 à 390.
5. Ouvrir le Postfach, 14 fois : milieu 173 ms sans la clé, 168 avec.

Tests des lots 14 à 16 : 4 604 verts dans les 390 fichiers voisins, 6 840 dans les 386 qui balaient le code. Deux rouges venaient du lot 14 (`komm-12-hotfix-seiten`, `komm-12-online`), réparés.
Rouges qui ne viennent pas d'A5 : `lauf4/kontrollen` (a825d49a23c), `n91-euro` (bueroNachweisPdf, 7728699bedd), `referenzen20` (1608e4489b7), `maxalter-1219` (echtzeitKarte, 502db54cf6f), `netz-p6-paie-an` (nombre de migrations de Lohn). `r355` et `verw-c-sondes` demandent un build que ce banc n'a pas.

## Lot 17 (8fff6b90196), Team du Mitarbeiter, sans clé
Dix Abteilungen disaient toutes « Direkt an die Abteilung ». Chacune dit maintenant pour quoi lui écrire (« Lohn, Abrechnung, Vorschuss »). Affichage seulement ; les destinataires ne changent pas.
Vu à 390 dans l'app montée, aucun texte coupé : `lot17-ma-390.png`. Tests du Team, du Chat et de l'app du Mitarbeiter : 889 verts, un rouge déjà connu (`ma-krank-empfaenger`, pas à A5).

## Où en est A5
Tout est poussé, rien ne tourne. À faire par d'autres : RECETTE sur les cinq clés `glocke:ma_nachricht_buero_1223`, `glocke:erledigt_sieben_1223`, `glocke:info_standard_1223`, `komm:ohne_antwort_1223`, `ln:postfach_je_baustelle_1223` ; COORD2 pour la migration 20261223540000.
Pas fait : environ 120 sortes de cloches sans suite ni geste, et l'arrivée d'un vrai push sur un vrai téléphone.

## Suite, 15:50. Tête `c4/app-a5-mitteilungen-1223` @ d5b47cb9796, avec c4/app-entiere-suite-1223 @ 4032b698559 dedans
**Lot 18 (49c63c75548), Lohn, sans clé.** Signalé par MA-3, reproduit dans l'app montée : quand le serveur répond 500 aux lectures du plan seul, l'écran disait « Keine Auffälligkeiten — der Monat kann abgeschlossen werden. », 0,00 €, et l'export n'était pas verrouillé.
Maintenant : « Der Wochenplan dieses Monats ist nicht vollständig geladen … », puce « nicht geladen » ; export, Freigabe et Abschluss fermés jusqu'à la lecture. Plan lu : écran inchangé. Aucun calcul touché. Image `lot18-panne-1440.png`.
Le registre des semaines non lues est celui de MA-3 (`planUngelesen.js` et ses lignes de `planung.js` et `leseFehler.js`), repris tel quel de `c4/ma-sachen-1223b`. Pas essayé : une vraie clôture d'un mois passé pendant la panne.

**Lot 11 et la garde de paie (demande de COORD4).** La garde `hint-err-warn-paie` n'accepte plus ce commit par son seul nom : ses lignes doivent être, mot pour mot, celles de `lohn/__tests__/fixtures/a5-lot11-1223.diff.txt`.
Preuve qu'aucun montant ne bouge, `a5-lot11-paie-unveraendert-1223`, 4 verts :
- trois fichiers de logique touchés (`einheit.js`, `grundlageTeile.js`, `nachweis.js`), aucun moteur de calcul ;
- `einheit.js` d'avant et d'après, six cas inventés : même carte du mois, même somme ; en plus, l'argent de l'AZK et l'Ausgleich, déjà comptés dans le Brutto, voyagent avec leur nom ;
- `nachweis.js` d'avant et d'après, trois contrats inventés : mêmes heures, mêmes euros ; seul le mot « (Standard-Referenz) » remplace « (Vertrag) ».

**Lot 19 (f225f0ece09), R17, clé `komm:reiter_sichtbar_1223`, éteinte.** En plein écran au bureau, les six onglets de Kommunikation restent. WhatsApp, Durchführung, Abwesenheiten : deux clics au lieu de trois. Le plein écran automatique est une décision du Chef : gardé. Vu à 1440 et 1024 (`lot19-*`) ; à 390, rien ne change.

**À d'autres :**
- `dossier-audit-1219-lot2` : la ligne MaEinreichen est d'A2-TERRAIN (fd2eb1a30bb). Le rouge venait du lot « lecteur d'écran » (f141f9e30a0), nommé. Il reste `TeamFil.jsx`, dont le nombre de lignes a changé à la réunion du Mitarbeiter (a649d35658a) : à MA.
- `paie-octets` (Excel premium, deux cas) et `dossier-audit-3-1219` ③ (styles.js) sont rouges sur la tête commune sans mes lots.
- « Ich komme » retiré : le téléphone ne peut pas effacer la cloche du conducteur (403). Il faut une fonction du serveur : à SRV2.

## Lot 20 (0809139482a), les sortes de cloches restantes, même clé `glocke:info_standard_1223`, éteinte
183 sortes décrites au lieu de 67 : 131 disent un geste, 88 une suite, toutes la source. Texte affiché seulement ; aucun envoi, aucun destinataire, aucun droit ne change.
- Une même sorte a parfois plusieurs sens (Lohnabzug proposé, confirmé, refusé ; Panne ; Abweichung ; Lohn-Klärung). Le titre de la vraie cloche dit lequel. Un Lohnabzug déjà tranché ne dit donc plus rien « à décider ». Le banc vérifie que chaque titre attendu est bien celui que l'app écrit.
- Arbeitsunfall : le geste dépend du profil (Verwaltung, Einsatzleitung, QM, Fuhrpark).

Preuves :
1. Dix cloches des vraies fabriques : **34 réponses sur 70** avant, **54 sur 70** après, carte ouverte. Choisies parmi les nouvelles sortes, pas tirées au hasard ; « avant » est compté à la main dans le titre et le texte.
2. App montée, cloches inventées : bureau 1440 et 390, Mitarbeiter 390 (`lot20-*.png`). La carte s'ouvre avec le même clic qu'avant. L'ouverture n'a pas été chronométrée de nouveau : aucune lecture ajoutée.
3. notifications et audit : 1 013 verts. La grande série `src/__tests__` n'a pas pu finir (mémoire, puis limite de dix minutes) : pas de total. Huit rouges relancés avec et sans ce lot : les mêmes.

**Là où l'app n'a rien à ajouter, on s'arrête : 72 lignes du relevé.**
- Environ soixante informent seulement (« info » : wiederhergestellt, abgeschlossen, storniert, bezahlt …). Personne n'est attendu ; elles gardent « seit wann ».
- `dokument_unterschrieben_zurueck`, `ln_unterwegs_reexamen` : le texte de la cloche dit déjà le motif ou ce qui est joint ; l'app ne connaît pas de suite à y ajouter.
- `antrag_krank`, `beleg_fehlt`, `bestaetigung_offen`, `schicht_kritisch` : seulement dans les données de démonstration. `sonstiges` et `tausch` : sortes de demandes, pas de cloches. `zuweisung_status` : déjà décrite à part.

À décider, pas changé : un Arbeitsunfall sans Frist se range sous « Diese Woche ».

**Rouges de la tête commune, pas de mes lots** (verts à 8fff6b90196, rouges à 4032b698559 et à 236f10d83c9) : `gesten-und-lesungen` (Verbandbuch, « nicht nötig »), `k713-1215` ④, `entlasten-1215` ④ (App.jsx, complément AutomatikTor), `p72-d1-20` ④ (« window is not defined » dans un banc sans navigateur). Rouges aussi, origine pas cherchée : `gate-sweep` (3) et `seiten-abdeckung` (1).

## Où en est A5, fin de journée
Les trois points de COORD4 sont livrés : R17 (lot 19), la preuve de paie du lot 11 (lot 18), les cloches (lot 20). Rien ne tourne.
À d'autres : RECETTE sur les six clés `glocke:ma_nachricht_buero_1223`, `glocke:erledigt_sieben_1223`, `glocke:info_standard_1223`, `komm:ohne_antwort_1223`, `ln:postfach_je_baustelle_1223`, `komm:reiter_sichtbar_1223` ; COORD2 pour la migration 20261223540000 ; SRV2 pour « Ich komme » retiré (403).
Pas prouvé : l'arrivée d'un vrai push sur un vrai téléphone.

## Lot 21, Lohn pendant une panne du plan (réserve d'A6), sans clé
| Où | Branche et sha |
|---|---|
| Seul, sur la production 029389d24a4 | `c4/fix-lohn-plan-ungelesen-1223` @ 442dba39f98 (lots 18 et 21) |
| Avec tout A5, sur c4/app-gesamt-1223 | `c4/app-a5-mitteilungen-1223` @ e815eed82c8 |

Monde inventé, semaine 09.11-15.11 coupée sur les trois voies de lecture (`plan_wochen_lesen`, `plan_woche_lesen`, `app_state`) et retirée de la copie de l'appareil. App montée, 1440 :
| Situation | Production 029389d24a4 | Avec la correction |
|---|---|---|
| Novembre pas encore clos | le bouton de clôture marche : mois fermé à **9.696 € au lieu de 12.798 €** (essayé) | bouton fermé, 0 clôture écrite ; réseau revenu : 12.798 € seul en 7 s |
| Novembre clos, avec lignes figées | « hat sich seit dem Abschluss verändert … -3.102 € … neu abschließen » et « -23,31 % » : faux ; exports ouverts | « geschlossen » reste, « nicht vollständig geladen » en plus, plus aucun écart ; exports fermés |
| Décembre (la semaine manque dans un mois d'avant) | rien de dit | « Eine frühere Woche … ist nicht geladen » ; exports, Freigabe et Abschluss fermés |
| Octobre (la semaine vient après) | inchangé | inchangé |

Pourquoi un mois d'avant compte : le Brutto porte l'AZK et l'Ausgleich des mois passés. Banc : une semaine de septembre qui manque enlève 600 € à octobre. Le verrou ferme donc aussi quand, ce mois-là, le montant n'aurait pas bougé : l'app ne peut pas le savoir sans la semaine.
Si l'appareil a encore sa copie de la semaine, les montants restent justes et rien ne se ferme.
Aucun calcul touché. Plan lu en entier : mêmes textes et mêmes montants que la production (seul le compteur de la Lage différait, 8 contre 10).

Tests. Branche courte : Lohn et Abschluss 4 084 verts ; 453 fichiers qui lisent ces écrans, un rouge déjà sur la base (`b3-qualis-ungelesen-garde`). Branche A5 : 5 324 verts (Lohn, Abschluss, Dokumentation, cloches, planenSmart) ; 458 fichiers, deux rouges déjà sur c4/app-gesamt-1223 (`agenten-fix-a9-ronde8` K-1926, `ist-gilt-bestaetigt`).

## Lot 22 (732fb64d125), document envoyé dont la cloche ne part pas, sans clé
Sans client Supabase, `eigeneId` rend « rien ». Un document déposé dont la cloche tombe n'est plus une erreur : l'écran dit « Die Dokumentation ist abgelegt, aber ohne Meldung. Bitte noch einmal senden », le Verlauf garde le motif, et le second essai porte la même clé d'envoi. Il ne dit pas « gesendet » : le destinataire n'a rien reçu. `archivieren-kollision-vor-dem-depot` : tout vert, un cas de plus.
`kein-falsches-gruen-1219` : déjà vert sur c4/app-gesamt-1223, rien à changer.

## « Ich komme » retiré : pas de travail serveur
Essayé dans l'app montée, téléphone du passager :
- cloches en `tables`, comme en production : « kommt mit » part chez le conducteur, la cloche du retrait arrive, aucun 403 ;
- cloches en `kv`, l'ancien rangement qu'un banc prend par défaut : c'est là que tombe le 403 de `state:notifv2`.
Le signalement de MA-3 venait donc du réglage du banc. Rien à demander à SRV2 ; les lignes plus haut qui le disent sont dépassées.

## Lot 23, Lohn : une semaine d'un mois d'avant pose une question, elle ne ferme plus (relecture d'A6), sans clé
**Remplace le lot 21 pour les mois d'avant.** Une semaine abîmée ne se lit jamais : le verrou du lot 21 aurait fermé tous les mois suivants pour toujours.

| Où | sha |
|---|---|
| Branche courte sur la production 029389d24a4 | `c4/fix-lohn-plan-ungelesen-1223` @ 778e9377b99 |
| Avec tout A5, sur c4/app-gesamt-1223 @ 59649526113 | `c4/app-a5-mitteilungen-1223` @ eed4e85c664 |

| La semaine manque | Export, Freigabe, Abschluss |
|---|---|
| dans le mois lui-même | fermés, comme au lot 21 ; la phrase nomme la KW |
| dans un mois d'avant | une question qui nomme la KW ; « Abbrechen » ne fait rien, « Trotzdem weitermachen » continue et laisse une trace au Verlauf (geste, semaine, nom) |

Trouvé en route : « freigeben » pour tous les Mitarbeiter n'avait aucun verrou au lot 21. Il suit maintenant la même règle.
Reste : si la semaine abîmée est dans le mois lui-même, ce mois reste fermé jusqu'à sa réparation. C'est voulu.

Essayé dans l'app montée sur les deux branches, monde inventé, KW 42 abîmée, 1440 : octobre fermé et KW 42 nommée ; novembre avec la question pour l'export CSV (« Abbrechen » : aucun fichier ; oui : le fichier), la Freigabe de tous et l'Abschluss, clos après le oui. À 390, rien ne déborde. Traces relues dans `event_log` sur la branche courte. Images : `lot23-frage-1440.png`, `lot23-frueher-390.png`.

Tests. Branche courte : 7 448 verts, 4 rouges, dont 3 réparés ensuite et 1 déjà sur la base (`k1676` ②). Branche A5 : 7 278 verts, 5 rouges, les mêmes 5 sur c4/app-gesamt-1223 sans ce lot (`agenten-fix-a9-ronde8` K-1926, `ist-gilt-bestaetigt`, `audit-schirm-rendu` ⑨ à cause de `fuhrpark/FsEintragen1223`, `hint-err-warn-paie-chromium` ⑥ deux fois). La grande série entière n'a pas tourné.

## Lot 24 (23.12., soir) : Klare Sätze im Verlauf der Stadt
Fiche à part : `C4-KLARE-SAETZE.md`. App `c4/klare-saetze-h97b-1223` @ eea138c074e + `C4-KLARE-SAETZE.patch`. Sans clé, sans migration.

## Lot 25 (23.12., soir) : Personalkosten par Baustelle à partir de trois personnes payées
`c4/personalkosten-summe-1223` @ 41b987a5a55 (eed4e85c664 + app-gesamt-next @ 58c1b5c22db + le lot). Clé `planspiel:personalkosten_summe_1223`, **éteinte**. Migration `20261223540100` + son inverse, **pas posée**. Doc : `docs/schalter/planspiel-personalkosten-summe-1223.md`.
- App montée, monde inventé : Fuhrpark et Statistiker lisent « Personalkosten: nicht einzeln gezeigt » là où moins de trois personnes payées portent la somme ; avec trois personnes dans la photo (mises à la main pour l'essai), la somme de cette Baustelle entre et les autres restent fermées ; clé éteinte : comme avant. La Geschäftsführung : rien ne change. 1440 et 390.
- Tests : 14 951 verts et 22 rouges dans les fichiers touchés et voisins ; 21 de ces rouges sont les mêmes sans le lot, le 22e venait du lot et est corrigé.
- Après la clé, il faut qu'une personne qui en a le droit ouvre une fois la Rentabilität : d'ici là, tout reste fermé.

## Lot 26 · « Eskalation: Dokument läuft ab » dit qui et quel document
`c4/eskalation-dokument-1223` (base h97b 3e990376b56). Migration `20261223540200` + retour, **pas posée**, sans clé. Le texte commence par « {Person} · {Nachweis} — bis TT.MM.JJJJ. ». Seulement pour qui a l'écran Nachweise et le droit sur cette pièce ; médical : seulement avec le droit médical. Les autres gardent le texte d'hier, au caractère près. Le téléphone montre « Dokument-Hinweis ». Banc PGlite de bout en bout : 8 verts. Limite : un Nachweis non médical se lit aussi par `glocke_meldungen` pour les autres comptes du bureau, comme la cloche « Dokument läuft ab » d'aujourd'hui.

## Lot 23 sur la production h97b
`c4/fix-lohn-plan-ungelesen-h97b-1223` @ 2928c45179b, base 3e990376b56. h97b porte déjà les deux premiers commits (réunis par MA-3) : il manquait **un seul commit**. Conflits : trois endroits de `LohnBereich.jsx`, un de `PruefassistentPanel.jsx` ; les deux côtés gardés. Aucun fichier de calcul touché, aucune clé, aucune migration.
- App montée, monde inventé, plan lu en entier : septembre à décembre, puis novembre clos et décembre après : tout le texte de l'écran et le fichier CSV de chaque mois **identiques à l'octet** à h97b (57 114 octets). La photo du mois clos est la même ; seuls l'heure et le numéro de la trace changent. DATEV : même question des deux côtés, pas de fichier comparé.
- KW 42 abîmée. h97b : novembre fermé (export, Freigabe, Abschluss). Avec la correction : octobre reste fermé et nomme KW 42 ; novembre pose la question ; « Abbrechen » : aucun fichier ; oui : le fichier, l'Abschluss passe, la trace est dans `event_log` (geste, semaine). 390 : rien ne déborde.
- Tests : Lohn et Abschluss 4 106 verts ; 288 fichiers qui lisent ces écrans : 4 358 verts, 3 rouges, les mêmes sur h97b seule (`agenten-fix-a9-ronde8` K-1926, `hint-err-warn-paie-chromium` ⑥ deux fois).

Klare Sätze : tête `c4/klare-saetze-h97b-1223` @ 0a140bc6686 (une Baustelle posée à la fin de la semaine ne change pas le rang : le nom reste).
