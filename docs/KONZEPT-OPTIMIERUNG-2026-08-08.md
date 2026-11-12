# CONCEPT — OPTIMISATION RÉELLE DES MODULES EXISTANTS (le propriétaire, 08.08.2026)

> **Autorité du programme d'optimisation transversal.** L'objectif n'est pas
> de reconstruire : rendre les processus existants plus rapides, plus
> intelligents, plus économiques, plus contrôlables, moins dépendants des
> saisies manuelles, plus cohérents entre Abteilungen, plus efficaces pour
> décider. L'app passe de « enregistre » à :
> `détecte → compare → explique → propose → fait valider → met à jour →
> mesure le résultat`. Chaque information : saisie UNE fois, utilisée
> partout, transformée en décisions.

## 2. Principes

**2.1 Saisie par exception** — une info déjà présente ne se ressaisit pas
(équipe planifiée → reprise dans Durchführung, l'utilisateur ne saisit que
les différences). Vaut pour Durchführung, Abschluss, Materialrückgabe,
Fahrgemeinschaft, Unterkunft, Lohnprüfung, LN, statistiques.

**2.2 Une source officielle par information** — Planning=Einsatzplanung ·
Confirmation=Bestätigung · Réalité=Durchführung · Absences=Abwesenheit/
Verwaltung · Véhicules=Fuhrpark · Carburant=Kraftstoff · Matériel=Material ·
Unterkunft=Unterkunft · Preuve=LN-Management · Salaire=Lohn · Projets/
Nachträge=Projekte · Analyse éco=Statistik · Historique=Verlauf. Les autres
modules lisent, jamais de deuxième version concurrente.

**2.3 Vorschlag et décision** — les algorithmes proposent (FG, Unterkunft,
véhicule, remplaçant, affectation, Pauschalisierung, Nachtrag, action) ;
jamais décision définitive automatique quand une validation humaine est
nécessaire : `Analyse → Vorschlag → Prüfung → Entscheidung → Umsetzung →
Wirkungskontrolle`.

**2.4 Analyse d'impact** — chaque modification importante affiche ses
conséquences (MA retiré d'une Schicht → confirmation annulée, FG à
recalculer, Unterkunft à vérifier, matériel réduit, carburant recalculé,
Lohn heures exclues, LN équipe modifiée).

**2.5 Next Best Action** — chaque profil voit d'abord : Was ist offen? Was
ist kritisch? Was blockiert andere Prozesse? Welche Aktion bringt den
größten Nutzen?

**2.6 Mesure du résultat** — prévu contre réellement obtenu (FG, carburant,
regroupement Unterkünfte, réduction véhicules, décisions Statistik,
Nachträge, actions).

## 3. Processus 1 — Préparer une Schicht fiable

**3.1 Schicht-Bereitschaft** — chaque Schicht reçoit un indicateur de
préparation : MA nécessaires/confirmés, qualifications, documents valides,
absences, fonctions couvertes, véhicule, conducteur, FG, Unterkunft,
matériel, conflits horaires. Ex. : « Schicht 4711 — Bereitschaft 78 % —
offen : 2 MA non confirmés, aucun conducteur validé, Unterkunft
insuffisante pour 1 ». Niveaux : `Kritisch · Heute bearbeiten · Beobachten
· Bereit` — l'Einsatzleiter voit d'abord ce qui risque de ne pas pouvoir
être exécuté. **Proposition de solutions** : MA qualifié dispo, conducteur
alternatif, véhicule adapté, FG, Unterkunft avec capacité, matériel proche.
**Team vom Vortag** reste une proposition, toutes valeurs modifiables.

**3.2 Verwaltung** — réponse simple : `Planbar / Planbar mit Warnung /
Nicht planbar` avec la raison exacte. Classement par impact : `Bloque une
Schicht / Expire prochainement / Document manquant / Contrôle nécessaire /
Aucune action` ; par document : MA, fonctions, Schichten concernées,
expiration, remplacements, action. **Relances progressives** : J-30 info →
J-14 rappel → J-7 prioritaire → expiration = blocage automatique.

**3.3 Abwesenheit** — impacts immédiats (Schichten, FG, Fahrzeugzuordnung,
Materialplanungen, Unterkunft-Zuordnung) + proposition de traitement
(remplaçant, équipe, conducteur, nouvelle FG, Unterkunft). Détails médicaux
JAMAIS transmis — seulement « nicht verfügbar du … au … ».

**3.4 Bestätigung** — **versionnée** : nouvelle confirmation exigée quand
change date/heure/Baustelle/fonction/durée/départ/condition importante ;
une correction administrative sans impact n'annule pas. **Relances** :
simple → prioritaire → Schicht proche = alerte EL → imminente = proposition
de remplacement. **Groupée** : ne couvre que les Schichten présentes au
moment de la confirmation. **Après la Schicht** : MA ne confirme plus
lui-même ; EL rétroactivement avec motif ; source enregistrée (App/
WhatsApp/manuelle).

## 4. Processus 2 — Déplacements et ressources

**4.1 Fuhrpark** — **Fahrzeug-Effizienz-Score** (utilisation, km,
consommation, coût mensuel, €/km, pannes, entretien, capacité utilisée,
immobilisation) avec Empfehlung. **Détection véhicules inutiles** : peu
utilisé, une personne alors que FG possible, doublé sur Baustelle, capacité
inutilisée, coûteux sans activité. **Attribution recommandée** (MA,
distance, consommation, matériel, dispo, état, type) — décision Fuhrpark.

**4.2 Fahrgemeinschaft** — sources : adresses, Unterkünfte, Baustellen,
horaires, permis, véhicules, privées autorisées, capacité, direction,
détours, consommation. **Comparaison de SCÉNARIOS** (A 4 véhicules · B 3 ·
C 2 avec Treffpunkt · D 1 avec grand détour) — meilleur équilibre économie/
détour/durée/confort/capacité/stabilité. **Treffpunkte** : Unterkunft,
Büro, Lager, parking, station, point sur le trajet. **Aller/retour
séparés** quand fins différentes, autre Baustelle, retour Lager, passager
différent. **Mesure** : prévu → réellement utilisé → km/L/€ ; prévu ≠
confirmé.

**4.3 Kraftstoff** — montant proposé depuis Schicht confirmée, départ,
Unterkunft, Baustelle, véhicule, FG, distance, consommation, trajets déjà
financés. **Plausibilitäts-Score** : `Plausibel / Prüfung empfohlen /
Ungewöhnlich / Kritisch` (montant élevé, distance faible, plusieurs
demandes pour une FG, ticket dupliqué, mauvaise date/véhicule/carburant,
déjà remboursé/financé). **Traitement groupé** (même Baustelle/équipe/FG/
véhicule/journée). **Multitank** : plusieurs PDF/photos/tickets/montants,
OCR par élément (station, date, heure, montant, litres, carburant, réf).
**Belegverlust** : max 1/mois/MA, saisie Tank Manager seul, Verlauf, pas
une dette automatique, pas dans les remboursements justifiés. **Prévision**
: coût probable du mois, dépassement, véhicules coûteux, Baustellen,
potentiel FG.

**4.4 Unterkunft** — global (pas de chambres/lits). **Auslastungs-Score** :
`Optimal / Unterbelegt / Kritisch leer / Überbelegt`. **Regroupement** :
détecter A 3/10 + B 4/8 à 6 km → regrouper les 7 dans B. **Résiliation** :
fin probable du besoin vs durée contrat vs Kündigungsfrist vs coût futur —
« probablement inutile après le 30.09, résiliable jusqu'au 31.08, économie
2 400 €/mois ». **Coût du Leerstand** affiché : capacité inutilisée, coût
par place, coût et durée du Leerstand, Baustelle concernée.

## 5. Processus 3 — Exécuter et clôturer

**5.1 Durchführung par différence** — l'écran reprend le planning ;
l'utilisateur ne modifie que absences, remplaçants, horaires réels,
fonctions réelles, véhicule réel, événements, incidents. **« Schicht wie
geplant durchgeführt »** : un seul clic quand tout correspond.
**Contradictions automatiques** : absent avec heures, présent non
planifié, fonction impossible, véhicule différent, fin avant début,
Ausfallschicht avec activité complète, Erfolgreich sans personnel. Les
quatre statuts restent (`Erfolgreich / Ausfallschicht bezahlt / unbezahlt /
Problem`) ; Storniert/Gelöscht = états techniques distincts.

**5.2 Abschluss** — clôture seulement si complet (Durchführung, équipe
réelle, horaires, statut, LN, Tankbelege, Material, incidents, tâches).
**Abschluss-Ampel** : `Grün vollständig / Gelb Punkte offen / Rot nicht
abschließbar`. **Correction après clôture** : profils autorisés, motif,
nouvelle entrée Verlauf, recalcul Lohn + Statistik, actualisation ; après
Monatsabschluss = correction tardive ou Nachtrag identifiée.

## 6. Processus 4 — Material

**6.1 Prévision** du besoin (type de Baustelle, équipe, fonctions, durée,
historique similaire) — modifiable. **6.2 Réutilisation avant sortie** :
matériel sur Baustelle proche, en retour, non utilisé, libéré par
Storniert, déjà affecté à l'équipe. **6.3 Stock réel** : `Disponible /
Réservé / Préparé / En transit / Livré / Utilisé / Retourné / Défectueux /
Perdu`. **6.4 Retour par exception** : « tout est revenu » puis seulement
les exceptions (manquant, défaut, refus, perte, transfert). **6.5
Storniert** : besoin annulé, réservé libéré, préparé en stock, transit
signalé, livré réclamé/réaffecté, coût retiré de la Schicht active,
historique conservé. **6.6 Analyse** : pertes par Baustelle, dommages,
articles rares, surstock, immobilisé, réutilisation possible.

## 7. Processus 5 — Anträge

Chaque type (Urlaub, Krank, Vorschuss, Schichttausch, autre) garde son
circuit : formulaire, décideur, statuts, notifications, impacts.
**Timeline** : `Eingereicht / In Prüfung / Rückfrage / Genehmigt /
Abgelehnt / Umgesetzt`. **Vorschuss** : Antrag → décision GF/TL → info
Lohn → déduction prévue → appliquée → MA informé → Verlauf ; JAMAIS :
déduction sans approbation, double, mauvaise période, modification
silencieuse du montant.

## 8. Processus 6 — LN, facturation, Lohn

**8.1 LN** — comparer automatiquement LN vs Einsatzplanung vs Durchführung
vs Abschluss ; n'afficher que les DIFFÉRENCES. **LN-Prüfscore** (Zeitraum,
Baustelle, A-Nummer, équipe, horaires, fonctions, signatures, documents,
cohérence). **Priorisation** : LN bloquant une grosse Rechnung, périodes
anciennes, 2e refus, recettes élevées, Schichten réussies sans LN,
partiellement facturé. **Mehrerlöspotenzial** : heures non reprises,
prestations en plus, changements client, travail > plan, Nachtrag.

**8.2 Lohn-Prüfassistent** — heures sans Durchführung, Schicht non
confirmée, double heure, absence contradictoire, Zuschlag inhabituel, AZK
incohérent, Vorschuss non traité, Kraftstoffabzug en attente, dépassement
contractuel, fonction sans Zulage. **Mixte** : heures Büro/Baustelle
séparées, règles propres, total consolidé. **Explication** : chaque
montant traçable (Grundlohn 15 € + ATWS +2 € + Nacht +25 % × 8 h).
**Simulation avant clôture** : masse prévue/actuelle, différences,
corrections ouvertes, effets Vorschüsse/Ausfallschichten, variation vs
mois précédent.

## 9. Processus 7 — Projekte et Nachträge

**9.1** Projet = consolidation (Baustellen, client, Projekt-Nr, A-Nummer,
SAP, Share-ID, période, budget, coûts, recettes, Nachträge, risques).
**9.2 Ist sans double saisie** depuis Einsatzplanung, Durchführung, Lohn,
Kraftstoff, Fuhrpark, Material, Unterkunft, LN, Rechnungen. **9.3
Nachtrag-Erkennung** : heures supp., équipe en plus, prolongation,
changement client, matériel exceptionnel, véhicule en plus, Unterkunft en
plus, prestation non prévue ; circuit `Entwurf → Prüfung → Eingereicht →
décision GF → Genehmigt/Abgelehnt → Erlös seulement si genehmigt`. **9.4
Forecast** : Budget, Ist, Restkosten, Offene Erlöse, Nachträge, Prognose,
marge finale probable.

## 10. Processus 8 — Statistik (= concept du 07.08, déjà livré)

Mission, coûts à intégrer, 4 catégories de Zuordnung, méthodes de
Pauschalisierung, 6 niveaux d'Erlöse, calcul de rentabilité + indicateurs,
Grün/Orange/Rot configurables, Ursachenanalyse, Entscheidungscenter, suivi
(8 statuts, prévu vs obtenu séparé économie/recette), simulateur qui ne
modifie jamais le réel. Statistik lit les données officielles — jamais une
deuxième saisie.

## 11. Processus 9 — Informations en actions

**11.1 Notifications** — **regroupement** (« 10 Tankbelege manquants sur
4 Baustellen » au lieu de 10 cloches), **priorité dynamique** (montant,
délai, impact, Schicht proche, processus bloqués, ancienneté), **action
directe** (ouvrir, vérifier, corriger, attribuer, confirmer, refuser,
créer tâche) ; la notification disparaît quand le problème est RÉSOLU.

**11.2 Todo** — objet métier, responsable, créateur, échéance, priorité,
dépendances, statut, documents, Verlauf. **Priorité calculée** (montant,
urgence, Schicht bloquée, personnes, client, dépendances). **Charge** par
personne (« 12 tâches, 5 urgentes, 3 bloquent une Schicht »).
**Dépendances** (« Rechnung erstellen bloquée jusqu'à : LN accepté,
A-Nummer présente »).

**11.3 Chat** — transformer un message en action : tâche, panne, absence,
modification, document, clarification. Résumé pour longues conversations.
Aucune donnée métier modifiée automatiquement sans validation.

## 12. Processus 10 — Documents, Datencenter, Verlauf

**12.1 Dateien** — rattachement MA/Baustelle/Schicht/Projekt/Zeitraum/
Dokumenttyp/source/confidentialité. **Doublons** : hash, montant, date,
référence, fournisseur, OCR. **Qualité** : illisible, page manquante,
signature absente, OCR incertain, orientation, incomplet.

**12.2 Datencenter** — index DYNAMIQUE, pas de déplacement manuel des
documents produits par les modules. Recherche MA/Baustelle/Projekt/plaque/
A-Nummer/date/montant/OCR/type. **Vollständigkeit** par Baustelle :
`Vorhanden / Fehlt / Abgelaufen / Abgelehnt / In Prüfung`.

**12.3 Verlauf** — expliquer ce qui s'est passé : acteur, changement,
motif, CONSÉQUENCES (« 6 confirmations réinitialisées, FG à revoir,
Kraftstoff recalculé »). Recherche multi-critères. Un événement ne se
modifie pas silencieusement — une correction crée un nouvel événement.

## 13. Processus 11 — Pilotage et technique

**13.1 Koordination** — Teamleiter : Schichten à risque, équipes
incomplètes, tâches en retard, LN refusés, Material non retourné,
problèmes inter-Abteilungen, décisions non exécutées. GF : Baustellen
rouges, projets à risque, coûts/recettes/marge, décisions, Nachträge,
économies, évolution des mesures. Les cockpits SYNTHÉTISENT ce qui exige
une décision, ils ne reproduisent pas les écrans.

**13.2 Diagnose** — contrôles automatiques : références orphelines,
doublons, coûts sans Zuordnung, notifications sans destinataire, Schichten
contradictoires, actions sans Verlauf, données Demo dans Prod, erreurs de
synchro, clés invalides, legacy non migré, incohérences de rôles.
**Réparation sûre** pour le technique (recalculer, réindexer, rafraîchir,
reconstruire, signaler) ; les corrections MÉTIER exigent toujours une
validation responsable.

**13.3 Demo** — séparation TOTALE (stockage, utilisateurs, documents,
notifications, cache, statistiques, exports) ; l'écriture Demo→Prod se
bloque dans la LOGIQUE MÉTIER, pas seulement l'interface.

## 14. Architecture technique

**14.1 Commandes métier** — les écrans n'écrivent pas directement :
`schichtAendern() · schichtBestaetigen() · durchfuehrungAbschliessen() ·
fahrgemeinschaftBestaetigen() · tankAnfrageEinreichen() ·
materialAusgeben() · unterkunftZuordnen() · nachtragEinreichen() ·
kostenZuordnen() · entscheidungUmsetzen()`. Chaque commande : ① droits ②
validations ③ écriture ④ impacts ⑤ Verlauf ⑥ notifications ⑦ invalidations.

**14.2 Moteurs transversaux** — permissionService, impactService,
recommendationService, anomalyService, notificationService, verlaufService,
cascadeService, costAllocationService, decisionTrackingService,
legacyMigrationService.

**14.3 Versionnement** — chaque objet important : `version, updatedAt,
updatedBy` ; conflit → « Daten wurden zwischenzeitlich geändert. Bitte
prüfen Sie die neue Version. »

**14.4 Recalcul ciblé** — clés ciblées, pas de recalcul global :
`["kraftstoff", schichtId] · ["fahrgemeinschaft", baustelleId, datum] ·
["unterkunft", baustelleId] · ["statistik", projektId] · ["lohn",
mitarbeiterId, monat]`.

## 15. Priorités de mise en œuvre

**P1 Intégrité** : permissions/RLS, sources officielles, versionnement,
Storniert/Gelöscht, Demo/Prod, Verlauf complet.
**P2 Opérationnel** : Schicht-Bereitschaft, Durchführung par différence,
relances Bestätigung, propositions FG, optimisation Fuhrpark, capacité
Unterkunft, réutilisation Material.
**P3 Financier** : collecte Kosten, Zuordnung, Pauschalisierung,
rentabilité, Ursachen, Entscheidungscenter, simulation, suivi.
**P4 Productivité** : Next Best Action, traitement groupé, notifications
regroupées, tâches avec dépendances, recherche documentaire, contrôles.
**P5 Prévision** : Forecast projets, dépassement Kraftstoff, entretien
Fuhrpark, Unterkünfte inutiles, Nachträge potentiels, rentabilité future.

## 16. Indicateurs de réussite

Einsatzplanung (conflits, Schichten non prêtes, temps de préparation,
confirmations à temps) · FG/Fuhrpark (véhicules évités, km, occupation,
€/km, consommation) · Kraftstoff (incohérences, Belege manquants,
doublons, montant moyen, économies) · Unterkunft (Auslastung, Leerstand,
coût/MA, contrats résiliés à temps) · Material (pertes, retours,
réutilisation, surstock, coût/Baustelle) · LN/Lohn (heures non facturées,
LN manquants, anomalies, délai de clôture, corrections tardives) ·
Statistik (vert/orange/rouge, marge, non attribués, économies proposées/
réalisées, Mehrerlöse proposés/obtenus, décisions sans effet, temps de
retour au vert).

## 17. Résultat attendu

« Cette Schicht n'est pas prête. Voici les trois raisons. Voici les
solutions. » · « Cette FG évite deux véhicules et ~1 150 €/mois. » ·
« Cette Unterkunft est à 32 % — résilier ou regrouper = 2 400 €. » ·
« Cette Baustelle est rouge. Causes… Décisions… Résultat simulé :
−12 400 € → +6 300 €. »

```text
Toutes les données utiles sont déjà dans l'application.
Josan Cockpit les relie, détecte les problèmes, calcule leur impact,
propose les meilleures décisions, suit leur mise en œuvre
et mesure si les Baustellen reviennent réellement au vert.
```
