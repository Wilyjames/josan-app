# Z5 : un nouveau Mitarbeiter, de l'invitation à sa première Schicht finie, au téléphone

`c4/neuer-ma-1223` @ 0d54ec56111 · base `reprise/c2-h97-tete-1223` @ efd25d6cf75 · aucune migration.
Joué dans l'app montée, base inventée, horloge avancée du 23. au 24.12. : Verwaltung crée la fiche et invite ; la personne ouvre le lien, choisit son mot de passe, fait l'Ersteinrichtung ; l'Einsatzleitung la planifie et envoie ; elle confirme, coche la PSA, « Unterwegs », « Vor Ort », « Feierabend », saisit ses heures. **Le parcours va jusqu'au bout.**

## Réparé, sans clé (vaut en production aujourd'hui)
1. **Le mot de passe restait dans la porte.** Après 25 minutes sans geste, l'app fermait la session, mais le champ gardait le mot de passe : un appui sur « Anmelden » rouvrait tout. Il est vidé après chaque connexion réussie. Touche tous les profils.
2. Fermeture après 25 minutes, app restée ouverte : la porte ne disait rien. Elle dit « Deine Sitzung ist abgelaufen ».
3. Lien d'invitation : « Neues Passwort » sans règle, refus après coup. Maintenant « Willkommen bei Josan · mindestens 10 Zeichen » ; ensuite son adresse est déjà dans le champ.
4. « Sonst fällt deine Schicht **am weg** » : le jour manquait. Maintenant « am Mo 04.01. weg ».
5. « Keine Schicht geplant » juste sous « Schicht beendet » : devient « Keine weitere Schicht geplant ».
6. « Keine Änderung seit deiner letzten Bestätigung » à quelqu'un qui n'a jamais confirmé : devient « Keine Änderung für dich. »
7. « Nur für Mitarbeiter. » à un Mitarbeiter dont le compte n'est pas lié à sa fiche : dit ce qui manque et à qui le dire.
8. **Notfallkontakt** (vu par MA-3) : un numéro illisible était enregistré vide, sous « Profil eingerichtet ✓ ». « Los geht's » le refuse, dit pourquoi et garde ce qui est écrit.
9. **Le salut** « Guten Tag, … » (vu par MA-3) ne couvre plus « Zurück », « Weiter », « Los geht's » pendant l'Ersteinrichtung.
10. **Stammdaten dit lesquels** : le menu affichait 4 ; l'écran écrit maintenant « 4 Kunden ohne LNW-Typ : » et les noms, même calcul que le menu.

## Réparé, clé `ma:zeiten_nach_schicht_1223` (éteinte)
La Schicht finie, « Heute » ne proposait jamais « Zeiten erfassen ». La ligne est en tête de « Noch offen » et ouvre la saisie.

## À d'autres
- **MA-1** : au Helfer, la Schicht dit que l'Auftraggeber et les contacts sont chez le Sakra, mais « Heute » lui montre les deux (« Kunde Eins », « Erfundene Bauleitung »). Une des deux est de trop ; question de droit, pas touchée.
- **MA-1** : « Fahrt bereit, mit … » sur Heute, et « in keiner bestätigten Fahrgemeinschaft » au Profil.
- **MA-2** : Heute, « Material für die Schicht » liste le jeudi le matériel du lundi et du mardi ; la veille il disait « Nichts eingetragen ».
- **MA-2** : Stunden, « 8:00 h » pour le mois et « Gesamt 7:30 h » au-dessous : le total ne compte pas le minimum de 8 heures et ne le dit pas. Affichage seulement.
- **A2** : au Wochenplan, « + Mitarbeiter » ouvre « Wirkung dieser Änderung » par-dessus la ligne où il faut taper le nom, pour dire que rien ne change.
- **A3** : Stammdaten, « Alle eingeladen — niemand offen » alors que 23 personnes n'ont pas d'accès (sans e-mail).

## Pour les bancs
`bank.mjs` ne prend pas les valeurs `tables` de la carte (`verwaltung`, `lohn`) ni `schreib_zeile.*`. Sans elles, un compte neuf n'est jamais lié à sa fiche et « Unterwegs » est refusé : faux défaut du banc, pas de l'app. `scripts/neuer-ma-1223.mjs` joue l'invitation en mémoire.

## Essais
- Vu à l'écran, largeur 360 : tout le parcours, puis les points 8, 9 et 10. Bon numéro : enregistré, encore là après rechargement.
- Voisins : 18 012 verts, 15 rouges et 5 fichiers non lancés. Deux fichiers étaient à moi, corrigés. Rouges aussi sur la base : css-kritisch, constats-repli, banc-spielen, entete-alle-1058-c, dossier-audit-3 ; r355 et les 4 fichiers Chromium manquent d'adresses ou de navigateur dans ce conteneur. w2-datenschicht : un fichier provisoire d'un autre banc, vert relancé.
- Après correction, dossiers touchés (115 fichiers) : 581 verts en UTC, 581 à Berlin.
- Réunion avec `c4/ma-tete-1223b` : conflits simples. App.jsx, ligne heuteQuellen : garder `mutiereAnwesen` ET `ist`. DeinStand.jsx, imports : garder `heuteSchichten` ET `schichtZuEnde`. `_ma1-1223-zeilen.js` : garder les deux côtés. main.jsx : le conflit vient de la tête, pas de ce lot. fichenIndex : regénérer.
Pas essayé : vraie base, vrai courriel, vrai téléphone, notification push.
