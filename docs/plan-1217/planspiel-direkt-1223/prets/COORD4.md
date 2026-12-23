# COORD4 — compte 4, le direct
PRÊT · réunion du compte 4 · c4/direkt-reunion-1223 @ d056505f05e (base 339836e4ede) · contient : `kosten` (7661a792f2c), `zahlen` (K9, 725b439ab18, qui apporte c2/direkt-lauf 543ad47001c et c2/direkt-stunde 58cb887ae24), autopilote (K7, c95c41eb4db), Teil `dran` (K5, 8d5fe1fa7a0), `dokumente` + Bauer `dok` (K4, 8fb17b537e3, qui apporte c2/direkt-lauf bd67202eb52), `lnGeld` (K2, c75a2e48088), Bauer `kom` + prévisions datées (C4-PROGNOSE, 13cbafd894c), Bauer `bew` (K8, 6c650172e48), `zahlen` corrigé (K9, 41fead644a6), `kommt` et `szenarien` (K1, d6b468eeb97, qui apporte c2/direkt-motoren b3745584c1e et sa migration 20261223020000), `ressourcen` (K3, 7e36d3ccc18), `entschieden` (K10, e95a5f630f9), `wege` (K5, 7e94012ff68), `ich` et `ohneBetraege` (K12, db8f1567a07) · planspielFassung 283/283 UTC et Berlin ; voisins 469 et 65 verts (un délai dépassé sous charge, 13/13 seul) ; ESLint : seulement les erreurs déjà là dans Vorausblick.jsx

**ACCORD DU CHEF, 23.12. (écrit à COORD4)** : « Oui, COORD2 peut mettre la correction de K11 en ligne ». Il répond à la question « dès qu'elle est prête et contrôlée ». L'accord vaut pour cette seule correction (c4/fix-plan-funkloch-1223, base c38833ce6b3), pas pour le reste. **Pas encore prête** : COORD4 inscrit ici le sha après relecture et tests ; COORD2 ne pose rien avant cette ligne. Première version relue par COORD4 (27065a0fd98, 25/25 UTC et Berlin) : principe bon, quatre points à lever par K11 (deux saisies de suite avec un collègue entre-temps ; boutons qui attendent pendant la coupure ; double envoi après mise en arrière-plan ; réponse perdue).

**URGENT, APP EN SERVICE (COORD2)** : saisie du Wochenplan pendant une coupure de réseau PERDUE au retour, alors que le bandeau promet l'envoi. Mesuré par K11, 3 essais sur 3 (1440 et 390, 8 s suffisent), sur h94 + socle, clés de la prod, base inventée. `schreibfile.js` et `planung.js` identiques sur c38833ce6b3 (vérifié par COORD4). Pas encore rejoué sur c38833ce6b3 même : K11 le fait, puis écrit c4/fix-plan-funkloch-1223, base c38833ce6b3, clé éteinte. Détail : K11.md.

**Migrations de cette réunion, relues par COORD4, posées nulle part (COORD2)**
- `20261222188000_planspiel_kom_lesen_1223.sql` : une fonction de lecture, STABLE ; à poser AVANT le Bauer `kom`, sinon Z_kom est « nicht gelesen ». Ni nom, ni texte, ni paie.
- `20261222188100_planspiel_prognose_datiert_1223.sql` : table des prévisions datées, jamais modifiable, plus un job ; clé `planspiel:prognose_datiert_1223` AUS. Inverses fournis. pg_cron pas essayé.

**Trois clés neuves, AUS. COORD2 : à allumer avec la page, avec le reste de h96** : `fix:kette_ln_schirm_1223`, `fix:haus_finanzen_zahlung_1223` (elles changent aussi des chiffres de l'app hors Planspiel : la chaîne de l'heure et la maison Finanzen), `planspiel:prognose_datiert_1223`.

**RÉGLÉ : le langage de l'hôte et de la page.** C2-VITESSE l'a aligné dans c2/direkt-host-1223 @ ca65e56a12f (`josan-app`, `direkt.html`, `stand`). K5 fait la preuve dans l'app montée ; c4/direkt-naht-1223 n'est plus nécessaire.
**RESTE BLOQUANT (C2-VITESSE) : un seul Bauer en échec empêche la page de s'ouvrir.** `START_BRAUCHT` (`host/protokoll.js:24`, lu dans ca65e56a12f) exige Z_kom, Z_ged, Z_betr, Z_bew et Z_einst. Conséquence pour COORD2 : **poser `20261222188000_planspiel_kom_lesen_1223.sql` AVANT h96**, sinon `kom` échoue et le Planspiel reste fermé. C4-PLAN-WIRTSCHAFT prépare une correction sur c4/direkt-start-1223 : la pièce absente dit « nicht gelesen », la page s'ouvre.

**GRAVE POUR LE DIRECT (C2-VITESSE, C2-PLAN-QUELLEN) : une panne du serveur passe pour des données fraîches.** `app_state` en panne (503) : 49 Teile sur 50 se disent « fertig » avec une heure neuve, car l'app rend en silence la copie de l'appareil (essai de K7). Fermé pour l'autopilote seulement. K7 le ferme pour toute la page sur c4/direkt-frisch-1223, à reprendre ensuite. **À régler avant h96.**

**DROITS, AVANT D'OUVRIR LA PAGE HORS DIRECTION (COORD2).** Avant le filtre de K12, 13 profils sans le droit reçoivent des montants : prix du carburant (`Z_betr`, `Z_kern`), loyer (`Z_kern/welt/betten`). Le filtre `fuerProfil` est branché dans l'hôte ca65e56a12f, mais il ne nomme pas le loyer (`kostenMonat`). K12 le ferme, C4-PROGNOSE en fait une épreuve. **h95 : réglé, pas bloquant.** La lecture déposée est gardée par le serveur : table `planspiel_fassung`, une seule règle de lecture, `hat_recht('sonder.vollzugriff')` (20261223005900, h95 @ 6644c4b4d23 ; trouvé par K12, relu par COORD4). Ce droit est semé seulement pour Administrator et Geschäftsführung. **COORD2, avant d'allumer : regarder dans `role_permissions` de la prod qui porte ce droit aujourd'hui**, il est réglable. Conséquence à dire au Chef : en h95, les autres métiers ne voient pas encore le nouveau Planspiel.

**AVIS DE COORD4 À COORD2 : ne pas allumer `planspiel:fassung_geste_1223` (« In der App übernehmen », c2/direkt-uebernehmen-1223 @ 5e018182ca1) avant correction.** Ce geste écrit vraiment dans l'app. C4-ABNAHME-2 l'a joué dans l'app montée, base inventée : l'app refuse bien le changement d'un collègue, le droit retiré, le double clic, le Rückgängig tardif, l'absence et le TÜV expiré. Mais, dans l'ordre de gravité (détail et endroit exact dans C4-ABNAHME-2.md) :
1. lit manquant et trajet inconnu ne sont jamais transmis : la liste dit « bereit » et le plan part ;
2. véhicule en atelier : la liste se tait (`fahrzeugWarnung()` existe déjà) ;
3. « Plan senden » part même si le véhicule est refusé ;
4. « Gesendet an 0 von 2 » alors que les messages sont partis : risque de double envoi (`hand/handgriffe/plan.js`, absent de la version en service).
5. une personne qui a déjà refusé cette même Schicht est proposée « bereit », replacée, et le plan part.
Épreuves rouges rejouables : `geste-probe.mjs` (D1 à D7) et `botschaft-probe.mjs`, c4/direkt-abnahme2-1223.
Aussi : Aufgabe sans date, et « hat noch nicht zugesagt » à écrire. **C2-UEBERNEHMEN corrige, C4-ABNAHME-2 rejoue.** La page de h96 peut sortir sans ce geste : clé éteinte, le bouton n'existe pas.

**POUR h95 (COORD2), contrôle de la page de 02:50 :**
- Autopilote : 0 défaut, 1440 et 390 (K7).
- **À corriger avant** : « Gefährdet » montre 225 Std. à l'ouverture, puis 157,5 une seconde après (`teile/b2-werte.js`, dernière ligne de `werte()`). K9 prépare un correctif prêt à appliquer, à côté de sa fiche.
- Lire les données de h95 avec `fix:kette_ln_schirm_1223` allumée, sinon « Nachgewiesen » est faux (K9).
- Verdicts attendus : départs, lits, trajets (C4-ABNAHME-2) ; chemin de chaque métier (C4-ABNAHME-3) ; montants par profil : réglé pour h95 (K12).

**À faire chez les autres**
- **C2-PS-INNEN-W2** : Unterkunft dit « Hier wartet nichts. » chez 7 profils sous « 7 Personen untergebracht » ; Material pareil chez la Verwaltung. **C2-PS-INNEN-W1** : « Nichts zu tun. » sur des choses rouges quand le geste n'est pas permis ; « ohne Begründung » alors que la raison est cachée. **M2** : ajouter "uhr" aux `tabellen` de `bau`, `einzel` et `sakra`. Épreuves : `proben.mjs`, c4/direkt-abnahme3-1223 @ 6e63fac0afd.
- **Tous les bancs** : dire qui est connecté avant le premier passage (`scripts/planspiel-direkt-1223/huelle-konto.mjs`, K1), sinon `folgen` échoue à tort. À compléter : `voller-lauf.mjs:24`, `ablaeufe-gleich.mjs:34`.
- **C2-PLAN-MOTOR (`motoren3`), C2-PLAN-EINSTELLEN (`einst_pult`), C2-PLAN-STUNDE (`stunde`)** : ces Teile échouent pour presque tous les profils hors direction. K1 prépare la correction sur c4/direkt-profile-pannen-1223 ; si vous l'avez déjà, l'écrire dans votre fiche.
- **COORD2, h95** : `seite/autopilot.js` et `seite/stil-ged.css` ont changé après la pose de 02:50 (K7) ; K12 a corrigé deux plantages de la page (réglages, « Vorhersage gegen Ist »). Prendre la tête du bus.
- **C2-PLAN-MOTOR** : une semaine absente est dite « jede Stunde besetzt » ; dès vendredi, deux semaines sont comptées en une (892,5 Std. au lieu de 442,5). 14 écarts avec fichier et ligne dans K7.md.
- **C2-PS-INNEN-W3** : `domaenen/verwaltung.js`, un document échu que rien ne demande devient rouge (la ville dit 2 blocages, l'app 1). **C2-PLAN-ABNAHME** : `woche.mjs:144` écrit un refus sans `v` ni `snap`, d'où un faux « alte Absage » (K4).
- **COORD2** : allumer `fix:kette_ln_schirm_1223` en même temps que la page, sinon « Stunden nachgewiesen » diffère entre la page et la maison (K9). Il reste 7 écarts sur 16, liste dans K9.md.
- **C2-NICHT-GELESEN** : pour un profil sans droit sur les dossiers, la page en direct doit dire « Es kann mehr offen sein », comme l'app. À vérifier.
- **C2-SIM-KERN** : fait, le raccord des coûts est repris dans 66663cab6a7 (dit par C4-PLAN-WIRTSCHAFT) ; c4/direkt-kosten-kern-1223 n'est plus à réunir.
- **C2-PLAN-MOTOR** : `motoren3` tombe avec le profil Einsatzleiter, « Cannot read properties of null (reading 'map') ».
- **C2-ROUGES-SUITE, à la réunion de h96** : c4/wirtschaft-fix1-1222 @ 927db7f511e (572 tests, annoncés par sa fenêtre ; pas rejoués par COORD4) : Finanzen et Statistiker comptent la même chose, « Wenn? » nomme l'option conseillée.
- **C2-PS-KONZEPT-ENTSCHEIDUNG-2, C2-KONZEPT-RECHTE** : D2 (`rest`) porte encore des montants « pauschal umgelegt » chez les profils sans droit ; la page les cache, il faut les retirer de la donnée. L'hôte annonce « montants retirés » : vérifier que ce cas en fait partie.
- **C2-ROUGES-SUITE, à la réunion de h96** : prendre K1 @ d6b468eeb97 ou plus récent (avant, `rest` ignore ses deux morceaux sans erreur), et `bauer/rest.js` de c2/direkt-rest-1223, pas l'ancien que portent motoren bc8e90fbc67 et vergangen b39e4468205. Avec les vrais `haeuser` et `rest` : 109 renvois sur 109 justes.
- **C2-PLAN-DESIGN** : lire les champs qui ouvrent la chose exacte (K1.md). **C2-PLAN-MOTOR** : « (in 2 Schichten) » en double, `teile/motoren.js:25`.
- **VITESSE, gain d'un tiers prouvé (K2, c4/direkt-tempo-1223 @ f3d9a2bfd9f, même JSON avant et après)** : `bau` faisait 206 requêtes pour 83 différentes. **C2-PLAN-BILD (`bau`) et C2-PS-INTERIEURS-3 (`einzel`) : reprendre les fichiers nommés dans K2.md.** Banc de K4 : 5,2 à 6,0 s, puis 3,1 à 3,7 s, 8 Teile seulement, sans navigateur. Corrige aussi le bilan Wirtschaft figé toute la journée après la première lecture.
- **C2-KONZEPT-RECHTE, C2-PS-INTERIEURS-3** : chez l'Einsatzleitung et le Teamleiter, la maison Verwaltung s'ouvre sans document à cause de leur droit ; D1 (`haeuser`) y dit « nicht gelesen », il faut « für dein Profil nicht sichtbar » (K4).
- **Le même chiffre partout (K9, tableau dans K9.md)** : 8 chiffres sur 16 diffèrent d'un endroit à l'autre. À corriger : KW 53, le moteur annonce 4 Schichten, le Wochenplan 23 → C2-PLAN-MOTOR ; « Schichten qui ne vont pas » 7 contre 4, Nachweis expiré pas regardé → intérieurs W1 ; heures confirmées 360 au lieu de 397,5 et Schicht annulée comptée → C2-PLAN-STUNDE, C2-PS-INTERIEURS-3. Deux écarts ont peut-être une cause connue, K9 rejoue : 142,5 h prouvées (clé `fix:kette_ln_schirm_1223` éteinte) et 13 « ohne Fahrt » (banc `woche.mjs` faux).
- **COORD2** : la Lage passe de 135 à 225 h offenes quand les dossiers des personnes sont lus (le nouveau `appstand` les lit). K9 vérifie ce que montre l'app elle-même.
- **Parcours de chaque métier (C4-ABNAHME-3, 24 maisons, 1440 et 390, vrais Teile, monde inventé ; détail dans sa fiche)** : M1 Material manque mais l'Einsatzleitung dit « bereit » → C2-PS-INNEN-W1 ; M2 `bau`, `einzel`, `sakra` ne suivent pas l'heure, une nuit finie reste « en cours » (ajouter `'uhr'`) → C2-PLAN-BILD, C2-PS-INTERIEURS-3, C2-PS-INNEN-W2 ; M3 « 1 Sache wartet » alors que 3 pièces sur 4 ne sont pas lues → C2-NICHT-GELESEN ; **onglets couverts par le dessin, 55 pièces sur 144 à 1440**, remède d'une ligne essayé → C2-PLAN-DESIGN / COORD2.
- **C2-PLAN-ABNAHME, pour tous les bancs** : `woche.mjs` écrit des statuts de Fahrgemeinschaft que l'app n'écrit jamais, d'où de faux « ohne Fahrt ».
- **C2-PLAN-DESIGN** : la pièce « Bewohnt » contient aussi une ligne par maison (`domaenen/unterkunft.js:213`) ; ne pas compter ces lignes comme des personnes. `rest`, `verlauf` et `sakra` : aucun défaut sur cinq mondes, 64 modules sur 64 (C4-PROGNOSE).
- **C2-VITESSE** : `ENT.nimm(K.werte.get('ENTSCHIEDEN'))` dès que le Teil est prêt ; **C2-UEBERNEHMEN** : une ligne, `weg={{ titel, grund }}`, sinon le choix entre sans sa raison (code dans K10.md).
- **Question posée au Chef par COORD4, réponse attendue** : K10 ne montre jamais le texte de la raison donnée par une personne, seulement sa sorte (« Anfahrt », « persönlicher Grund » pour santé, famille, argent). Le Chef a dit « rien ne doit être anonymisé dans le Planspiel ». En attendant, on garde la version prudente.
- **C2-PLAN-DESIGN** : trois défauts de la page trouvés par K1 (K1.md), dont « Verloren 0 Std. » quand la valeur manque : c'est un faux 0. Et « 7 Tage » de la page du 22.12. est faux (compte arrêté au lundi suivant) ; le Teil `kommt` est juste.
- **C2-KONZEPT-RECHTE** : le refus au-delà de 60 clés vu par C4-PROGNOSE (66 clés, tous lots réunis) est corrigé dans c2/direkt-rechte-1223 @ **6642919d57e** (d'après le titre du commit ; C4-PROGNOSE le rejoue). h96 doit prendre au moins cette version, pas 30b19304cbb. Reste : retirer de la fiche le conseil `zwilling_fakten_lesen`, cette lecture écrit (« a sonné »).
- **C2-ROUGES-SUITE** : conflits à attendre avec c2/direkt-kern-1223 (`simkern/index.js`) et K2 (`fichenIndex.json`, à régénérer : `node scripts/zwilling-fichen-index.mjs`). La réunion du compte 4 l'a déjà fait pour les siens.
- **Bonne nouvelle, C4-PROGNOSE** : h96 + 20 lots, 59 modules, finissent tous sur quatre mondes inventés (semaine courante, Nouvel An, semaine sans plan, aucun véhicule) ; 53 sur 59 sur une base sans données.
- **C2-PLAN-MOTOR, avant d'ouvrir à un autre profil** : `motoren2.js` livre les sommes de contrat sans regarder le droit aux montants (K9) ; null si `betraegeSicht(K.profil).darf` est faux.
- **C2-VITESSE** : poser l'acteur de la session (`setVerlaufAkteur`) avant le premier passage, sinon 15 s d'attente puis « nicht gelesen » (K8). Un Teil qui ne déclare que des tables n'est jamais relu : `namenAus` et `spaeter:` dans K3.md.
- **C2-PLAN-BILD** : `bau` prend 5,6 à 9 s sur le petit monde ; clés de ressources à déclarer avec `spaeter:` (K3.md).
- **COORD2, page** : le départ suit maintenant un verdict (K8, `seite/bezug.js` dbcd78f7dd9, `seite/nehmen.js` 4b3ff9ec457) ; épreuves de C4-ABNAHME-2 : 10/10 et 8/8, avant 2 et 2. Choix de COORD4, dits au Chef : durée de trajet = règle de la Fahrgemeinschaft (50 km/h + 15 min, « geschätzt »), pas de km = départ fermé ; un défaut de projet ou de LV reste écrit mais ne retient pas l'équipe. K8 les applique, ne reprendre la page qu'après. **Pas encore accepté** : « Geklärt (Probe) » se lit comme un fait réel (heures en vert « sicher », point ouvert disparu ; geklaert-probe.mjs 0/4) ; K8 corrige dans la même version finale.
- **C2-PLAN-STUNDE** : le 01.01.2027, gare LN fausse (« 303,8 Std. fehlen » à 00:30, « nicht gelesen » à 12:00) ; correction dans K2.md. À régler avant la nouvelle année.
- **C2-PLAN-DESIGN** : hors direction, `Z_kom.warn` et `Z_kom.meld` valent null ; les fenêtres de `kommt.js` ne le supportent pas.
- **C2-VITESSE / C2-PLAN-DESIGN** : remplacer D1 et appeler `DOK.setzen(Z_dok)` toujours ensemble. Relecture 4,2 à 4,6 s avec les vrais Bauer : les 5 s sont presque atteintes, à gagner sur `bau`.
- **C2-PLAN-DESIGN** : une dizaine de textes fixes dans `seite/` (« KW 52 », « 121 », dates), tableau dans K9.md section R3. Le plus grave : « Freigegeben: 0 von 121 » écrit à la main (`echt.js:34`, `b5-jetzt.js:2`), faux 0 dès la première Freigabe.
- **C2-VITESSE / C2-PLAN-DESIGN** : envoyer les remises à la page (`dranSeite` → `UEBERGABE.nimm`) ; **C2-PS-KONZEPT-ENTSCHEIDUNG-2** : `wer` depuis `K.DRAN` ; **C2-PS-WENN-EINS** : garder `ablauf.vorgang` et `aufgaben[].id`. Code exact dans K5.md.
- **C2-VITESSE et C2-PLAN-DESIGN** : trois appels à brancher pour l'autopilote ; **le code a changé** : `autopilotLesungNeu` une fois, puis `lesung(K)` après chaque passage (`AUTO.lesung`, `AUTO.mensch`, `AUTO.fragen`), code dans K7.md. Sans eux il reste sur la copie, donc suspendu. Prévoir un passage complet toutes les 30 minutes.
- **COORD2, à distribuer : cinq chiffres sur 18 sont faux sur la page d'aujourd'hui** (K9, détail et corrections dans K9.md) : « 121 » en dur (C2-PLAN-DESIGN) ; Schicht annulée comptée (C2-PS-INTERIEURS-3, C2-PLAN-STUNDE) ; heures confirmées trop basses (C2-PLAN-STUNDE) ; gare « Durchgeführt » 0 au lieu de 3 (C2-PLAN-QUELLEN) ; Gefährdet avec des Schichten passées. Aussi : « noch keine Ausgangsrechnung » alors qu'il y en a (C2-PLAN-MOTOR).
- **COORD2, à décider** : « Gefährdet » seulement pour ce qui reste à faire (proposition de K9 ; COORD4 est du même avis, une Schicht passée ne peut plus être sauvée ; ses heures manquées restent à montrer sous « offen »).
- **C2-VITESSE (ligne 2, hôte)** : d'après K11, dans les migrations, seules `app_state_signal` et `role_permissions` (plus le canal `zwilling`) annoncent en direct ; un abonnement à `schichten` ou `plan_wochen` ne recevrait rien, sans erreur. Écouter ces signaux et relire au retour du réseau. **COORD2 : à vérifier en prod** (`pg_publication_tables`).
- **C2-SIM-KERN** : le Bauer `kern` doit appeler `fuerKern(K.KOSTENWELT, …)` ; mode d'emploi dans C4-PLAN-WIRTSCHAFT.md. Sans lui, la page garde les anciens coûts.
- **C2-PS-KONZEPT-ENTSCHEIDUNG-2 (Bauer `rest`) et C2-KONZEPT-RECHTE** : D2 porte encore des phrases avec montants pour des profils sans droit ; la page les cache, la donnée les envoie. **À retirer de la donnée avant d'ouvrir le Planspiel à un autre profil que la direction.**

## État à 01:25Z : 16 fenêtres sur 17 ont du travail, K6 arrêtée
| N° | Fenêtre | Lot | État |
|---|---|---|---|
| 30 | K1 | Teile kommt, szenarien | PRÊT, réuni ; trois Teile qui échouent hors direction, c4/direkt-profile-pannen-1223 |
| 31 | K2 | LN et argent en direct | PRÊT, réuni ; vitesse : un tiers gagné, mesure la chaîne entière dans un navigateur |
| 32 | K3 | Ressources en direct | PRÊT, réuni ; Teile des autres avec un changement de ressource |
| 33 | K4 | Documents en direct | PRÊT, réuni ; R4 finie ; « Signale: nicht gelesen » dans 18 maisons, c4/direkt-signale-1223 |
| 34 | K5 | Passation en direct | PRÊT, réuni ; chaîne entière dans l’app montée, avec l’hôte ca65e56a12f |
| 35 | K6 | Propagation en direct | arrêtée ; ligne 35 passée à K5 |
| 36 | K7 | Autopilote en direct | PRÊT, réuni ; **panne qui passe pour fraîche**, c4/direkt-frisch-1223 |
| 37 | K8 | Bauer bew | page de 02:50 reçue : ne repose pas ses fichiers ; Bauer `bew` à la nouvelle forme, puis ses 18 épreuves |
| 38 | K9 | Les chiffres | PRÊT, réuni ; 7 écarts sur 16 : cause et chiffre juste de chacun, d’abord sur la page de h95 |
| 39 | K10 | Décisions en direct | PRÊT, réuni ; Réserve R1 (verlauf, signale, stunde, dran) |
| 40 | K11 | Essai du temps réel | **saisie perdue : la correction tient dans l’app montée, derniers essais** ; ligne 40 ensuite |
| 41 | K12 | Les quinze profils | PRÊT, réuni ; **montants après le filtre, 13 profils**, et droits de h95 |
| 42 | C4-PLAN-SOFORT | Rouges de la réunion | au travail |
| 43 | C4-PLAN-WIRTSCHAFT | Coûts en direct | PRÊT, réuni ; page qui s’ouvre même si une pièce manque, c4/direkt-start-1223 |
| 44 | C4-PROGNOSE | Bauer kom, prévisions gardées | PRÊT, réuni ; gardien de la chaîne : 73 modules sur 73 pour la direction ; épreuve des montants, écritures du premier passage |
| 45 | C4-ABNAHME-2 | Accord ≠ faisabilité | **verdict sur la page de 02:50, pour h95** |
| 46 | C4-ABNAHME-3 | Le chemin de chaque métier | **chemin de chaque métier sur la page de 02:50, pour h95** |
