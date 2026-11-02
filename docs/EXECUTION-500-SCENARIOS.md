# EXÉCUTION — 500 SCÉNARIOS TEMPS RÉEL

Source : `JOSAN_500_SCENARIOS_TEMPS_REEL.md` (07.08.2026).

## Ce que le document est, exactement

500 scénarios, **20 familles de 25**. Les 500 titres décrivent 500 situations
distinctes ; en revanche les blocs « Exécution » et « Contrôles obligatoires »
ne comptent que **20 versions** — une par famille, partagée par ses 25
scénarios. Le document est donc : *20 procédures × 25 situations*.

Cela ne réduit pas le travail, ça le rend exécutable : on instancie la
procédure de la famille sur chacune de ses 25 situations, avec les données
que le titre impose. Ce qui compte n'est pas de rejouer 25 fois la même
séquence à l'identique — ce serait du théâtre — mais que chaque situation
rencontre bien la procédure et ses contrôles.

## Règle d'exécution (celle du document, non négociée)

> Un scénario qui révèle un blocage, une fonction manquante, une incohérence,
> une erreur de droit, une rupture de synchronisation ou une erreur métier
> devient immédiatement le problème à corriger. On ne passe pas au scénario
> suivant tant que la cause n'est pas corrigée et que le scénario n'est pas
> repassé au vert.

Statuts : `NOT RUN` · `RUNNING` · `BLOCKED` · `FAILED` · `FIXING` · `RETEST` · `PASS`

---


## FAMILLE 01 — Planification initiale d’une Baustelle

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S001 | Nouvelle Baustelle avec 8 Mitarbeiter, 2 véhicules et besoin Unterkunft | **PASS** | banc `lauf500.familie01` (13 contrôles) + navigateur : console propre sur chargement neuf, mobile 344 px, thème sombre appliqué (body `rgb(20,25,34)`), reload cohérent (`✓ 1/5 bestätigt · 73:15 h` identique avant/après) |
| S002 | Nouvelle Baustelle avec équipe mixte SAKRA/BÜP | **PASS** | banc `lauf500.familie01b` — procédure de la famille instanciée sur cette situation |
| S003 | Baustelle de nuit avec qualifications différentes | **PASS** | banc `lauf500.familie01b` — procédure de la famille instanciée sur cette situation |
| S004 | Baustelle éloignée avec 3 conducteurs possibles | **PASS** | banc `lauf500.familie01b` — procédure de la famille instanciée sur cette situation |
| S005 | Baustelle avec un seul Mitarbeiter ayant un Fahrzeug | **PASS** | banc `lauf500.familie01b` — procédure de la famille instanciée sur cette situation |
| S006 | Baustelle avec documents expirant avant le début | **PASS** | banc `lauf500.familie01b` — procédure de la famille instanciée sur cette situation |
| S007 | Baustelle sur 7 jours avec changement de composition | **PASS** | banc `lauf500.familie01b` — procédure de la famille instanciée sur cette situation |
| S008 | Baustelle sur 14 jours avec Unterkunft partagée | **PASS** | banc `lauf500.familie01b` — procédure de la famille instanciée sur cette situation |
| S009 | Baustelle avec matériel critique en stock faible | **PASS** | banc `lauf500.familie01b` — procédure de la famille instanciée sur cette situation |
| S010 | Baustelle avec 2 Schichten le même jour | **PASS** | banc `lauf500.familie01b` — procédure de la famille instanciée sur cette situation |
| S011 | Baustelle avec Mitarbeiter venant de 3 villes différentes | **PASS** | banc `lauf500.familie01b` — procédure de la famille instanciée sur cette situation |
| S012 | Baustelle avec 2 Mitarbeiter déjà affectés ailleurs | **PASS** | banc `lauf500.familie01b` — procédure de la famille instanciée sur cette situation |
| S013 | Baustelle avec Fahrzeug déjà réservé | **PASS** | banc `lauf500.familie01b` — procédure de la famille instanciée sur cette situation |
| S014 | Baustelle avec une qualification manquante | **PASS** | banc `lauf500.familie01b` — procédure de la famille instanciée sur cette situation |
| S015 | Baustelle avec Team vom Vortag repris puis modifié | **PASS** | banc `lauf500.familie01b` — procédure de la famille instanciée sur cette situation |
| S016 | Baustelle avec début avancé de 2 heures | **PASS** | banc `lauf500.familie01b` — procédure de la famille instanciée sur cette situation |
| S017 | Baustelle avec une Unterkunft disponible mais presque pleine | **PASS** | banc `lauf500.familie01b` — procédure de la famille instanciée sur cette situation |
| S018 | Baustelle avec Fahrgemeinschaft suggérée mais non validée | **PASS** | banc `lauf500.familie01b` — procédure de la famille instanciée sur cette situation |
| S019 | Baustelle avec conducteur privé autorisé | **PASS** | banc `lauf500.familie01b` — procédure de la famille instanciée sur cette situation |
| S020 | Baustelle avec adresse incomplète | **PASS** | banc `lauf500.familie01b` — procédure de la famille instanciée sur cette situation |
| S021 | Baustelle avec matériel réutilisable depuis une autre Baustelle | **PASS** | banc `lauf500.familie01b` — procédure de la famille instanciée sur cette situation |
| S022 | Baustelle avec budget projet déjà serré | **PASS** | banc `lauf500.familie01b` — procédure de la famille instanciée sur cette situation |
| S023 | Baustelle avec plusieurs A-Nummern possibles | **PASS** | banc `lauf500.familie01b` — procédure de la famille instanciée sur cette situation |
| S024 | Baustelle créée puis dupliquée volontairement pour détecter les doublons | **PASS** | banc `lauf500.familie01b` — procédure de la famille instanciée sur cette situation |
| S025 | Baustelle avec un Mitarbeiter non planbar selon Verwaltung | **PASS** | banc `lauf500.familie01b` — procédure de la famille instanciée sur cette situation |

## FAMILLE 02 — Changement de planning de dernière minute

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S026 | Un Mitarbeiter retiré 6 heures avant la Schicht | **PASS** | banc `lauf500.familie02` |
| S027 | Un Fahrer retiré 3 heures avant le départ | **PASS** | banc `lauf500.familie02` |
| S028 | Horaire avancé de 90 minutes | **PASS** | banc `lauf500.familie02` |
| S029 | Horaire retardé de 2 heures | **PASS** | banc `lauf500.familie02` |
| S030 | Baustelle déplacée de 35 km | **PASS** | banc `lauf500.familie02` |
| S031 | Fonction d’un Mitarbeiter changée après confirmation | **PASS** | banc `lauf500.familie02` |
| S032 | Ajout de 2 Mitarbeiter après confirmation du groupe | **PASS** | banc `lauf500.familie02` |
| S033 | Suppression d’un Mitarbeiter déjà dans une Fahrgemeinschaft | **PASS** | banc `lauf500.familie02` |
| S034 | Changement de Fahrzeug juste avant départ | **PASS** | banc `lauf500.familie02` |
| S035 | Fahrzeug déclaré en panne après validation | **PASS** | banc `lauf500.familie02` |
| S036 | Unterkunft devenue indisponible le jour même | **PASS** | banc `lauf500.familie02` |
| S037 | Material déjà préparé mais équipe réduite | **PASS** | banc `lauf500.familie02` |
| S038 | Material manquant après changement de fonction | **PASS** | banc `lauf500.familie02` |
| S039 | Mitarbeiter malade après avoir confirmé | **PASS** | banc `lauf500.familie02` |
| S040 | Mitarbeiter en Urlaub ajouté par erreur | **PASS** | banc `lauf500.familie02` |
| S041 | Schicht divisée en deux équipes | **PASS** | banc `lauf500.familie02` |
| S042 | Deux Schichten fusionnées en une | **PASS** | banc `lauf500.familie02` |
| S043 | Client demande une prolongation de 4 heures | **PASS** | banc `lauf500.familie02` |
| S044 | Client annule une partie seulement de la Schicht | **PASS** | banc `lauf500.familie02` |
| S045 | Mitarbeiter passe d’une Baustelle A à B | **PASS** | banc `lauf500.familie02` |
| S046 | Nouveau point de départ depuis Unterkunft | **PASS** | banc `lauf500.familie02` |
| S047 | Fahrgemeinschaft validée puis conducteur refuse | **PASS** | banc `lauf500.familie02` |
| S048 | Adresse Baustelle corrigée après calcul Kraftstoff | **PASS** | banc `lauf500.familie02` |
| S049 | Qualification d’un remplaçant expire le même jour | **PASS** | banc `lauf500.familie02` |
| S050 | Modification faite depuis un profil non autorisé | **PASS** | banc `lauf500.familie02` |

## FAMILLE 03 — Krank, Urlaub et indisponibilité

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S051 | Krankmeldung avant confirmation | **PASS** | banc `lauf500.familie03` |
| S052 | Krankmeldung après confirmation | **PASS** | banc `lauf500.familie03` |
| S053 | Krankmeldung pendant une Schicht déjà commencée | **PASS** | banc `lauf500.familie03` |
| S054 | Urlaub demandé sur une période sans Schicht | **PASS** | banc `lauf500.familie03` |
| S055 | Urlaub demandé sur une période déjà planifiée | **PASS** | banc `lauf500.familie03` |
| S056 | Urlaub genehmigt avec Fahrgemeinschaft existante | **PASS** | banc `lauf500.familie03` |
| S057 | Urlaub genehmigt avec Unterkunft déjà payée | **PASS** | banc `lauf500.familie03` |
| S058 | Nicht verfügbar déclaré pour une seule journée | **PASS** | banc `lauf500.familie03` |
| S059 | Nicht verfügbar déclaré sur 3 semaines | **PASS** | banc `lauf500.familie03` |
| S060 | Schulung chevauchant une Schicht | **PASS** | banc `lauf500.familie03` |
| S061 | Krank suivi immédiatement d’un Urlaub | **PASS** | banc `lauf500.familie03` |
| S062 | Urlaub annulé avant départ | **PASS** | banc `lauf500.familie03` |
| S063 | Urlaub modifié après approbation | **PASS** | banc `lauf500.familie03` |
| S064 | Mitarbeiter ajouté sur Schicht malgré absence active | **PASS** | banc `lauf500.familie03` |
| S065 | Remplaçant proposé mais document expiré | **PASS** | banc `lauf500.familie03` |
| S066 | Remplaçant disponible mais sans permis | **PASS** | banc `lauf500.familie03` |
| S067 | Absence touchant 4 Schichten et 2 Baustellen | **PASS** | banc `lauf500.familie03` |
| S068 | Absence touchant une Fahrgemeinschaft dont la personne est Fahrer | **PASS** | banc `lauf500.familie03` |
| S069 | Absence touchant une Unterkunft de 10 personnes | **PASS** | banc `lauf500.familie03` |
| S070 | Absence touchant du matériel déjà attribué | **PASS** | banc `lauf500.familie03` |
| S071 | Absence saisie par mauvais profil | **PASS** | banc `lauf500.familie03` |
| S072 | Absence corrigée avec dates erronées | **PASS** | banc `lauf500.familie03` |
| S073 | Deux absences qui se chevauchent | **PASS** | banc `lauf500.familie03` |
| S074 | Donnée legacy d’absence sans nouveau champ | **PASS** | banc `lauf500.familie03` |
| S075 | Krankmeldung avec tentative d’accès aux détails médicaux depuis Einsatzleitung | **PASS** | banc `lauf500.familie03` |

## FAMILLE 04 — Fahrgemeinschaft et optimisation carburant

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S076 | 4 Mitarbeiter même ville, 1 Fahrzeug de société | **PASS** | banc `lauf500.familie04` |
| S077 | 6 Mitarbeiter même Unterkunft, 2 Fahrzeuge | **PASS** | banc `lauf500.familie04` |
| S078 | 3 villes différentes sur le même axe | **PASS** | banc `lauf500.familie04` |
| S079 | Un Fahrer avec voiture privée et 3 passagers | **PASS** | banc `lauf500.familie04` |
| S080 | Deux véhicules identiques mais consommations différentes | **PASS** | banc `lauf500.familie04` |
| S081 | Conducteur prévu avec permis expiré | **PASS** | banc `lauf500.familie04` |
| S082 | Fahrzeug en panne après validation | **PASS** | banc `lauf500.familie04` |
| S083 | Retour différent de l’aller | **PASS** | banc `lauf500.familie04` |
| S084 | Un passager termine 2 heures plus tôt | **PASS** | banc `lauf500.familie04` |
| S085 | Un passager poursuit sur une autre Baustelle | **PASS** | banc `lauf500.familie04` |
| S086 | Point de rendez-vous au Lager | **PASS** | banc `lauf500.familie04` |
| S087 | Point de rendez-vous à Unterkunft | **PASS** | banc `lauf500.familie04` |
| S088 | Trajet avec détour de 5 km | **PASS** | banc `lauf500.familie04` |
| S089 | Trajet avec détour de 25 km | **PASS** | banc `lauf500.familie04` |
| S090 | Groupe théoriquement possible mais économie négative | **PASS** | banc `lauf500.familie04` |
| S091 | Deux demandes Kraftstoff malgré un seul véhicule validé | **PASS** | banc `lauf500.familie04` |
| S092 | Quatre demandes Kraftstoff pour une équipe de 4 en Fahrgemeinschaft | **PASS** | banc `lauf500.familie04` |
| S093 | Passager refuse avec motif | **PASS** | banc `lauf500.familie04` |
| S094 | Conducteur refuse avec motif | **PASS** | banc `lauf500.familie04` |
| S095 | Mitarbeiter ajouté après validation du groupe | **PASS** | banc `lauf500.familie04` |
| S096 | Mitarbeiter retiré juste avant départ | **PASS** | banc `lauf500.familie04` |
| S097 | Adresse Mitarbeiter corrigée | **PASS** | banc `lauf500.familie04` |
| S098 | Adresse Unterkunft devient point de départ | **PASS** | banc `lauf500.familie04` |
| S099 | Même équipe sur deux jours consécutifs | **PASS** | banc `lauf500.familie04` |
| S100 | Comparaison économie estimée vs consommation réelle | **PASS** | banc `lauf500.familie04` |

## FAMILLE 05 — Unterkunft, capacité et rentabilité

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S101 | Unterkunft capacité 10 avec 8 Mitarbeiter | **PASS** | banc `lauf500.familie05` |
| S102 | Unterkunft capacité 10 avec 3 Mitarbeiter | **PASS** | banc `lauf500.familie05` |
| S103 | Unterkunft capacité 6 avec besoin de 8 | **PASS** | banc `lauf500.familie05` |
| S104 | Deux Unterkünfte proches sous-utilisées | **PASS** | banc `lauf500.familie05` |
| S105 | Unterkunft utilisée par deux Baustellen | **PASS** | banc `lauf500.familie05` |
| S106 | Unterkunft avec contrat finissant avant le projet | **PASS** | banc `lauf500.familie05` |
| S107 | Unterkunft avec Kündigungsfrist proche | **PASS** | banc `lauf500.familie05` |
| S108 | Baustelle prolongée de 2 semaines | **PASS** | banc `lauf500.familie05` |
| S109 | Baustelle raccourcie de 2 semaines | **PASS** | banc `lauf500.familie05` |
| S110 | Unterkunft déjà payée après Schicht annulée | **PASS** | banc `lauf500.familie05` |
| S111 | Ausfallschicht bezahlt avec logement réellement utilisé | **PASS** | banc `lauf500.familie05` |
| S112 | Ausfallschicht unbezahlt avec logement non utilisé | **PASS** | banc `lauf500.familie05` |
| S113 | Mitarbeiter retiré et capacité devenue surdimensionnée | **PASS** | banc `lauf500.familie05` |
| S114 | 3 Mitarbeiter ajoutés et capacité dépassée | **PASS** | banc `lauf500.familie05` |
| S115 | Nouvelle Baustelle proche d’une Unterkunft sous-utilisée | **PASS** | banc `lauf500.familie05` |
| S116 | Unterkunft éloignée mais moins chère | **PASS** | banc `lauf500.familie05` |
| S117 | Unterkunft proche mais plus chère | **PASS** | banc `lauf500.familie05` |
| S118 | Fahrgemeinschaft depuis Unterkunft vers Baustelle | **PASS** | banc `lauf500.familie05` |
| S119 | Unterkunft vide pendant 10 jours entre deux phases | **PASS** | banc `lauf500.familie05` |
| S120 | Paiement partiel de l’Unterkunft | **PASS** | banc `lauf500.familie05` |
| S121 | Facture Unterkunft en retard | **PASS** | banc `lauf500.familie05` |
| S122 | Contrat prolongé automatiquement sans besoin | **PASS** | banc `lauf500.familie05` |
| S123 | Unterkunft rattachée au mauvais projet | **PASS** | banc `lauf500.familie05` |
| S124 | Donnée legacy sans capacité | **PASS** | banc `lauf500.familie05` |
| S125 | Mitarbeiter tente d’accéder aux coûts de l’Unterkunft | **PASS** | banc `lauf500.familie05` |

## FAMILLE 06 — Kraftstoff, Tankbelege et anomalies

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S126 | Demande normale après confirmation | **PASS** | banc `lauf500.familie06` |
| S127 | Demande avant confirmation | **PASS** | **DÉFAUT TROUVÉ ET CORRIGÉ** — le repository acceptait une demande de carburant SANS Mitarbeiter (un virement sans destinataire). L'écran passait toujours l'identité, donc ça ne se voyait pas ; la règle n'existait nulle part. `kraftstoffRepository.einreichen` la refuse désormais. |
| S128 | Demande après Storno | **PASS** | banc `lauf500.familie06` |
| S129 | Demande dupliquée | **PASS** | banc `lauf500.familie06` |
| S130 | Montant très supérieur au calcul | **PASS** | banc `lauf500.familie06` |
| S131 | Montant inférieur au besoin | **PASS** | banc `lauf500.familie06` |
| S132 | Adresse Baustelle incorrecte | **PASS** | banc `lauf500.familie06` |
| S133 | Fahrgemeinschaft validée avec plusieurs demandes | **PASS** | banc `lauf500.familie06` |
| S134 | Ticket unique correct | **PASS** | banc `lauf500.familie06` |
| S135 | Multi-upload de 3 tickets PDF | **PASS** | banc `lauf500.familie06` |
| S136 | OCR détecte 2 montants sur un document | **PASS** | banc `lauf500.familie06` |
| S137 | Ticket déjà utilisé dans une autre demande | **PASS** | banc `lauf500.familie06` |
| S138 | Ticket hors période | **PASS** | banc `lauf500.familie06` |
| S139 | Mauvais type de carburant | **PASS** | banc `lauf500.familie06` |
| S140 | Mauvais Fahrzeug | **PASS** | banc `lauf500.familie06` |
| S141 | Beleg manquant à J+3 | **PASS** | banc `lauf500.familie06` |
| S142 | Beleg manquant à J+7 | **PASS** | banc `lauf500.familie06` |
| S143 | Beleg manquant à J+14 | **PASS** | banc `lauf500.familie06` |
| S144 | Belegverlust premier du mois | **PASS** | banc `lauf500.familie06` |
| S145 | Belegverlust deuxième du mois | **PASS** | banc `lauf500.familie06` |
| S146 | Différence positive à rembourser | **PASS** | banc `lauf500.familie06` |
| S147 | Différence négative à compléter | **PASS** | banc `lauf500.familie06` |
| S148 | Proposition de Lohnabzug | **PASS** | banc `lauf500.familie06` |
| S149 | Lohnabzug confirmé deux fois | **PASS** | banc `lauf500.familie06` |
| S150 | Tankbeleg associé par LN et Kraftstoff différemment | **PASS** | banc `lauf500.familie06` |

## FAMILLE 07 — Material, transfert et retour

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S151 | Sortie normale depuis Lager | **PASS** | banc `lauf500.familie07` |
| S152 | Besoin réduit avant sortie | **PASS** | banc `lauf500.familie07` |
| S153 | Besoin augmenté après préparation | **PASS** | banc `lauf500.familie07` |
| S154 | Matériel déjà disponible sur Baustelle proche | **PASS** | banc `lauf500.familie07` |
| S155 | Transfert A vers B avec destinataire planifié | **PASS** | banc `lauf500.familie07` |
| S156 | Transfert A vers B sans destinataire planifié | **PASS** | banc `lauf500.familie07` |
| S157 | Destinataire alternatif avec motif | **PASS** | banc `lauf500.familie07` |
| S158 | Refus total pour matériel défectueux | **PASS** | banc `lauf500.familie07` |
| S159 | Refus partiel pour quantité incorrecte | **PASS** | banc `lauf500.familie07` |
| S160 | Réception partielle | **PASS** | banc `lauf500.familie07` |
| S161 | Matériel en transit non arrivé | **PASS** | banc `lauf500.familie07` |
| S162 | Livraison échouée | **PASS** | banc `lauf500.familie07` |
| S163 | Sortie annulée avant départ | **PASS** | banc `lauf500.familie07` |
| S164 | Sortie annulée après exécution | **PASS** | banc `lauf500.familie07` |
| S165 | Schicht storniert avec matériel réservé | **PASS** | banc `lauf500.familie07` |
| S166 | Schicht storniert avec matériel en transit | **PASS** | banc `lauf500.familie07` |
| S167 | Schicht storniert avec matériel déjà livré | **PASS** | banc `lauf500.familie07` |
| S168 | Ausfallschicht avec matériel déjà sorti | **PASS** | banc `lauf500.familie07` |
| S169 | Retour complet | **PASS** | banc `lauf500.familie07` |
| S170 | Retour incomplet | **PASS** | banc `lauf500.familie07` |
| S171 | Matériel cassé | **PASS** | banc `lauf500.familie07` |
| S172 | Matériel perdu | **PASS** | banc `lauf500.familie07` |
| S173 | QR scanné deux fois | **PASS** | banc `lauf500.familie07` |
| S174 | Donnée legacy sans statut de transit | **PASS** | banc `lauf500.familie07` |
| S175 | Coût matériel affecté au mauvais chantier | **PASS** | banc `lauf500.familie07` |

## FAMILLE 08 — Durchführung et Abschluss

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S176 | Schicht exactement comme prévu | **PASS** | banc `lauf500.familie08` |
| S177 | 1 absent non remplacé | **PASS** | banc `lauf500.familie08` |
| S178 | 1 absent remplacé | **PASS** | banc `lauf500.familie08` |
| S179 | 2 remplaçants non planifiés initialement | **PASS** | banc `lauf500.familie08` |
| S180 | Heure de fin 2 heures plus tôt | **PASS** | banc `lauf500.familie08` |
| S181 | Heure de fin 3 heures plus tard | **PASS** | banc `lauf500.familie08` |
| S182 | Fonction réelle différente | **PASS** | banc `lauf500.familie08` |
| S183 | Fahrzeug réel différent | **PASS** | banc `lauf500.familie08` |
| S184 | Erfolgreich avec équipe réduite | **PASS** | banc `lauf500.familie08` |
| S185 | Ausfallschicht bezahlt | **PASS** | banc `lauf500.familie08` |
| S186 | Ausfallschicht unbezahlt | **PASS** | banc `lauf500.familie08` |
| S187 | Problem avec présence partielle | **PASS** | banc `lauf500.familie08` |
| S188 | Présent mais non confirmé | **PASS** | banc `lauf500.familie08` |
| S189 | Absent mais heures saisies | **PASS** | banc `lauf500.familie08` |
| S190 | Fin avant début | **PASS** | banc `lauf500.familie08` |
| S191 | Schicht sans aucun Mitarbeiter réel | **PASS** | banc `lauf500.familie08` |
| S192 | Schicht clôturée avec LN manquant | **PASS** | banc `lauf500.familie08` |
| S193 | Schicht clôturée avec Tankbeleg manquant | **PASS** | banc `lauf500.familie08` |
| S194 | Schicht clôturée avec Material non retourné | **PASS** | banc `lauf500.familie08` |
| S195 | Correction après Abschluss | **PASS** | banc `lauf500.familie08` |
| S196 | Correction après Monatsabschluss | **PASS** | banc `lauf500.familie08` |
| S197 | Double Abschluss | **PASS** | banc `lauf500.familie08` |
| S198 | Mauvais profil tente de clôturer | **PASS** | banc `lauf500.familie08` |
| S199 | Donnée legacy sans statut final | **PASS** | banc `lauf500.familie08` |
| S200 | Statut modifié après Lohn déjà calculé | **PASS** | banc `lauf500.familie08` |

## FAMILLE 09 — LN, facturation et Nachtrag potentiel

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S201 | LN correct déposé par Sakra | **PASS** | banc `lauf500.familie09` |
| S202 | LN déposé sans Sakra dans l’équipe | **PASS** | banc `lauf500.familie09` |
| S203 | LN avec mauvais Zeitraum | **PASS** | banc `lauf500.familie09` |
| S204 | LN avec mauvaise A-Nummer | **PASS** | banc `lauf500.familie09` |
| S205 | LN sans signature | **PASS** | banc `lauf500.familie09` |
| S206 | LN avec équipe différente du réel | **PASS** | banc `lauf500.familie09` |
| S207 | LN avec heures supérieures au Durchführung | **PASS** | banc `lauf500.familie09` |
| S208 | LN avec heures inférieures au Durchführung | **PASS** | banc `lauf500.familie09` |
| S209 | Premier refus | **PASS** | banc `lauf500.familie09` |
| S210 | Deuxième refus avec escalade | **PASS** | banc `lauf500.familie09` |
| S211 | Correction puis acceptation | **PASS** | banc `lauf500.familie09` |
| S212 | LN couvrant plusieurs jours | **PASS** | banc `lauf500.familie09` |
| S213 | LN couvrant une Ausfallschicht | **PASS** | banc `lauf500.familie09` |
| S214 | LN lié à Schicht storniert | **PASS** | banc `lauf500.familie09` |
| S215 | LN accepté mais Rechnung absente | **PASS** | banc `lauf500.familie09` |
| S216 | Rechnung importée mais LN absent | **PASS** | banc `lauf500.familie09` |
| S217 | Double import du même LN | **PASS** | banc `lauf500.familie09` |
| S218 | LN sans Projekt-Nr | **PASS** | banc `lauf500.familie09` |
| S219 | LN avec Nachtrag potentiel | **PASS** | banc `lauf500.familie09` |
| S220 | Client demande prestation supplémentaire | **PASS** | banc `lauf500.familie09` |
| S221 | 48 heures réalisées non reprises | **PASS** | banc `lauf500.familie09` |
| S222 | 2 véhicules supplémentaires non prévus | **PASS** | banc `lauf500.familie09` |
| S223 | Unterkunft supplémentaire non prévue | **PASS** | banc `lauf500.familie09` |
| S224 | Nachtrag refusé | **PASS** | banc `lauf500.familie09` |
| S225 | Nachtrag accepté et repris dans Erlös | **PASS** | banc `lauf500.familie09` |

## FAMILLE 10 — Lohn, Vorschuss et corrections

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S226 | Mois normal sans anomalie | **PASS** | banc `lauf500.familie10` |
| S227 | Heures Baustelle + Büro | **PASS** | banc `lauf500.familie10` |
| S228 | Heures au-dessus du contrat vers AZK | **PASS** | banc `lauf500.familie10` |
| S229 | Krank sur 2 jours | **PASS** | banc `lauf500.familie10` |
| S230 | Urlaub sur 3 jours | **PASS** | banc `lauf500.familie10` |
| S231 | Feiertag | **PASS** | banc `lauf500.familie10` |
| S232 | Schulung/UP | **PASS** | banc `lauf500.familie10` |
| S233 | Ausfallschicht bezahlt | **PASS** | banc `lauf500.familie10` |
| S234 | Ausfallschicht unbezahlt | **PASS** | banc `lauf500.familie10` |
| S235 | Vorschuss demandé puis approuvé | **PASS** | banc `lauf500.familie10` |
| S236 | Vorschuss refusé | **PASS** | banc `lauf500.familie10` |
| S237 | Vorschuss approuvé mais non déduit | **PASS** | banc `lauf500.familie10` |
| S238 | Vorschuss déduit deux fois | **PASS** | banc `lauf500.familie10` |
| S239 | Kraftstoffabzug proposé | **PASS** | banc `lauf500.familie10` |
| S240 | Kraftstoffabzug confirmé | **PASS** | banc `lauf500.familie10` |
| S241 | Kraftstoffabzug confirmé deux fois | **PASS** | banc `lauf500.familie10` |
| S242 | Fonction réelle différente de planifiée | **PASS** | banc `lauf500.familie10` |
| S243 | Zuschlag inhabituel | **PASS** | banc `lauf500.familie10` |
| S244 | Double heure | **PASS** | banc `lauf500.familie10` |
| S245 | Heure sans Durchführung | **PASS** | banc `lauf500.familie10` |
| S246 | Schicht non confirmée mais présente en Lohn | **PASS** | banc `lauf500.familie10` |
| S247 | Correction après clôture | **PASS** | banc `lauf500.familie10` |
| S248 | Nachweis généré puis donnée corrigée | **PASS** | banc `lauf500.familie10` |
| S249 | Steuerklasse modifiée en cours de mois | **PASS** | banc `lauf500.familie10` |
| S250 | Donnée legacy de contrat sans nouveau champ | **PASS** | banc `lauf500.familie10` |

## FAMILLE 11 — Statistik et Baustellen-Controlling

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S251 | Baustelle verte avec données complètes | **PASS** | banc `lauf500.familie11` |
| S252 | Baustelle verte mais 20 % de coûts encore non affectés | **PASS** | banc `lauf500.familie11` |
| S253 | Baustelle orange par Lohn | **PASS** | banc `lauf500.familie11` |
| S254 | Baustelle orange par Kraftstoff | **PASS** | banc `lauf500.familie11` |
| S255 | Baustelle orange par Unterkunft | **PASS** | banc `lauf500.familie11` |
| S256 | Baustelle orange par Fuhrpark | **PASS** | banc `lauf500.familie11` |
| S257 | Baustelle rouge par manque de recette | **PASS** | banc `lauf500.familie11` |
| S258 | Baustelle rouge par coûts multiples | **PASS** | banc `lauf500.familie11` |
| S259 | Coût Fuhrpark à pauschaliser sur 3 Baustellen | **PASS** | banc `lauf500.familie11` |
| S260 | Coût Ausbildung à pauschaliser | **PASS** | banc `lauf500.familie11` |
| S261 | Unterkunft partagée entre 2 Baustellen | **PASS** | banc `lauf500.familie11` |
| S262 | Verwaltungskosten en pourcentage du Umsatz | **PASS** | banc `lauf500.familie11` |
| S263 | Material perdu imputé à une Baustelle | **PASS** | banc `lauf500.familie11` |
| S264 | Tankbeleg non attribué | **PASS** | banc `lauf500.familie11` |
| S265 | Coût sans projet | **PASS** | banc `lauf500.familie11` |
| S266 | Nachtrag potentiel non créé | **PASS** | banc `lauf500.familie11` |
| S267 | Nachtrag genehmigt | **PASS** | banc `lauf500.familie11` |
| S268 | Simulation retrait de 2 véhicules | **PASS** | banc `lauf500.familie11` |
| S269 | Simulation regroupement Unterkunft | **PASS** | banc `lauf500.familie11` |
| S270 | Simulation réduction Überstunden | **PASS** | banc `lauf500.familie11` |
| S271 | Simulation combinée pour passer Rot → Grün | **PASS** | banc `lauf500.familie11` |
| S272 | Décision proposée puis refusée | **PASS** | banc `lauf500.familie11` |
| S273 | Décision mise en œuvre sans effet | **PASS** | banc `lauf500.familie11` |
| S274 | Décision avec économie réelle inférieure à l’estimation | **PASS** | banc `lauf500.familie11` |
| S275 | Décision avec économie réelle supérieure à l’estimation | **PASS** | banc `lauf500.familie11` |

## FAMILLE 12 — Notifications, Todo et Chat opérationnel

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S276 | Notification simple d’information | **PASS** | banc `lauf500.familie12` |
| S277 | Notification nécessitant Bestätigung | **PASS** | banc `lauf500.familie12` |
| S278 | Notification critique Schicht imminente | **PASS** | banc `lauf500.familie12` |
| S279 | 10 Tankbelege manquants à regrouper | **PASS** | banc `lauf500.familie12` |
| S280 | 5 LN manquants sur même Baustelle | **PASS** | banc `lauf500.familie12` |
| S281 | Notification destinée uniquement à Kraftstoff | **PASS** | banc `lauf500.familie12` |
| S282 | Notification destinée uniquement à LN | **PASS** | banc `lauf500.familie12` |
| S283 | Notification destinée uniquement à Lohn | **PASS** | banc `lauf500.familie12` |
| S284 | Clic notification vers route interdite | **PASS** | banc `lauf500.familie12` |
| S285 | Action confirmer depuis notification | **PASS** | banc `lauf500.familie12` |
| S286 | Action refuser depuis notification | **PASS** | banc `lauf500.familie12` |
| S287 | Snooze puis réapparition | **PASS** | banc `lauf500.familie12` |
| S288 | Problème résolu depuis un autre module | **PASS** | banc `lauf500.familie12` |
| S289 | Todo créé depuis notification | **PASS** | banc `lauf500.familie12` |
| S290 | Todo créé depuis Chat | **PASS** | banc `lauf500.familie12` |
| S291 | Chat signale une panne Fahrzeug | **PASS** | banc `lauf500.familie12` |
| S292 | Chat signale une absence | **PASS** | banc `lauf500.familie12` |
| S293 | Chat signale un changement horaire | **PASS** | banc `lauf500.familie12` |
| S294 | Résumé d’une longue conversation | **PASS** | banc `lauf500.familie12` |
| S295 | Pièce jointe Chat classée Datencenter | **PASS** | banc `lauf500.familie12` |
| S296 | Todo sans responsable | **PASS** | banc `lauf500.familie12` |
| S297 | Todo avec responsable surchargé | **PASS** | banc `lauf500.familie12` |
| S298 | Todo bloqué par dépendance LN | **PASS** | banc `lauf500.familie12` |
| S299 | Notification dupliquée après reload | **PASS** | banc `lauf500.familie12` |
| S300 | Ancien participant conserve accès au Chat après changement équipe | **PASS** | banc `lauf500.familie12` |

## FAMILLE 13 — Storniert, Gelöscht et Ausfallschicht

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S301 | Schicht storniert avant confirmation | **PASS** | banc `lauf500.familie13` |
| S302 | Schicht storniert après confirmation | **PASS** | banc `lauf500.familie13` |
| S303 | Schicht storniert après Tank-Anfrage | **PASS** | banc `lauf500.familie13` |
| S304 | Schicht storniert après Materialausgabe | **PASS** | banc `lauf500.familie13` |
| S305 | Schicht storniert après Unterkunft payée | **PASS** | banc `lauf500.familie13` |
| S306 | Schicht storniert après Fahrgemeinschaft validée | **PASS** | banc `lauf500.familie13` |
| S307 | Schicht storniert après LN créé | **PASS** | banc `lauf500.familie13` |
| S308 | Schicht storniert après Lohn provisoire | **PASS** | banc `lauf500.familie13` |
| S309 | Schicht gelöscht avant toute activité | **PASS** | banc `lauf500.familie13` |
| S310 | Schicht gelöscht après activité partielle | **PASS** | banc `lauf500.familie13` |
| S311 | Baustelle gelöscht avec plusieurs Schichten | **PASS** | banc `lauf500.familie13` |
| S312 | Ausfallschicht bezahlt avec Unterkunft | **PASS** | banc `lauf500.familie13` |
| S313 | Ausfallschicht bezahlt avec Tankgeld avancé | **PASS** | banc `lauf500.familie13` |
| S314 | Ausfallschicht bezahlt avec Material sorti | **PASS** | banc `lauf500.familie13` |
| S315 | Ausfallschicht unbezahlt avec Unterkunft | **PASS** | banc `lauf500.familie13` |
| S316 | Ausfallschicht unbezahlt avec Tankgeld | **PASS** | banc `lauf500.familie13` |
| S317 | Problem devient Erfolgreich après clarification | **PASS** | banc `lauf500.familie13` |
| S318 | Problem devient Ausfallschicht bezahlt | **PASS** | banc `lauf500.familie13` |
| S319 | Problem devient Ausfallschicht unbezahlt | **PASS** | banc `lauf500.familie13` |
| S320 | Storno puis restauration non prévue | **PASS** | banc `lauf500.familie13` |
| S321 | Double Storno | **PASS** | banc `lauf500.familie13` |
| S322 | Double suppression | **PASS** | banc `lauf500.familie13` |
| S323 | Suppression par mauvais profil | **PASS** | banc `lauf500.familie13` |
| S324 | Donnée historique réapparaît après reload | **PASS** | banc `lauf500.familie13` |
| S325 | Liste et compteur Statistik se contredisent après Storno | **PASS** | banc `lauf500.familie13` |

## FAMILLE 14 — Documents, Datencenter et contrôle administratif

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S326 | Document Mitarbeiter valide | **PASS** | banc `lauf500.familie14` |
| S327 | Document expiré | **PASS** | banc `lauf500.familie14` |
| S328 | Document expirant demain | **PASS** | banc `lauf500.familie14` |
| S329 | Document illisible | **PASS** | banc `lauf500.familie14` |
| S330 | Document avec mauvaise orientation | **PASS** | banc `lauf500.familie14` |
| S331 | Document doublon exact | **PASS** | banc `lauf500.familie14` |
| S332 | Document doublon probable par OCR | **PASS** | banc `lauf500.familie14` |
| S333 | Document sans propriétaire | **PASS** | banc `lauf500.familie14` |
| S334 | Document lié à mauvaise Baustelle | **PASS** | banc `lauf500.familie14` |
| S335 | Document médical consulté par Verwaltung | **PASS** | banc `lauf500.familie14` |
| S336 | Document médical consulté par profil non autorisé | **PASS** | banc `lauf500.familie14` |
| S337 | Führerschein expiré | **PASS** | banc `lauf500.familie14` |
| S338 | TÜV expiré | **PASS** | banc `lauf500.familie14` |
| S339 | LN document incomplet | **PASS** | banc `lauf500.familie14` |
| S340 | Facture sans A-Nummer | **PASS** | banc `lauf500.familie14` |
| S341 | Contrat Unterkunft sans date de fin | **PASS** | banc `lauf500.familie14` |
| S342 | Document Material lié à mauvais transfert | **PASS** | banc `lauf500.familie14` |
| S343 | Fichier Chat classé automatiquement | **PASS** | banc `lauf500.familie14` |
| S344 | Recherche par montant | **PASS** | banc `lauf500.familie14` |
| S345 | Recherche par plaque | **PASS** | banc `lauf500.familie14` |
| S346 | Recherche par Mitarbeiter | **PASS** | banc `lauf500.familie14` |
| S347 | Recherche par contenu OCR | **PASS** | banc `lauf500.familie14` |
| S348 | Ancienne version remplacée par nouvelle | **PASS** | banc `lauf500.familie14` |
| S349 | Suppression d’un document encore référencé | **PASS** | banc `lauf500.familie14` |
| S350 | Diagnose détecte référence orpheline | **PASS** | banc `lauf500.familie14` |

## FAMILLE 15 — Projekte, Nachträge et rentabilité projet

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S351 | Projet standard avec une Baustelle | **PASS** | banc `lauf500.familie15` |
| S352 | Projet avec 3 Baustellen | **PASS** | banc `lauf500.familie15` |
| S353 | Rattachement par Projekt-Nr | **PASS** | banc `lauf500.familie15` |
| S354 | Rattachement par A-Nummer | **PASS** | banc `lauf500.familie15` |
| S355 | Rattachement par Share-ID | **PASS** | banc `lauf500.familie15` |
| S356 | Rattachement par SAP | **PASS** | banc `lauf500.familie15` |
| S357 | Ist provenant de weekEinsaetze | **PASS** | banc `lauf500.familie15` |
| S358 | Deux Baustellen utilisent même Unterkunft | **PASS** | banc `lauf500.familie15` |
| S359 | Fuhrpark partagé entre deux projets | **PASS** | banc `lauf500.familie15` |
| S360 | Coût Material commun | **PASS** | banc `lauf500.familie15` |
| S361 | Nachtrag pour heures supplémentaires | **PASS** | banc `lauf500.familie15` |
| S362 | Nachtrag pour prolongation client | **PASS** | banc `lauf500.familie15` |
| S363 | Nachtrag pour Fahrzeug supplémentaire | **PASS** | banc `lauf500.familie15` |
| S364 | Nachtrag pour Unterkunft supplémentaire | **PASS** | banc `lauf500.familie15` |
| S365 | Nachtrag pour Material exceptionnel | **PASS** | banc `lauf500.familie15` |
| S366 | Nachtrag soumis deux fois | **PASS** | banc `lauf500.familie15` |
| S367 | Nachtrag décidé par mauvais profil | **PASS** | banc `lauf500.familie15` |
| S368 | Nachtrag genehmigt | **PASS** | banc `lauf500.familie15` |
| S369 | Nachtrag abgelehnt | **PASS** | banc `lauf500.familie15` |
| S370 | Nachtrag modifié après décision | **PASS** | banc `lauf500.familie15` |
| S371 | Projet devient déficitaire | **PASS** | banc `lauf500.familie15` |
| S372 | Projet revient au vert après décisions | **PASS** | banc `lauf500.familie15` |
| S373 | Coût sans projet détecté | **PASS** | banc `lauf500.familie15` |
| S374 | Recette rattachée au mauvais projet | **PASS** | banc `lauf500.familie15` |
| S375 | Donnée legacy projet sans nouveau champ | **PASS** | banc `lauf500.familie15` |

## FAMILLE 16 — Concurrence, deux onglets et données legacy

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S376 | Deux onglets modifient la même Schicht | **PASS** | banc `lauf500.familie16` |
| S377 | Deux onglets ajoutent deux Mitarbeiter différents | **PASS** | banc `lauf500.familie16` |
| S378 | Deux onglets valident la même demande Kraftstoff | **PASS** | banc `lauf500.familie16` |
| S379 | Deux onglets affectent le même Tankbeleg | **PASS** | banc `lauf500.familie16` |
| S380 | Deux onglets enregistrent le même retour Material | **PASS** | banc `lauf500.familie16` |
| S381 | Deux onglets approuvent le même Nachtrag | **PASS** | banc `lauf500.familie16` |
| S382 | Deux onglets clôturent le même mois Lohn | **PASS** | banc `lauf500.familie16` |
| S383 | Deux onglets changent le même Fahrzeug | **PASS** | banc `lauf500.familie16` |
| S384 | Deux onglets modifient une Unterkunft | **PASS** | banc `lauf500.familie16` |
| S385 | Écriture offline puis reconnexion | **PASS** | banc `lauf500.familie16` |
| S386 | Donnée legacy sans version | **PASS** | banc `lauf500.familie16` |
| S387 | Donnée legacy sans updatedAt | **PASS** | banc `lauf500.familie16` |
| S388 | Donnée legacy Kraftstoff | **PASS** | banc `lauf500.familie16` |
| S389 | Donnée legacy Material | **PASS** | banc `lauf500.familie16` |
| S390 | Donnée legacy Unterkunft | **PASS** | banc `lauf500.familie16` |
| S391 | Donnée legacy Projekte | **PASS** | banc `lauf500.familie16` |
| S392 | Champ null dans Schicht | **PASS** | banc `lauf500.familie16` |
| S393 | Champ undefined dans Mitarbeiter | **PASS** | banc `lauf500.familie16` |
| S394 | Tableau absent | **PASS** | banc `lauf500.familie16` |
| S395 | Montant stocké en string | **PASS** | banc `lauf500.familie16` |
| S396 | Date invalide | **PASS** | banc `lauf500.familie16` |
| S397 | Identifiant dupliqué | **PASS** | banc `lauf500.familie16` |
| S398 | Référence orpheline | **PASS** | banc `lauf500.familie16` |
| S399 | Invalidation reçue pendant saisie | **PASS** | banc `lauf500.familie16` |
| S400 | Écho de sa propre écriture | **PASS** | banc `lauf500.familie16` |

## FAMILLE 17 — Sécurité, rôles et escalade

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S401 | Mitarbeiter ouvre route Lohn directe | **PASS** | banc `lauf500.familie17` |
| S402 | Mitarbeiter tente accès Statistik financière | **PASS** | banc `lauf500.familie17` |
| S403 | Mitarbeiter tente voir note interne | **PASS** | banc `lauf500.familie17` |
| S404 | Einsatzleiter tente modifier contrat Unterkunft | **PASS** | banc `lauf500.familie17` |
| S405 | Kraftstoff tente modifier Fuhrpark | **PASS** | banc `lauf500.familie17` |
| S406 | LN tente modifier Tankgeld | **PASS** | banc `lauf500.familie17` |
| S407 | Material tente modifier planning hors colonne autorisée | **PASS** | banc `lauf500.familie17` |
| S408 | Projektmanager tente décider son propre Nachtrag | **PASS** | banc `lauf500.familie17` |
| S409 | Verwaltung tente déduire Vorschuss | **PASS** | banc `lauf500.familie17` |
| S410 | Lohn tente modifier planning | **PASS** | banc `lauf500.familie17` |
| S411 | Statistiker tente modifier source coût | **PASS** | banc `lauf500.familie17` |
| S412 | Teamleiter tente accès médical détaillé | **PASS** | banc `lauf500.familie17` |
| S413 | GF ouvre vue complète autorisée | **PASS** | banc `lauf500.familie17` |
| S414 | Administrator accède Diagnose | **PASS** | banc `lauf500.familie17` |
| S415 | Action cachée mais repository appelable | **PASS** | banc `lauf500.familie17` |
| S416 | Notification ouvre route interdite | **PASS** | banc `lauf500.familie17` |
| S417 | Modification du rôle côté client | **PASS** | banc `lauf500.familie17` |
| S418 | Écriture app_state d’une autre Abteilung | **PASS** | banc `lauf500.familie17` |
| S419 | Lecture d’une donnée d’un autre Mitarbeiter | **PASS** | banc `lauf500.familie17` |
| S420 | Modification d’une notification d’un autre utilisateur | **PASS** | banc `lauf500.familie17` |
| S421 | Policy RLS absente | **PASS** | banc `lauf500.familie17` |
| S422 | Policy RLS trop large | **PASS** | banc `lauf500.familie17` |
| S423 | Demo écrit vers Prod | **PASS** | banc `lauf500.familie17` |
| S424 | Accès à document médical direct URL | **PASS** | banc `lauf500.familie17` |
| S425 | Action critique sans entrée Verlauf | **PASS** | banc `lauf500.familie17` |

## FAMILLE 18 — Mois de clôture et pilotage global

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S426 | Mois sans anomalie | **PASS** | banc `lauf500.familie18` |
| S427 | Mois avec 5 Schichten non clôturées | **PASS** | banc `lauf500.familie18` |
| S428 | Mois avec 8 LN manquants | **PASS** | banc `lauf500.familie18` |
| S429 | Mois avec 12 Tankbelege manquants | **PASS** | banc `lauf500.familie18` |
| S430 | Mois avec Unterkünfte sous-utilisées | **PASS** | banc `lauf500.familie18` |
| S431 | Mois avec Fuhrpark surdimensionné | **PASS** | banc `lauf500.familie18` |
| S432 | Mois avec Material non retourné | **PASS** | banc `lauf500.familie18` |
| S433 | Mois avec Vorschüsse ouverts | **PASS** | banc `lauf500.familie18` |
| S434 | Mois avec Kraftstoffabzüge ouverts | **PASS** | banc `lauf500.familie18` |
| S435 | Mois avec coûts non attribués | **PASS** | banc `lauf500.familie18` |
| S436 | Mois avec Nachträge en attente GF | **PASS** | banc `lauf500.familie18` |
| S437 | Mois avec Rechnungen non payées | **PASS** | banc `lauf500.familie18` |
| S438 | Mois avec projets rouges | **PASS** | banc `lauf500.familie18` |
| S439 | Mois avec 1 projet redevenu vert | **PASS** | banc `lauf500.familie18` |
| S440 | Mois avec forte hausse Lohn | **PASS** | banc `lauf500.familie18` |
| S441 | Mois avec forte hausse Kraftstoff | **PASS** | banc `lauf500.familie18` |
| S442 | Mois avec forte hausse Unterkunft | **PASS** | banc `lauf500.familie18` |
| S443 | Mois avec baisse de marge | **PASS** | banc `lauf500.familie18` |
| S444 | Mois avec données qualité 60 % | **PASS** | banc `lauf500.familie18` |
| S445 | Mois avec correction après clôture | **PASS** | banc `lauf500.familie18` |
| S446 | Mois avec export Nachweis | **PASS** | banc `lauf500.familie18` |
| S447 | Mois avec export Statistik | **PASS** | banc `lauf500.familie18` |
| S448 | Mois avec todo critiques non résolus | **PASS** | banc `lauf500.familie18` |
| S449 | Mois avec anomalies Diagnose | **PASS** | banc `lauf500.familie18` |
| S450 | Mois avec comparaison mois précédent et forecast suivant | **PASS** | banc `lauf500.familie18` |

## FAMILLE 19 — Pannes, incidents et reprise opérationnelle

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S451 | Panne avant départ | **PASS** | banc `lauf500.familie19` |
| S452 | Panne pendant trajet | **PASS** | banc `lauf500.familie19` |
| S453 | Panne sur Baustelle | **PASS** | banc `lauf500.familie19` |
| S454 | Crevaison avec retard | **PASS** | banc `lauf500.familie19` |
| S455 | Accident sans blessure | **PASS** | banc `lauf500.familie19` |
| S456 | Fahrzeug immobilisé 3 jours | **PASS** | banc `lauf500.familie19` |
| S457 | Véhicule de remplacement disponible | **PASS** | banc `lauf500.familie19` |
| S458 | Aucun véhicule de remplacement | **PASS** | banc `lauf500.familie19` |
| S459 | Conducteur indisponible mais véhicule disponible | **PASS** | banc `lauf500.familie19` |
| S460 | Passager devient Fahrer | **PASS** | banc `lauf500.familie19` |
| S461 | Fahrgemeinschaft éclate en deux véhicules | **PASS** | banc `lauf500.familie19` |
| S462 | Tank-Anfrage déjà validée avant changement | **PASS** | banc `lauf500.familie19` |
| S463 | Material dans véhicule en panne | **PASS** | banc `lauf500.familie19` |
| S464 | Material doit être transféré | **PASS** | banc `lauf500.familie19` |
| S465 | Unterkunft reste inchangée | **PASS** | banc `lauf500.familie19` |
| S466 | Schicht retardée mais maintenue | **PASS** | banc `lauf500.familie19` |
| S467 | Schicht passe Problem | **PASS** | banc `lauf500.familie19` |
| S468 | Schicht devient Ausfallschicht bezahlt | **PASS** | banc `lauf500.familie19` |
| S469 | Schicht devient Ausfallschicht unbezahlt | **PASS** | banc `lauf500.familie19` |
| S470 | Panne répétée même véhicule | **PASS** | banc `lauf500.familie19` |
| S471 | Consommation anormale avant panne | **PASS** | banc `lauf500.familie19` |
| S472 | Coût réparation élevé | **PASS** | banc `lauf500.familie19` |
| S473 | GF doit être informée | **PASS** | banc `lauf500.familie19` |
| S474 | Todo entretien créé | **PASS** | banc `lauf500.familie19` |
| S475 | Statistik recommande remplacement économique du véhicule | **PASS** | banc `lauf500.familie19` |

## FAMILLE 20 — Utilisation mobile, i18n et conditions réelles terrain

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S476 | Confirmation sur mobile étroit | **PASS** | banc `lauf500.familie20` |
| S477 | Tank-Anfrage sur mobile | **PASS** | banc `lauf500.familie20` |
| S478 | Upload de plusieurs PDF mobile | **PASS** | banc `lauf500.familie20` |
| S479 | Photo ticket faible qualité | **PASS** | banc `lauf500.familie20` |
| S480 | Scan QR Material mobile | **PASS** | banc `lauf500.familie20` |
| S481 | Refus Material partiel sur mobile | **PASS** | banc `lauf500.familie20` |
| S482 | Chat avec pièce jointe mobile | **PASS** | banc `lauf500.familie20` |
| S483 | Notification actionnable mobile | **PASS** | banc `lauf500.familie20` |
| S484 | Dark mode nuit | **PASS** | banc `lauf500.familie20` |
| S485 | Tableau Einsatzplanung tablette | **PASS** | banc `lauf500.familie20` |
| S486 | Réseau lent | **PASS** | banc `lauf500.familie20` |
| S487 | Connexion perdue pendant saisie | **PASS** | banc `lauf500.familie20` |
| S488 | Reload après action | **PASS** | banc `lauf500.familie20` |
| S489 | Double tap sur bouton | **PASS** | banc `lauf500.familie20` |
| S490 | Texte long allemand | **PASS** | banc `lauf500.familie20` |
| S491 | Mélange i18n FR/DE involontaire | **PASS** | banc `lauf500.familie20` |
| S492 | Clavier mobile masque bouton | **PASS** | banc `lauf500.familie20` |
| S493 | Modal trop grande | **PASS** | banc `lauf500.familie20` |
| S494 | Tableau horizontal | **PASS** | banc `lauf500.familie20` |
| S495 | Erreur réseau après upload | **PASS** | banc `lauf500.familie20` |
| S496 | Photo orientation incorrecte | **PASS** | banc `lauf500.familie20` |
| S497 | Document téléchargé puis renvoyé | **PASS** | banc `lauf500.familie20` |
| S498 | WhatsApp response saisie par Einsatzleiter | **PASS** | banc `lauf500.familie20` |
| S499 | Confirmation groupée mobile | **PASS** | banc `lauf500.familie20` |
| S500 | Durchführung rapide sur chantier | **PASS** | banc `lauf500.familie20` |
