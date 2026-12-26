# LES DEUX CONCEPTS À 100 % · ordre du Chef, 25.12.2026, 06:47

> « ok et ca doit etre programmer vollständigt » · « tout doit etre vollständigt » · « n oublie pas le smart et le zwilling doit etre a 100% ..il doit pouvoir tt comprendre et faire tout les aufträge »

Fini = visible dans la ville ouverte DIRECTEMENT et dans l'app, un appui règle, la preuve est relue, joué à 1440 et 390, pour chaque profil concerné, en production avec sa clé allumée. « En partie » n'existe plus : une ligne est FINIE avec preuve, ou MANQUE avec ce qui manque.

## Concept 1 · Le Zwilling dirige, et il est partout
| N° | Fini quand | Fenêtre |
|---|---|---|
| 1 | Chaque écran (Plan, Urlaub, Krank, Fuhrpark, Kraftstoff, Material, Unterkunft, Fahrt, LN, Lohn, QM, Rechnung) montre la suite de chaque geste et la solution prête ; table écran × geste | SMART-2 (Plan, Urlaub, Krank, LN), A4 (Fuhrpark, Kraftstoff, Material), A6 (Lohn, Verwaltung), JUMEAU-2 (reste) |
| 2 | La nuit, le SERVEUR prépare demain et la semaine sans appareil ouvert ; le matin « … Ersatzpläne bereit » | SMART-3 : preuve au TEST, puis production |
| 3 | Chaque problème porte sa solution complète et deux alternatives, jamais une alerte seule | JUMEAU-2 |
| 4 | Un « Ja » règle toute la chaîne et un « Rückgängig » la défait, pour TOUTES les sortes de cas (absence, panne, lit, trajet, nouvelle Baustelle), pas seulement les places vides | SMART-4 |
| 5 | Un but → trois plans → un choix, aussi depuis la ville et depuis Wily en une phrase | SMART-4, S2 |
| 6 | Chaque Ablauf qui a une vraie porte part seul si son niveau le dit ; liste de ce qui n'a pas de porte et pourquoi. Les niveaux : le Chef seul. Lexoffice jamais | SMART-3, FONCTIONS-1 |
| 7 | Prévu / réel montré et la proposition suivante en tient compte ; « Das habe ich gelernt » se lit et se corrige | SMART-4, SMART-3 |

## Concept 2 · Un dossier, du problème à la preuve
| N° | Fini quand | Fenêtre |
|---|---|---|
| 1-6 | Tout est aussi dans la ville ouverte directement (panneau Smart) | LOTS-VILLE, SMART-1, JUMEAU-1 |
| 7 | Tous les services, partis de la ville, de Smart et de Wily | FONCTIONS-1 |
| 8 | Wily commence dans la ville aussi | S2, FONCTIONS-2 |
| 9 | Choix retenu, visible, effaçable | SMART-3 |
| 10 | Preuve gardée jusqu'au lendemain ; un problème revenu rouvre le cas | SMART-3 |
| — | Les dix essais de l'étude : dix sur dix, à 1440 et 390 | Z4 |

## Wily comprend tout et fait tout
| Fini quand | Fenêtre |
|---|---|
| Chaque ordre du catalogue a sa carte et s'exécute vraiment : table ordre × profil × effet relu ; zéro « das kann ich nicht » pour ce que l'app sait faire | S2, S5 |
| Compréhension : lecteur entraîné allumé, mesuré sur des phrases jamais vues ; chiffre donné à chaque lot, on continue tant qu'il monte | MA-1, S1, Z0 |
| Réponses justes, courtes, avec le bouton, contre l'écran du module | A5, Z1 |
| App du Mitarbeiter et Teamleiter, en allemand (mot du Chef, 25.12. 08:51 : l’app est en allemand) | MA-3, S5 |

Chacun remplit ici sa ligne : FINI + preuve (sha, essai, image), ou MANQUE + quoi. COORD relit à chaque tour.

### ZWILLING-SMART-3, 25.12. (branche c4/zwilling-smart-3b-1224 ; rien de ceci n'est en ligne, sauf ce que COORD dit en ligne)
- **Concept 1 n° 2 : MANQUE** la pose en production (COORD la prépare : 015900, 017700, clés nacht_server_1224 et nacht_woche_1224) et la vue dans l'app et dans la ville. **Preuve au TEST faite** (COORD, 25.12., 08:35) : sept jours « fertig » du 26.12. au 01.01., 0,70 à 0,96 s au plus par appel, plan identique avant et après, aucun nom gardé, lu par Einsatzleiter et Teamleiter, refusé au Mitarbeiter. Limite : la base de test n'a pas de plan après les deux premiers jours.
- **Concept 1 n° 6 : MANQUE.** **Depuis le 25.12., 14:55 (ordre du Chef)** : planification et paie sont une question de façon standard ; un niveau 4 réglé exprès annonce, puis fait. L'Ersatz suit cette règle (42b537e5aee ; banc à 390, standard : 30 contrôles verts ; le niveau 4 réglé exprès : seulement par essai, le banc ne peut pas le jouer un vendredi). La liste sort du code : `docs/ablaeufe-1217/ALLEIN-1225.md`. Sur 705 : 23 partent seuls, les 147 hors registre sont lus un par un (38 tournent déjà selon le catalogue, 92 humains, 17 à construire : FONCTIONS-1). **Fait au code, clés éteintes** (tête 37fd960212e) : « LN anfordern » part seul avec ses données, joué dans l'app montée à 390 et 1440 (délai, une demande, une cloche par personne, rien si quelqu'un a déjà demandé, plan inchangé ; images `prets/images-zwilling-smart-3/ln`) ; un Planungsfall dont le conflit a disparu se ferme ; plus d'ordre vide. Leistungszeitraum : fermé au Zwilling, sa porte n'écrivait que le journal ; vorschlagUebernehmen : pas construit, ce serait la même chose deux fois. **Pendant les 24 h** (tête d76b6ece2cf, clé neuve `zwilling:angekuendigt_1225`) : l'ordre annoncé est ouvert sous « Angekündigt » dans Smart, dans Mein Zwilling et dans la Lage, avec « Einspruch » en un appui, relu ; joué dans l'app montée à 390 et 1440, clair et sombre, chez LN, Geschäftsführung, Einsatzleitung et Unterkunft (images `prets/images-zwilling-smart-3/angekuendigt`). Preuve pour le TEST : `prets/SMART3-LN-ANFORDERN-TEST-1225.sql`. Il manque : la pose de 018000 et 018100, le TEST, la production, la vue dans la ville.
- **Concept 1 n° 7 : MANQUE** « Prévu / réel » (SMART-4). « Das habe ich gelernt » se lit et s'efface (V9).
- **Concept 2 n° 9 : MANQUE** la preuve en production et dans la ville directe. Le choix retenu, visible et effaçable marche dans l'app montée à 390 et 1440 (images `prets/images-zwilling-smart-3/lernt`).
- **Concept 2 n° 10 : MANQUE** la pose de 017800 et la preuve en production et dans la ville. Dans l'app montée, 1440 et 390 : réglé, le lendemain « Zuletzt gelöst », aussi chez une collègue, puis « Wieder offen » en tête avec son bouton. « Person eingeteilt · geprüft. Fahrt fehlt noch. » y est. La carte du dossier dans Wily ne le dit pas encore (SMART-1).

### Concept 1 n° 1 · Fuhrpark, Kraftstoff, Material (A4, 08:20)
MANQUE, table geste par geste dans ZWILLING-ECRAN-GESTE-1225.md. Fait : 11 gestes joués base relue (574df339cc4), les autres gestes qui touchent plan, stock ou véhicule ont la phrase dans l'app. Il manque : la pose et la relecture en production ; presser les gestes notés EXISTE ; la phrase avant le geste dans la ville ; l'app du Mitarbeiter.

### ZWILLING-SMART-4, 25.12., 08:55 (c4/zwilling-smart-4-1224 721feaa2d67, zug47 dedans ; rien de ceci n'est encore en ligne)
**Concept 1 n° 4 · un « Ja », un « Rückgängig » : FINI au code, pour les cinq sortes de cas. MANQUE la pose et la relecture en production.**
Joué depuis la ville, clés de production, app montée, 1440 et 390 clair et sombre, base relue champ par champ avant, après, et après le retour (`scripts/planspiel-direkt-1223/kette-ja-1225.mjs` ; nouvelle Baustelle : `ziel-ja-1224.mjs`). Profils : Geschäftsführung (tout), Fuhrpark (panne), Unterkunft (lit), Fahrgemeinschaft (trajets), Einsatzleitung (lit, trajets, absence).

| Cas | Un appui écrit | Le retour défait | Base relue |
|---|---|---|---|
| Absence | la personne au plan, l'envoi à elle | le plan comme avant ; elle apprend qu'elle n'est plus prévue | identique ; l'heure de l'envoi et les messages restent, c'est arrivé |
| Panne | une voiture libre à la personne, tous ses trajets à venir avec, message à l'équipage avec la plaque | la nouvelle voiture libre, les trajets sans voiture | 47 champs repartis. **La voiture en panne ne revient pas à la personne** : la règle du Fuhrpark l'interdit, l'écran le dit. Les trajets reviennent alors comme cas à régler |
| Lit | le lit neuf, la fin de l'ancien séjour, message | les deux séjours comme avant, message | identique, 8 champs |
| Trajet cassé ou absent | une voiture libre par trajet, ou un conducteur et les passagers | comme avant ; un trajet créé va à la corbeille | identique |
| Neue Baustelle | le Kasten et son équipe, les lits (muets jusqu'à « Plan senden »), les trajets proposés | tout, avant comme après l'envoi ; qui avait confirmé l'apprend | identique |

Une étape tombe : lit ou trajet des trois plans → la page la nomme, « Noch einmal versuchen » ou « Ohne Unterkunft / Ohne Fahrten eintragen » ; service éteint (503) → « Noch nicht gesendet », ça part seul (essai 9) ; trajet qui ne suit pas la panne → nommé avec son motif, bouton Fahrgemeinschaft ; déménagement → rien ne reste à moitié.
Sans retour, exprès : « Freies Bett » d'un lit occupé deux fois (il remettrait deux personnes dans un lit).
Une fois sur dix environ, à 390, la ville s'est relue juste après l'appui et a fermé la fenêtre, « Rückgängig » compris (image `kette-chefin-390-dunkel-fehler`) : **à corriger dans la page, LOTS-VILLE / SMART-1.**

**Concept 1 n° 5 · un but, trois plans : FINI au code. MANQUE la pose** (clés zwilling:ziel_drei_plaene_1224 et zwilling:drei_plaene_stadt_1225).
Trois entrées, un seul calcul : bouton de la ville ; phrase dans le champ de Wily de la ville (« Mach mir einen Plan für 4 Mann in …, KW 53, von 8 bis 16 Uhr » : la page s'ouvre au-dessus de la ville avec ce but) ; phrase chez Wily, « Nimm Plan B », « Mach es rückgängig ». Joué à 1440 et 390, base relue. Corrigé en route : sans semaine dite un vendredi matin, la page répondait « schon vorbei » ; elle prend la semaine suivante et le dit. Une semaine pas en mémoire, Wily la lit lui-même. À S2 : la voix de la ville passe par le même message, pas essayée au micro.

**Concept 1 n° 7 · prévu / réel : FINI au code pour ma part, MANQUE la pose** (lots 1f256121d65). La carte montre geplant et gelaufen du dernier plan, le plan suivant en tient compte ; la même page s'ouvre dans la ville. Lire et corriger ce qui est appris : SMART-3.
Images : `prets/smart4-bilder/kette-1225`, `prets/smart4-bilder/stunden-1225`.

### S2, 25.12., 09:10
- **Concept 2 n° 8 · Wily commence dans la ville : fait au code, MANQUE** le panneau dans la page de LOTS-VILLE, la clé `zwilling:wily_antwortet_1225` et la relecture en production. Le côté app est prêt et joué pour 14 profils (c4/wily-stadt-1225 @ fc620e482df, détail dans S2.md).
- **Chaque ordre du catalogue · MANQUE.** 406 ordres côté bureau. 210 phrases d'essai écrites pour les ordres pas encore prouvés, jouées en ce moment dans l'app montée avec « Ja » et « Rückgängig ». La table et le compte faits / restants arrivent avec ce lot.

### Concept 1 n° 1 · Unterkunft, Fahrt, QM, Rechnung (JUMEAU-2, a4be27544a9)
MANQUE : la pose et la relecture en production ; la phrase avant le geste dans la ville. Fait dans l'app montée : la suite avant chaque geste qui touche un lit, un trajet, une Maßnahme ou une facture, et la solution dans le même appui. 11 gestes joués puis repris, le reste dans le code et testé ; table geste par geste dans ZWILLING-ECRAN-GESTE-1225.md. Images : `prets/bilder-JUMEAU-2/vier-*` et `geste-*`.

### Concept 1 n° 3 · une solution et deux alternatives (JUMEAU-2, f757fad3c4d puis a4be27544a9)
MANQUE : la pose et la relecture en production ; rien d'autre. « bett » est réglé : le faux signal a disparu (a1691f5d578), un vrai manque reste là avec ses trois voies, et « Fährt täglich » et « Unterkunft buchen » vont jusqu'à « Gelöst · geprüft » (52c321c3376). Fait : table lue dans la ville montée à 1440 et à 390 pour les 15 profils, 42 à 48 sortes par profil. Toutes ont trois voies ou plus, sauf « kenntnis » (à lire) et « bau » (information), qui ne sont pas des problèmes. Outil : `scripts/zwilling-loest-1224/drei.mjs`.

### S5, 25.12. (branche c4/wily-suite-1224 @ e952f6bb1d7 ; rien de ceci n'est en ligne)
- **« Chaque ordre du catalogue a sa carte et s'exécute vraiment », part Mitarbeiter et Teamleiter : fait au code, MANQUE la pose en production.** Preuve : ORDRES-MA-TL-1225.md, 59 et 60 ordres exécutés et relus, 0 restant, à 390 et 1440. Le bureau est chez S2.
- **« App du Mitarbeiter et Teamleiter, en allemand » : MANQUE** la pose et un passage en production ; la partie ordres est faite (même preuve), les réponses sont chez MA-3.

### Concept 1 n° 1 · Lohn et Verwaltung (A6, 25.12.)
**MANQUE.** Table geste par geste : LOHN-VERWALTUNG-GESTE-1225.md, images prets/a6-gesten-1225. Fait au code : la première partie (32e50189a2c) est dans le 49 ; la suite est c4/a6-wily-1225 @ cb734d7f795, à prendre. 29 lignes JOUÉES dans l'app montée, 1440 et 390, profils Lohn et Verwaltung, « Monat wieder öffnen » compris. Deux chiffres relus après enregistrement (Pausen, Arbeitszeitkonto). Il manque : la relecture en production, clé allumée ; la phrase dans la ville ouverte directement ; la pièce ZwillingHier ailleurs que dans Dokumente ; les gestes notés EXISTE ; Geschäftsführung au téléphone et Administrator à l'ordinateur.

### Wily, « Réponses justes contre l'écran du module » · part de Z1, 25.12.
**FINI au code, MANQUE la pose** (ea111f6e7df est dans le 51 ; suite ee7179c4464). 63 questions posées à la Geschäftsführung dans l'app montée, 1440, données inventées : QM, Audit, Arbeitsunfall, Leitwerk, Stammdaten, Dokumente, Schulungen, Fuhrpark, Material, Projekte, Bestätigungen, Rechnungen (A5 a fait Fahrt, Unterkunft, Kraftstoff, Lohn, Plan, LN). Douze réponses fausses corrigées et couvertes par des essais. Nombres comparés à l'écran : Tagesberichte 216, LN 5, jours non couverts, Dokumente abgelaufen 2.
**Corrigé ensuite (527084868aa)** : Stammdaten qui manquent, Schreibrechte pour un domaine, Verbandbuch, Fehler in der App, Maßnahmen. 66 questions rejouées sur la tête du 51, à 1440. Puis ee7179c4464 : Vollzeitvertrag, Aufträge envoyés, Kundenlogo. **De ces 66 questions, plus aucune à côté.** Téléphone vu en partie. Pas regardé : les autres profils.

## RELECTURE CONTRE LE 67 · SMART-1, 26.12., 14:15
Base lue : `c4/zug67-stand-1355` @ 368ca7d80a1. Preuve « dans le 67 » = `git merge-base --is-ancestor`. **Je n'ai pas accès à la production : « en ligne » et « clé allumée » viennent d'INVENTAIRE-DEMANDES-CHEF.md quand il le dit, sinon : non vérifié.**

| Point | Dans le code du 67 | État |
|---|---|---|
| 1 n° 1 écran × geste | oui : 574df339cc4, a4be27544a9, 32e50189a2c, cb734d7f795 | code là ; relecture en production non vérifiée ; « la phrase avant le geste dans la ville » pas encore relue |
| 1 n° 2 nuit sur le serveur | oui | en ligne (inventaire) |
| 1 n° 3 solution et deux alternatives | oui : f757fad3c4d, 52c321c3376 | code là ; production non vérifiée |
| 1 n° 4 un « Ja », un « Rückgängig » | oui : 721feaa2d67 | code là. Rejoué le 26.12. à 390 (SMART-1) : 5 passages, 15 fois « Ja » puis « Rückgängig » (panne, lit, trajet), la fenêtre ne s'est jamais fermée. Absence et trajet manquant joués avec l'horloge du mercredi 30.12., à 1440 et 390 : verts |
| 1 n° 5 un but, trois plans | oui : 721feaa2d67 | « Bester Plan » en ligne (inventaire) ; la voix non vérifiée |
| 1 n° 6 Abläufe seuls | oui : 42b537e5aee, 37fd960212e, d76b6ece2cf | code là ; 17 à construire selon la liste du 25.12., pas recomptés |
| 1 n° 7 prévu / réel | oui : 1f256121d65 | code là ; production non vérifiée |
| 2 n° 1-6 et 8, dossier dans la ville | oui : fc620e482df et le contrat | code là ; la page de la ville est chez LOTS-VILLE, pas rejouée par moi |
| 2 n° 9 choix retenu | oui | code là ; production non vérifiée |
| 2 n° 10 preuve gardée | en partie | **MANQUAIT chez Wily, FAIT dans f3041c06c1e** : après un appui, « ist das erledigt? » répondait « Nein, das ist noch offen » ; il dit maintenant ce qui a été relu, la partie qui manque, et le reste avec son jour. Essais verts ; pas encore joué dans l'app construite, pas dans un train |
| Wily : ordres et réponses | oui : e952f6bb1d7, ea111f6e7df, ee7179c4464, 527084868aa | code là ; la suite est chez A1 (`FEHLT-1225.md`) |

Reste (26.12., SMART-1) : la phrase avant le geste existe, mais au téléphone elle est derrière « Mehr » : ligne exacte proposée à LOTS-VILLE. Le dossier aller et retour : joué à 1440 et 390, vert ; l'essai complet aussi (deux appuis rapides, « Rückgängig », une collègue écrit entre-temps : rien n'est écrasé).
