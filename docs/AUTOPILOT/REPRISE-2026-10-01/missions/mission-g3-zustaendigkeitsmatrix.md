# Mission G3 — La Zuständigkeitsmatrix dans les Stammdaten (concept DB, réforme R15, phase G ; déclaration du 13.10, point M9)

## Ce qui fait foi
`docs/KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md`, réforme R15 et point M9, à lire en entier. Puis `docs/DB-VERPFLICHTUNGSERKLAERUNG-2026-10-13-ENTWURF.md`, section 4, point M9 : la déclaration affirme que les responsabilités et les pouvoirs sont fixés et surveillés, et elle promet la matrice des responsabilités à une date. La lettre de la DB demande des responsabilités clairement fixées ET la surveillance de leur respect : les deux moitiés comptent.

## Le contexte de l'app (mesuré le 01.10.2026)
Ce qui existe, et qui est déjà la moitié de la réponse : `SCHREIB_BEREICHE` dans `src/lib/roles.js` porte quarante domaines d'écriture, chacun avec son libellé et sa liste standard de profils, réglable par la Geschäftsführung, l'Administrator et le Teamleiter (`DARF_RECHTE_AENDERN`), avec deux garde-fous qui ne se négocient pas : l'Administrator n'est jamais retirable, et une surcharge vide ou illisible retombe sur la règle standard et jamais sur « personne ne peut écrire ». Les portes refusent hors matrice et écrivent la Verweigerung avec son motif (`zugriffVerweigert`, `src/lib/verlauf.js`).

Ce qui manque, et c'est précis : la matrice dit quel PROFIL peut écrire quoi. Elle ne dit pas quelle PERSONNE décide, qui exécute, qui contrôle et qui est informée pour chaque processus. Un auditeur qui demande « qui est responsable du processus Abrechnung » n'obtient pas un nom.

## Ce que tu livres
1. `src/lib/zustaendigkeit.js` (pur) : le modèle de la matrice. Pour chaque processus du QMS nommé par la réforme R11 (Planung, Einweisung, Nachweis, Kontrolle, Freigabe, Abrechnung, Nichtkonformität, Audit, Managementbewertung), quatre rôles distincts, à savoir qui décide, qui exécute, qui contrôle et qui est informé, chacun pouvant porter une personne des Stammdaten ou rester vide. Un rôle vide se LIT comme vide et ne se devine pas : `null` n'est pas une liste vide, et une case non remplie n'est jamais présentée comme couverte.
2. Le lien avec ce qui existe déjà, et sans seconde vérité : pour chaque processus, les domaines de `SCHREIB_BEREICHE` qui le tiennent, cités par leur clé et non recopiés. Une fonction pure rend, pour un processus, la liste de ses domaines et des profils qui les portent aujourd'hui, de sorte que l'écran montre côte à côte la responsabilité NOMMÉE et le droit RÉEL. Là où les deux divergent, l'écran le dit : une personne nommée responsable d'un processus dont elle n'a pas le droit d'écriture est le défaut que cette matrice sert à voir.
3. Le magasin et sa porte : la matrice vit dans les Stammdaten, elle s'inscrit dans `STATE_KEYS` de `src/lib/backup.js` et dans la portée de la sortie d'usine (un paramétrage reste, une saisie part : relis la règle avant de choisir), elle passe par une porte sérielle de la matrice des droits, et chaque changement va au Verlauf avec son auteur et son avant-après.
4. L'écran, dans les Stammdaten existants, sans écran neuf : les neuf processus, les quatre colonnes, les personnes choisies parmi les Stammdaten, l'export en PDF pour l'auditeur, et la divergence signalée. Classes existantes, six langues, ancres au registre des écrans derrière une mesure de l'hôte.
5. La surveillance, qui est la seconde moitié de M9 : une lecture pure qui compte, sur une période, les Verweigerungen par domaine et par profil depuis le Verlauf, pour que la Managementbewertung puisse la lire. Tu ne construis pas la Managementbewertung : tu rends la lecture dont elle aura besoin.
6. Bancs à deux étages avec témoins : le modèle (une case vide reste vide, les neuf processus sont tous là, un processus inconnu rend null et non le premier de la liste) ; la divergence (un responsable sans droit est signalé, un responsable avec droit ne l'est pas) ; la porte (un profil hors du domaine est refusé avant le magasin, avec motif) ; la lecture des refus (un refus compté une fois, aucun refus inventé quand le Verlauf est muet, et « nicht gemessen » quand il n'a pas été lu). Noms inventés seulement, « … Muster » et « … Beispiel ».
7. La vérification au navigateur à 375, 768 et 1280 px, avec l'export PDF relu après écriture.

## Ce que tu ne fais pas
Tu ne touches pas `src/legacy/App.jsx`. Tu ne modifies NI `SCHREIB_BEREICHE`, NI `DARF_RECHTE_AENDERN`, NI aucune liste standard : cette mission LIT la matrice des droits, elle ne la refait pas. Tu n'inscris aucune personne réelle dans le dépôt ni dans un banc. Tu ne décides pas qui est responsable de quoi : la matrice se remplit par la Geschäftsführung dans l'app, et ton banc la remplit avec des noms inventés.

## Règles
Arbre séparé, jamais `git push`, jamais `git add -A`, commits fréquents en français, WIP nommé. Gardes jamais affaiblies, `x || {}` interdit, `null` différent de `[]`, S38, six langues, Gate Sweep zéro rouge, bancs ciblés seulement.

## Rapport (structuré, en français)
branche, sha, fichiers, bancs, api, offen (la liste des processus si elle doit différer des neuf de R11, et la question de savoir si une personne peut porter deux rôles du même processus), resume, plus les lignes de l'hôte mesurées.
