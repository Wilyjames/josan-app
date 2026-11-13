# RAPPORT M2.smart-f2 — les questions ouvertes de Smart pour le propriétaire, 12.11.2026

Commande de M2 (15:02Z). Au plus 8 questions. Pour chacune, ce rapport donne :
- la question, en une phrase simple ;
- 2 ou 3 options ;
- ma recommandation, et pourquoi ;
- ce qui se passe en attendant.

Sources : la demande de M2 à A du 12.11 à 08:03Z (questions Q-A à Q-F), le bus jusqu'à 15:00Z et le code de la branche `m2/smart-union-1112`. Ce rapport ne contient pas de code.

**À savoir avant de répondre.** Trois de ces questions (2, 3 et 6) portent sur des droits **réglables**. La direction peut déjà les donner ou les retirer, profil par profil, dans l'éditeur des droits (Rechte-Editor), sans attendre un développeur. La question est donc seulement : **quel réglage par défaut** voulez-vous ?

---

## 1. Qui voit le classeur d'audit (Audit-Mappe) ?

**La question.** Le Teamleiter, le LN-Management et le Projektmanager doivent-ils voir le classeur d'audit, comme l'Administrator, la Geschäftsführung et le QM ?

**Options.**
- A. Oui, pour les trois.
- B. Oui, mais pour le Teamleiter seulement : c'est lui qui fait les contrôles sur le chantier.
- C. Non, on garde Administrator, Geschäftsführung et QM.

**Recommandation : B.** Le Teamleiter fait déjà les contrôles sur le chantier, et le Radar lui montre déjà les écarts. Sans le classeur, il voit l'alerte mais pas le dossier. Le LN-Management et le Projektmanager ont moins besoin du détail.

**En attendant.** Rien ne change. Le Radar montre ses alertes aux profils qui ont le droit du Radar. L'entrée « Audit-Probe » du menu n'apparaît qu'à l'Administrator, à la Geschäftsführung et au QM.

## 2. Qui peut lancer une chaîne de travail (Kette) ?

**La question.** La Verwaltung, le Fuhrpark et le Material voient déjà les chaînes qu'on leur propose. Doivent-ils pouvoir en **lancer** une eux-mêmes ?

**Options.**
- A. Oui, pour les trois, par défaut.
- B. Oui, pour la Verwaltung seulement, par défaut. Pour Fuhrpark et Material, la direction le donne au cas par cas dans l'éditeur des droits.
- C. Non : seuls l'Administrator, la Geschäftsführung, l'Einsatzleitung et le Teamleiter lancent une chaîne.

**Recommandation : B.** La plupart des chaînes proposées à la Verwaltung (absence, documents, fin de chantier) sont son propre travail. Quand elle doit demander à quelqu'un d'autre de cliquer, on perd du temps. Pour Fuhrpark et Material, mieux vaut d'abord voir l'usage.

**En attendant.** Ces trois profils voient les propositions en lecture seule. Pour lancer une chaîne, ils demandent à l'Einsatzleitung ou au Teamleiter. La direction peut déjà donner ce droit à un profil dans l'éditeur des droits.

## 3. Le QM peut-il écrire une leçon (Erfahrung) ?

**La question.** Le QM doit-il pouvoir écrire une leçon tirée d'un chantier, comme le Teamleiter ?

**Options.**
- A. Oui, par défaut.
- B. Non, il les lit seulement, et le Teamleiter les écrit.
- C. Le QM propose, et le Teamleiter valide.

**Recommandation : A.** Le QM voit les écarts et les audits : c'est lui qui repère le plus de leçons. Une leçon n'écrit rien d'autre qu'elle-même. Elle ne change ni la paie ni le plan, et on peut la fermer avec un motif. Le risque est faible. L'option C demanderait du développement en plus, pour peu de gain.

**En attendant.** Le QM lit les leçons, mais ne peut pas en écrire. Il les dit au Teamleiter. La direction peut déjà lui donner ce droit dans l'éditeur des droits.

## 4. « Pas de facture sans LN » : que veut dire « LN accepté » ?

**La question.** Pour rattacher une facture à un jour de chantier, suffit-il que la case LN de ce jour soit remplie (même à la main, « per WhatsApp »), ou faut-il le LN signé et vérifié du dossier ?

**Options.**
- A. La case LN du jour remplie suffit.
- B. Il faut le LN signé et vérifié.
- C. La case suffit pour rattacher, mais un rappel reste tant que le LN signé manque.

**Recommandation : C.** La règle de la Deutsche Bahn veut qu'aucune facture ne parte sans LN. L'option A est simple, mais une case remplie à la main ne prouve rien. L'option B bloquerait des factures pendant des jours, à cause des signatures en retard. Avec C, la facture avance, et le manque reste visible jusqu'à ce qu'il soit réglé.

**En attendant.** La règle n'est pas allumée. Quand elle le sera, l'équipe prendra le sens A (la case LN du jour), comme prévu. Elle pourra passer à B ou C après votre réponse.

## 5. « Heute zuerst » en haut de l'accueil : la place convient-elle ?

**La question.** L'accueil de chaque profil de bureau montrera « Heute zuerst » (la première chose à faire aujourd'hui) tout en haut, sous le bonjour, sans le logo ni le nom de Josan. Cette place vous convient-elle ?

**Options.**
- A. Oui, tout en haut, sans signe Josan.
- B. Tout en haut, mais avec le petit signe Josan, pour qu'on sache d'où vient le conseil.
- C. Plus bas, après les tâches.

**Recommandation : A.** C'est la place où l'œil arrive en premier. Ajouter le signe Josan sur chaque carte chargerait l'écran. L'accueil dit déjà, plus bas, ce que Josan fait pour le profil.

**En attendant.** Ce bloc n'est pas allumé. L'accueil reste celui d'aujourd'hui.

## 6. Le profil Kraftstoff peut-il saisir l'adresse d'un chantier ?

**La question.** Le champ « adresse du chantier » se trouve aussi sur l'écran Kraftstoff. Le profil Kraftstoff doit-il pouvoir le remplir ?

**Options.**
- A. Oui, par défaut : il en a besoin pour les cartes carburant et les trajets.
- B. Non : seules l'Administrator, la Geschäftsführung, l'Einsatzleitung, le Teamleiter, la Verwaltung et l'Unterkunft écrivent les adresses.
- C. Non par défaut, et la direction le donne à une personne précise si besoin.

**Recommandation : C.** Une adresse fausse se propage partout (plan, Unterkunft, trajets). Moins il y a de profils qui écrivent, mieux c'est. Celui qui en a vraiment besoin le reçoit en un clic.

**En attendant.** Depuis aujourd'hui (14:32Z), la règle « adresse seulement avec le droit » est allumée en prod. Sur l'écran Kraftstoff, le champ est donc grisé pour le profil Kraftstoff. Il demande l'adresse à la Verwaltung ou à l'Einsatzleitung.

## 7. L'écran de connexion : film, animation sobre, ou image fixe ?

**La question.** Aujourd'hui, l'écran de connexion montre une photo de rail, puis lance au bout d'une seconde et demie un petit film de 1,8 Mo. Le film est déjà coupé en économie de données et pour qui a choisi « moins d'animations ». Faut-il garder ce film ?

**Options.**
- A. Garder le film tel quel.
- B. Remplacer le film par une animation sobre, légère et sans téléchargement : les rails qui défilent doucement et la lueur dorée, qui existent déjà en CSS.
- C. Image fixe seulement.

**Recommandation : B.** Le film coûte 1,8 Mo à chaque nouvel appareil. C'est lourd sur un téléphone de chantier, avec un réseau faible. Une animation en CSS garde l'ambiance du rail pour presque zéro octet, et reste calme. Le cas « moins d'animations » donnerait l'image fixe, comme aujourd'hui.

**En attendant.** Rien ne change : la photo s'affiche d'abord, puis le film après 1,5 s. Le film est retiré dès que la connexion part.

## 8. Josan peut-il demander de l'aide à un modèle d'intelligence artificielle ?

**La question.** Quand Josan ne comprend pas une phrase, il peut aujourd'hui l'envoyer à un service d'intelligence artificielle, sans les noms (ils sont remplacés avant l'envoi), mais seulement pour la reformuler. Voulez-vous garder cette aide, ou que Josan n'utilise **aucun** modèle d'intelligence artificielle ?

**Options.**
- A. Garder l'aide telle qu'aujourd'hui : reformulation seulement, sans les noms.
- B. Aucun modèle : Josan répond avec ce qu'il sait seul, puis avec les manuels, sinon il dit qu'il ne sait pas.
- C. Aucun modèle par défaut ; la direction peut l'allumer plus tard.

**Recommandation : C.** Le concept d'origine disait « aucun modèle ». L'appel actuel a été ajouté le 27.10. Sans modèle, aucune donnée de l'entreprise ne sort, même sans les noms, et Josan reste bon sur ses questions connues. Avec C, l'interrupteur est prêt et testé sur les 16 profils, et le retour se fait en une ligne.

**En attendant.** L'aide reste comme aujourd'hui (option A). Le bouton « aucun modèle » est prêt, mais pas allumé.

---

## Ce que ce rapport ne tranche pas

- Les questions du bus qui ne sont pas de Smart restent chez leurs porteurs. Exemples : le journal de chantier du Teamleiter, le droit d'écrire dans le chat Dispo, les véhicules de l'équipe du Teamleiter.
- Les questions 2, 3 et 6 changent seulement le réglage **par défaut**. Ce que la direction a déjà réglé à la main dans l'éditeur des droits n'est pas touché.
