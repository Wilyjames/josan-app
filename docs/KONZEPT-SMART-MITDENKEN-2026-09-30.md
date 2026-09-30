# KONZEPT — L'app orientée « smart » : elle mitdenkt avec l'usager (clause 268)

Wortlaut 268 (30.09.2026, vers 20h05 et 20h10), mot pour mot : « l app entiere doit etre rendu smart..l app doit mitdenken avec l usager..relechir en profondeur sur toutes les problematiques , assister l usager dans tout les domma domaines...le mindset de l app doit etre verbessern , rendu plus smart..ca ne doit pas seulement etre une app qui reagit a cequi est defini mais une app qui sur la base de ce qui est la peut prevoir , reflechir , mitdenken , proposer les solutions de facon proactive , prevenir , reflechir,,,oriente l application dans ce sens » ; « l application doit etre orienter smart ».

## 1. Là où l'app pense déjà

Le Planungsassistent (les candidats d'une ligne, chacun avec son « Warum dieser Vorschlag ? » et ses poids ; les habitudes de l'Einsatzleiter, clause 250 (6)) ; la file unique de décision (D4 : dix-sept règles qui lisent les faits et disent à chaque profil ce qui attend une décision, avec la cible et le motif ; le Morgen-Digest) ; le radar « nicht planbar » et le refus de planification qui nomme la pièce ; les avertissements ArbZG et les collisions du plan ; la Wirtschaft (E1 : les lacunes nommées avant le verdict, la comparaison à la médiane avec le bon dénominateur, les Befunde avec cause, effet et efficacité, le simulateur) ; l'Unterkunft-Entscheidung (F2 : la formule, l'économie, l'urgence, ce qui n'est pas mesuré) ; la complétude des documents (§12.2) ; le réajustement des heures avec trois regards (E4) ; System-Health et les onze contrôles ; les rappels PSA et sécurité par fonction ; la Sakra-Mappe qui dit ce qu'elle n'a pas lu.

Ce qui manque : ces intelligences sont des ÎLOTS, chacun dans son écran, et presque toutes RÉAGISSENT à ce qui est défini (une règle, un seuil) ; peu PRÉVOIENT (ce qui va manquer, ce qui va échoir, ce qui va coûter), peu PROPOSENT une solution complète (« voici les trois personnes qui peuvent prendre cette Schicht, la plus proche, avec ses papiers en règle »), et aucune n'explique à l'usager, au moment du geste, ce que l'app a vu.

## 2. Le mindset, en cinq règles

1. **Prévoir avant de réagir** : chaque domaine sait ce qui va manquer (personnes, pièces, matériel, heures, argent) à un horizon (demain, la semaine, le mois) et le dit avant que ça manque.
2. **Proposer une solution, pas seulement un problème** : un manque nommé vient avec ses issues classées (les candidats, le remplacement, le report, l'exception motivée) et le geste pour les prendre.
3. **Expliquer** : chaque proposition dit sur quoi elle se fonde (« Warum ? »), comme le Planungsassistent le fait déjà ; une proposition sans explication n'est pas une proposition.
4. **L'humain décide, l'app se souvient** : une proposition acceptée ou refusée l'est avec son motif, tracée ; l'app apprend les habitudes de la maison (comme l'Assistent apprend le style de l'Einsatzleiter) et ne répète pas ce qui a été refusé sans raison neuve.
5. **Rien n'est inventé** : ce qui n'est pas mesuré se dit « nicht gemessen » ; une prévision porte son incertitude ; une règle de droit ou d'argent ne se déduit pas d'une corrélation (E1 : une corrélation n'est pas une cause).

## 3. L'architecture : une seule couche qui pense, des écrans qui montrent

1. **Les faits** (le monde) : ce que la file unique lit déjà (plan, Nachweise, pièces, échéances, Befunde, heures, matériel, logements, véhicules, argent), étendu à chaque domaine ; une clé absente est « nicht gemessen », jamais zéro.
2. **Les règles qui pensent** (le catalogue « Mitdenken ») : à côté des règles de décision de D4, des règles de PRÉVISION et de PROPOSITION, chacune avec sa source, son horizon, sa cible, son explication, ses issues, son propriétaire ; écrites en pur, testées une par une, listées dans un registre lisible par Wilfrid (comme les règles de la file).
3. **Les propositions** (la sortie) : un objet unique `{ regel, was, warum, horizont, loesungen[], geste, sicherheit }` rendu au bon endroit : dans la file unique et le Morgen-Digest (le poste de pilotage), ET dans l'écran du geste (la cellule du plan, le Schicht-Detail, la Personalakte, le Postfach), sans deuxième vérité.
4. **La mémoire des décisions** : chaque proposition acceptée, refusée ou reportée est tracée avec son motif (Verlauf, code d'action) ; les règles lisent cette mémoire (ne pas reproposer ce qui a été refusé pour cette Schicht ; proposer d'abord ce que la maison accepte d'habitude).
5. **La mesure** : combien de propositions, combien acceptées, combien de manques évités (une Schicht sans SA détectée trois jours avant, un certificat renouvelé avant l'échéance) ; c'est la Managementbewertung (concept DB, R14) qui le lit.

## 4. Domaine par domaine : ce que l'app doit prévoir et proposer

1. **Planification** : les Schichten de la semaine prochaine sans personne qualifiée, avec les candidats (papiers en règle, proximité, habitudes, ArbZG tenu) ; les personnes en surcharge (heures, repos) avant qu'elles ne le soient ; un chantier sans Sakra le jour où il y a du matériel ; le remplacement proposé quand une absence est déposée ; les Kombinationen et les fonctions manquantes de l'équipe.
2. **Personnes** : les pièces qui échoient dans trente, soixante, quatre-vingt-dix jours et la personne qui les tient ; les Unterweisungen dues avant l'Ersteinsatz ; l'onboarding non terminé ; les Eignungen à renouveler ; la fatigue (heures cumulées) ; les anniversaires de contrat et les fins de période d'essai.
3. **Nachweise et documents** : les Schichten passées sans LN après 48 h ; les LN envoyés sans retour après n jours ; les Checklisten et Kontrollen dues ; les scans sans Zeiger avec la proposition de rangement (Datencenter, 267) ; les doublons ; les Rückgaben en attente.
4. **Matériel** : le matériel à sortir demain et son Verbrauch attendu ; le matériel dehors trop longtemps ; le stock qui ne couvrira pas la semaine ; les statuts de matériel du LN (262) incohérents avec le plan.
5. **Argent** : les factures dues sans LN accepté ; les Erlöse réalisés non facturés ; les écarts au budget avant la fin du mois ; les décisions de logement et de trajet qui coûtent plus que l'alternative ; les paiements attendus et leur retard ; la marge par chantier prévue, pas seulement constatée.
6. **Sécurité et conformité** : l'ArbZG avant la planification, pas après ; les non-conformités ouvertes qui dépassent leur délai ; les mesures dont l'efficacité n'a pas été vérifiée ; les audits dus ; les échéances de la déclaration DB (concept DB, phases G, H, I).
7. **Logements et trajets** : la décision de logement proposée dès qu'un chantier lointain est planifié ; le partage de chambre possible ; la maison qui se libère ; le trajet trop long pour l'heure de début.
8. **Communication** : qui n'a pas lu une consigne critique ; qui n'a pas confirmé sa Schicht avant l'heure limite ; les rapports non lus par la Geschäftsführung.

## 5. Comment ça se construit (sans casser la règle de la maison)

1. Le registre des règles « Mitdenken » vit à côté de `lib/entscheidungen.js`, pur, une règle = un fichier, un banc par règle avec des mondes inventés ; chaque règle cite le Wortlaut qui la fonde.
2. Les propositions traversent la file unique (D4) et arrivent dans les écrans par une seule composante (« Vorschlag ») qui montre le « Warum » et les issues ; la composante existe déjà en germe dans le Planungsassistent.
3. Les portes ne changent pas : une proposition acceptée appelle la porte du domaine (planifier, remplacer, ranger, facturer) qui garde sa garde et sa trace.
4. Les prévisions sont des calculs sur ce qui est là (plan, échéances, historique) ; aucun modèle externe, aucune donnée personnelle qui sort de la maison ; une prévision porte son horizon et son incertitude.
5. Chaque vague : dix règles, un domaine, ses bancs, sa mesure d'utilité ; l'ordre proposé : Planification et Personnes (le cœur, et la déclaration DB), puis Nachweise et Documents (avec 266 et 267), puis Argent, puis Matériel, Logements, Communication.

## 6. Ce que Wilfrid décide

L'ordre des domaines ; l'horizon par défaut des prévisions (trente jours ?) ; si une proposition refusée trois fois se tait ; et le mot de la maison pour ces propositions à l'écran (« Vorschlag », « Hinweis », « Mitdenken »).
