# CONCEPT — OPTIMISATION DE STATISTIK : BAUSTELLEN-WIRTSCHAFTLICHKEIT (le propriétaire, 07.08.2026)

> **Autorité de la refonte du module Statistik.** le propriétaire : « on va optimiser
> le module statistique ». Archivé mot à mot ; chaque section se trace
> clause par clause dans l'implémentation.

## A. Mission centrale

Le module `Statistik` doit devenir le centre de contrôle économique de
chaque Baustelle. Quatre questions :

```text
Welche Kosten verursacht die Baustelle wirklich?
Welche Kosten können direkt oder pauschal zugeordnet werden?
Ist die Baustelle aktuell rentabel?
Welche Entscheidungen müssen getroffen werden,
damit die Baustelle wieder ins Grüne kommt?
```

Pas seulement des chiffres : ① récupérer tous les coûts des autres modules ;
② éviter coûts manquants/comptés deux fois ; ③ affecter à la bonne
Baustelle ; ④ pauschaliser quand l'affectation directe est impossible ;
⑤ comparer Kosten aux Erlöse ; ⑥ rentabilité réelle ; ⑦ causes d'une
perte ; ⑧ décisions concrètes ; ⑨ suivre si les décisions améliorent.

```text
Kosten sammeln → prüfen → zuordnen oder pauschalisieren → Erlöse
gegenüberstellen → Baustellenergebnis berechnen → Verlustursachen erklären
→ Entscheidung vorschlagen → Entscheidung verfolgen → Ergebnis erneut berechnen
```

## B. Tous les coûts d'une Baustelle

1. **Lohnkosten** : Grundlohn, Funktionszuschläge, Nacht-/Sonntags-/
   Feiertagszuschläge, Überstunden, VMA, AZK-Auswirkungen, Ausfallschicht
   bezahlt, Schulungsstunden/UP liées à la Baustelle, coûts salariaux
   complémentaires configurés, Arbeitgeberanteile si disponibles. Base :
   heures réelles et VALIDÉES. Distinguer `Geplante / Tatsächliche / Noch
   nicht endgültig bestätigte Lohnkosten`.
2. **Kraftstoffkosten** : Anfragen validées, Tankbelege, consommation
   réelle, trajets, détours, Fahrgemeinschaften, carburant avancé non
   justifié, différence versé/prouvé, déplacements liés au chantier.
   Distinguer `geplant / ausgezahlt / belegt / tatsächlich zugeordnet`.
   Un même Tankbeleg jamais compté deux fois.
3. **Fuhrparkkosten** : leasing/financement, assurance, entretien,
   réparation, pneus, TÜV, taxe, ADAC, nettoyage, panne, amortissement si
   configuré, autres. Méthodes : `direct / km / jours d'utilisation /
   Schichten / temps d'utilisation / pauschal entre Baustellen`.
4. **Unterkunftskosten** : loyer, Nebenkosten, caution si réellement un
   coût, nettoyage, réservation, prolongation, annulation payante,
   Leerstand, logement multi-Baustellen. Répartition : `Anzahl Mitarbeiter /
   Nächte / Nutzungstage / manuelle / pauschale`. Les coûts d'une Unterkunft
   VIDE restent visibles — classés `Leerstand / Allgemeinkosten / Nicht
   zugeordnet`, jamais supprimés.
5. **Verpflegungskosten** : repas, boissons, achats équipe, forfaits,
   dépenses de chantier, longue présence. Affectés selon Baustelle, date,
   Schicht, équipe, nombre de MA, justificatif.
6. **Ausbildung/Schulung** : frais de formation, examen, déplacement,
   Unterkunft, Verpflegung, salaire pendant formation, matériel
   pédagogique, renouvellement. Directe si un projet précis ; pauschalisée
   selon règle définie si plusieurs Baustellen en bénéficient.
7. **Materialkosten** : consommé, endommagé, perdu, non retourné, usage
   unique, location, transport, achats spécifiques client. Le matériel
   seulement déplacé/temporairement affecté n'est PAS consommé.
8. **PSA/Kleidung** : vêtements, chaussures, casques, Warnwesten,
   équipements exigés, remplacements. Direct si spécifique à une
   Baustelle ; pauschal si multi ; Allgemeinkosten sinon.
9. **Verwaltungskosten** : traitement admin, documents, autorisations,
   dossier, prestations externes, factures, coordination, temps bureau.
   Jamais arbitraire — règle claire : `Montant direct / % des Erlöse /
   par Schicht / par Mitarbeiter / par mois / Pauschale générale`.
10. **Externe Kosten/Fremdleistungen** : sous-traitants, location externe,
    prestataires, hôtels, taxis, péages, parkings, autorisations,
    prestations techniques, coûts refacturables, autres Rechnungen.

## C. Les quatre catégories d'affectation

1. **Direkt zugeordnet** — appartient clairement à une Baustelle (Tankbeleg
   d'une Schicht précise, Material acheté pour une seule Baustelle,
   Unterkunft exclusive, facture externe avec A-Nummer).
2. **Automatisch vorgeschlagen** — relation probable, validation humaine
   NÉCESSAIRE (fournisseur+date correspondants, véhicule surtout sur un
   chantier, Unterkunft d'une équipe identifiable, dépense proche d'une
   période de projet). N'entre PAS dans le résultat définitif avant
   validation.
3. **Pauschalisiert** — concerne plusieurs Baustellen, réparti selon règle
   (assurance véhicule multi-chantiers, Ausbildung multi-projets, loyer
   partagé, frais admin mensuels, matériel partagé).
4. **Nicht zugeordnet** — existe mais pas d'affectation fiable ; file de
   contrôle visible : `Kosten ohne Baustelle / ohne Projekt / ohne
   Zeitraum / mit widersprüchlicher Zuordnung`. Ne disparaissent JAMAIS.

## D. Moteur de Pauschalisierung

Méthodes : `Nach Anzahl der Schichten / Einsatztage / Mitarbeiter /
Arbeitsstunden / Fahrzeugkilometern / Übernachtungen / Umsatz / direktem
Kostenanteil / gleichmäßiger Verteilung / manueller Quote`.

Exemple Fuhrpark : véhicule 1 200 €/mois, A 60 % des km, B 30 %,
allgemein 10 % → A = 720 €, B = 360 €, Allgemeinkosten = 120 €.
Exemple Ausbildung : 3 000 €, heures après formation A 50 % / B 30 % /
C 20 % → 1 500 / 900 / 600 €.

Validation : chaque règle affiche source, méthode, période, Baustellen,
répartition calculée, auteur, date, possibilité de corriger. Une
Pauschalisierung automatique reste MODIFIABLE par le Statistiker.

## E. Éviter les doubles comptabilisations

Risques : Tankbeleg compté dans Kraftstoff ET une Rechnung ; loyer compté
comme paiement puis coût dérivé ; salaire déjà dans une Pauschale ;
réparation directe ET dans le mensuel Fuhrpark ; Materialausgabe comptée
consommée alors que retournée. Chaque coût a un **identifiant économique
stable** : `kostenart + quellmodul + quellobjektId + zeitraum + baustelleId`.
Alerte quand deux positions semblent représenter le même coût.

## F. Les Erlöse de la Baustelle

Sources : LN acceptés, Rechnungen, positions facturées, Nachträge genehmigt,
forfaits client, prestations supplémentaires validées, autres recettes.
Distinguer : `Geplanter / Nachgewiesener / Fakturierbarer / Fakturierter /
Bezahlter Erlös / Offenes Erlöspotenzial`. Une Rechnung non payée n'est pas
une liquidité ; un Nachtrag en préparation n'est pas une recette acquise.

## G. Calcul économique de la Baustelle

```text
Gesamterlös − direkte Kosten − pauschalisierte Kosten
− offene oder erwartete Restkosten = Baustellenergebnis
```

Indicateurs : Umsatz, Gesamtkosten, Deckungsbeitrag, Gewinn/Verlust,
Marge %, Kosten pro Schicht, Kosten pro Mitarbeiterstunde, Kosten pro
Einsatztag, Erlös pro Mitarbeiterstunde, Offene Kosten, Offene Erlöse,
**Prognose zum Projektende**.

Exemple Frankfurt 102 : Erlöse fakturiert 120 000, offen 18 000 ; Lohn
62 000, Kraftstoff 8 400, Fuhrpark 9 600, Unterkunft 14 000, Material
6 200, Verpflegung 2 100, Ausbildung pausch. 3 000, Verwaltung pausch.
4 500 → Ergebnis 10 200 €, Marge 8,5 %, **Prognose Endergebnis −2 700 €**.
Le module explique POURQUOI une Baustelle positive risque le rouge.

## H. Vert, orange et rouge

- **Grün** : rentable, risques maîtrisés (marge > seuil, budget tenu, pas
  de gros coût non affecté, LN/Rechnungen complets, pas de risque majeur).
- **Orange** : positive avec risque (marge faible, Kraftstoff en hausse,
  Unterkunft sous-utilisée, heures non facturées, Nachtrag nécessaire,
  coûts incomplets, dépassement probable).
- **Rot** : déficitaire ou risque fort (coûts > Erlöse, marge négative,
  prévision déficitaire, heures non facturées nombreuses, véhicule/
  Unterkunft disproportionnés, pas de Nachtrag malgré travail en plus).

Seuils CONFIGURABLES (ex. Grün ≥ 12 %, Orange 5–11,99 %, Rot < 5 % ou
Prognose négative). Le statut ne dépend pas que de la marge actuelle :
une Baustelle rentable aujourd'hui peut être ROUGE si sa Prognose montre
une perte certaine.

## I. Analyse approfondie des causes

Orange/rouge → expliquer exactement pourquoi (ex. Mannheim : Lohn +18 400 €
über Plan — 126 heures supp. ; Fuhrpark +4 200 € — 5 véhicules au lieu de
3 ; Unterkunft +3 100 € Leerstand — 12 places pour 5 MA ; Erlöse −11 800 €
non sécurisés — 2 LN manquants, aucun Nachtrag). Séparer : cause
principale / secondaire / problème ponctuel / structurel / donnée incertaine.

## J. Entscheidungscenter

Chaque Baustelle orange/rouge a son Entscheidungscenter. Par décision :
problème, coût actuel, économie/recette potentielle, profil responsable,
action, délai, niveau de confiance, modules affectés, statut. Exemples :
Lohn (réorganiser les Schichten, ~4 800 €/mois), Kraftstoff+FG (2 FG au
lieu de 4 véhicules, ~1 150 €/mois), Fuhrpark (retirer véhicule, 780 €/
mois), Unterkunft (regrouper, 2 400 €/mois), Ausbildung (pauschaliser sur
3 projets), Erlöse (préparer Nachtrag, 9 600 €).

## K. Suivi des décisions

Statuts : `Vorgeschlagen / In Prüfung / Entschieden / In Umsetzung /
Umgesetzt / Abgelehnt / Wirkung bestätigt / Ohne Wirkung`. Par décision :
économie prévue/obtenue, recette prévue/obtenue, dates, responsable,
résultat. Ex. : réduire 4→2 véhicules, prévu 1 150 €/mois, après 30 jours
820 € → Wirkung bestätigt. Savoir quelles décisions FONCTIONNENT.

## L. Simulateur de décisions

« Que se passe-t-il si… » (retirer 2 véhicules, regrouper 2 Unterkünfte,
−20 % d'heures supp., Nachtrag 15 000 €, changer la Pauschalisierung,
plus de Fahrgemeinschaften). Calcule : nouveaux coûts, nouvelle marge,
nouveau statut, économies, risques, modules concernés. Ex. : Rot 3,2 % →
réduction Fuhrpark 5,1 % Orange → + regroupement Unterkunft + Nachtrag
8 000 € = 13,4 % Grün. **La simulation ne modifie jamais les données
réelles.**

## M. Vue principale (à optimiser)

Tableau de pilotage : `Baustelle | Erlöse | Kosten | Ergebnis | Marge |
Prognose | Status | Potenzial | Entscheidung`. Ordre : ① rouges ;
② orange ; ③ données incomplètes ; ④ vertes. Par Baustelle, ouvrir :
Kostenstruktur / Erlösstruktur / Ursachenanalyse / Entscheidungscenter /
Simulation / Verlauf.

## N. Vue de détail des coûts

Catégories : Lohn, Kraftstoff, Fuhrpark, Unterkunft, Verpflegung,
Ausbildung, Material, PSA, Verwaltung, Fremdleistungen, Sonstige. Par
catégorie : `Soll / Ist / Pauschalisiert / Noch offen / Prognose /
Abweichung` (ex. tableau Lohn 50k Soll / 56k Ist / 64k Prognose / +14k).

## O. Qualität et fiabilité des chiffres

Par Baustelle : `Datenqualität : 86 % — fehlt : 2 Tankbelege, 1 LN,
Fuhrparkkosten provisoires, 3 Schichten non clôturées`. Valeurs marquées :
`Bestätigt / Vorläufig / Geschätzt / Pauschalisiert / Nicht zugeordnet /
In Prüfung`. Une Baustelle ne doit PAS apparaître définitivement verte si
une part importante des coûts manque.

## P. Alertes prioritaires

Ex. : « Baustelle 4711 risque de passer au rouge dans 14 jours » ;
« 18 400 € sans Baustelle » ; « Unterkunft = 22 % des Erlöse » ; « 62 h
réalisées non facturables faute de LN » ; « Fuhrpark +4 200 € vs scénario
optimisé » ; « Nachtrag de 9 600 € possible ». Chaque alerte mène à une
décision ou un contrôle.

## Q. Répartition des responsabilités

**Statistiker** : contrôle Kosten/Zuordnungen, valide Pauschalisierungen,
analyse, prépare les décisions, suit les résultats. **Projektmanager** :
budget/Ist/Prognose, Nachträge, rentabilité, écarts. **Einsatzleitung** :
équipes, horaires, organisation, coûts opérationnels, problèmes de
Schicht. **Kraftstoff/Fuhrpark/Unterkunft/Material** : vérifient leur
domaine, traitent les recommandations, documentent. **Lohn** : sécurise
les coûts salariaux, corrige, confirme. **Geschäftsführung** : tranche,
valide, surveille les rouges, contrôle le retour au vert.

## R. Règles fondamentales

1. Tous les coûts possibles recherchés. 2. Aucun coût réel ne disparaît.
3. Aucun coût compté deux fois. 4. Chaque coût a une source identifiable.
5. Directs affectés directement. 6. Communs pauschalisés selon règle
claire. 7. Propositions automatiques validées avant le résultat définitif.
8. Non affectés visibles. 9. Estimations séparées des coûts réels.
10. Recettes ouvertes séparées des facturées/payées. 11. Verte avec
données très incomplètes = PROVISOIRE. 12. Chaque rouge a une
Ursachenanalyse. 13. Chaque cause importante mène à une décision possible.
14. Chaque décision a un responsable. 15. Chaque décision suivie jusqu'au
résultat. 16. Montrer si la décision a réellement amélioré. 17. Schichten
storniert = pas de coûts opérationnels actifs. 18. Coûts déjà engagés
restent visibles, reclassés. 19. Statistik n'est PAS une deuxième saisie.
20. Objectif : ramener les Baustellen au vert sans compromettre qualité,
sécurité, exécution.

## S. Résultat attendu

```text
Cette Baustelle est rouge. Elle perd actuellement 12.400 €.
Causes : 5.100 € Lohn supplémentaires ; 3.200 € Fuhrpark excessifs ;
2.600 € Leerstand Unterkunft ; 1.500 € Material non retourné.
Décisions : réduire un véhicule ; regrouper les Unterkünfte ; corriger
les Schichten ; réclamer le matériel ; préparer un Nachtrag de 8.000 €.
Si appliquées : Prognose de −12.400 € à +6.300 €, de Rot à Grün.
```

Finalité : identifier tous les coûts → les affecter → les pauschaliser →
les comparer aux recettes → comprendre les pertes → décider → mesurer →
**ramener chaque Baustelle au vert**.
