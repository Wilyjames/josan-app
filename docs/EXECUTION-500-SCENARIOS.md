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
| S151 | Sortie normale depuis Lager | NOT RUN | |
| S152 | Besoin réduit avant sortie | NOT RUN | |
| S153 | Besoin augmenté après préparation | NOT RUN | |
| S154 | Matériel déjà disponible sur Baustelle proche | NOT RUN | |
| S155 | Transfert A vers B avec destinataire planifié | NOT RUN | |
| S156 | Transfert A vers B sans destinataire planifié | NOT RUN | |
| S157 | Destinataire alternatif avec motif | NOT RUN | |
| S158 | Refus total pour matériel défectueux | NOT RUN | |
| S159 | Refus partiel pour quantité incorrecte | NOT RUN | |
| S160 | Réception partielle | NOT RUN | |
| S161 | Matériel en transit non arrivé | NOT RUN | |
| S162 | Livraison échouée | NOT RUN | |
| S163 | Sortie annulée avant départ | NOT RUN | |
| S164 | Sortie annulée après exécution | NOT RUN | |
| S165 | Schicht storniert avec matériel réservé | NOT RUN | |
| S166 | Schicht storniert avec matériel en transit | NOT RUN | |
| S167 | Schicht storniert avec matériel déjà livré | NOT RUN | |
| S168 | Ausfallschicht avec matériel déjà sorti | NOT RUN | |
| S169 | Retour complet | NOT RUN | |
| S170 | Retour incomplet | NOT RUN | |
| S171 | Matériel cassé | NOT RUN | |
| S172 | Matériel perdu | NOT RUN | |
| S173 | QR scanné deux fois | NOT RUN | |
| S174 | Donnée legacy sans statut de transit | NOT RUN | |
| S175 | Coût matériel affecté au mauvais chantier | NOT RUN | |

## FAMILLE 08 — Durchführung et Abschluss

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S176 | Schicht exactement comme prévu | NOT RUN | |
| S177 | 1 absent non remplacé | NOT RUN | |
| S178 | 1 absent remplacé | NOT RUN | |
| S179 | 2 remplaçants non planifiés initialement | NOT RUN | |
| S180 | Heure de fin 2 heures plus tôt | NOT RUN | |
| S181 | Heure de fin 3 heures plus tard | NOT RUN | |
| S182 | Fonction réelle différente | NOT RUN | |
| S183 | Fahrzeug réel différent | NOT RUN | |
| S184 | Erfolgreich avec équipe réduite | NOT RUN | |
| S185 | Ausfallschicht bezahlt | NOT RUN | |
| S186 | Ausfallschicht unbezahlt | NOT RUN | |
| S187 | Problem avec présence partielle | NOT RUN | |
| S188 | Présent mais non confirmé | NOT RUN | |
| S189 | Absent mais heures saisies | NOT RUN | |
| S190 | Fin avant début | NOT RUN | |
| S191 | Schicht sans aucun Mitarbeiter réel | NOT RUN | |
| S192 | Schicht clôturée avec LN manquant | NOT RUN | |
| S193 | Schicht clôturée avec Tankbeleg manquant | NOT RUN | |
| S194 | Schicht clôturée avec Material non retourné | NOT RUN | |
| S195 | Correction après Abschluss | NOT RUN | |
| S196 | Correction après Monatsabschluss | NOT RUN | |
| S197 | Double Abschluss | NOT RUN | |
| S198 | Mauvais profil tente de clôturer | NOT RUN | |
| S199 | Donnée legacy sans statut final | NOT RUN | |
| S200 | Statut modifié après Lohn déjà calculé | NOT RUN | |

## FAMILLE 09 — LN, facturation et Nachtrag potentiel

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S201 | LN correct déposé par Sakra | NOT RUN | |
| S202 | LN déposé sans Sakra dans l’équipe | NOT RUN | |
| S203 | LN avec mauvais Zeitraum | NOT RUN | |
| S204 | LN avec mauvaise A-Nummer | NOT RUN | |
| S205 | LN sans signature | NOT RUN | |
| S206 | LN avec équipe différente du réel | NOT RUN | |
| S207 | LN avec heures supérieures au Durchführung | NOT RUN | |
| S208 | LN avec heures inférieures au Durchführung | NOT RUN | |
| S209 | Premier refus | NOT RUN | |
| S210 | Deuxième refus avec escalade | NOT RUN | |
| S211 | Correction puis acceptation | NOT RUN | |
| S212 | LN couvrant plusieurs jours | NOT RUN | |
| S213 | LN couvrant une Ausfallschicht | NOT RUN | |
| S214 | LN lié à Schicht storniert | NOT RUN | |
| S215 | LN accepté mais Rechnung absente | NOT RUN | |
| S216 | Rechnung importée mais LN absent | NOT RUN | |
| S217 | Double import du même LN | NOT RUN | |
| S218 | LN sans Projekt-Nr | NOT RUN | |
| S219 | LN avec Nachtrag potentiel | NOT RUN | |
| S220 | Client demande prestation supplémentaire | NOT RUN | |
| S221 | 48 heures réalisées non reprises | NOT RUN | |
| S222 | 2 véhicules supplémentaires non prévus | NOT RUN | |
| S223 | Unterkunft supplémentaire non prévue | NOT RUN | |
| S224 | Nachtrag refusé | NOT RUN | |
| S225 | Nachtrag accepté et repris dans Erlös | NOT RUN | |

## FAMILLE 10 — Lohn, Vorschuss et corrections

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S226 | Mois normal sans anomalie | NOT RUN | |
| S227 | Heures Baustelle + Büro | NOT RUN | |
| S228 | Heures au-dessus du contrat vers AZK | NOT RUN | |
| S229 | Krank sur 2 jours | NOT RUN | |
| S230 | Urlaub sur 3 jours | NOT RUN | |
| S231 | Feiertag | NOT RUN | |
| S232 | Schulung/UP | NOT RUN | |
| S233 | Ausfallschicht bezahlt | NOT RUN | |
| S234 | Ausfallschicht unbezahlt | NOT RUN | |
| S235 | Vorschuss demandé puis approuvé | NOT RUN | |
| S236 | Vorschuss refusé | NOT RUN | |
| S237 | Vorschuss approuvé mais non déduit | NOT RUN | |
| S238 | Vorschuss déduit deux fois | NOT RUN | |
| S239 | Kraftstoffabzug proposé | NOT RUN | |
| S240 | Kraftstoffabzug confirmé | NOT RUN | |
| S241 | Kraftstoffabzug confirmé deux fois | NOT RUN | |
| S242 | Fonction réelle différente de planifiée | NOT RUN | |
| S243 | Zuschlag inhabituel | NOT RUN | |
| S244 | Double heure | NOT RUN | |
| S245 | Heure sans Durchführung | NOT RUN | |
| S246 | Schicht non confirmée mais présente en Lohn | NOT RUN | |
| S247 | Correction après clôture | NOT RUN | |
| S248 | Nachweis généré puis donnée corrigée | NOT RUN | |
| S249 | Steuerklasse modifiée en cours de mois | NOT RUN | |
| S250 | Donnée legacy de contrat sans nouveau champ | NOT RUN | |

## FAMILLE 11 — Statistik et Baustellen-Controlling

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S251 | Baustelle verte avec données complètes | NOT RUN | |
| S252 | Baustelle verte mais 20 % de coûts encore non affectés | NOT RUN | |
| S253 | Baustelle orange par Lohn | NOT RUN | |
| S254 | Baustelle orange par Kraftstoff | NOT RUN | |
| S255 | Baustelle orange par Unterkunft | NOT RUN | |
| S256 | Baustelle orange par Fuhrpark | NOT RUN | |
| S257 | Baustelle rouge par manque de recette | NOT RUN | |
| S258 | Baustelle rouge par coûts multiples | NOT RUN | |
| S259 | Coût Fuhrpark à pauschaliser sur 3 Baustellen | NOT RUN | |
| S260 | Coût Ausbildung à pauschaliser | NOT RUN | |
| S261 | Unterkunft partagée entre 2 Baustellen | NOT RUN | |
| S262 | Verwaltungskosten en pourcentage du Umsatz | NOT RUN | |
| S263 | Material perdu imputé à une Baustelle | NOT RUN | |
| S264 | Tankbeleg non attribué | NOT RUN | |
| S265 | Coût sans projet | NOT RUN | |
| S266 | Nachtrag potentiel non créé | NOT RUN | |
| S267 | Nachtrag genehmigt | NOT RUN | |
| S268 | Simulation retrait de 2 véhicules | NOT RUN | |
| S269 | Simulation regroupement Unterkunft | NOT RUN | |
| S270 | Simulation réduction Überstunden | NOT RUN | |
| S271 | Simulation combinée pour passer Rot → Grün | NOT RUN | |
| S272 | Décision proposée puis refusée | NOT RUN | |
| S273 | Décision mise en œuvre sans effet | NOT RUN | |
| S274 | Décision avec économie réelle inférieure à l’estimation | NOT RUN | |
| S275 | Décision avec économie réelle supérieure à l’estimation | NOT RUN | |

## FAMILLE 12 — Notifications, Todo et Chat opérationnel

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S276 | Notification simple d’information | NOT RUN | |
| S277 | Notification nécessitant Bestätigung | NOT RUN | |
| S278 | Notification critique Schicht imminente | NOT RUN | |
| S279 | 10 Tankbelege manquants à regrouper | NOT RUN | |
| S280 | 5 LN manquants sur même Baustelle | NOT RUN | |
| S281 | Notification destinée uniquement à Kraftstoff | NOT RUN | |
| S282 | Notification destinée uniquement à LN | NOT RUN | |
| S283 | Notification destinée uniquement à Lohn | NOT RUN | |
| S284 | Clic notification vers route interdite | NOT RUN | |
| S285 | Action confirmer depuis notification | NOT RUN | |
| S286 | Action refuser depuis notification | NOT RUN | |
| S287 | Snooze puis réapparition | NOT RUN | |
| S288 | Problème résolu depuis un autre module | NOT RUN | |
| S289 | Todo créé depuis notification | NOT RUN | |
| S290 | Todo créé depuis Chat | NOT RUN | |
| S291 | Chat signale une panne Fahrzeug | NOT RUN | |
| S292 | Chat signale une absence | NOT RUN | |
| S293 | Chat signale un changement horaire | NOT RUN | |
| S294 | Résumé d’une longue conversation | NOT RUN | |
| S295 | Pièce jointe Chat classée Datencenter | NOT RUN | |
| S296 | Todo sans responsable | NOT RUN | |
| S297 | Todo avec responsable surchargé | NOT RUN | |
| S298 | Todo bloqué par dépendance LN | NOT RUN | |
| S299 | Notification dupliquée après reload | NOT RUN | |
| S300 | Ancien participant conserve accès au Chat après changement équipe | NOT RUN | |

## FAMILLE 13 — Storniert, Gelöscht et Ausfallschicht

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S301 | Schicht storniert avant confirmation | NOT RUN | |
| S302 | Schicht storniert après confirmation | NOT RUN | |
| S303 | Schicht storniert après Tank-Anfrage | NOT RUN | |
| S304 | Schicht storniert après Materialausgabe | NOT RUN | |
| S305 | Schicht storniert après Unterkunft payée | NOT RUN | |
| S306 | Schicht storniert après Fahrgemeinschaft validée | NOT RUN | |
| S307 | Schicht storniert après LN créé | NOT RUN | |
| S308 | Schicht storniert après Lohn provisoire | NOT RUN | |
| S309 | Schicht gelöscht avant toute activité | NOT RUN | |
| S310 | Schicht gelöscht après activité partielle | NOT RUN | |
| S311 | Baustelle gelöscht avec plusieurs Schichten | NOT RUN | |
| S312 | Ausfallschicht bezahlt avec Unterkunft | NOT RUN | |
| S313 | Ausfallschicht bezahlt avec Tankgeld avancé | NOT RUN | |
| S314 | Ausfallschicht bezahlt avec Material sorti | NOT RUN | |
| S315 | Ausfallschicht unbezahlt avec Unterkunft | NOT RUN | |
| S316 | Ausfallschicht unbezahlt avec Tankgeld | NOT RUN | |
| S317 | Problem devient Erfolgreich après clarification | NOT RUN | |
| S318 | Problem devient Ausfallschicht bezahlt | NOT RUN | |
| S319 | Problem devient Ausfallschicht unbezahlt | NOT RUN | |
| S320 | Storno puis restauration non prévue | NOT RUN | |
| S321 | Double Storno | NOT RUN | |
| S322 | Double suppression | NOT RUN | |
| S323 | Suppression par mauvais profil | NOT RUN | |
| S324 | Donnée historique réapparaît après reload | NOT RUN | |
| S325 | Liste et compteur Statistik se contredisent après Storno | NOT RUN | |

## FAMILLE 14 — Documents, Datencenter et contrôle administratif

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S326 | Document Mitarbeiter valide | NOT RUN | |
| S327 | Document expiré | NOT RUN | |
| S328 | Document expirant demain | NOT RUN | |
| S329 | Document illisible | NOT RUN | |
| S330 | Document avec mauvaise orientation | NOT RUN | |
| S331 | Document doublon exact | NOT RUN | |
| S332 | Document doublon probable par OCR | NOT RUN | |
| S333 | Document sans propriétaire | NOT RUN | |
| S334 | Document lié à mauvaise Baustelle | NOT RUN | |
| S335 | Document médical consulté par Verwaltung | NOT RUN | |
| S336 | Document médical consulté par profil non autorisé | NOT RUN | |
| S337 | Führerschein expiré | NOT RUN | |
| S338 | TÜV expiré | NOT RUN | |
| S339 | LN document incomplet | NOT RUN | |
| S340 | Facture sans A-Nummer | NOT RUN | |
| S341 | Contrat Unterkunft sans date de fin | NOT RUN | |
| S342 | Document Material lié à mauvais transfert | NOT RUN | |
| S343 | Fichier Chat classé automatiquement | NOT RUN | |
| S344 | Recherche par montant | NOT RUN | |
| S345 | Recherche par plaque | NOT RUN | |
| S346 | Recherche par Mitarbeiter | NOT RUN | |
| S347 | Recherche par contenu OCR | NOT RUN | |
| S348 | Ancienne version remplacée par nouvelle | NOT RUN | |
| S349 | Suppression d’un document encore référencé | NOT RUN | |
| S350 | Diagnose détecte référence orpheline | NOT RUN | |

## FAMILLE 15 — Projekte, Nachträge et rentabilité projet

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S351 | Projet standard avec une Baustelle | NOT RUN | |
| S352 | Projet avec 3 Baustellen | NOT RUN | |
| S353 | Rattachement par Projekt-Nr | NOT RUN | |
| S354 | Rattachement par A-Nummer | NOT RUN | |
| S355 | Rattachement par Share-ID | NOT RUN | |
| S356 | Rattachement par SAP | NOT RUN | |
| S357 | Ist provenant de weekEinsaetze | NOT RUN | |
| S358 | Deux Baustellen utilisent même Unterkunft | NOT RUN | |
| S359 | Fuhrpark partagé entre deux projets | NOT RUN | |
| S360 | Coût Material commun | NOT RUN | |
| S361 | Nachtrag pour heures supplémentaires | NOT RUN | |
| S362 | Nachtrag pour prolongation client | NOT RUN | |
| S363 | Nachtrag pour Fahrzeug supplémentaire | NOT RUN | |
| S364 | Nachtrag pour Unterkunft supplémentaire | NOT RUN | |
| S365 | Nachtrag pour Material exceptionnel | NOT RUN | |
| S366 | Nachtrag soumis deux fois | NOT RUN | |
| S367 | Nachtrag décidé par mauvais profil | NOT RUN | |
| S368 | Nachtrag genehmigt | NOT RUN | |
| S369 | Nachtrag abgelehnt | NOT RUN | |
| S370 | Nachtrag modifié après décision | NOT RUN | |
| S371 | Projet devient déficitaire | NOT RUN | |
| S372 | Projet revient au vert après décisions | NOT RUN | |
| S373 | Coût sans projet détecté | NOT RUN | |
| S374 | Recette rattachée au mauvais projet | NOT RUN | |
| S375 | Donnée legacy projet sans nouveau champ | NOT RUN | |

## FAMILLE 16 — Concurrence, deux onglets et données legacy

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S376 | Deux onglets modifient la même Schicht | NOT RUN | |
| S377 | Deux onglets ajoutent deux Mitarbeiter différents | NOT RUN | |
| S378 | Deux onglets valident la même demande Kraftstoff | NOT RUN | |
| S379 | Deux onglets affectent le même Tankbeleg | NOT RUN | |
| S380 | Deux onglets enregistrent le même retour Material | NOT RUN | |
| S381 | Deux onglets approuvent le même Nachtrag | NOT RUN | |
| S382 | Deux onglets clôturent le même mois Lohn | NOT RUN | |
| S383 | Deux onglets changent le même Fahrzeug | NOT RUN | |
| S384 | Deux onglets modifient une Unterkunft | NOT RUN | |
| S385 | Écriture offline puis reconnexion | NOT RUN | |
| S386 | Donnée legacy sans version | NOT RUN | |
| S387 | Donnée legacy sans updatedAt | NOT RUN | |
| S388 | Donnée legacy Kraftstoff | NOT RUN | |
| S389 | Donnée legacy Material | NOT RUN | |
| S390 | Donnée legacy Unterkunft | NOT RUN | |
| S391 | Donnée legacy Projekte | NOT RUN | |
| S392 | Champ null dans Schicht | NOT RUN | |
| S393 | Champ undefined dans Mitarbeiter | NOT RUN | |
| S394 | Tableau absent | NOT RUN | |
| S395 | Montant stocké en string | NOT RUN | |
| S396 | Date invalide | NOT RUN | |
| S397 | Identifiant dupliqué | NOT RUN | |
| S398 | Référence orpheline | NOT RUN | |
| S399 | Invalidation reçue pendant saisie | NOT RUN | |
| S400 | Écho de sa propre écriture | NOT RUN | |

## FAMILLE 17 — Sécurité, rôles et escalade

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S401 | Mitarbeiter ouvre route Lohn directe | NOT RUN | |
| S402 | Mitarbeiter tente accès Statistik financière | NOT RUN | |
| S403 | Mitarbeiter tente voir note interne | NOT RUN | |
| S404 | Einsatzleiter tente modifier contrat Unterkunft | NOT RUN | |
| S405 | Kraftstoff tente modifier Fuhrpark | NOT RUN | |
| S406 | LN tente modifier Tankgeld | NOT RUN | |
| S407 | Material tente modifier planning hors colonne autorisée | NOT RUN | |
| S408 | Projektmanager tente décider son propre Nachtrag | NOT RUN | |
| S409 | Verwaltung tente déduire Vorschuss | NOT RUN | |
| S410 | Lohn tente modifier planning | NOT RUN | |
| S411 | Statistiker tente modifier source coût | NOT RUN | |
| S412 | Teamleiter tente accès médical détaillé | NOT RUN | |
| S413 | GF ouvre vue complète autorisée | NOT RUN | |
| S414 | Administrator accède Diagnose | NOT RUN | |
| S415 | Action cachée mais repository appelable | NOT RUN | |
| S416 | Notification ouvre route interdite | NOT RUN | |
| S417 | Modification du rôle côté client | NOT RUN | |
| S418 | Écriture app_state d’une autre Abteilung | NOT RUN | |
| S419 | Lecture d’une donnée d’un autre Mitarbeiter | NOT RUN | |
| S420 | Modification d’une notification d’un autre utilisateur | NOT RUN | |
| S421 | Policy RLS absente | NOT RUN | |
| S422 | Policy RLS trop large | NOT RUN | |
| S423 | Demo écrit vers Prod | NOT RUN | |
| S424 | Accès à document médical direct URL | NOT RUN | |
| S425 | Action critique sans entrée Verlauf | NOT RUN | |

## FAMILLE 18 — Mois de clôture et pilotage global

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S426 | Mois sans anomalie | NOT RUN | |
| S427 | Mois avec 5 Schichten non clôturées | NOT RUN | |
| S428 | Mois avec 8 LN manquants | NOT RUN | |
| S429 | Mois avec 12 Tankbelege manquants | NOT RUN | |
| S430 | Mois avec Unterkünfte sous-utilisées | NOT RUN | |
| S431 | Mois avec Fuhrpark surdimensionné | NOT RUN | |
| S432 | Mois avec Material non retourné | NOT RUN | |
| S433 | Mois avec Vorschüsse ouverts | NOT RUN | |
| S434 | Mois avec Kraftstoffabzüge ouverts | NOT RUN | |
| S435 | Mois avec coûts non attribués | NOT RUN | |
| S436 | Mois avec Nachträge en attente GF | NOT RUN | |
| S437 | Mois avec Rechnungen non payées | NOT RUN | |
| S438 | Mois avec projets rouges | NOT RUN | |
| S439 | Mois avec 1 projet redevenu vert | NOT RUN | |
| S440 | Mois avec forte hausse Lohn | NOT RUN | |
| S441 | Mois avec forte hausse Kraftstoff | NOT RUN | |
| S442 | Mois avec forte hausse Unterkunft | NOT RUN | |
| S443 | Mois avec baisse de marge | NOT RUN | |
| S444 | Mois avec données qualité 60 % | NOT RUN | |
| S445 | Mois avec correction après clôture | NOT RUN | |
| S446 | Mois avec export Nachweis | NOT RUN | |
| S447 | Mois avec export Statistik | NOT RUN | |
| S448 | Mois avec todo critiques non résolus | NOT RUN | |
| S449 | Mois avec anomalies Diagnose | NOT RUN | |
| S450 | Mois avec comparaison mois précédent et forecast suivant | NOT RUN | |

## FAMILLE 19 — Pannes, incidents et reprise opérationnelle

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S451 | Panne avant départ | NOT RUN | |
| S452 | Panne pendant trajet | NOT RUN | |
| S453 | Panne sur Baustelle | NOT RUN | |
| S454 | Crevaison avec retard | NOT RUN | |
| S455 | Accident sans blessure | NOT RUN | |
| S456 | Fahrzeug immobilisé 3 jours | NOT RUN | |
| S457 | Véhicule de remplacement disponible | NOT RUN | |
| S458 | Aucun véhicule de remplacement | NOT RUN | |
| S459 | Conducteur indisponible mais véhicule disponible | NOT RUN | |
| S460 | Passager devient Fahrer | NOT RUN | |
| S461 | Fahrgemeinschaft éclate en deux véhicules | NOT RUN | |
| S462 | Tank-Anfrage déjà validée avant changement | NOT RUN | |
| S463 | Material dans véhicule en panne | NOT RUN | |
| S464 | Material doit être transféré | NOT RUN | |
| S465 | Unterkunft reste inchangée | NOT RUN | |
| S466 | Schicht retardée mais maintenue | NOT RUN | |
| S467 | Schicht passe Problem | NOT RUN | |
| S468 | Schicht devient Ausfallschicht bezahlt | NOT RUN | |
| S469 | Schicht devient Ausfallschicht unbezahlt | NOT RUN | |
| S470 | Panne répétée même véhicule | NOT RUN | |
| S471 | Consommation anormale avant panne | NOT RUN | |
| S472 | Coût réparation élevé | NOT RUN | |
| S473 | GF doit être informée | NOT RUN | |
| S474 | Todo entretien créé | NOT RUN | |
| S475 | Statistik recommande remplacement économique du véhicule | NOT RUN | |

## FAMILLE 20 — Utilisation mobile, i18n et conditions réelles terrain

| # | Situation | Statut | Preuve / correction |
|---|-----------|--------|---------------------|
| S476 | Confirmation sur mobile étroit | NOT RUN | |
| S477 | Tank-Anfrage sur mobile | NOT RUN | |
| S478 | Upload de plusieurs PDF mobile | NOT RUN | |
| S479 | Photo ticket faible qualité | NOT RUN | |
| S480 | Scan QR Material mobile | NOT RUN | |
| S481 | Refus Material partiel sur mobile | NOT RUN | |
| S482 | Chat avec pièce jointe mobile | NOT RUN | |
| S483 | Notification actionnable mobile | NOT RUN | |
| S484 | Dark mode nuit | NOT RUN | |
| S485 | Tableau Einsatzplanung tablette | NOT RUN | |
| S486 | Réseau lent | NOT RUN | |
| S487 | Connexion perdue pendant saisie | NOT RUN | |
| S488 | Reload après action | NOT RUN | |
| S489 | Double tap sur bouton | NOT RUN | |
| S490 | Texte long allemand | NOT RUN | |
| S491 | Mélange i18n FR/DE involontaire | NOT RUN | |
| S492 | Clavier mobile masque bouton | NOT RUN | |
| S493 | Modal trop grande | NOT RUN | |
| S494 | Tableau horizontal | NOT RUN | |
| S495 | Erreur réseau après upload | NOT RUN | |
| S496 | Photo orientation incorrecte | NOT RUN | |
| S497 | Document téléchargé puis renvoyé | NOT RUN | |
| S498 | WhatsApp response saisie par Einsatzleiter | NOT RUN | |
| S499 | Confirmation groupée mobile | NOT RUN | |
| S500 | Durchführung rapide sur chantier | NOT RUN | |
