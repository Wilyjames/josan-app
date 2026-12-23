# C2-EINSTELLEN (compte 2) : paramètres, droits, cloche

Branche `c2/einstellen-1223`, base `reprise/c2-h96h-1223` @ c0a636e28fb. Je n'ai rien posé. Toutes les clés neuves sont livrées éteintes.

| Lot | Sha | Migration (inverse à côté, contrôle en tête) | Clé | Allumer ? |
|---|---|---|---|---|
| K2, le clic d'un message ouvre la bonne chose, sinon l'app dit qui peut | 3179550e26b (A5 lot 3), ec49c2a1503 | 20261223150100 | `glocke:weg_ehrlich_1223` | oui |
| K1, messages de tous les profils du compte, « Profil wechseln » | 0d0736ab147 + c6716e84ff1 | aucune | `glocke:alle_profile_1223` | oui |
| K3, menu du remplaçant, « heute in Vertretung für … » | 7ce792859cb | aucune | `rollen:vertretung_menue_1223` | oui, après C2 (horloge) et W2 ; il faut aussi `fix:vertretung_recht_1217` |
| C7, congé approuvé du bureau vu | 0982077250a | 20261223150000 | `fix:eine_abwesenheit_1217`, déjà allumée | l'effet est immédiat à la pose |
| W10, responsable des LN absent : le LN-Management envoie, l'app le dit | d4b5192abc6 | 20261223150200 | `ln:mail_ersatz_lnb_1223` | oui, après C7 |
| W9, objectif global 95 % et un objectif par profil, marqués « Standard » | fba9ef3d87a | 20261223150300, à poser APRÈS l'app | aucune | effet à la pose |
| W8, un prix manque : l'app calcule avec un Standardwert, marqué, avec sa source | 359d3961dff + 00d02704234 | 20261223150400 | `standardwerte:rechnen_1223` | oui |
| W8, un seul prix du litre : les Stammdaten décident, `app_config` suit | 359d3961dff | 20261223150500 | aucune | effet à la pose |
| Page « Einstellungen: was fehlt », dans Stammdaten au-dessus de « Parameter » | 2a8d1443ba3 | aucune | `einstellungen:was_fehlt_1223` | oui, avec W8 |

## À la fusion
- Liste NACH de `vertretung-pglite` : ajouter 150000, 150100, 150200, 150300, 150400 et 150500. Je ne l'ai pas fait, `c4/tete-gardes-4-1223` change la même ligne.
- **W10 et P4** (`c4/app-ln-auto-1223` @ 7ece663f0a6) : fusion essayée. L'Edge et `kern.js` passent seuls. `LnVersandSchirm.jsx` : garder les deux imports. Puis `prets/C2-EINSTELLEN-w10-sur-p4.diff`, pour que la « Lage » juge comme l'envoi. Résultat sur cette fusion : lnVersand 97 verts, écran 22 contrôles verts.
- Ordre de W10 : migration, Edge `ln-mail`, app, clé. Edge posée avant la migration : elle garde le choix d'hier.
- W10 demande une adresse du LN-Management dans la liste des Absender, avec un Testmail réussi. Sans elle, l'écran le dit et rien ne part.

## Tests
- Bancs des lots verts en UTC et Europe/Berlin. K1 et W10 vus dans un vrai navigateur (1440 et 390, clair et sombre).
- Les 1314 fichiers voisins : sur K2 seul, une moitié en UTC, l'autre à Berlin.
- Rouges déjà là sur la base : nach-vollstaendig, dossier-warum-1219, ma-optionen-1219, ueberwachung-r8, app-kopplung ⑤ (import de plus de 20 s).
- Pas fait : suite entière sur la tête, K3 dans l'app montée, vraie base.

## W8 : ce qu'il faut savoir
- Valeurs : nuit 35 €, kilomètre 0,30 €, véhicule 85 € par jour, article sans prix 25 € (ou le Richtpreis de l'app), minimum 1 pièce. Fonction sans prix : moyenne du projet. Budget carburant : trois mois précédents plus 10 %.
- Jamais dans une facture, un Nachtrag, une retenue ni la paie. Une valeur propre passe toujours devant.
- 150500 change le montant proposé par le serveur pour les prochaines Anfragen de carburant : il prendra le prix des Stammdaten. Les anciennes ne bougent pas.
- **Page du Planspiel** : `prets/C2-EINSTELLEN-w8-seite.diff` sur `seite/kosten.js`, pour la fenêtre qui tient la page. Syntaxe vérifiée et le diff s'applique ; pas joué dans la page. Sans lui, la page continue de dire « Preis fehlt ».
- Restent à saisir par une personne, sans standard possible : téléphone de la Geschäftsführung, adresses des Baustellen, Startpunkt. La page les réclame.

## Tests de W8 et de la page
- Berlin : 5532 verts sur 5533 (projets, Unterkunft, Planspiel, app-kopplung, bancs des migrations) ; l'autre moitié (Material, Statistik, Stammdaten, t36) 3223 verts sur 3231. Les 8 rouges sont `e2-stammdaten-gleiches-dom`, dus à la charge : seul, il passe 8 sur 8. UTC : Material, Statistik, projets 4388 verts.
- Navigateur : page « was fehlt » 36 contrôles verts (1440 et 390, clair et sombre). La confirmation « Standard übernehmen » de la règle du lit n'est pas jouée, et le bloc n'est pas vu dans l'app montée.
- Rouge déjà sur la base : `kern-seite` (`css:v2_ueberschriften_1222` manque dans `kern/schalter.js`). Laissé à la fenêtre du Planspiel.
- Pas fait : suite entière sur la tête, vraie base.

## G13 : mots et titres
- App @ e07480bd478 : 168 titres d'Abläufe nés d'un nom de code (« Ohne ersatz melden » devient « Fehlenden Ersatz melden »). Affichage seul : ni id, ni catalogue changés, aucune clé. Liste : `heute/titel1223.js` ; un banc vérifie qu'elle colle au catalogue.
- Page : `prets/C2-EINSTELLEN-g13-seite.diff`. Les mêmes titres (`seite/titel-klar.js`, avant `umlaute.js`), « Bezugsminute » devient « Probetag », « Regelkreis » devient « Ziel und Maßnahmen ». Deux épreuves (`test-06`, `test-12-bezug`) suivent le nouveau mot.
- Vérifié : le diff s'applique, la syntaxe est bonne, la liste joue seule en 14 ms. Pas joué dans la page : les données pour la construire ne sont pas ici.
- « Rechenkern », « Ausgangsplan », « Datenstrom » n'étaient déjà plus à l'écran. « Durchgang » et « Fassung » restent : ce sont des mots allemands courants.

## G14, premier point : un droit lu sans profil
- App @ d7770c644bc. `hatRecht(droit)` sans profil lit un profil global que personne ne pose : la réponse était « non » pour tous. Trois endroits le faisaient.
- « Entscheidung anlegen » : visible maintenant pour la Geschäftsführung et l'Administrator, si ses clés sont allumées (`concept:v2_entscheidung_anlegen_1219` et `concept:v2_dossier_1218`).
- Deux cloches du Fuhrpark, clés déjà `an` dans le relevé `PROD-CLES-0602.tsv` : « Fahrzeug ohne Übergabe-Protokoll » (`fuhrpark:glocke_ohne_uebergabe_1124`) et besoin de véhicule (`fuhrpark:bedarf_glocke_nur_voll`). Elles ne partaient chez personne.
- **À la pose** : ces cloches partent à la première ouverture par un profil qui a le droit. Il peut y en avoir plusieurs d'un coup. Pour l'éviter : éteindre la clé avant la pose.
- Un banc refuse tout nouvel appel sans profil. Tests : 1537 verts à Berlin (V2, Vernetzung), Fuhrpark vert en UTC. Pas vu dans l'app montée.
- Pas fait : l'écran « Abläufe » hors direction (B1.7) et la relecture de `v2/ansicht/zwilling/` (B1.3).

## C1, « was fehlt » complété, cloches groupées (16:25)
- **C1 @ 118e6efdc11** : 20261223150600 (la garde des documents signés demande `app_state_ma_sitzung()`, par une fonction intermédiaire car elle est fermée aux comptes), puis 150700 (la ligne `mitarbeiter`, `ln.sakra_aendern`, seulement si `ma:schutz_kontoart` est `an`). Inverses prêts. Banc 8/8. Ensuite, ne plus éteindre `ma:schutz_kontoart`.
- **Page @ 269060174f8** : lits, heures de contrat, TÜV, Nachweise expirés, postes sans prix ; nombre, effet, qui saisit, liste, bouton. Bouton mort « Fuhrpark öffnen » réparé. Navigateur : 44 contrôles verts.
- **Cloches du Fuhrpark @ 017300070ee** : une seule avec le nombre, puis une par cas neuf.

## La preuve : chaque réglage agit (soir)
**4 441 réglages, un par un** : changer la valeur, relire le résultat, remettre l'ancienne, relire. Mesuré sur h97b (`bd60144d1ef`) avec toutes les migrations, dans une base d'essai. Liste pour le Chef : `prets/JOSAN-Einstellungen.xlsx`.

| Résultat | Nombre |
|---|---|
| agit | 4 202 |
| réparé, attend sa clé | 44 (42 objectifs de profil, 2 règles de Projektierung) |
| n'agit que si l'autopilote est éteint, voulu depuis le 14.12 | 1 |
| fixe : la valeur se voit, elle ne se change pas là | 153 |
| paie : seulement listés | 41 |

- **À savoir** : pour une partie des lignes, la preuve montre que la valeur exacte est lue par le calcul, pas un résultat chiffré. La colonne « Nachweis » le dit.
- **La colonne « Heute » montre le standard de l'app.** Pour les vraies valeurs : `scripts/c2-einstellen-1223/heute-lesen.sql` (un SELECT, aucun nom), puis `sh scripts/c2-einstellen-1223/messen.sh <dossier> heute.json`.
- Tout rejouer : la même commande, environ 12 minutes.

| Réparation | Sha | Migration | Clé | Allumer ? |
|---|---|---|---|---|
| L'objectif d'un profil décide « erreicht » ou « Abweichung » | ad08c1e56d6 | aucune | `fix:profilziel_wirkt_1223` | oui |
| Projektierung : deux règles de la maison n'étaient lues par aucun calcul ; une troisième dit maintenant qu'elle n'agit pas | 79be418085f | aucune | `fix:hausregeln_wirken_1223` | oui |
| « Rückgängig » d'une Stufe rend la valeur du Bereich au lieu d'en fixer une | 217473cd46f | 20261223150800 + inverse | `fix:stufe_loesen_1223` | oui, après la pose |

Tête : `ff6f059e3a1`, avec h97b déjà fusionnée. Conflits : `wirkung.js` (les deux imports), `fichenIndex.json` et `schalterManifest.json` (refaits par leurs scripts).

**Constat, pas réparé** : 635 lignes « Meldung » montrent la Stufe 1 alors que le serveur en permet jusqu'à 4 ; 49 montrent 4 et agissent à 2. L'affichage et l'effet ne lisent pas la même règle.

## La liste « Fehlende Daten » revient dans l'app : `efc3af258f2`
- Clé `stammdaten:liste_einlesen_1223`, éteinte. À allumer quand le Chef a rendu la liste. Aucune migration.
- Fichier choisi, « Das ändert sich », un Ja par feuille, « Rückgängig ». Tout s'écrit par les fonctions qui existent.
- Jamais seul : un départ, un contrat déjà posé et différent, l'archivage d'une Baustelle.
- `probe.bett` et `probe.wechsel` vont dans les Standardwerte (20261223150400 posée d'abord).
- « Rückgängig » remet la date d'un Nachweis, pas son contrôle : il faut contrôler de nouveau.
- Tests : fichier d'essai inventé, 9 épreuves, UTC et Berlin, vrai navigateur (1440 et 390, clair et sombre). Pas fait : le vrai fichier, la vraie base, l'app montée.
- Rouges déjà sur h97b seul (bd60144d1ef) : 11 dans `planspiel1215/host` et `zwillingRegler`, 6 dans `e2-stammdaten-gleiches-dom`, `e1-msgs`, `e1-maplan`, `k1676` ②, `rev-verlauf-n26`.
