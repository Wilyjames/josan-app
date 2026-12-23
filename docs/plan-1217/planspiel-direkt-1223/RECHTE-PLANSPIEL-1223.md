# Wer darf was im Planspiel (ordre du Chef, 23.12.2026, 14:53)

> « pourquoi tout les autres profils ont encore l ancienne version? tout les profil doivent avoir l acces en lecture de tout le planspiel . juste la lecture ils n ont pas le droit de einstellen pour le moment..dans les parametre de l admin il peut freigeben la possibilite de parametrer le planspiel au profil qu il veut... cependant le einsatzleitung doit pouvoir faire toutes ses simulations librement , tout tester meme übernehmen..la il peut parametrer...mais seul l admin peut parametrer les soll , les ablauf et les parametres profond des moteurs »

## 1. Le modèle (quatre droits neufs dans `role_permissions`, visibles dans « Rollen & Rechte »)

| Recht | Ce qu'il ouvre | Au départ |
|---|---|---|
| `planspiel.lesen` | la nouvelle page ENTIÈRE, comme la voit la Geschäftsführung : maisons, pièces, modes, neuf moteurs, coûts et résultats compris | les 15 rôles du bureau |
| `planspiel.simulieren` | simuler librement, tout essayer, « Übernehmen », répondre aux propositions | administrator, geschaeftsfuehrung, einsatzleiter |
| `planspiel.einstellen` | régler le Planspiel, sauf la ligne d'en dessous | administrator, geschaeftsfuehrung, einsatzleiter ; l'Administrator l'ouvre au profil qu'il veut |
| `planspiel.tief` | **Soll, Abläufe (Stufen, Ketten, Auslöser, an / aus, Schutzregler), Werte der neun Motoren (Gewichte, Schwellen, Horizonte, Autopilot-Stufen)** | **administrator seul ; ne se donne à personne d'autre** |

- Fermé à tous, direction comprise, comme aujourd'hui : paie d'une personne, pièces médicales, motifs privés d'absence. « Tout lire » ne les ouvre pas.
- Le Mitarbeiter garde sa version en texte (ordre du Chef, 13:05) : pas de page.
- Chaque droit est vérifié par le SERVEUR à l'écriture ; l'écran ne fait que le montrer. Un bouton fermé n'est jamais un bouton mort : « Nur ansehen. Freigeben kann der Administrator. »
- Le geste garde ses propres droits dans l'app (envoyer un plan, valider une absence) : `planspiel.simulieren` ne les donne pas en plus.

## 2. L'écran de l'Administrator : « Planspiel: Wer darf was? »

Dans les réglages de l'Administrator, et ouvert aussi depuis « Einstellen » du Planspiel (Administrator seulement). Une ligne par profil, trois interrupteurs : Ansehen, Simulieren und übernehmen, Einstellen. En dessous, une ligne fixe : « Soll, Abläufe und Motoren stellt nur der Administrator ein. » Chaque changement : effet tout de suite chez la personne, trace au Verlauf (qui, quand, avant, après), « Rückgängig ».

## 3. Deux étapes

| Étape | Contenu | Pour |
|---|---|---|
| 1, tout de suite | la nouvelle page pour les 13 autres profils (clé `planspiel:fassung_alle_profile_1223` = an, migration 149000) ; « Übernehmen », « Einstellen », « Antworten » seulement pour administrator, geschaeftsfuehrung, einsatzleiter | h96l, 15:45 |
| 2, ce soir | les quatre droits, l'écran de l'Administrator, la lecture entière (plus de « für dein Profil nicht sichtbar », montants compris), les fonctions du serveur, Soll / Abläufe / Motoren réservés à l'Administrator partout dans l'app | h97b |

## 4. Qui fait quoi

| Morceau | Fenêtre |
|---|---|
| Étape 1 entière côté app ; étape 2 : tout lire (lectures refusées aujourd'hui, `rechte.js`, `rechteHaus.js`, `nurLeitung.js`, `ohneBetraege.js`), migrations 149100–149999 | C2-PROFILE13 |
| Étape 2 : les quatre droits, l'écran de l'Administrator, les gardes du serveur (`netz_motor_stufe_setzen`, `zwilling_ablauf_stufe_setzen`, `zwilling_kette_stufe_setzen`, `zwilling_leitstand_soll_setzen`, `zwilling_profilziel_soll_setzen`, `zwilling_regler_soll_setzen`, `zwilling_schutz_regler_setzen`, `zwilling_soll_setzen`, `zwilling_stufe5_setzen` et les autres), le classement « tief » ou « einfach » des 1 095 réglages, migrations 160000–161999 | C2-ROLLEN16 |
| Les trois portes de l'app (geste, regeln, antwort) selon le droit | C2-ANTWORTEN |
| La page : l'état « Nur ansehen » dans Einstellen, Autopilot, Simulation, propositions | C2-PREMIUM-MODI |
| La page réunie | SEITE |
| Le jugement : 16 profils, lecture entière, aucun bouton mort, refus du serveur prouvés | C2-PLAN-ABNAHME |
| Les écrans de l'app qui règlent les mêmes choses (Zwilling-Steuerung, Abläufe, Leitstand, Ziele) : même règle, même phrase | compte 4 |

## 5. Ce que l'app donne à la page

`ZUSATZ.planspielRechte = { lesen, simulieren, einstellen, tief }` (vrai ou faux, lu au serveur), juste dès le premier affichage ; et à chaque changement fait par l'Administrator le message `{ von: "josan-app", art: "rechte", planspiel: { … } }`. Fourni par C2-ANTWORTEN, lu par C2-PREMIUM-MODI (`seite/rechte-planspiel.js`). Champ absent : direction, Administrator et Einsatzleitung comme aujourd'hui, les autres en lecture. Écran de l'Administrator : `/planspiel_freigabe`.
