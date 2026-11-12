# CONCEPT — UNTERKUNFTSMANAGEMENT (le propriétaire, 07.08.2026)

> **Statut.** Document d'autorité pour la refonte du module Unterkunft —
> transmis par le propriétaire le 07.08.2026, archivé mot à mot. Une première version
> « 360 » (chambres, lits, check-in par personne) a été explicitement retirée
> (« stop ignore ») ; CELLE-CI la remplace. La règle n°20 la résume : « le
> module doit rester simple à utiliser et ne pas devenir un système hôtelier ».

## 1. Positionnement du module

Le module `Unterkunft` doit permettre de gérer simplement :

1. les logements disponibles ;
2. leur capacité globale ;
3. le nombre de Mitarbeiter hébergés ;
4. les Baustellen concernées ;
5. les périodes d'utilisation ;
6. les contrats et paiements ;
7. les coûts réels et les logements sous-utilisés.

Le module ne doit pas gérer les logements avec un niveau de détail excessif.
Il ne faut pas gérer dans l'application : les chambres individuelles ; les
numéros de chambre ; les lits individuels ; l'attribution d'un Mitarbeiter à
un lit ; les mouvements internes entre chambres ; un check-in complexe par
personne.

La logique doit rester globale :

```text
Une Unterkunft
→ une capacité maximale
→ un nombre de Mitarbeiter hébergés
→ une ou plusieurs Baustellen
→ une période
→ un coût
```

La règle principale est :

> L'Einsatzplanung indique le besoin. Le module Unterkunft organise le
> logement de manière globale. La Statistik reçoit les coûts réels et validés.

## 2. Connexion générale avec l'application

```text
Einsatzplanung
→ besoin de logement détecté
→ Unterkunft disponible recherchée
→ nombre de Mitarbeiter prévu
→ validation par Unterkunft-Management
→ occupation réelle
→ paiement
→ coût par Baustelle
→ Statistik
→ Verlauf
```

Le module doit rester connecté à : Einsatzplanung ; Bestätigung ; Abwesenheit ;
Fahrgemeinschaft ; Fuhrpark ; Projekte ; Verwaltung ; Statistik ; Todo ;
Notifications ; Datencenter ; Verlauf.

## 3. Les quatre statuts de l'Einsatzplanung

Le module Unterkunft ne doit pas créer de nouveaux statuts dans
l'Einsatzplanung. Il utilise uniquement les quatre statuts existants :
`Erfolgreich`, `Ausfallschicht bezahlt`, `Ausfallschicht unbezahlt`,
`Problem`. Une suppression ou une annulation reste une action technique ou
métier distincte.

- **Erfolgreich** — les Mitarbeiter réellement concernés peuvent être
  comptabilisés ; la période de logement reste valide ; les coûts peuvent
  être affectés à la Baustelle ; l'occupation réelle est prise en compte.
- **Ausfallschicht bezahlt** — si l'Unterkunft a été réservée ou payée, le
  coût reste enregistré ; si les Mitarbeiter sont restés, ils restent
  comptabilisés ; si le logement n'a pas été utilisé, le coût devient
  Leerstand. **Le coût ne doit pas disparaître uniquement parce que la
  Schicht est une Ausfallschicht.**
- **Ausfallschicht unbezahlt** — la règle salariale ne supprime pas
  automatiquement le coût Unterkunft. Le salaire et le coût Unterkunft
  restent deux calculs séparés.
- **Problem** — affiche un impact à vérifier ; ne supprime jamais
  automatiquement une attribution ou un coût ; déclenche une vérification
  manuelle.

## 4. Responsabilités

**Einsatzplanung** : détermine Mitarbeiter, Baustelle, dates, horaires,
confirmations, les quatre statuts, les changements. Transmet à Unterkunft :
Baustelle, période, nombre de Mitarbeiter, statut, changements. Ne modifie
pas : contrat, loyer, paiements, factures, capacité.

**Unterkunft-Management / Verwaltung** : crée les Unterkünfte, capacité
globale, disponibilité, rattachement Baustelle, nombre prévu / réellement
hébergé, contrats, paiements, documents, problèmes, affectations.

**Mitarbeiter** : voit uniquement adresse, période, contact, informations
d'arrivée, Baustelle, modifications importantes, ses documents. Ne voit pas :
loyer, factures, paiements, coûts des autres, coût par Baustelle, Leerstand,
rentabilité.

## 5. Structure des données — quatre objets

**A. Unterkunft** : `unterkunftId`, nom interne, type (Wohnung, Haus,
Pension, Hotel), adresse complète, propriétaire/fournisseur, téléphone,
e-mail, capacité maximale, nombre actuel de Mitarbeiter, parking, date de
début/fin de disponibilité, statut, documents, photos, remarques.
Statuts : `Aktiv · Voll · Nicht verfügbar · Beendet`.

**B. Unterkunft-Zuordnung** : Unterkunft, Baustelle, projet éventuel,
période (début/fin), nombre de Mitarbeiter prévu, nombre réellement hébergé,
liste facultative des Mitarbeiter (information et contrôle — PAS d'attribution
de chambre ou de lit), source (Einsatzplanung ou manuel), statut de contrôle,
remarque, auteur, date de dernière modification.

**C. Vertrag** : Unterkunft, fournisseur, début, fin, Kündigungsfrist,
montant, Nebenkosten, caution, fréquence de paiement, documents, statut,
prolongation, remarques.

**D. Zahlung** : Unterkunft, contrat, période concernée, montant prévu,
montant payé, échéance, date de paiement, moyen, référence, facture, statut,
différence. Statuts : `Geplant · Fällig · Bezahlt · Teilbezahlt · Überfällig
· In Klärung`.

## 6. Détection simple du besoin

Le système aide à identifier les besoins **sans décider automatiquement**.
Pour chaque Baustelle et période : Mitarbeiter planifiés, confirmés,
distance domicile↔Baustelle, horaires, Schichten successives, véhicules,
Fahrgemeinschaften, Unterkünfte déjà rattachées, capacité disponible.

```text
Baustelle A · 10.08–20.08.2026
Mitarbeiter confirmés : 12 · besoin probable : 8
Capacité disponible : 6 → besoin non couvert : 2
```

La proposition reste une aide. La décision finale appartient au responsable
Unterkunft.

## 7. Affichage dans l'Einsatzplanung

Icône maison à côté de chaque Mitarbeiter :
`Unterkunft vorhanden · Unterkunft fehlt · Prüfung erforderlich · Keine
Unterkunft notwendig`. Ce ne sont PAS des statuts de la Schicht — uniquement
des informations Unterkunft. Un clic affiche : Unterkunft, Adresse, Zeitraum,
Baustelle, Entfernung, Kontakt, Fahrgemeinschaft, Letzte Änderung.

Vue globale de l'Einsatzleiter : compteurs par état
(vorhanden / fehlt / Prüfung / nicht notwendig).

## 8. Gestion globale de l'occupation

```text
Kapazität maximal − Anzahl tatsächlich untergebrachter Mitarbeiter = freie Kapazität
```

Avertir lorsque : prévu > capacité ; réel > capacité ; Unterkunft vide ;
fortement sous-utilisée ; plusieurs Unterkünfte proches utilisées inutilement
en même temps ; capacité < besoin d'une Baustelle. **Aucune attribution à une
chambre ou à un lit.**

## 9. Changements de planning

Chaque modification importante déclenche une analyse d'impact simple :
ajout/retrait de Mitarbeeiter, changement de Baustelle/période/horaire,
prolongation, statut, maladie, congé, indisponibilité, suppression,
annulation, changement Fahrgemeinschaft/véhicule.

```text
Planning modifié → nombre passe de 8 à 11 → capacité 10 → manque 1 place
→ responsable Unterkunft notifié
```

Le système ne modifie pas automatiquement le contrat. Il crée une information
ou une tâche à traiter.

## 10. Suppression et annulation

**Schicht supprimée** : plus de besoin ; Mitarbeiter retirés du prévisionnel ;
affectation opérationnelle supprimée ; Verlauf conservé. **Contrats et
paiements jamais supprimés automatiquement.** Si le logement reste payé, le
coût réel est conservé.

**Schicht annulée (storniert)** : besoin réévalué ; nombre recalculé ;
responsable notifié ; coût engagé conservé ; coût non utilisé → Leerstand ;
**le coût ne doit plus être affecté comme coût opérationnel à la Schicht
annulée**.

**Ausfallschicht** : ne signifie pas automatiquement logement inutilisé —
utiliser les données réelles (hébergés effectifs, payé, période contractuelle,
annulation possible ou non).

## 11. Cockpit — quatre vues

1. **Übersicht** : Unterkünfte actives, capacité totale, hébergés, capacité
   libre, Auslastung, coût du mois, Leerstand, coût moyen par Mitarbeiter et
   par nuit, sous-utilisés, besoins non couverts, paiements en retard,
   contrats arrivant à expiration.
2. **Unterkünfte** : tableau `Unterkunft · Ort · Kapazität · Mitarbeiter ·
   Frei · Baustelle · Zeitraum · Kosten · Status`.
3. **Baustellenansicht** : par Baustelle — total Mitarbeiter, avec/sans
   Unterkunft, Unterkünfte utilisées, capacité, période, coût prévu/réel,
   distance, Fahrgemeinschaft, problèmes ouverts.
4. **Verträge und Zahlungen** : contrats, dates, Kündigungsfristen, factures,
   échéances, paiements, différences, documents, alertes.

## 12. Optimisation

Propositions simples : trop vide ; pleine ; capacité insuffisante ; trop
éloignée ; coût élevé par Mitarbeiter ; contrat bientôt terminé ; sans
Baustelle active ; paiement continu après la fin d'une Baustelle ;
regroupement possible ; disponible près d'une nouvelle Baustelle.
**Les propositions restent des recommandations.**

## 13. Calcul des coûts

- **Soll-Kosten** : montant prévu selon le contrat.
- **Ist-Kosten** : montant réellement facturé ou payé.
- **Genutzte Kosten** : part correspondant à l'utilisation réelle.
- **Leerstandskosten** : part payée mais non utilisée.

```text
Monatskosten 3.000 € · Kapazität 10 · untergebracht 6
→ genutzt 60 % · Leerstand 40 %

Kosten pro Mitarbeiter und Nacht =
Kosten der Periode ÷ Anzahl der tatsächlichen Übernachtungen
```

Méthodes contractuelles : mensuel fixe, par personne, par nuit, par semaine,
forfait. **Pas de chambres/lits dans le calcul.**

## 14. Affectation des coûts

Attribution : Baustelle, projet, plusieurs Baustellen, Allgemeinkosten,
Leerstand. Répartition multi-Baustellen : par nombre de Mitarbeiter, par
nuits, manuelle, ou règle contractuelle. La répartition automatique reste une
proposition lorsqu'une validation humaine est exigée.

## 15. Connexion avec les autres modules

| Module | Interaction |
|---|---|
| Einsatzplanung | Transmet Baustelle, période et nombre de Mitarbeiter |
| Bestätigung | Indique quels Mitarbeiter sont réellement pris en compte |
| Abwesenheit | Signale les personnes indisponibles sur la période |
| Fahrgemeinschaft | Organise le transport Unterkunft ↔ Baustelle |
| Fuhrpark | Indique véhicules et conducteurs disponibles |
| Projekte | Reçoit les coûts liés au bon projet |
| Statistik | Reçoit coûts réels, occupation et Leerstand |
| Verwaltung | Gère contrats, fournisseurs, documents, paiements |
| Todo | Tâches de contrôle, prolongation ou résiliation |
| Notifications | Informe les profils concernés |
| Datencenter | Classe contrats, factures, justificatifs |
| Verlauf | Journalise chaque modification |

## 16. Notifications

Types : `unterkunft_bedarf_offen · unterkunft_kapazitaet_unzureichend ·
unterkunft_zuordnung_geaendert · unterkunft_problem ·
unterkunft_vertrag_ablauf · unterkunft_kuendigungsfrist ·
unterkunft_zahlung_faellig · unterkunft_zahlung_ueberfaellig ·
unterkunft_leerstand_warnung`.

Destinataires : `ma:<id>` (uniquement son propre logement) ;
`dispo:einsatzleiter` (besoins, impacts planning) ; `dispo:verwaltung`
(contrats, paiements, gestion) ; `dispo:fuhrpark` (transport seulement) ;
`dispo:chefin` (décisions et coûts importants) ; `dispo:statistiker`
(anomalies de coûts). Chaque notification propose une action concrète.

## 17. Autorisations

- **Mitarbeiter** : sa propre Unterkunft, adresse, infos pratiques, signaler
  un problème. Aucune donnée financière.
- **Einsatzleiter** : besoins de ses équipes, places disponibles, signaler un
  besoin, demander une modification, voir les problèmes. Pas de contrats ni
  paiements.
- **Verwaltung / Unterkunft-Management** : tout gérer.
- **Fuhrpark** : transport seulement, pas de loyers ni factures.
- **Statistiker** : coûts validés, occupation, Leerstand, répartitions.
  Ne modifie pas les contrats.
- **Geschäftsführung** : tout voir, valider les décisions importantes.
- **Administrator** : accès technique complet, journalisé.

## 18. Structure technique

```text
state:unterkunft
state:unterkunft_zuordnungen
state:unterkunft_vertraege
state:unterkunft_zahlungen
state:unterkunft_regeln
```

PAS de `state:unterkunft_zimmer`, `_betten`, `_checkins`.

Chaque écriture : ① vérifier le rôle ; ② vérifier la version ; ③ vérifier la
capacité globale ; ④ enregistrer ; ⑤ Verlauf ; ⑥ invalider ; ⑦ notifier.

## 19. Règles métier principales

1. Une Unterkunft possède une capacité globale en nombre de Mitarbeiter.
2. Pas de chambres ni de lits individuels.
3. Le nombre de Mitarbeiter ne peut pas dépasser la capacité **sans alerte**.
4. Une Unterkunft peut être reliée à une ou plusieurs Baustellen.
5. Une Zuordnung contient une période et un nombre de Mitarbeiter.
6. Les noms des Mitarbeiter peuvent être visibles pour information.
7. Les quatre statuts de l'Einsatzplanung restent inchangés.
8. Le statut de la Schicht ne supprime pas un coût réellement engagé.
9. Une Schicht supprimée ne produit plus de besoin.
10. Une Ausfallschicht est analysée selon l'utilisation et le coût réels.
11. Une suggestion automatique reste une proposition.
12. Chaque modification est enregistrée dans le Verlauf.
13. Les coûts ne sont visibles que par les profils autorisés.
14. Les changements de planning déclenchent une analyse de capacité.
15. Les contrats et paiements ne sont jamais supprimés avec une Schicht.
16. Les coûts de logements inutilisés restent visibles comme Leerstand.
17. Les données Demo ne touchent jamais les Unterkünfte réelles.
18. Les données legacy restent compatibles.
19. Les répartitions de coûts évitent les doublons (identifiants stables).
20. Le module reste simple — pas un système hôtelier.

## 20. Résultat attendu

- **Einsatzleiter** : combien de Mitarbeiter ont besoin d'une Unterkunft, la
  capacité suffit-elle ?
- **Verwaltung** : quelles Unterkünfte, périodes, capacités, contrats,
  paiements dois-je gérer ?
- **Geschäftsführung** : lesquelles sont trop chères, sous-utilisées,
  inutiles ?
- **Statistiker** : coût réel par Unterkunft, Baustelle, projet, Mitarbeiter,
  période ?
