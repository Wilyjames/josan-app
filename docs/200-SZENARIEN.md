# Les 200 scénarios — l'app à l'épreuve d'une vraie semaine


> **Ce que vous lisez.** Chaque ligne ci-dessous est un test qui TOURNE. La
> liste n'est pas rédigée à la main : elle est extraite des fichiers
> `src/__tests__/szenario200.*.test.js`. Si un scénario tombe un jour, la
> suite devient rouge — impossible de décrire ici quelque chose que l'app ne
> fait pas.
>
> Ils vont du geste le plus petit (une heure tapée, un zéro qui n'est pas un
> vide) à la traversée complète : un salarié part au chantier, le matériel
> sort, l'avance est déduite, le mois se clôture, la direction lit sa marge.
>
> **Comment les relancer** — dans un terminal, à la racine du projet :
>
> ```bash
> npx vitest run src/__tests__/szenario200
> ```


---

## ① L'INFINIMENT PETIT (1 à 40)

*Demande de le propriétaire (07.08) : « 200 scénarios qui simulent tous les workflows de tous les modules et fonctions — de l'action infiniment petite à l'infiniment grande ». Ce premier fichier tient le bas de l'échelle : UN geste, UN champ, UNE valeur limite. Ce sont les briques sur lesquelles tout le reste repose — une heure mal découpée, un zéro pris pour un vide, et la paie ment.*


**① l'infiniment petit — un geste, un champ, une valeur limite**

- `001` un nom tapé avec des espaces en trop est nettoyé, jamais rejeté
- `002` un champ vide, null ou undefined donne la même chaîne vide
- `003` une heure se lit avec deux-points ou avec un point
- `004` une heure invalide ne rend pas zéro — elle rend null
- `005` une plage horaire se découpe en début et fin
- `006` une plage illisible ne fabrique pas d'horaire
- `007` les minutes s'affichent en heures:minutes, jamais en décimal
- `008` un montant s'écrit à l'allemande, virgule décimale
- `009` un téléphone allemand se normalise en indicatif international
- `010` les initiales d'un nom composé prennent deux lettres
- `011` un slug supporte les accents allemands sans les casser
- `012` une croix de tableur se lit sous toutes ses graphies
- `013` une date se rend en ISO local, sans décalage de fuseau
- `014` le lundi + décalage donne le bon jour de la semaine
- `015` une semaine à cheval sur deux mois garde ses deux mois
- `016` le numéro de semaine ISO tient au passage d'année
- `017` une date illisible rend null, pas la date du jour
- `018` le code d'une fonction se lit sur le nombre de tête
- `019` un code inconnu du catalogue n'est pas inventé
- `020` le libellé officiel se reconstruit depuis le code seul
- `021` une fonction SAKRA est reconnue comme telle
- `022` les catégories de temps se reconnaissent par leur sigle
- `023` une catégorie au Grundlohn nu ne porte aucun Zusatz
- `024` le Zusatz global d'un code se lit dans la table
- `025` un Zusatz individuel à ZÉRO est une décision, pas un vide
- `026` le régime du contrat se lit sur son identifiant
- `027` le droit aux congés se DÉRIVE du contrat (n°64.2)
- `028` sans contrat réglé, le droit ne s'invente pas
- `029` la classe d'imposition reste dans 1..6 ou vide
- `030` le régime d'heures supplémentaires vaut AZK par défaut
- `031` un mois pile au contrat ne bouge pas le compte
- `032` l'excédent alimente le compte, le manque le vide
- `033` un solde NÉGATIF est possible — il se signale, il ne se maquille pas
- `034` la chaîne AZK reporte le solde de mois en mois
- `035` NEU = Vormonat + Aufbau − Abbau, toujours
- `036` une PLZ allemande se repère dans une adresse libre
- `037` la même PLZ vaut « nah », la même région « mittel »
- `038` sans PLZ, la ville sert de repli
- `039` le catalogue des statuts ne contient QUE ceux décidés
- `040` un Kasten vide n'invente aucun Einsatz

---

## ② LA PLANIFICATION ET SES VERROUS (41 à 65)

*Le Kasten est le cœur battant : c'est là qu'un nom entre, qu'un statut tombe, qu'une heure se compte. Tout le reste de l'app — la paie, le LN, le carburant, la rentabilité — n'est qu'une lecture de ce qui est écrit ici. Un statut mal interprété à cet étage se propage partout.*


**② la planification et ses verrous**

- `041` un Einsatz écrit produit exactement une ligne, avec ses minutes nettes
- `042` trois jours planifiés donnent trois lignes, pas une
- `043` une case sans heure ni chantier ne crée rien
- `044` le nom FACTURÉ prime sur le nom déclaré, partout
- `045` Erfolgreich : ça compte, ça paie, ça majore, ça donne droit au carburant
- `046` Storniert : plus rien nulle part (n°116)
- `047` Ausfallschicht BEZAHLT : payée, mais sans majoration ni carburant
- `048` Ausfallschicht UNBEZAHLT : documentée, jamais payée
- `049` Problem reste une prestation exécutée — le litige ne retire pas le travail
- `050` un Schicht STORNIERT sort du décompte de la semaine
- `051` le décompte par Mitarbeiter additionne ses minutes
- `052` deux personnes sur le même jour comptent séparément
- `053` le décompte par FONCTION suit le catalogue, pas le texte libre
- `054` allEinsaetze rassemble toutes les semaines, indice compris
- `055` on retrouve les Schichten d'une personne sur une PÉRIODE (n°33)
- `056` une période hors plan ne trouve rien — et ne plante pas
- `057` les chantiers ACTIFS se listent sans doublon ni case vide
- `058` une semaine emballée puis déballée est identique à l'original
- `059` le dernier jour actif avant celui-ci est retrouvé
- `060` reprendre l'équipe de la veille remplit le vide, sans écraser
- `061` un verrou passé à darfName écarte la personne mais GARDE sa ligne
- `062` la clé d'une Schicht identifie bloc, jour et ligne — jamais la position
- `063` la fin d'une Schicht se calcule sur le vrai jour
- `064` avant la fin, le Mitarbeiter peut confirmer lui-même
- `065` APRÈS la fin, il ne peut plus — seule l'Einsatzleitung tranche (§2)

---

## ③ UNE JOURNÉE ORDINAIRE CHEZ JOSAN (66 à 95)

*Ici on ne teste plus des fonctions : on suit des GENS. Lundi 03.08.2026, chantier Kaiserslautern Hbf. Dorian et Timon y sont planifiés, Anna tient la Verwaltung, Romuald la Materialwirtschaft, Lili la paie. Chaque scénario est un geste que quelqu'un fait vraiment dans l'app, et ce que ce geste déclenche AILLEURS. C'est cette traversée qui compte : un module qui marche seul ne prouve rien.*


**③ 05 h 30 — le départ : qui monte avec qui**

- `066` l'Einsatzleitung demande quels chantiers valent la question du covoiturage
- `067` l'app recommande de faire monter ensemble ceux qui HABITENT ensemble
- `068` Fabian, qui habite Karlsruhe, n'est pas embarqué de force — et on dit pourquoi
- `069` sans permis au dossier, le Fuhrpark ne peut pas affecter la voiture
- `070` Anna saisit le permis de Dorian — l'affectation passe alors
- `071` Dorian est prévenu par la cloche qu'il a la voiture
- `072` le Fuhrpark retire la voiture à Dorian pour la donner à Timon — Dorian l'apprend
- `073` une voiture AU GARAGE ne peut pas partir en covoiturage (§12)
- `074` une voiture au TÜV expiré non plus — c'est une interdiction légale
- `075` la Fahrt part avec la bonne voiture, et Timon monte dedans
- `076` une deuxième voiture vers le MÊME chantier exige un motif (Bloc 25)

**③ 06 h 15 — le matériel quitte le Lager**

- `077` Romuald sort deux ATWS pour le chantier — le mouvement est tracé
- `078` une sortie SANS destinataire est refusée (§8)
- `079` remettre à quelqu'un de NON planifié exige un motif écrit
- `080` avec le motif, la sortie passe — et le motif reste écrit
- `081` on ne sort pas plus que ce qu'il y a au Lager
- `082` le double scan dans les 10 secondes est reconnu et refusé (Bloc 19)
- `083` une quantité différente, elle, passe tout de suite — ce n'est pas un double
- `084` le stock du Lager baisse de ce qui est sorti
- `085` le matériel DÉPOSÉ sur place attend l'accusé de Dorian — et il le donne
- `085b` une remise en main propre n'attend AUCUN accusé — la confirmer n'a pas de sens
- `086` le matériel transféré vers un AUTRE chantier garde ses deux bouts
- `087` un transfert vers un chantier qui n'existe plus est refusé
- `088` une sortie annulée rend le matériel — et l'écriture d'origine RESTE
- `089` un storno SANS motif est refusé — il ne se défend pas devant un contrôleur
- `090` le soir, Dorian rend le matériel avec photo — la Prüfung s'ouvre

**③ 12 h 00 — l'avance sur salaire de Timon**

- `091` Timon demande 300 € d'avance depuis son téléphone
- `092` la Verwaltung approuve — la demande passe en genehmigt
- `093` le Lohn VOIT l'avance dans son onglet Abzüge (n°114)
- `094` Lili coche « déduit au 15 » — et le bouton ne plante PAS (n°115)
- `095` une fois déduite, l'avance ne ressort plus « à déduire » le mois suivant

---

## ④ LES BUREAUX (96 à 135)

*Pendant que le chantier tourne, quatre bureaux travaillent : la Verwaltung (dossiers, documents, congés), le LN-Management (preuves de prestation), le Kraftstoff (carburant et argent), le Fuhrpark (parc). Ce sont eux qui produisent — ou perdent — la traçabilité. Chaque scénario ici vérifie qu'un acte de bureau laisse une trace exploitable.*


**④ la Verwaltung — les dossiers qui autorisent le travail**

- `096` un type de document coché « Pflicht » est une Voraussetzung, même sans liste de fonctions
- `097` un document valable ne bloque personne
- `098` un document EXPIRÉ rend le Mitarbeiter non planifiable, avec le motif
- `099` un RENOUVELLEMENT débloque — l'ancien exemplaire périmé ne punit plus
- `100` un document DÉPOSÉ DEPUIS le 04.08 et jamais contrôlé bloque — la Verwaltung doit trancher
- `100b` mais l'ANCIEN STOCK (avant le 04.08) passe pour contrôlé — c'est voulu
- `101` le statut d'un document se lit en quatre valeurs, jamais « warnung »
- `102` la liste d'alerte contient CE qu'il faut notifier : bientôt expiré et déjà expiré
- `103` le dossier d'un Mitarbeiter marque ses documents Voraussetzung comme tels
- `104` la liste des non-planifiables nomme les gens ET les raisons
- `105` ré-enregistrer un document ne réécrit PAS sa date de contrôle
- `106` changer le VÉRIFICATEUR, en revanche, réhorodate — c'est un vrai contrôle

**④ la Verwaltung — les congés d'Anna**

- `107` les jours de congé se comptent en jours OUVRÉS, pas en jours calendaires
- `108` le solde part du droit du CONTRAT tant que rien n'est saisi
- `109` sans le droit du contrat, le solde tomberait à zéro — c'était le bug
- `110` le report de l'an dernier expire le 30.03, pas le 31
- `111` un congé approuvé décompte les jours et laisse une trace au registre
- `112` le même congé décompté DEUX fois ne double pas le compteur
- `113` annuler un congé approuvé REND ses jours
- `114` ajuster l'Anspruch à la main n'efface PAS le registre — sinon le storno rend 0

**④ le LN-Management — la preuve de ce qui a été fait**

- `115` une Schicht passée sans LN est signalée au Mitarbeiter concerné (n°110)
- `116` elle est AUSSI visible côté LN-Manager, toutes semaines confondues
- `117` une Schicht ENCORE À VENIR n'alarme personne
- `118` une Schicht STORNIERT ne réclame aucun LN
- `119` le porteur du LN est celui dont la fonction l'exige (SAKRA)

**④ le Kraftstoff — l'argent du carburant**

- `120` Dorian demande du carburant pour son trajet
- `121` le gestionnaire accepte — et DOIT écrire une note (documentation)
- `122` avec la note, l'acceptation passe et libère le montant
- `123` l'acceptation entre au Verlauf — qui a payé quoi, et quand
- `124` un refus SANS motif est impossible
- `125` un refus motivé est tracé ET notifié au Mitarbeiter
- `126` une demande déjà traitée ne se retraite pas

**④ le Fuhrpark — le parc et ses échéances**

- `127` le feu du TÜV passe au rouge quand la date est dépassée
- `128` les rappels TÜV sont étagés à 2 mois, 1 mois et 1 semaine (Wortlaut 23.07)
- `129` un TÜV expiré interdit d'utiliser le véhicule — c'est la loi, pas un réglage
- `130` un Mitarbeiter signale une panne — le Fuhrpark est prévenu
- `131` le cycle de la panne suit quatre états nommés
- `132` un chiffrage VIDE n'est pas « 0 € » — il est refusé
- `133` chiffrée, la panne peut monter à la Leitung — qui est notifiée
- `134` on ne monte PAS une panne non chiffrée à la direction
- `135` celui qui a signalé la panne apprend que sa voiture est réparée

---

## ⑤ LA FIN DE MOIS (136 à 170)

*C'est le moment où tout ce qui a été saisi devient de l'argent. Lili, la Lohnbuchhaltung, ouvre son mois. Ce qu'elle voit doit être exactement ce que le Stundenzettel imprime, et exactement ce que le Steuerberater reçoit. Trois documents, un seul chiffre.*


**⑤ le taux horaire — ce que vaut une heure**

- `136` Grundlohn seul quand la fonction ne porte aucun Zusatz
- `137` Grundlohn + Zusatz global du code
- `138` le barème INDIVIDUEL de Lili prime sur le global (Bloc 11)
- `139` la paie et le Nachweis lisent le MÊME Zusatz — plus deux tables
- `140` sans Grundlohn, aucun Zusatz ne paie personne
- `141` un taux EXPLICITE saisi pour ce MA dit déjà le total — il ne s'additionne pas

**⑤ les majorations — nuit, dimanche, férié**

- `142` un jour ouvrable de jour ne porte aucune majoration
- `143` la nuit déclenche la majoration NZ
- `144` le dimanche déclenche SZ
- `145` un jour FÉRIÉ déclenche FZ — et le taux est celui de la règle réglable
- `146` le Nachweis imprime le MÊME taux que la paie applique (décision 07.08)
- `147` changer le taux dans Konditionen change les DEUX documents
- `148` une règle DÉSACTIVÉE fait retomber le Nachweis sur le taux du gabarit
- `149` un contrat « ohne Zuschläge » voit ses heures, mais l'argent ne suit pas

**⑤ le Stundenzettel de Dorian — août 2026**

- `150` l'en-tête porte son nom, son mois et son contrat
- `151` une ligne par jour travaillé, avec sa pause déduite
- `152` le damier compte les heures sous le bon code de fonction
- `153` le total des lignes ÉGALE le total du damier — contrôle n°1
- `154` le Grundlohn se calcule sur les heures réellement comptées
- `155` une journée de 8 h ouvre un VMA, une courte n'en ouvre pas
- `156` une Schicht STORNIERT n'apparaît pas du tout au Stundenzettel
- `157` une Ausfallschicht BEZAHLT est payée mais marquée comme telle
- `158` une Ausfallschicht UNBEZAHLT ne paie rien
- `159` le total final additionne heures, primes et VMA — sans rien oublier

**⑤ le compte d'heures (AZK) de Lili — Teilzeit 80 h**

- `160` le Soll vient du contrat, pas d'un chiffre en dur
- `161` deux jours travaillés remplissent 16 h du Soll
- `162` le manque sort du compte : Abbau, et le solde peut devenir négatif
- `163` le Krank en Teilzeit n'est PAS payé (n°64)
- `164` mais ses heures RESTENT dans l'AZK-Ist (n°104) — sinon on la punit deux fois
- `165` l'Urlaub, lui, est payé ET compté
- `166` la chaîne AZK est arithmétiquement juste — contrôle n°3 du gabarit
- `167` sans contrat réglé, aucun AZK n'est inventé — le solde traverse
- `168` en régime « zuschlag », l'excédent est payé et NE va PAS au compte
- `169` le NEU d'un mois EST le Vormonat du suivant, sur toute la chaîne
- `170` la classe d'imposition accompagne le Mitarbeiter jusqu'à l'export

---

## ⑥ LES CHEFS ET LES CLOISONS (171 à 200)

*Qui voit quoi, qui décide quoi, et ce que l'entreprise lit à la fin : rentabilité, projets, avenants, logements. Plus les cas extrêmes — la sauvegarde, la démo, la remise à zéro — ceux qui ne servent qu'une fois mais où l'erreur coûte tout.*


**⑥ les cloisons — qui voit quoi**

- `171` les douze profils existent et portent chacun son nom
- `172` le Material ne voit QUE son domaine — pas la paie, pas le médical
- `173` le Kraftstoff lit le plan mais ne l'écrit pas
- `174` le Fuhrpark n'écrit ni le plan ni le stock
- `175` le Lohn voit la paie, pas les dossiers médicaux
- `176` seule la Verwaltung ouvre le médical
- `177` le master et la GF voient tout — c'est leur rôle
- `178` la règle d'écriture se demande, elle ne se devine pas
- `179` le Projektmanager a ses projets, et rien de la paie
- `180` aucun profil n'est vide — un rôle sans écran serait une porte fermée

**⑥ le Projektmanager — budget, Ist, avenants**

- `181` l'Ist du projet se lit DANS LE PLAN — zéro double saisie (n°108)
- `182` le budget consommé se compare au budget vendu
- `183` le feu passe au rouge quand le budget est dépassé
- `184` le matériel d'un jour STORNIERT n'entre pas dans l'Ist — donc pas en avenant
- `185` deux unités du même article ne s'additionnent PAS (n°109)
- `186` l'avenant porte l'unité réelle du matériel, pas « Stück » en dur
- `187` une correction manuelle de l'Ist REMPLACE le plan pour ce code (n°109)
- `188` sans correction saisie, le résultat est IDENTIQUE à l'automatique
- `189` les périodes se classent CHRONOLOGIQUEMENT, pas alphabétiquement
- `190` le circuit d'un avenant a cinq états nommés
- `191` le registre fusionne un chantier saisi AVEC et SANS client (n°111)

**⑥ l'Unterkunft — les logements qui coûtent**

- `192` on sait qui dort où, à une date donnée
- `193` le taux d'occupation et le coût par tête se calculent
- `194` un logement VIDE qui coûte est signalé — 900 € pour personne
- `195` un logement sans chantier ACTIF est signalé comme inutile
- `196` un contrat qui expire dans moins de 60 jours remonte à temps
- `197` le bilan global chiffre le loyer total et ce qui part à vide

**⑥ les cas extrêmes — sauvegarde, démo, remise à zéro**

- `198` ce qu'un reset détruit, la sauvegarde le porte — sans exception
- `199` la portée d'une SAUVEGARDE est plus large que celle d'un RESET
- `200` la Démo globale photographie TOUT — sinon des modules s'ouvrent vides

---

**202 scénarios**, tous verts au 07.08.2026.
