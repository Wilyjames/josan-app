# Demande d'accès partenaire Booking et Airbnb

Préparée le 01.10.2026 pour le propriétaire, JOSAN GmbH. C'est vous qui envoyez ces demandes : elles engagent l'entreprise, pas moi.

## 1. Pourquoi cette demande

Le module Unterkunft de JOSAN examine, pour chaque salarié et chaque mission planifiée, s'il revient moins cher et moins fatigant de loger l'homme près du chantier que de lui payer la route tous les jours. L'examen est automatique depuis aujourd'hui : l'application sélectionne les candidats, chiffre la comparaison, et un responsable décide.

Il manque la dernière étape. Pour trouver le logement, l'application quitte aujourd'hui l'écran et ouvre Booking ou Airbnb dans un onglet, avec les seuls paramètres que leurs liens publics acceptent, et le responsable recopie ensuite l'offre à la main. Chaque dossier coûte donc une recherche hors de l'outil et une ressaisie.

Avec un accès partenaire, les offres, les prix et les disponibilités s'afficheraient dans l'écran de décision, à côté du comparatif. La recherche, la comparaison et la décision tiendraient dans un seul geste.

## 2. Ce que JOSAN est, en trois phrases

JOSAN GmbH est une entreprise allemande de travaux ferroviaires. Elle planifie chaque semaine des équipes sur des chantiers répartis sur plusieurs Länder, et elle loge régulièrement ses salariés à proximité des chantiers lorsque la distance quotidienne devient déraisonnable. Les réservations sont faites par l'entreprise, pour ses propres salariés, et payées par elle.

Volume à indiquer avant l'envoi, parce qu'un chiffre faux dans une demande de partenariat se retourne contre celui qui l'écrit : nombre de nuitées réservées sur les douze derniers mois, nombre de logements distincts utilisés, et montant annuel. Ces trois nombres sont dans vos écritures ; je ne les invente pas ici.

## 3. Ce que nous demandons

**À Booking.** L'accès à la Demand API, dans le périmètre « recherche et disponibilité », pour un usage interne de planification. Nous ne revendons rien et nous n'affichons aucune offre à des tiers : l'utilisateur final est notre propre personnel de planification. La demande se dépose sur le portail développeurs de Booking, qui exige un partenariat accordé avant toute clé.

**À Airbnb.** Il n'existe pas d'accès ouvert. La demande porte donc sur l'admission à un programme partenaire, ou à défaut sur la confirmation écrite qu'aucun accès programmatique n'est disponible pour un usage de ce type. Cette réponse, même négative, a de la valeur : elle clôt la question au lieu de la laisser ouverte dans le concept.

## 4. Ce que nous ferions de l'accès, et ce que nous ne ferions pas

Nous afficherions les offres correspondant au séjour recherché, à nos propres planificateurs, dans un écran interne. Nous enregistrerions pour chaque décision le lien, le prix, la capacité, les conditions d'annulation et la date de vérification, comme nous le faisons déjà à la main.

Nous ne publierions aucune offre vers l'extérieur, nous ne construirions aucun comparateur public, et nous ne transmettrions ni le nom ni l'adresse privée d'un salarié à une plateforme. Ce dernier point est déjà tenu dans le code : la fonction qui construit une recherche externe n'a aucun paramètre pour le domicile, donc elle n'a rien à laisser fuir.

## 5. Les trois questions à poser dans la demande

Premièrement, les conditions exactes d'affichage imposées aux partenaires, pour savoir si un écran interne les respecte sans aménagement. Deuxièmement, si l'accès couvre la disponibilité en temps réel ou seulement le catalogue, parce qu'une disponibilité vieille d'un jour ne sert à rien pour un départ le lendemain. Troisièmement, le coût, s'il y en a un, et sa forme : abonnement, commission, ou gratuité contre volume.

## 6. Ce qui se passe si la réponse est non

Rien ne s'arrête. L'application continue de préparer la recherche et d'ouvrir la plateforme, et je peux rassembler tous les critères du concept dans un panneau unique à l'intérieur du module, avec le budget du séjour calculé, les liens de toutes les plateformes voulues, la fiche prête à copier et un seul endroit où coller l'offre trouvée pour qu'elle entre d'un coup dans le dossier. Cela ne demande aucun accès, et cela retire la ressaisie sans retirer la sortie de l'écran.

Une troisième voie existe aussi : un comparateur tiers qui donne accès à plusieurs plateformes par un seul contrat. C'est un abonnement de plus et une dépendance de plus, et cela ne se décide pas avant d'avoir la réponse des deux premiers.

## 7. Ce qu'il faut de vous avant l'envoi

Les trois nombres du paragraphe 2, le nom et la fonction du signataire, et l'adresse de contact que JOSAN veut donner. Le reste du texte est prêt.
