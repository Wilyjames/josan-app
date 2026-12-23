**PRÊT, clé éteinte, attend l'accord du Chef pour l'allumer · c4/controlling-jahreslohn-h96d-1223 @ bf2f1650248** (un commit sur la tête h96d de COORD2, 3ad4ba9ac80 ; 2 878 tests verts, UTC et Berlin ; remplace c4/fix-controlling-jahreslohn-1223) · Controlling, « Wirtschaftlichkeit » : « Gewinn gemessen » compte le travail déposé. Touche le Statistiker et le Projektmanager, qui n'ont pas les tarifs ; la direction voyait déjà juste. Clé `fix:controlling_jahreslohn_1223`. Une seule règle, `mitSummeOhneTag` dans geldZwilling.js.

**À POSER avec h96c · c4/h96c-statistiker-summe-1223 @ e317a0d7ed0** : UN commit, avance simple sur c8df5beecde (qui contient déjà le lot e7dc6ba6085). Le total du Statistiker compte la somme déposée par année. 1 585 tests ciblés verts, UTC et Berlin. Les deux branches ci-dessous ne servent plus.

**PRÊT pour h96c · c4/h96c-wirtschaft-1223 @ 3e8b3f59d59** : deux commits sur 95cbba9b7a7 (h96b en production), rien dans `public/`, aucune migration. 3 482 tests verts, aucun rouge, UTC et Berlin. Le même commit sur la tête du compte 4 (3cdc8eec0af) : c4/h96b-wirtschaft-1223 @ 7146610207c (e7dc6ba6085 + une correction), suite plus large, jouée sur e7dc6ba6085, 4 242 sur 4 242, UTC et Berlin. N'en prendre qu'un. ESLint : les six erreurs de `WennEinsOptionen1222.jsx` sont déjà dans la tête. Remplace c4/h96-wirtschaft-1223, c4/wenn-frisch-h96-1223 et c4/wirtschaft-frisch-1223.
- **Sans clé, change dès la pose** : Finanzen et Statistiker comptent les mêmes Baustellen, « Ergebnis (n von m) », la période à côté de chaque montant, la phrase de « Wenn? » qui nomme l'option.
- **Avec la clé `planspiel:wenn_geld_frisch_1223`, éteinte** : « Wenn? » relit ses coûts. Attend l'accord du Chef pour l'allumer. Fiche et Rückweg : `docs/schalter/planspiel-wenn-geld-frisch-1223.md`.
- Choix aux deux conflits : le résultat d'une Baustelle suit l'écran « Rentabilität », année en cours (C2-PS-INNEN-W3) ; sans Rechnung, « Rechnung fehlt » ; mes noms sous le nombre et ma période sont gardés.
- **Essayé dans l'app montée, avant et après, 1440 et 390** (23.12., clés de production h96, base inventée, 6 Baustellen dont 3 en perte) :
  - page en direct (celle de la direction) : seule différence, l'année derrière le montant, « Defizit bestätigt: −801,99 € (2026) ». Mêmes maisons, mêmes nombres ;
  - ancienne ville, Finanzen : « 0 bestätigt » → « 3 bestätigt », avec les noms ; les trois mêmes dans Finanzen, Statistiker et « Defizite » ;
  - ancienne ville, Statistiker : « Gewinn gemessen 8.081 € » → « Ergebnis (5 von 6) 3.351 € ». Avant, la somme déposée par année n'était pas comptée. Corrigé ici dans le module du Planspiel ;
  - « Wenn? » : la phrase nomme l'option ; clé allumée, un nouveau prix arrive seul en 23 à 25 s et à la réouverture ; clé éteinte, rien ne bouge ;
  - Einsatzleiter : mêmes textes avant et après, aucun montant ; 0 erreur, aucun débordement.
- **En production, rien de « Wenn? » n'est visible** : `planspiel:wenn_eins_1222` et `wenn_eins_optionen_1222` ne sont pas dans CLES-PROD-1223-H96.tsv, et la direction voit la page en direct, sans « Wenn? ». Allumer `wenn_geld_frisch_1223` seule ne changerait rien.
- **« Ergebnis (n von m) » n'apparaît que si `planspiel:plan_konzept_1222` est allumée** ; elle n'est pas dans la même liste.
- **Le même oubli dans l'app** : corrigé derrière une clé éteinte, voir en haut.

**PAGE : celle de COORD2 est en production (95cbba9b7a7).** `faelle-ungelesen` rejoué dessus : tout vert à 1440 et 390, plus de faux 0 aux gares. Reste à bâtir pour h96c : `prets/K3-bruecke-seite.patch` (s'applique sur 7c04852ab9a) et L3 de K7, déjà dans `seite/`. Ma page c4/direkt-seite-h96b-1223 @ b79d891ba49 ne sert plus : mêmes patchs (K5, C4-ABNAHME-3), la sienne a davantage. Ne pas poser non plus c4/direkt-seite-h96-1223 ni c4/direkt-faelle-h96-1223.
Mesuré sur la mienne : pruefen-direkt 223/223, gestes 28/28, h95-probe 48/48, `faelle-ungelesen` vert, 1440 et 390 ; app montée : `gruen` A 22/24, B, C, D 0/24 ; `kette` tout vert sauf « serveur revenu après 70 s » : 4 à 6 Teile restent « nicht gelesen » (K5 cherche).
**Épreuve à lire avec soin** : `pruefen-direkt`, « Alter der Daten ist echt » et « dran und Alter nach dem Tausch » peuvent rougir sur une machine chargée. La page attend 5 s le message de l'autopilote ; s'il arrive après, elle prend l'heure de la lecture. Seul, vert à chaque fois.
**`host-bank.mjs`** attend encore « Administrator sans montants » : la règle a changé, ses deux rouges pour master sont faux.

PRÊT, attend l'accord du Chef · « Wenn? » ne garde plus son bilan toute la journée · c4/wirtschaft-frisch-1223 @ 808d9a8a658 (partie de c4/wirtschaft-fix1-1222) · clé `planspiel:wenn_geld_frisch_1223` AUS

## « Wenn? » relit ses coûts (l'app d'aujourd'hui, ordre de COORD4 du 23.12.)
Avec la clé : relu à l'ouverture de « Wenn? » ; puis, écran ouvert, quand une donnée utilisée change (ici ou sur un autre poste), après 2 s de calme et au plus toutes les 30 s ; jamais à cause d'un clic. Seule la partie touchée est relue. Aucun canal neuf. Onglet caché : au retour. Temps réel coupé : toutes les 5 minutes.
Si un prix change pendant qu'on regarde, « empfohlen » se déplace mais la personne affichée reste : « Übernehmen » ne change pas de personne en silence.
Clé AUS : la lecture d'hier, vérifié dans le vrai écran.
Tests : 186 verts (UTC et Berlin) sur « Wenn? » et la Wirtschaft, dont l'écran dans Chromium ; suite du Planspiel 1550 verts. Un fichier rouge, `ecrans-172-1217.test.jsx` : il importe deux fois `ohneReiterEmoji`, déjà ainsi dans la base, pas touché.
Limites : les tables Kraftstoff et les sommes calculées par le serveur ne sonnent pas, elles sont relues à l'ouverture suivante. Pas essayé dans l'app entière montée, seulement l'écran seul.
**Pour la réunion** : sur reprise/c2-h96-direkt-1223, ce commit passe seul, sauf deux fichiers générés à refaire (`node scripts/zwilling-fichen-index.mjs`, `node scripts/messung-schalter-manifest.mjs`). Mais c4/wirtschaft-fix1-1222 n'y est pas, et il y a deux conflits : `Mehrkosten.jsx` et `domaenen/finanzen.js` (C2-PS-INNEN-W3).

PRÊT · une pièce absente ne ferme plus la page · hôte : c4/direkt-start-1223 @ 30594120e5e (partie de ca65e56a12f, à prendre par C2-VITESSE) · page : bbd69afa47f sur ce bus

## Une pièce manque (ordre de COORD4, 23.12. 01:55Z)
**La page de 02:50, pièces retirées une par une.** Elle s'ouvrait et se parcourait sans kom, ged, betr, bew, einst (et sans dok, vorab, daten, gesten, woche). Sans `profil` elle plantait. Elle mentait à trois endroits : sans ged « 0 Antworten, 0 Absagen » ; sans einst « 1.095 Einstellungen » au lieu de 4.165 ; sans betr la règle du lit comme si elle était lue. Corrigé : « nicht gelesen » à chaque place.
**L'hôte** (`stuecke.js`) : seuls D1, D2 et `kern` sont exigés. Une pièce jamais lue est nommée. Une pièce perdue garde sa dernière valeur avec l'heure de SA lecture (même compte, même profil). Retirée si le droit est refusé. `ged` et `bew` citent les personnes et les chantiers par leur rang : si ces listes ont changé, la vieille valeur est retirée, sinon la réponse d'une personne irait à une autre. L'hôte pose aussi `profil.ich` : personne ne le faisait, et sans lui la page ouvre toutes les vues.
**Essai dans l'app montée** (réunion d'essai sans einstieg, innen-w3, rechte, stunde, uebernehmen, tempo, en conflit ; pannes provoquées ; chefin et master ; 1440 et 390) :
1. les six pièces en panne à l'ouverture : page ouverte (14 à 17 s), « 6 Teile nicht gelesen », chacune nommée ;
2. pannes finies : elles arrivent seules, 9 s après, sans rien toucher ;
3. deux pièces perdues ensuite : « keine Antwort vom Server. Du siehst dort den Stand von 03:23:41 Uhr. » ;
4. page fermée puis rouverte, panne toujours là : même valeur, même heure.
0 erreur, aucun débordement. Le master ne peut pas passer à la vue Geschäftsführung, même sans `profil`. C'est cet essai qui a montré que `ungelesen.js` effaçait `ich` : corrigé.
Tests : 29 tests de l'hôte verts, UTC et Berlin. Deux rouges dans `direkt/__tests__` viennent de la base ca65e56a12f (`rechte-pglite`, `rechte.test`), réglés sur c2/direkt-rechte-1223.
**Pas essayé** : Einsatzleiter dans l'app (l'onglet n'est ouvert qu'à la direction) ; la Bezugsminute avec un `bew` à la nouvelle forme ; un refus de droit en cours de session à l'écran (testé seulement).
**Fichiers d'autres fenêtres que j'ai touchés** : ungelesen.js, gelernt.js, teile/b11-einst.js, teile/c5-tour.js, teile/e1-direkt.js.
**Pour C4-PROGNOSE** (vu avec mes données, plus anciennes que la page) : « Regel: undefined » (7, 30 et 90 jours) et « Für KW NaN war keine Vorhersage ».
**Pour C2-VITESSE** : `antrieb.js` garde la dernière valeur d'un bloc même après un refus de droit ; réglé ici pour les six pièces, pas pour les autres blocs.

PRÊT · Teil `kosten` (livre KOSTENWELT) · c4/direkt-wirtschaft-1223 @ 7661a792f2c · égalité 3/3 (km, vertrag, huellen, contre welt-bauen.py, monde inventé) · 0,3 s (premier passage 4,1 s dans Node, chargement des modules compris)
PRÊT · page `seite/kosten.js` (sur ce bus) · avec les anciennes données : 35 feuilles sur 35 au même texte qu'avant ; avec les nouvelles : 0 erreur, 1440 et 390

FAIT · branchement dans le Bauer `kern` : repris par C2-SIM-KERN (c2/direkt-kern-1223 @ 66663cab6a7) ; ma branche c4/direkt-kosten-kern-1223 n'est plus à réunir
PRÊT · lot `wirtschaft-fix1` (défauts de K2, l'app d'aujourd'hui) · c4/wirtschaft-fix1-1222 @ 927db7f511e · 572 tests verts en UTC et à Berlin

## Le bilan figé trouvé par K2 : pas dans ce Teil
`kosten` n'utilise pas `wirtschaftGemerkt` : chaque passage relit tout. Rejoué sur la vraie lecture (base inventée), le passage suivant montre bien un contrat renommé, son budget, ses heures et ses prix, une Tankanfrage, le prix du litre, une nuit payée, une distance et une facture. Test ajouté : `kosten-frisch.test.js`. `plan1222/wirtschaft/geld.js` (écran « Wenn? » de l'app d'aujourd'hui) garde sa règle : une lecture par jour et par session.

## Coûts avec le vrai `kern` (7970681594c), deux profils
Direction : tarif, nuits, contrats et comparaison sont dans Z_kern. Einsatzleiter (sans droit aux montants) : 27 distances et les heures des contrats restent, tous les montants sont null ; aucun des six montants inventés ne se retrouve dans Z_kern.
Vu en passant, profil Einsatzleiter : `motoren3` tombe (« Cannot read properties of null (reading 'map') », C2-PLAN-MOTOR).

## Essai dans l'app montée (23.12., base inventée, 1440 et 390)
Réunion d'essai de presque toutes les branches c2/c4 du direct (sauf innen-w3, rechte et sofort, en conflit), app construite avec l'hôte et la page : 72 Teile sur 72 lus, page ouverte en 15 à 18 s, 8 cas calculés sur 8 avec leurs coûts, 0 erreur, aucun débordement. Total recalculé à la main : 672 km × 1,05 × 7 l × 1,90 € + 3 nuits à 50 € = 243,84 €. Sans Tankanfragen ni nuits payées : « Betrag fehlt », jamais 0 €.
Corrigé dans `seite/kosten.js` après cet essai : un contrat dépassé était vert et disait « bleiben danach −1.800 Std. » ; le champ du prix de la nuit disait « fehlt » alors que le prix était connu.

**Trouvé chez les autres**
1. **C2-VITESSE : un seul Bauer en échec ferme toute la page.** `START_BRAUCHT` (host/protokoll.js) exige Z_kom, Z_ged, Z_betr, Z_bew et Z_einst. Vu avec `kom` en échec : « Die Daten für die Stadt sind gerade nicht vollständig lesbar », sans fin. Conséquence : si la migration `20261222188000_planspiel_kom_lesen_1223.sql` n'est pas posée AVANT, le Planspiel ne s'ouvre pas du tout.
2. **C2-VITESSE et C2-PLAN-DESIGN : l'hôte ouvre `/planspiel-fassung/`, la page en direct est `direkt.html`.** Avec des données fraîches, le bandeau dit donc « Nicht verbunden · Kopie vom 22.12.2026, 14:03 Uhr ». Leurs messages diffèrent aussi : `ps: 'josan-fassung'` d'un côté, `von: 'josan-app'` de l'autre.
3. **Bancs navigateur** : la base d'essai rend les dates avec l'heure, le vrai serveur non ; `kom` y tombe pour cette seule raison. Remède : `db.parsers[1082] = (x) => x`.

## Épreuve R1 de C4-ABNAHME-2 : les deux points sont levés
Plan en panne : « Wochenplan: nicht gelesen ». Aucun plan : « Wochenplan: noch keine Woche angelegt ». Un chantier écrit autrement (« probe nord  ») reste le même chantier. Rejoué sur la vraie lecture ; égalité avec welt-bauen.py toujours 3/3.

## Lot `wirtschaft-fix1` (chiffres et texte, aucun dessin)
- Finanzen et Statistiker comptent la même chose : 3 Baustellen « Defizit bestätigt », mêmes noms des deux côtés, noms écrits sous le nombre.
- « Gewinn gemessen » devient « Ergebnis (3 von 6) » quand il manque des Baustellen.
- « Wenn? » : la phrase nomme l'option conseillée (« Bei gleichen Stunden ist B (…) empfohlen, weil dort die Mehrkosten am niedrigsten sind. »), sous chaque option.
- Tailles de `Mehrkosten.jsx` par les paliers de l'app.
- Vu dans l'app à 1440 et 390 : Finanzen, Statistiker, « Wenn? ». Pas vu à l'écran : l'intérieur de la maison Finanzen (testé seulement). Le Statistiker à 390 a mis environ 20 s à se lire, machine partagée.
- Base : contient c4/banc-h94-rapide-1222 @ 100b49c08cc.

**Pour C2-PLAN-MOTOR** : la Wirtschaft est lue une fois par passage sous `K.einmal('wirtschaft:true', …)` ; même nom chez vous = une seule lecture.

Ce que la page montre en plus : distance mesurée du Wochenplan quand la personne n'a pas de Tankanfrage ; dernier prix payé par nuit près de la Baustelle ; « Stimmen die Schätzungen? » (nombre de comparaisons, estimé, payé, et ce qui n'est pas comparable) ; le nom de chaque donnée qui manque.
Écarts voulus : le tarif était écrit en dur (8 l, un prix), il vient de la règle de l'app ; une Baustelle portée par deux contrats n'a plus de reste d'heures (avant : le dernier contrat gagnait).
**Fuite fermée** : les phrases « … € Kosten sind nur pauschal umgelegt » montraient un montant aux profils sans droit. La page les cache. Mais D2 (`rest`, moteur kosten) porte toujours ces montants : à retirer dans la donnée elle-même pour ces profils (C2-PS-KONZEPT-ENTSCHEIDUNG-2, C2-KONZEPT-RECHTE).
Droits : aucun euro ni comparaison sans le droit (chefin, statistiker, einsatzleiter essayés) ; base sans aucune donnée de coût essayée.
Pas essayé : un changement de prix pendant que la page est ouverte ; la taille des données de production.
Test `nichts-festes` de C2-PLAN-EINSTELLEN passé sur mon Teil : 3/3.

## Réserve R4 : la maison Material, relue à l'écran (exemplaire anonyme, 1440 et 390)
Sept pièces ouvertes, 0 erreur, aucun débordement. Le total est juste : 4 choses ouvertes = 3 (Bedarf klären) + 1 (Im Lager bereit). Chaque pièce vide dit pourquoi.
À corriger, une chose (C2-NICHT-GELESEN) : la maison dit « Signale: nicht gelesen. » et la pièce 1 dit au même moment « Signale 6 ». Ce sont deux choses différentes : les messages reçus, et les règles de signal rangées dans la pièce. Les mots sont les mêmes : écrire par exemple « Eingegangene Meldungen: nicht gelesen ».
Pas fait : comparer avec l'écran Material de l'app au même instant (l'exemplaire anonyme n'est pas dans l'app).

FINI
