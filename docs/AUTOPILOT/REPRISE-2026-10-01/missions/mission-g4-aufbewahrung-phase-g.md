# Mission G4 — L'aufbewahrung de la phase G (concept DB, réforme R10, part de la phase G ; déclaration du 13.10, point M3)

## Ce qui fait foi
`docs/KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md`, réforme R10 et point M3, à lire en entier, et le §6 du même concept, qui nomme la sauvegarde en pause comme un risque au regard de M3. Puis `docs/DB-VERPFLICHTUNGSERKLAERUNG-2026-10-13-ENTWURF.md`, section 4, point M3 : c'est le seul point que la déclaration qualifie de non atteint, et le tableau de la section 5 en nomme quatre morceaux. Cette mission porte les trois morceaux de la phase G, et seulement eux.

## Ce que la phase G porte, et ce qu'elle ne porte pas
La phase G porte trois choses : la durée de conservation écrite, le retrait du produit du moyen de remise à zéro du Verlauf, et la reprise de la sauvegarde quotidienne. La chaîne d'empreintes d'un enregistrement au suivant et l'ouverture d'une archive mensuelle hors de l'application sont de la phase H et ne sont PAS de cette mission : les promettre ici produirait une date que personne ne tient.

## Le contexte de l'app (mesuré le 01.10.2026)
Ce qui existe déjà et qui est bon : chaque document posé porte une empreinte SHA-256 sur ses octets (`src/lib/dokument/empreinte.js`, posée par `saveFile`) ; le Datencenter est la source unique des documents ; le Verlauf a un archivage, et un débordement n'est pas jeté mais versé à l'archive, laquelle ne se réécrit que sur une lecture fraîche du serveur ; l'application elle-même n'offre AUCUNE geste qui efface le Verlauf ; la remise à zéro des tableaux de bord exige un motif, photographie les deux étages avant d'agir, conserve la Personalakte avec ses pièces et garde l'historique des remises à zéro précédentes.

Ce qui manque, mesuré : aucune durée de conservation n'est écrite nulle part dans le code ni dans les réglages ; un outil de maintenance hors de l'application peut remettre le Verlauf à zéro (`scripts/v10/balayage/verlauf-zuruecksetzen.mjs`) ; et la sauvegarde externe quotidienne n'est pas active depuis le 01.10.

## Ce que tu livres
1. Les durées de conservation, écrites une seule fois et lues partout : `src/lib/aufbewahrung.js` (pur), avec pour chaque catégorie de pièce sa durée et sa base, dix ans pour les pièces de facturation, et ce que l'app fait d'une pièce dont la durée est écoulée, qui n'est PAS de l'effacer automatiquement. Une catégorie inconnue ne reçoit pas une durée par défaut : elle rend « nicht festgelegt », parce qu'une catégorie inconnue à qui l'on donne une valeur est le défaut que cette maison connaît déjà.
2. L'affichage de cette durée là où une pièce se lit, dans le Datencenter, en six langues, sans écran neuf : la pièce dit jusqu'à quand elle est conservée, et dit « nicht festgelegt » quand sa catégorie n'a pas de durée. Rien ne s'efface, rien ne se masque.
3. Le retrait du moyen de remise à zéro du Verlauf, et il se fait par la mesure, pas par la suppression à l'aveugle : tu mesures d'abord qui l'appelle, tu vérifies qu'aucun chemin de l'application ne le touche, puis tu poses dans le script lui-même un refus qui demande une confirmation nommée et un motif, et tu écris dans ton rapport ce que le retrait du produit veut dire exactement pour ce script, qui n'est pas livré avec l'application. Si la mesure montre que l'application y touche par un chemin que personne n'avait vu, tu t'arrêtes et tu le dis : c'est un rouge, et un rouge se corrige avant le reste.
4. La reprise de la sauvegarde quotidienne n'est pas de ton ressort et tu ne la fabriques pas : elle dépend d'un service payant dont l'abonnement a été annulé le 01.10.2026. Ce que tu livres est ce que l'app peut faire sans ce service : un état lisible de la dernière sauvegarde réussie, son âge, et un avertissement nommé quand elle dépasse son âge permis, posé dans la file de décision avec son propriétaire. Un âge inconnu se lit « nicht gemessen » et jamais « à jour ». La décision de reprendre l'abonnement appartient à le propriétaire et ton rapport la pose.
5. Bancs à deux étages avec témoins : les durées (une catégorie connue rend sa durée, une inconnue rend « nicht festgelegt », aucune pièce n'est effacée par le calcul) ; la lecture de la sauvegarde (un âge mesuré avertit au bon seuil, un âge inconnu ne se présente pas comme sain, un témoin positif pour une sauvegarde fraîche) ; le script (sa garde refuse sans motif, et accepte avec).
6. La vérification au navigateur de ce qui s'affiche, aux trois largeurs.

## Ce que tu ne fais pas
Tu ne touches pas `src/legacy/App.jsx`. Tu n'effaces aucune donnée, dans aucun monde, sous aucun prétexte, et tu n'écris aucune fonction qui efface une pièce parce que sa durée est écoulée. Tu n'appliques aucune migration. Tu ne construis ni la chaîne d'empreintes ni l'archive mensuelle, qui sont de la phase H. Tu ne souscris ni ne résilies aucun service.

## Règles
Arbre séparé, jamais `git push`, jamais `git add -A`, commits fréquents en français, WIP nommé. Aucune donnée personnelle. Gardes jamais affaiblies, `x || {}` interdit, `null` différent de `[]`, six langues, Gate Sweep zéro rouge, bancs ciblés seulement.

## Rapport (structuré, en français)
branche, sha, fichiers, bancs, api, offen (la reprise de l'abonnement de sauvegarde, l'âge permis d'une sauvegarde, et le sort d'une pièce dont la durée est écoulée), resume. Plus, en toutes lettres, ce que le retrait du produit signifie pour un script qui n'est pas livré avec l'application.
