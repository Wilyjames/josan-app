# T15 · Liste ordonnée par chapitre — les 278 instances à mesurer

Source : `COUVERTURE-25-10.md` (332 NOT_RUN), moins les 54 écartées par
le brief de d2 (34 BLOCKED_CALENDAR/KW45, 14 bloquées en amont par S028,
5 « mesuré partiellement », 1 « contradiction non résolue »). Chaque ligne
cite l'acteur attendu (lu dans `entry_exact` du contrat, avant la première
flèche) et les codes de précondition du step (`precondition_dictionary`).
Aucune instance ici n'est PASS tant qu'elle n'est pas nommée individuellement
avec sa preuve `BROWSER_STAGING` — §0/§5 de `CONSIGNES-SIM5.md`.

## Chapitre 1 — Nous répartissons les métiers et ouvrons les accès (2 instances, 1 étapes)

Scripts déjà écrits (à relire avant réemploi, builds anciens possibles) : `chap1-s002-lire-etat.mjs`, `chap1-s002-m02-m05-login.mjs`, `chap1-s002-patient.mjs`, `chap1-s004-m01.mjs`

**S004 « Le salarié prépare son espace »** — acteur : Mitarbeiter — préconditions : Compte et profil du chemin source effectifs ; objet de jeu et identité vérifiés. · Checkpoint avant l'action conservé ; prérequis des chapitres précédents satisfaits ou rejoués sur une branche isolée.
  Instances : S004-M04, S004-M05

## Chapitre 2 — Nous préparons les personnes et les règles (10 instances, 2 étapes)

Scripts déjà écrits (à relire avant réemploi, builds anciens possibles) : `chap2-s006-s007-s009.mjs`, `chap2-s009-creer-kunde-muster.mjs`, `_chap2-s009-ouvrir-fiche.mjs`, `_chap2-s009-regler-type.mjs`

**S006 « La Verwaltung prépare les fiches »** — acteur : Verwaltung — préconditions : Compte et profil du chemin source effectifs ; objet de jeu et identité vérifiés. · Checkpoint avant l'action conservé ; prérequis des chapitres précédents satisfaits ou rejoués sur une branche isolée.
  Instances : S006-M01, S006-M02, S006-M03, S006-M04, S006-M05

**S008 « La Lohnbuchhaltung règle les conditions »** — acteur : Lohnbuchhaltung — préconditions : Compte et profil du chemin source effectifs ; objet de jeu et identité vérifiés. · Checkpoint avant l'action conservé ; prérequis des chapitres précédents satisfaits ou rejoués sur une branche isolée.
  Instances : S008-M01, S008-M02, S008-M03, S008-M04, S008-M05

## Chapitre 3 — Nous réclamons puis contrôlons réellement un document (29 instances, 7 étapes)

Scripts déjà écrits (à relire avant réemploi, builds anciens possibles) : `chap3-reprise-droits.mjs`, `chap3-s010-s011.mjs`, `chap3-s012.mjs`, `chap3-s013-s022.mjs`

**S012 « Le salarié reçoit la notification et dépose son Nachweis »** — acteur : Mitarbeiter — préconditions : Compte et profil du chemin source effectifs ; objet de jeu et identité vérifiés. · Checkpoint avant l'action conservé ; prérequis des chapitres précédents satisfaits ou rejoués sur une branche isolée.
  Instances : S012-M01, S012-M02, S012-M03, S012-M04, S012-M05

**S010 « Nous préparons le type et son exigence »** — acteur : Verwaltung — préconditions : Compte et profil du chemin source effectifs ; objet de jeu et identité vérifiés. · Checkpoint avant l'action conservé ; prérequis des chapitres précédents satisfaits ou rejoués sur une branche isolée.
  Instances : S010

**S011 « La Verwaltung choisit la personne et la pièce »** — acteur : Verwaltung — préconditions : Compte et profil du chemin source effectifs ; objet de jeu et identité vérifiés. · Checkpoint avant l'action conservé ; prérequis des chapitres précédents satisfaits ou rejoués sur une branche isolée.
  Instances : S011-M01, S011-M02, S011-M03, S011-M04, S011-M05

**S013 « Le bureau reprend le justificatif dans le dossier typé »** — acteur : Verwaltung — préconditions : Compte et profil du chemin source effectifs ; objet de jeu et identité vérifiés. · Checkpoint avant l'action conservé ; prérequis des chapitres précédents satisfaits ou rejoués sur une branche isolée.
  Instances : S013-M03, S013-M04, S013-M05

**S014 « La Verwaltung rend un jugement sur la pièce »** — acteur : Verwaltung — préconditions : Compte et profil du chemin source effectifs ; objet de jeu et identité vérifiés. · Checkpoint avant l'action conservé ; prérequis des chapitres précédents satisfaits ou rejoués sur une branche isolée.
  Instances : S014-M01, S014-M02, S014-M03, S014-M04, S014-M05

**S015 « L’Einsatzleitung relit la situation avant l’affectation »** — acteur : Einsatzleitung — préconditions : Compte et profil du chemin source effectifs ; objet de jeu et identité vérifiés. · Checkpoint avant l'action conservé ; prérequis des chapitres précédents satisfaits ou rejoués sur une branche isolée.
  Instances : S015-M01, S015-M02, S015-M03, S015-M04, S015-M05

**S016 « Nous essayons l’autre porte du Datencenter »** — acteur : Verwaltung — préconditions : Compte et profil du chemin source effectifs ; objet de jeu et identité vérifiés. · Checkpoint avant l'action conservé ; prérequis des chapitres précédents satisfaits ou rejoués sur une branche isolée.
  Instances : S016-M01, S016-M02, S016-M03, S016-M04, S016-M05

## Chapitre 4 — Nous organisons les formations et les vêtements (18 instances, 4 étapes)

Aucun script dédié connu sous `scripts/sim5/` : à écrire sur le patron des chapitres déjà faits.

**S018 « Le salarié consulte ce qui est inscrit »** — acteur : Mitarbeiter — préconditions : Compte et profil du chemin source effectifs ; objet de jeu et identité vérifiés. · Checkpoint avant l'action conservé ; prérequis des chapitres précédents satisfaits ou rejoués sur une branche isolée.
  Instances : S018-M01, S018-M02, S018-M03, S018-M04, S018-M05

**S017 « La Verwaltung inscrit la formation »** — acteur : Verwaltung — préconditions : Compte et profil du chemin source effectifs ; objet de jeu et identité vérifiés. · Checkpoint avant l'action conservé ; prérequis des chapitres précédents satisfaits ou rejoués sur une branche isolée.
  Instances : S017-M01, S017-M02, S017-M04, S017-M05

**S019 « Une pièce médicale est traitée par le bon service »** — acteur : Verwaltung — préconditions : Compte et profil du chemin source effectifs ; objet de jeu et identité vérifiés. · Checkpoint avant l'action conservé ; prérequis des chapitres précédents satisfaits ou rejoués sur une branche isolée.
  Instances : S019-M02, S019-M03, S019-M04, S019-M05

**S022 « Nous reprenons un document ou une formation retirée »** — acteur : Verwaltung — préconditions : Compte et profil du chemin source effectifs ; objet de jeu et identité vérifiés. · Checkpoint avant l'action conservé ; prérequis des chapitres précédents satisfaits ou rejoués sur une branche isolée.
  Instances : S022-M01, S022-M02, S022-M03, S022-M04, S022-M05

## Chapitre 5 — Nous ouvrons les projets et examinons la commande (4 instances, 4 étapes)

Aucun script dédié connu sous `scripts/sim5/` : à écrire sur le patron des chapitres déjà faits.

**S023 « Le Projektmanager ouvre les projets »** — acteur : Projektmanager — préconditions : Compte et profil du chemin source effectifs ; objet de jeu et identité vérifiés. · Checkpoint avant l'action conservé ; prérequis des chapitres précédents satisfaits ou rejoués sur une branche isolée.
  Instances : S023

**S024 « Il prépare les prix de vente »** — acteur : Projektmanager — préconditions : Compte et profil du chemin source effectifs ; objet de jeu et identité vérifiés. · Checkpoint avant l'action conservé ; prérequis des chapitres précédents satisfaits ou rejoués sur une branche isolée.
  Instances : S024

**S025 « Nous examinons C avant de le planifier »** — acteur : Projektmanager — préconditions : Compte et profil du chemin source effectifs ; objet de jeu et identité vérifiés. · Checkpoint avant l'action conservé ; prérequis des chapitres précédents satisfaits ou rejoués sur une branche isolée.
  Instances : S025

**S026 « Nous gardons une évolution pour la fin du chantier »** — acteur : Projet C — préconditions : Compte et profil du chemin source effectifs ; objet de jeu et identité vérifiés. · Checkpoint avant l'action conservé ; prérequis des chapitres précédents satisfaits ou rejoués sur une branche isolée.
  Instances : S026

## Chapitre 7 — Les salariés répondent aux missions (11 instances, 3 étapes)

Aucun script dédié connu sous `scripts/sim5/` : à écrire sur le patron des chapitres déjà faits.

**S034 « Le bureau recueille une réponse au téléphone »** — acteur : Einsatzleitung — préconditions : Personne et mission identifiées · Retour oral joué · Porte stellvertretend disponible
  Instances : S034-M01, S034-M02, S034-M03, S034-M04, S034-M05

**S035 « La Verwaltung consulte la trace dans le dossier personnel »** — acteur : Verwaltung — préconditions : Confirmations existantes · Accès dossier et tableau opérationnel
  Instances : S035-M01, S035-M02, S035-M03, S035-M04, S035-M05

**S036 « Le salarié prépare son calendrier »** — acteur : Mitarbeiter — préconditions : Missions présentes · Téléchargement local autorisé · Calendrier/appareil d’exercice
  Instances : S036

## Chapitre 8 — B reçoit une demande de congé (22 instances, 5 étapes)

Scripts déjà écrits (à relire avant réemploi, builds anciens possibles) : `chap8-9-semis-absences.mjs`, `chap8-verlauf-bonus.mjs`, `_chap8-s037-s039-s041.mjs`

**S038 « Le salarié dépose sa demande »** — acteur : Mitarbeiter — préconditions : Compte congés connu · Période future touchant B · Formulaire si disponible
  Instances : S038-M04, S038-M05

**S037 « La Verwaltung prépare le compte et le modèle »** — acteur : Verwaltung — préconditions : Année du compte connue · Droit/report synthétiques · Modèle officiel si utilisé
  Instances : S037-M01, S037-M02, S037-M03, S037-M04, S037-M05

**S039 « Le responsable examine la demande et demande une précision »** — acteur : Geschäftsführung ou Teamleiter — préconditions : Demande B avec pièce · Profil responsable réel · Chat accessible
  Instances : S039-M01, S039-M02, S039-M03, S039-M04, S039-M05

**S040 « Le congé est accordé et les missions sont libérées »** — acteur : Geschäftsführung ou Teamleiter — préconditions : Demande examinée · Schichten B touchées · Remplaçant disponible
  Instances : S040-M01, S040-M02, S040-M03, S040-M04, S040-M05

**S041 « Nous revenons sur une décision de congé »** — acteur : Responsable de la demande — préconditions : Congé décidé · Compte/affectations avant reprise connus
  Instances : S041-M01, S041-M02, S041-M03, S041-M04, S041-M05

## Chapitre 9 — B reçoit une maladie et un appel au bureau (26 instances, 6 étapes)

Scripts déjà écrits (à relire avant réemploi, builds anciens possibles) : `chap8-9-semis-absences.mjs`

**S042 « Le salarié signale sa maladie »** — acteur : Mitarbeiter — préconditions : Période maladie distincte des congés incompatibles · Mission B touchée connue
  Instances : S042-M01, S042-M03, S042-M04, S042-M05

**S046 « Nous relisons les indisponibilités et un conflit de périodes »** — acteur : Mitarbeiter — préconditions : Calendrier disponibilité · Période déjà accordée · Branche maladie pendant congé distincte
  Instances : S046-M01, S046-M02

**S043 « Le salarié appelle et la Verwaltung enregistre »** — acteur : Verwaltung — préconditions : Personne/date connues · Absence non déjà créée pour ce cas
  Instances : S043-M01, S043-M02, S043-M03, S043-M04, S043-M05

**S044 « L’Einsatzleitung enregistre le même type d’appel sur un autre cas »** — acteur : Einsatzleitung — préconditions : Cas distinct de l’appel Verwaltung · Droits standard vérifiés avec vrais profils
  Instances : S044-M01, S044-M02, S044-M03, S044-M04, S044-M05

**S045 « L’AU manque puis arrive plus tard »** — acteur : Bureau — préconditions : Maladie existante sans AU · Bonne personne/période · AU disponible plus tard
  Instances : S045-M01, S045-M02, S045-M03, S045-M04, S045-M05

**S047 « L’Einsatzleitung prépare la chaîne de remplacement »** — acteur : Einsatzleitung — préconditions : Absence reliée à B · Remplaçant et contraintes connus · Chaîne disponible
  Instances : S047-M01, S047-M02, S047-M03, S047-M04, S047-M05

## Chapitre 10 — Les autres demandes et le Check in circulent (10 instances, 3 étapes)

Aucun script dédié connu sous `scripts/sim5/` : à écrire sur le patron des chapitres déjà faits.

**S048 « Deux salariés demandent un échange »** — acteur : Mitarbeiter — préconditions : Deux salariés aux missions échangeables · Aucune absence contradictoire sur ce cas
  Instances : S048-M01, S048-M02

**S049 « Un salarié demande un Vorschuss »** — acteur : Mitarbeiter — préconditions : Montant/échéance synthétiques · Abzüge accessible · Hors ledger principal
  Instances : S049-M02, S049-M03, S049-M04, S049-M05

**S050 « Un salarié demande un entretien ou signale un besoin »** — acteur : Mitarbeiter — préconditions : Parcours Gespräch et Sonstiger Antrag · Besoin autre que types précédents
  Instances : S050-M01, S050-M02, S050-M04, S050-M05

## Chapitre 11 — Fuhrpark prépare puis reprend les véhicules (11 instances, 3 étapes)

Aucun script dédié connu sous `scripts/sim5/` : à écrire sur le patron des chapitres déjà faits.

**S053 « Nous affectons le véhicule dans le temps »** — acteur : Fuhrpark — préconditions : Véhicule/conducteur préparés · Affectations existantes connues
  Instances : S053-M02, S053-M03, S053-M04

**S054 « Le conducteur reprend la remise et la restitution »** — acteur : Fuhrpark — préconditions : Véhicule affecté · Zones et formulaire disponibles
  Instances : S054-M02, S054-M03, S054-M04

**S056 « Une panne de B est déclarée puis suivie »** — acteur : Salarié — préconditions : Véhicule B lié · Signalement salarié accessible · Circuit direction si demandé
  Instances : S056-M01, S056-M02, S056-M03, S056-M04, S056-M05

## Chapitre 12 — Unterkunft organise les séjours (17 instances, 6 étapes)

Aucun script dédié connu sous `scripts/sim5/` : à écrire sur le patron des chapitres déjà faits.

**S063 « Le salarié signale un problème de séjour »** — acteur : Mitarbeiter — préconditions : Séjour actif · Meine Unterkunft accessible
  Instances : S063-M01, S063-M02, S063-M03, S063-M05

**S058 « Nous préparons une Unterkunft »** — acteur : Unterkunft — préconditions : Logement synthétique · Adresses des chantiers préparées
  Instances : S058

**S059 « Nous relions le chantier et logeons les personnes »** — acteur : Unterkunft — préconditions : Logement disponible · Missions/personnes connues · Dates d’occupation
  Instances : S059-M01, S059-M02, S059-M03, S059-M04, S059-M05

**S060 « Nous suivons le contrat et les paiements saisis »** — acteur : Unterkunft — préconditions : Contrat synthétique · Gestes d’échéance/paiement accessibles
  Instances : S060

**S061 « L’absence de B change le besoin »** — acteur : Unterkunft — préconditions : Absence B et occupation existantes · Réservation/contrat réel d’exercice connu
  Instances : S061-M01, S061-M02, S061-M03, S061-M04, S061-M05

**S062 « Nous comparons déplacement et hébergement »** — acteur : Unterkunft — préconditions : Cas calculable · Offre et tarifs explicites ou lacunes connues
  Instances : S062

## Chapitre 13 — Fahrgemeinschaft organise puis adapte les trajets (7 instances, 2 étapes)

Aucun script dédié connu sous `scripts/sim5/` : à écrire sur le patron des chapitres déjà faits.

**S065 « Nous préparons un trajet à la main »** — acteur : Fahrgemeinschaft — préconditions : Capacité/permis/date connus · Sessions propres des participants
  Instances : S065-M01, S065-M02

**S066 « Le conducteur de B devient indisponible »** — acteur : Mitarbeiter — préconditions : Trajet B existant · Remplaçant avec permis/véhicule
  Instances : S066-M01, S066-M02, S066-M03, S066-M04, S066-M05

## Chapitre 14 — Materialwirtschaft équipe les chantiers et récupère le matériel (14 instances, 5 étapes)

Aucun script dédié connu sous `scripts/sim5/` : à écrire sur le patron des chapitres déjà faits.

**S068 « Nous préparons le catalogue et le suivi »** — acteur : Materialwirtschaft — préconditions : Article/unité synthétiques · Unité de mesure et coût identifiés
  Instances : S068

**S069 « Nous sortons le matériel pour A »** — acteur : Materialwirtschaft — préconditions : Article/stock disponibles · Chantier et destinataire identifiés
  Instances : S069-M01, S069-M02, S069-M03, S069-M04, S069-M05

**S070 « Le salarié confirme ou conteste la réception de B »** — acteur : Mitarbeiter — préconditions : Remise B existante · Photo disponible le cas échéant · Quantité déclarée/reçue connue
  Instances : S070-M01, S070-M02, S070-M03, S070-M04, S070-M05

**S071 « Un salarié prend puis demande le retour »** — acteur : Mitarbeiter — préconditions : Prise autorisée · Chantier/quantité connus · Détention initiale connue
  Instances : S071-M04, S071-M05

**S072 « Nous traitons le complément de C et les propositions »** — acteur : Materialwirtschaft — préconditions : Besoin complémentaire C · Mouvements A/B connus · Radar disponible
  Instances : S072

## Chapitre 15 — Kraftstoff traite une demande jusqu’au justificatif (22 instances, 5 étapes)

Aucun script dédié connu sous `scripts/sim5/` : à écrire sur le patron des chapitres déjà faits.

**S073 « Le salarié prépare sa demande »** — acteur : Mitarbeiter — préconditions : Mission éligible et confirmée si requis · Véhicule/séjour/départ connus · Motifs configurés
  Instances : S073-M02, S073-M03

**S074 « Le service examine puis décide »** — acteur : Kraftstoff — préconditions : Demande soumise · Pièces consultables · Valeurs d’exercice connues indépendamment du calcul
  Instances : S074-M01, S074-M02, S074-M03, S074-M04, S074-M05

**S075 « Le versement est consigné puis le Tankbeleg arrive »** — acteur : Kraftstoff — préconditions : Demande décidée · Versement simulé joué séparément · Transaction identifiée
  Instances : S075-M01, S075-M02, S075-M03, S075-M04, S075-M05

**S076 « Le service lit et reprend le justificatif »** — acteur : Kraftstoff — préconditions : Transaction et reçu/manque identifiés · OCR ou lacune explicite · Perte uniquement si autorisée
  Instances : S076-M01, S076-M02, S076-M03, S076-M04, S076-M05

**S077 « Nous affectons le coût et suivons le reste »** — acteur : Kraftstoff — préconditions : Décision et reçu connus · Mission de rattachement identifiée · Règles reste/remboursement établies
  Instances : S077-M01, S077-M02, S077-M03, S077-M04, S077-M05

## Chapitre 16 — Nous constatons le travail et saisissons les heures (17 instances, 4 étapes)

Aucun script dédié connu sous `scripts/sim5/` : à écrire sur le patron des chapitres déjà faits.

**S079 « La Sakra annonce pour son équipe du jour »** — acteur : Mitarbeiter exerçant la fonction Sakra — préconditions : Mission du jour accessible · Fonction Sakra explicitement planifiée · Membres équipe connus
  Instances : S079-M04, S079-M05

**S078 « Le bureau constate présence et réalisation »** — acteur : Einsatzleitung — préconditions : Semaine/chantier et personnes connues · Branches absence/réalisation incompatibles isolées
  Instances : S078-M01, S078-M02, S078-M03, S078-M04, S078-M05

**S080 « Les heures réelles sont saisies manuellement »** — acteur : Profil habilité — préconditions : Mission passée/du jour retenue travaillée · Règles temps/pause choisies explicitement
  Instances : S080-M01, S080-M02, S080-M03, S080-M04, S080-M05

**S083 « Le bureau inscrit puis reprend une absence sur une période »** — acteur : Profil autorisé — préconditions : Porte Abwesenheit über einen Zeitraum · Format affiché · Personne et période distinctes des demandes téléphoniques
  Instances : S083-M01, S083-M02, S083-M03, S083-M04, S083-M05

## Chapitre 17 — Le LN de A est préparé et signé dans l’application (2 instances, 2 étapes)

Aucun script dédié connu sous `scripts/sim5/` : à écrire sur le patron des chapitres déjà faits.

**S087 « Le Bauüberwacher signe la zone client »** — acteur : Appareil de la Sakra — préconditions : Parcours Sakra ouvert · Zone client disponible · Zone papier distincte si modèle la prévoit
  Instances : S087

**S088 « Le salarié rend le document au manager »** — acteur : Document signé — préconditions : Conditions retour réunies · Version/signatures/prestations identifiées
  Instances : S088

## Chapitre 18 — B utilise le papier et C demande une correction (3 instances, 2 étapes)

Aucun script dédié connu sous `scripts/sim5/` : à écrire sur le patron des chapitres déjà faits.

**S089 « La Sakra dépose le scan signé de B »** — acteur : Mitarbeiter — préconditions : Responsabilité LN pour mission/période B · Scan papier signé synthétique
  Instances : S089-M04, S089-M05

**S091 « Le terrain conteste une donnée du LNW de C »** — acteur : Document LNW — préconditions : LNW C existant · Version identifiée · Donnée contestable synthétique
  Instances : S091

## Chapitre 19 — Nous rapprochons les factures et le Nachtrag de C (2 instances, 2 étapes)

Aucun script dédié connu sous `scripts/sim5/` : à écrire sur le patron des chapitres déjà faits.

**S096 « Le Projektmanager constitue le Nachtrag de C »** — acteur : Projektmanager — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · ECON (Entrées, origine métier unique, répartition, état prévision/facture/versement et arrondis explicités avant mesure.) · DOCS (Pièces fictives lisibles, une illisible et une manquante ; catégorie, versions, originaux et empreintes connus.) · CAPABILITY (Commande réellement disponible avec ses prérequis ; sinon branche bloquée, sans inventer un bouton ou un objet parallèle.) · Commande initiale C et travail supplémentaire documentés aux étapes précédentes
  Instances : S096

**S097 « Nous retrouvons la conséquence commerciale »** — acteur : Projet C — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · ECON (Entrées, origine métier unique, répartition, état prévision/facture/versement et arrondis explicités avant mesure.) · PERIOD (Périodes explicites par chantier/semaine/mois ; dates compatibles, sans modifier l'horloge.) · CAPABILITY (Commande réellement disponible avec ses prérequis ; sinon branche bloquée, sans inventer un bouton ou un objet parallèle.) · Étape 96 et sources économiques de C
  Instances : S097

## Chapitre 20 — Nous retrouvons le dossier commun et le Datencenter (1 instances, 1 étapes)

Aucun script dédié connu sous `scripts/sim5/` : à écrire sur le patron des chapitres déjà faits.

**S098 « Nous ouvrons le dossier du chantier »** — acteur : Chaque profil de bureau — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · DOCS (Pièces fictives lisibles, une illisible et une manquante ; catégorie, versions, originaux et empreintes connus.) · PERIOD (Périodes explicites par chantier/semaine/mois ; dates compatibles, sans modifier l'horloge.) · Objets produits pour A/B/C ; profil auteur et profil lecteur distincts
  Instances : S098

## Chapitre 21 — Nous préparons la checklist et le contrôle chantier (5 instances, 5 étapes)

Aucun script dédié connu sous `scripts/sim5/` : à écrire sur le patron des chapitres déjà faits.

**S103 « Nous ouvrons la checklist de A »** — acteur : Einsatzleitung — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · Plan A préparé ; cas distinct à A-Nummern multiples et cas sans A-Nummer exploitable
  Instances : S103

**S104 « Le planning change et nous créons la version suivante »** — acteur : Checklist — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · DOCS (Pièces fictives lisibles, une illisible et une manquante ; catégorie, versions, originaux et empreintes connus.) · CAPABILITY (Commande réellement disponible avec ses prérequis ; sinon branche bloquée, sans inventer un bouton ou un objet parallèle.) · Checklist B initiale et modification contrôlée de son plan
  Instances : S104

**S105 « Le QM traite le modèle de contrôle »** — acteur : Profil habilité dont Qualitätsmanagement — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · CAPABILITY (Commande réellement disponible avec ses prérequis ; sinon branche bloquée, sans inventer un bouton ou un objet parallèle.) · Version de modèle à libérer et version/libération réservée au retrait
  Instances : S105

**S106 « Nous préparons le support de la visite »** — acteur : Kontrolle vorbereiten — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · DOCS (Pièces fictives lisibles, une illisible et une manquante ; catégorie, versions, originaux et empreintes connus.) · PERIOD (Périodes explicites par chantier/semaine/mois ; dates compatibles, sans modifier l'horloge.) · CAPABILITY (Commande réellement disponible avec ses prérequis ; sinon branche bloquée, sans inventer un bouton ou un objet parallèle.) · Étape 105 ; plan des jours couverts et cas incomplet
  Instances : S106

**S107 « Nous faisons revenir la preuve de la visite »** — acteur : Document de contrôle — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · DOCS (Pièces fictives lisibles, une illisible et une manquante ; catégorie, versions, originaux et empreintes connus.) · CAPABILITY (Commande réellement disponible avec ses prérequis ; sinon branche bloquée, sans inventer un bouton ou un objet parallèle.) · Étape 106 ; scan synthétique signé et accès interne habilité
  Instances : S107

## Chapitre 22 — Le QM traite un écart et sa mesure (11 instances, 4 étapes)

Aucun script dédié connu sous `scripts/sim5/` : à écrire sur le patron des chapitres déjà faits.

**S108 « Le salarié signale ce qu’il constate »** — acteur : Mitarbeiter — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · DOCS (Pièces fictives lisibles, une illisible et une manquante ; catégorie, versions, originaux et empreintes connus.) · Manque matériel B et réclamation C identifiés ; salariés déclarant et autre salarié distincts
  Instances : S108-M02, S108-M03, S108-M04, S108-M05

**S109 « Le QM évalue et demande l’explication »** — acteur : Qualitätsmanagement — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · PERSIST (Après écriture, recharger et relire depuis le compte du collègue suivant ; attente distincte de confirmation.) · Étape 108 ; question, destinataire et réponse synthétiques
  Instances : S109-M01, S109-M02, S109-M03, S109-M04, S109-M05

**S110 « La mesure est réalisée puis vérifiée »** — acteur : Dossier qualité — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · DOCS (Pièces fictives lisibles, une illisible et une manquante ; catégorie, versions, originaux et empreintes connus.) · PERIOD (Périodes explicites par chantier/semaine/mois ; dates compatibles, sans modifier l'horloge.) · Étape 109 ; mesures ouverte, insuffisante puis suffisante réservées
  Instances : S110

**S111 « Nous rouvrons le cas et préparons l’Audit Mappe »** — acteur : Profil habilité — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · DOCS (Pièces fictives lisibles, une illisible et une manquante ; catégorie, versions, originaux et empreintes connus.) · Étape 110 clôturée sur objet réservé ; problème réapparu et périmètre de Mappe fixés
  Instances : S111

## Chapitre 23 — Les collègues communiquent et se passent le travail (5 instances, 5 étapes)

Aucun script dédié connu sous `scripts/sim5/` : à écrire sur le patron des chapitres déjà faits.

**S113 « Une consigne collective est publiée »** — acteur : Profil habilité — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · DOCS (Pièces fictives lisibles, une illisible et une manquante ; catégorie, versions, originaux et empreintes connus.) · PERIOD (Périodes explicites par chantier/semaine/mois ; dates compatibles, sans modifier l'horloge.) · CAPABILITY (Commande réellement disponible avec ses prérequis ; sinon branche bloquée, sans inventer un bouton ou un objet parallèle.) · Destinataire lecteur, non-lecteur et accusé erroné réservés parmi les cinq salariés
  Instances : S113

**S114 « Le Teamleiter assigne la résolution du manque »** — acteur : Teamleiter — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · DOCS (Pièces fictives lisibles, une illisible et une manquante ; catégorie, versions, originaux et empreintes connus.) · PERIOD (Périodes explicites par chantier/semaine/mois ; dates compatibles, sans modifier l'horloge.) · CAPABILITY (Commande réellement disponible avec ses prérequis ; sinon branche bloquée, sans inventer un bouton ou un objet parallèle.) · Manque B et prérequis absent puis disponible ; responsable et destinataire fixés
  Instances : S114

**S115 « Le responsable vérifie puis renvoie le travail »** — acteur : Tâche — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · DOCS (Pièces fictives lisibles, une illisible et une manquante ; catégorie, versions, originaux et empreintes connus.) · CAPABILITY (Commande réellement disponible avec ses prérequis ; sinon branche bloquée, sans inventer un bouton ou un objet parallèle.) · Étape 114 ; première preuve insuffisante puis suffisante
  Instances : S115

**S116 « Nous suivons objectif, échéance et rapport »** — acteur : Teamleiter — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · DOCS (Pièces fictives lisibles, une illisible et une manquante ; catégorie, versions, originaux et empreintes connus.) · PERIOD (Périodes explicites par chantier/semaine/mois ; dates compatibles, sans modifier l'horloge.) · CAPABILITY (Commande réellement disponible avec ses prérequis ; sinon branche bloquée, sans inventer un bouton ou un objet parallèle.) · Objectif et rapport de service ; cas réellement échu si disponible, sinon attente temporelle déclarée
  Instances : S116

**S117 « Nous utilisons Showroom et WhatsApp selon leur portée »** — acteur : Tous les profils de bureau — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · DOCS (Pièces fictives lisibles, une illisible et une manquante ; catégorie, versions, originaux et empreintes connus.) · PERIOD (Périodes explicites par chantier/semaine/mois ; dates compatibles, sans modifier l'horloge.) · CAPABILITY (Commande réellement disponible avec ses prérequis ; sinon branche bloquée, sans inventer un bouton ou un objet parallèle.) · Destinataires d'exercice définis ; aucun contact réel ; autorisation externe distincte si un envoi est prévu
  Instances : S117

## Chapitre 24 — Nous demandons une Stellungnahme et examinons les faits (7 instances, 3 étapes)

Aucun script dédié connu sous `scripts/sim5/` : à écrire sur le patron des chapitres déjà faits.

**S118 « Le bureau décrit le fait et demande une réponse »** — acteur : Profil habilité — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · PERIOD (Périodes explicites par chantier/semaine/mois ; dates compatibles, sans modifier l'horloge.) · Fait B et délai ; deux modes de réponse sur objets réservés
  Instances : S118-M01, S118-M02, S118-M03, S118-M04, S118-M05

**S119 « Le responsable traite la Schuldfrage »** — acteur : Notation & Stellungnahme — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · CAPABILITY (Commande réellement disponible avec ses prérequis ; sinon branche bloquée, sans inventer un bouton ou un objet parallèle.) · Étape 118 ; cas distincts avec et sans responsabilité ; preuve du fait et réponse
  Instances : S119

**S120 « Nous corrigeons une attribution erronée »** — acteur : Direction ou profil habilité — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · CAPABILITY (Commande réellement disponible avec ses prérequis ; sinon branche bloquée, sans inventer un bouton ou un objet parallèle.) · Étape 119 ; point erroné réservé et fait source rectifiable
  Instances : S120

## Chapitre 25 — Nous saisissons tous les coûts nécessaires (5 instances, 5 étapes)

Aucun script dédié connu sous `scripts/sim5/` : à écrire sur le patron des chapitres déjà faits.

**S121 « La Verwaltung saisit une dépense manuelle »** — acteur : Verwaltung — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · ECON (Entrées, origine métier unique, répartition, état prévision/facture/versement et arrondis explicités avant mesure.) · PERIOD (Périodes explicites par chantier/semaine/mois ; dates compatibles, sans modifier l'horloge.) · PERSIST (Après écriture, recharger et relire depuis le compte du collègue suivant ; attente distincte de confirmation.) · Dépense manuelle unique et position distincte réservée à la corbeille
  Instances : S121

**S122 « Le Statistiker ajoute ses propres dépenses »** — acteur : Statistiker — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · ECON (Entrées, origine métier unique, répartition, état prévision/facture/versement et arrondis explicités avant mesure.) · PERIOD (Périodes explicites par chantier/semaine/mois ; dates compatibles, sans modifier l'horloge.) · Facture unique par origine ; répartition DESIGN explicite dont les parts sont conservées
  Instances : S122

**S123 « Nous décidons les affectations »** — acteur : Statistiker — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · ECON (Entrées, origine métier unique, répartition, état prévision/facture/versement et arrondis explicités avant mesure.) · Coûts sources existants ; cas distinct par transition ; lot sélectionné et témoin non sélectionné
  Instances : S123

**S124 « Nous relisons les autres origines de coûts »** — acteur : Services concernés puis Statistiker — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · ECON (Entrées, origine métier unique, répartition, état prévision/facture/versement et arrondis explicités avant mesure.) · PERIOD (Périodes explicites par chantier/semaine/mois ; dates compatibles, sans modifier l'horloge.) · Étapes formation/PSA/flotte/logement/matériel/carburant terminées pour leurs coûts retenus
  Instances : S124

**S125 « Nous expliquons le résultat de A B et C »** — acteur : Statistiker — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · ECON (Entrées, origine métier unique, répartition, état prévision/facture/versement et arrondis explicités avant mesure.) · PERIOD (Périodes explicites par chantier/semaine/mois ; dates compatibles, sans modifier l'horloge.) · DOCS (Pièces fictives lisibles, une illisible et une manquante ; catégorie, versions, originaux et empreintes connus.) · CAPABILITY (Commande réellement disponible avec ses prérequis ; sinon branche bloquée, sans inventer un bouton ou un objet parallèle.) · Étapes 94–97 et 121–124 ; oracle économique indépendant de la fixture
  Instances : S125

## Chapitre 27 — Nous utilisons Lage Josan et les décisions (4 instances, 4 étapes)

Aucun script dédié connu sous `scripts/sim5/` : à écrire sur le patron des chapitres déjà faits.

**S132 « Chaque métier retrouve son prochain travail »** — acteur : Chaque profil de bureau — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · PERIOD (Périodes explicites par chantier/semaine/mois ; dates compatibles, sans modifier l'horloge.) · Cas B ouvert et dimension non mesurée identifiés
  Instances : S132

**S133 « Nous reprenons un dossier ouvert puis différé »** — acteur : Lage — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · CAPABILITY (Commande réellement disponible avec ses prérequis ; sinon branche bloquée, sans inventer un bouton ou un objet parallèle.) · Dossier ouvert differrable et dossier terminé ; correction source réellement effectuable
  Instances : S133

**S134 « Nous interrogeons le Josan Assistent »** — acteur : Chaque profil — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · CAPABILITY (Commande réellement disponible avec ses prérequis ; sinon branche bloquée, sans inventer un bouton ou un objet parallèle.) · Question à réponse vérifiable ; commande à préparation identifiable ; propositions distinctes à accepter/écarter
  Instances : S134

**S135 « La direction et le Teamleiter traitent les décisions »** — acteur : Geschäftsführung — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · ECON (Entrées, origine métier unique, répartition, état prévision/facture/versement et arrondis explicités avant mesure.) · CAPABILITY (Commande réellement disponible avec ses prérequis ; sinon branche bloquée, sans inventer un bouton ou un objet parallèle.) · Faits B/C et proposition définie ; acteurs proposition/décision/exécution et QM témoin
  Instances : S135

## Chapitre 28 — Nous terminons la semaine puis le mois (3 instances, 3 étapes)

Aucun script dédié connu sous `scripts/sim5/` : à écrire sur le patron des chapitres déjà faits.

**S136 « Nous relisons les trois chantiers avec les vues de semaine »** — acteur : Wochen-Übersicht, Wochenbilanz, Cockpit et Monat & Statistik — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · ECON (Entrées, origine métier unique, répartition, état prévision/facture/versement et arrondis explicités avant mesure.) · PERIOD (Périodes explicites par chantier/semaine/mois ; dates compatibles, sans modifier l'horloge.) · Faits A/B/C, plusieurs semaines/mois et profils de lecture définis
  Instances : S136

**S139 « Nous finissons les moyens et les pièces »** — acteur : Responsables de A B et C — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · DOCS (Pièces fictives lisibles, une illisible et une manquante ; catégorie, versions, originaux et empreintes connus.) · ECON (Entrées, origine métier unique, répartition, état prévision/facture/versement et arrondis explicités avant mesure.) · PERIOD (Périodes explicites par chantier/semaine/mois ; dates compatibles, sans modifier l'horloge.) · Inventaire de tous moyens/obligations A/B/C ; un objet fini et un objet encore ouvert
  Instances : S139

**S140 « Chaque département remet sa documentation »** — acteur : Chaque profil de bureau — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · DOCS (Pièces fictives lisibles, une illisible et une manquante ; catégorie, versions, originaux et empreintes connus.) · PERIOD (Périodes explicites par chantier/semaine/mois ; dates compatibles, sans modifier l'horloge.) · CAPABILITY (Commande réellement disponible avec ses prérequis ; sinon branche bloquée, sans inventer un bouton ou un objet parallèle.) · Décisions et motifs connus ; ligne réservée à rectification
  Instances : S140

## Chapitre 29 — Nous faisons le dernier passage avec tous les profils (10 instances, 2 étapes)

Aucun script dédié connu sous `scripts/sim5/` : à écrire sur le patron des chapitres déjà faits.

**S141 « Nous essayons la navigation et les langues sur les mêmes objets »** — acteur : Tous les profils — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · DOCS (Pièces fictives lisibles, une illisible et une manquante ; catégorie, versions, originaux et empreintes connus.) · PERIOD (Périodes explicites par chantier/semaine/mois ; dates compatibles, sans modifier l'horloge.) · Langues/terminaux de la fixture ; lien autorisé et lien vers objet interdit ; pièces longues
  Instances : S141-M01, S141-M02, S141-M03, S141-M04, S141-M05

**S142 « Nous relisons les notifications et les reprises de connexion »** — acteur : Chaque compte — préconditions : SAFE (Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.) · ROLES (Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.) · IDENTITY (Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.) · PERSIST (Après écriture, recharger et relire depuis le compte du collègue suivant ; attente distincte de confirmation.) · CAPABILITY (Commande réellement disponible avec ses prérequis ; sinon branche bloquée, sans inventer un bouton ou un objet parallèle.) · Écriture synthétique interrompable ; avis connus ; appareil autorisé si push testé
  Instances : S142-M01, S142-M02, S142-M03, S142-M04, S142-M05

---
Total placé : 278/278