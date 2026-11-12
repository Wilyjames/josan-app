# Josan-Assistent : le module « Frage an Josan » (concept, version 1, fait foi)

Wortlaut 319 (01.10.2026) : « L option frage an Josan doit etre un module a lui tt seule...il doit etre professionaliser.. avec plusieurs gadjet..extend son concept a une autre dimension...on doit mm pouvoir lui poser des questions vocales si possible..bref je veux que u fasses de ca un modules avec plusisuers options ». Wortlaut 320 : l'assistant comprend une question par ses mots et répond avec ce qu'il sait avant de demander le reste. Version 1 : la seule qui s'exécute (Wortlaut 274). Le premier brouillon d'une page du 01.10, 18h, est remplacé par celui-ci avant toute exécution.

## 1. Ce que l'assistant est, et ce qu'il n'est pas

L'assistant est la voix de l'application : on lui pose une question en langage courant, dans sa langue, à l'écrit ou à la voix, et il répond avec les faits que l'application tient déjà, en nommant leur source, puis il propose le geste qui suit. Il n'invente rien, ne calcule rien à part, n'écrit rien sans un clic humain, et rien ne sort de la maison (décision 56). Ce n'est pas un chatbot généraliste : il ne connaît que l'entreprise, et il le dit.

Trois promesses qui le distinguent d'un champ de recherche :
1. il comprend la question même mal écrite, incomplète ou dite à l'oral, et il répond d'abord avec ce qu'il sait ;
2. il explique sa réponse (d'où vient chaque fait, ce qui n'a pas été lu, ce qui limite la réponse) ;
3. il mène au geste : ouvrir le bon écran au bon endroit, préparer, demander, prévenir, avec le droit du profil et la trace au Verlauf.

## 2. Les cinq étages

1. **Compréhension** (`lib/assistent/verstehen.js`, pur). Normalisation du texte (accents, casse, ponctuation, fautes courantes des mois et des mots-clés dans les six langues), reconnaissance de la FAMILLE par mots-clés en tout ordre avec un score (chaque famille porte ses mots forts et ses mots faibles ; la meilleure gagne, et une égalité se dit), extraction des paramètres (date absolue ou relative : heute, morgen, übermorgen, Montag, nächste Woche, KW ; plage horaire ; fonction du catalogue ; lieu ; personne du Stammdaten ; chantier ; client ; horizon « in 14 Tagen »), et la question de suivi qui hérite des paramètres de la précédente (« und am Freitag ? », « und für die SA ? »). Une question non reconnue reçoit la famille la plus proche en proposition, jamais un refus sec.
2. **Faktenraum** (`lib/assistent/faktenraum.js`, pur, existe). Une famille égale une fonction de la maison qui sert déjà un écran : les candidats du Planungsassistent, la Mappe, le LN-Dossier, le Zeitbefund, les Anträge, le registre des Nachweise, le Material, le Postfach, la Wirtschaft. Trois états partout (non lu, lu et vide, lu). Le droit du profil se juge avant toute lecture.
3. **Raisonnement et formulation** (`lib/assistent/formulierung.js`, pur, existe). Des phrases dans la langue de l'écran, chaque phrase avec sa source et sa limite ; une réponse PARTIELLE quand un paramètre manque (ce qu'on sait déjà, puis les propositions cliquables pour préciser) ; une synthèse en tête quand la réponse est longue (« 3 personnes disponibles, 2 en congé, 1 Nachweis expiré »).
4. **Geste** (`lib/assistent/geste.js`, pur, existe). Navigation vers l'écran et l'objet exacts (deep-link), préparation (LN, Ersatz), demande à une personne (cloche), copie, partage dans le chat du chantier ; chaque geste passe par la porte de l'hôte, avec sa garde et sa trace.
5. **Mémoire et préférences** (`lib/assistent/gedaechtnis.js`, pur, sur l'appareil). Historique, favoris, dernière question (pour les suivis), accord de la voix, langue. Jamais envoyé, effaçable.

## 3. Le catalogue des questions, par famille et par profil

Chaque question a : ses mots-clés dans six langues, ses paramètres (obligatoires, facultatifs, par défaut), la fonction de la maison qui répond, le droit, la réponse partielle possible, les gestes. Les familles livrées en version 1 :

| Famille | Exemples | Répond depuis | Droit |
|---|---|---|---|
| Wer kann | « Wer kann am 2.10. die SA machen? » | Planungsassistent (candidats, repos, Nachweise, disponibilité) | écrit le plan |
| Wer arbeitet | « Wer arbeitet am 2.10.? », « Wer ist morgen in Hanau? » | Wochenplan | écrit le plan, Teamleiter |
| Wer ist frei | « Wer ist am 2.10. frei? » | Wochenplan et Anträge | écrit le plan |
| Wer fehlt | « Wer fehlt morgen? », « Wer ist krank? » | Anträge et Wochenplan | écrit le plan |
| Was läuft ab | « Was läuft ab? », « Welche Nachweise laufen in 14 Tagen ab? » | registre des Nachweise (trois états) | Verwaltung, écrit le plan |
| LN vorbereiten | « Bereite den LN der KW 40 für Musterbahn vor » | LN-Dossier | vue LN |
| Was fehlt (Mitarbeiter) | « Was fehlt für meine Schicht? » | Sakra-Mappe | personne connectée |
| Wo steht die Baustelle | « Wo steht Hanau? », « Was ist offen auf A746331? » | Kasten, Checkliste, LN, Zeitbefund | vue plan |
| Was ist heute wichtig | « Was ist heute wichtig? » (le briefing) | la file de décision du profil | tout profil |
| Wie viel | « Wie viel kostet die Woche? », « Wie viele Stunden hat Hanau? » | Wochenbilanz, Lohnkern | Lohn, GF, Statistiker |

Une question d'une famille interdite au profil reçoit le refus nommé et la personne qui peut la poser. Les familles « Wo steht » et « Wie viel » peuvent arriver dans un second lot si le premier déborde, et le concept le dira.

## 4. Le dialogue

1. **Réponse partielle d'abord.** « Wer am 02.10.2026 » sans fonction ni heure : l'assistant dit qui est planifié ce jour-là, qui est libre, qui manque, puis « Für welche Funktion ? » avec les sigles du catalogue cliquables et les horaires des Schichten du jour. Un clic complète la question et relance.
2. **Suivi.** La dernière question reste en mémoire : « und am Freitag ? » reprend fonction, heure et lieu. « Und für die SA ? » reprend la date.
3. **Proposition de la famille la plus proche.** « Ich habe das als Frage nach dem Plan verstanden : wer arbeitet am 2.10. ? » avec un bouton « ja ».
4. **Réponses longues.** Une synthèse en tête, puis les détails par personne, dépliables.
5. **Toujours la source et la limite.** « Source : Wochenplan KW 40 », « Les disponibilités n'ont pas été lues ».

## 5. La voix

1. **Dictée** par la reconnaissance du navigateur, offerte seulement quand l'appareil la porte, après un accord donné une fois sur cet appareil avec la phrase qui dit que le navigateur peut confier l'audio à son fournisseur. Sans accord, aucun micro.
2. **Lecture à voix haute** par la synthèse locale de l'appareil, dans la langue de l'écran ; un bouton par réponse ; arrêt d'un clic.
3. **Mode mains libres** (chantier) : dictée puis lecture automatique de la réponse, activable dans le module.
4. Les mots du catalogue (sigles, lieux, noms) que la reconnaissance déforme passent par le même normaliseur que l'écrit.

## 6. Les gadgets de l'écran

1. Exemples cliquables par profil, dans la langue.
2. Historique (cinquante, sur l'appareil), relecture d'un clic, effacement.
3. Favoris épinglés.
4. « Was ist heute wichtig ? » en un bouton : le briefing du profil.
5. Gestes rapides sur une réponse : ouvrir, préparer, demander, copier, partager dans le chat du chantier.
6. Retour « hilfreich / nicht hilfreich » sur une réponse, compté sur l'appareil et visible dans la Diagnose (ce que l'assistant ne sait pas répondre devient une liste à traiter).

## 7. Les règles qui ne bougent pas

Aucun modèle externe, aucun texte qui part. Le droit du profil se juge avant toute lecture. Trois états partout, jamais un 0 inventé. Un geste n'écrit que par une porte de la maison, après un clic, avec sa trace. Les noms de personnes ne vont dans aucun journal hors de l'appareil. L'historique est sur l'appareil, effaçable.

## 8. Ce qui se mesure

Bancs à deux étages sur le monde inventé de S8, un cas par famille et par langue, plus les trente questions mal écrites du corpus de test (dont la question exacte de le propriétaire, « Wer am von 02.october 2026 »). Registre des écrans avec l'entrée `assistent` et ses recettes, sonde de la clause 310, captures de la clause 311. Un indicateur : la part des questions reconnues parmi celles posées sur l'appareil, lisible dans la Diagnose.

## 9. Les étapes

A. Compréhension robuste et réponses partielles (clause 320), les familles Wer arbeitet, Wer ist frei, Wer fehlt, Was läuft ab. B. Le module : écran, menu, droits, historique, favoris, exemples, gestes rapides. C. La voix : dictée avec accord, lecture, mode mains libres. D. Le briefing « Was ist heute wichtig ? » et les familles Wo steht, Wie viel. E. Le retour hilfreich et l'indicateur de la Diagnose. Les étapes A à C partent le 01.10 au soir ; D et E suivent.
