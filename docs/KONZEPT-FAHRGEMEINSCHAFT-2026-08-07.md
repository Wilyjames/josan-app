# CONCEPT — FAHRGEMEINSCHAFT (le propriétaire, 07.08.2026)

> **Statut : EN ATTENTE.** le propriétaire, mot pour mot : « quand tu auras tout fini
> et testé [la refonte Unterkunft] on attaquera ceci — speichern juste ».
> Ce document est l'autorité pour la future refonte du module
> Fahrgemeinschaft. Ne pas implémenter avant que la refonte Unterkunft du
> concept `KONZEPT-UNTERKUNFT-2026-08-07.md` soit terminée et testée.

## 1. Objectif du module

Le module `Fahrgemeinschaft` doit détecter automatiquement quels Mitarbeiter
peuvent se rendre ensemble sur une Baustelle afin de : réduire le nombre de
véhicules utilisés ; réduire les kilomètres parcourus ; économiser le
carburant ; éviter que plusieurs Mitarbeiter partent presque du même endroit
avec plusieurs voitures ; améliorer l'utilisation des véhicules de société et
des voitures privées autorisées ; faciliter l'organisation de
l'Einsatzplanung.

Le module ne doit pas créer automatiquement une Fahrgemeinschaft définitive.

> L'application analyse les données disponibles, propose les
> Fahrgemeinschaften les plus économiques, puis l'Einsatzleitung ou le
> Fuhrpark valide la proposition.

```text
Einsatzplanung → Adresses de départ → Baustelle → Horaires
→ Fahrzeuge et conducteurs disponibles → Détection des groupes possibles
→ Calcul des économies → Proposition → Validation humaine
→ Notification des Mitarbeiter → Suivi des changements → Statistik et Verlauf
```

## 2. Niveau de gestion

Gérer : conducteur ; passagers ; véhicule ; adresse/zone de départ ;
Baustelle ; heure de départ recommandée ; capacité ; détour estimé ;
kilomètres économisés ; carburant économisé ; validation ou refus.

Ne pas devenir : un GPS ; un suivi temps réel des Mitarbeiter ; une
localisation permanente ; un système imposant un conducteur ; une
surveillance des trajets privés. Les adresses professionnelles servent
uniquement à organiser les trajets liés aux Schichten.

## 3. Sources de données

**A. Einsatzplanung** : Baustelle + adresse exacte, date, heures début/fin,
Mitarbeiter planifiés et confirmés, fonction, statut de la Schicht,
changements de planning.

**B. Mitarbeiter** : adresse principale, PLZ, ville, point de départ
habituel, permis valide, possibilité de conduire, voiture privée déclarée +
places, restrictions.

**C. Unterkunft** : quand un Mitarbeiter a une Unterkunft active sur la
période, le point de départ devient **l'adresse de l'Unterkunft** au lieu de
l'adresse personnelle :

```text
Unterkunft active pour la période → adresse Unterkunft
Aucune Unterkunft active → adresse du Mitarbeiter
```

**D. Fuhrpark** : disponibilité, société/privé, conducteur autorisé, période
d'attribution, places, état technique, panne, TÜV, consommation moyenne,
carburant, affectation à une autre équipe, restrictions.

**E. Kraftstoff** : consommation moyenne, coût moyen du carburant, km réels
disponibles, historique des demandes, différences estimé/réel. Ces données
servent au calcul de l'économie — Fahrgemeinschaft ne modifie PAS les comptes
Kraftstoff.

## 4. Conditions de base

```text
Même Baustelle ET même date ET horaires compatibles
ET points de départ compatibles ET au moins un conducteur disponible
ET véhicule disponible ET capacité suffisante
```

Non-confirmés : simulation seulement, jamais intégrés définitivement.
Proposition définitive : Mitarbeiter planifié ET Schicht confirmée ET non
supprimée ET véhicule réellement disponible. Schicht `Problem` →
Fahrgemeinschaft marquée « à vérifier ».

## 5. Validation des adresses

Chaque adresse (Mitarbeiter, Unterkunft, Baustelle, point de rassemblement)
doit être complète, réelle, géocodable, avec coordonnées et source claire.
Adresse incorrecte : le Mitarbeiter n'est PAS exclu silencieusement — afficher
`Adresse prüfen`, créer éventuellement une tâche, ne jamais présenter une
estimation trompeuse.

## 6. Algorithme de détection

- **Étape 1 — groupes de base** : Date + Baustelle + plage horaire compatible.
  Tolérance configurable (ex. 60 min), jamais codée en dur.
- **Étape 2 — point de départ réel** : Unterkunft active ? oui → Unterkunft ;
  non → adresse personnelle. Départ manuel possible pour un jour précis
  (Büro, Lager, autre Baustelle, point de rassemblement, domicile
  temporaire) — limité à la Schicht/période concernée.
- **Étape 3 — zones compatibles** : distance directe entre départs, DIRECTION
  générale vers la Baustelle, détour pour récupérer un passager, temps
  supplémentaire, proximité d'un point de rassemblement. La même PLZ ne
  suffit PAS — la direction compte. (Darmstadt + Weiterstadt → Frankfurt :
  logique. Darmstadt + Bensheim → Frankfurt : détour important, moins
  favorable ou refusé.)
- **Étape 4 — conducteurs possibles** : permis valide ; autorisé sur le
  véhicule ; véhicule disponible, pas en panne, TÜV valide ; pas affecté à
  une autre Fahrgemeinschaft incompatible ; disponibilité couvre
  aller-retour. Distinguer : véhicule de société / voiture privée déclarée /
  conducteur potentiel sans véhicule.
- **Étape 5 — capacité** : passagers ≤ places utilisables (conducteur
  déduit ; matériel transporté, sièges réellement utilisables, restrictions,
  véhicule partiellement occupé).
- **Étape 6 — détour** : trajet direct vs trajet avec récupérations ; km et
  minutes supplémentaires ; ordre recommandé ; seuils configurables
  (ex. 15 km OU 20 min).
- **Étape 7 — comparaison** : scénario sans Fahrgemeinschaft (chacun roule)
  vs scénario proposé ; différence calculée.

## 7. Calcul des économies

```text
Km de référence = somme des aller-retours de tous les véhicules nécessaires
Km Fahrgemeinschaft = aller-retours des véhicules conservés + détours
Km économisés = référence − Fahrgemeinschaft
Carburant économisé = km économisés × consommation moyenne ÷ 100
Montant économisé = litres × coût moyen du carburant
```

Le montant reste une **estimation** jusqu'à comparaison avec les données
réelles.

## 8. Score de compatibilité

| Critère | Effet |
|---|---:|
| Même Baustelle | obligatoire |
| Même heure de début | très positif |
| Même Unterkunft | très positif |
| Même ville ou zone | positif |
| Même direction vers la Baustelle | très positif |
| Petit détour | positif |
| Grand détour | négatif |
| Véhicule de société déjà disponible | positif |
| Voiture privée déclarée | positif |
| Capacité bien utilisée | positif |
| Changement fréquent de conducteur | négatif |
| Véhicule techniquement indisponible | exclusion |
| Permis invalide | exclusion |

Affichage type : « Vorschlag A — Sehr gut geeignet · 4 Mitarbeiter ·
1 Fahrzeug · 32 km économisés · 2,4 l · Détour conducteur : 6 km ».
Le score aide, il ne remplace pas la décision humaine.

## 9. Ordre de priorité

1. même Unterkunft ; 2. même adresse ; 3. même ville/zone proche ; 4. sur le
trajet naturel du conducteur ; 5. point de rassemblement commun ;
6. regroupement avec détour raisonnable ; 7. autres possibilités à vérifier.
Jamais un regroupement qui économise très peu mais impose un grand détour.

## 10. Exemple pratique

Baustelle Frankfurt 07:00–16:00. A (Darmstadt, véhicule société 4 places),
B (Weiterstadt, sans véhicule), C (Griesheim, voiture privée), D (Darmstadt,
sans véhicule), E (Bensheim, véhicule société). Sans FG : 3 véhicules.
Proposition : FG 1 = A conduit B, C, D (détour 9 km, 1 véhicule évité,
~76 km économisés) ; FG 2 = E seul (direction différente). **Le système
explique pourquoi une personne est incluse ou non.**

## 11. Validation humaine

Valident : Einsatzleiter, Fuhrpark, Teamleiter selon droits, Administrator.
`Vorschlag → Prüfung → Bestätigt / Abgelehnt → Mitarbeiter informiert →
Verlauf`. Statuts : `Vorschlag · Bestätigt · Abgelehnt · Änderung
erforderlich · Problem · Beendet` (Beendet = Schicht/période terminée).

## 12. Information des Mitarbeiter

**Conducteur** : Schicht, Baustelle, véhicule, passagers, ordre/point de
rassemblement, heure recommandée, contacts si autorisé.
**Passager** : conducteur, véhicule, rendez-vous, heure, Baustelle,
signalement de problème.
Ne voit pas : coûts internes, statistiques des autres équipes, adresses
privées complètes des autres (sauf nécessité autorisée). **Préférer un point
de rassemblement au partage d'adresses privées.**

## 13. Refus et modification

Motif obligatoire. `Refus/problème → proposition à revoir → Einsatzleitung
notifiée → nouvelle analyse → nouvelle proposition`. Un refus n'annule pas la
Schicht — seulement la Fahrgemeinschaft concernée.

## 14. Réaction aux changements de planning

Relancer l'analyse quand : Mitarbeiter ajouté/retiré ; Schicht
modifiée/supprimée ; adresse Baustelle ou horaire changé ; confirmation ou
refus ; krank/Urlaub/nicht verfügbar ; Unterkunft ajoutée/modifiée ; véhicule
affecté/retiré/en panne ; permis expiré ; capacité changée.
Ex. : conducteur retiré → FG invalide → passagers « sans transport » →
nouvelle proposition → Einsatzleitung notifiée.

## 15. Statuts de Schicht

- **Erfolgreich** : la FG entre dans les statistiques réelles.
- **Ausfallschicht bezahlt** : FG clôturée « non réalisée » si le trajet n'a
  pas eu lieu ; rien de comptabilisé comme réel sans trajet.
- **Ausfallschicht unbezahlt** : même règle transport ; la proposition reste
  dans l'historique, hors économies réelles.
- **Problem** : FG à clarifier (conducteur absent, trajet partiel, changement
  de véhicule, passager venu séparément, informations contradictoires). La
  Statistik ne transforme pas une estimation incertaine en économie réelle.

## 16. Interaction avec Kraftstoff

FG transmet : véhicules prévus, véhicules évités, kilométrage théorique,
détours, participants, Baustelle, Schicht, proposition validée. Kraftstoff
peut : améliorer le montant proposé, détecter une demande incohérente,
comparer trajet prévu et demande, expliquer une économie, détecter plusieurs
demandes pour une même équipe (ex. : équipe de 4, FG validée à 1 véhicule,
4 demandes séparées → alerte). Ne pas refuser automatiquement : tenir compte
du véhicule réellement utilisé, des changements, des trajets supplémentaires,
des FG non réalisées, des problèmes déclarés.

## 17. Interaction avec Fuhrpark

Fuhrpark reste responsable : disponibilité, attributions, capacité, état
technique, permis, conducteur autorisé, consommation de référence. FG peut
proposer « Fahrzeug A au lieu de A, B et C » — la validation finale du
véhicule relève du Fuhrpark. Synchronisation aux changements.

## 18. Interaction avec Unterkunft

L'Unterkunft est un point de départ **prioritaire** (ex. : 8 Mitarbeiter dans
l'Unterkunft A, Baustelle à 22 km → 2 véhicules de 5 places au lieu de 5
véhicules). Le module connaît : Unterkunft, nombre, Mitarbeiter concernés,
Baustelle, période, véhicules. Pas de chambres ni de lits.

## 19. Cockpit — quatre vues

1. **Vorschläge** : `Baustelle · Datum · Fahrer · Mitfahrer · Fahrzeug ·
   Umweg · Ersparnis · Status`.
2. **Nicht optimierte Fahrten** : même Baustelle, horaires proches, adresses
   proches, véhicules séparés, capacité inutilisée.
3. **Probleme** : conducteur absent, véhicule indisponible, capacité
   dépassée, adresse incorrecte, permis invalide, refus, FG incompatibles,
   passager sans solution.
4. **Statistik** : proposées, validées, véhicules évités, km/litres/€
   économisés (estimés et confirmés), taux d'occupation moyen, Baustellen à
   plus fort potentiel, refus et motifs.

## 20. Indicateurs dans l'Einsatzplanung

Par Mitarbeiter : `Fahrer · Mitfahrer · Vorschlag vorhanden · Noch nicht
organisiert · Problem · Keine Fahrgemeinschaft sinnvoll`.
Par Schicht : « Mitarbeiter 12 · véhicules prévus 7 · recommandés 3 ·
potentiel 184 km ». N'affecte pas les quatre statuts de la Schicht.

## 21. Notifications

`fahrgemeinschaft_vorschlag · _bestaetigt · _geaendert · _abgelehnt ·
_fahrer_ausgefallen · _fahrzeug_problem · _passagier_offen ·
_adresse_pruefen`. Destinataires : conducteur, passagers, Einsatzleiter,
Fuhrpark (véhicule concerné), Kraftstoff (conséquence carburant à vérifier).
Pas de notifications opérationnelles aux autres profils.

## 22. Autorisations

- **Mitarbeiter** : voir sa FG, confirmer réception, signaler, refuser avec
  motif ; ne change pas les autres participants.
- **Einsatzleiter** : propositions, créer/modifier, valider participants,
  choisir conducteur, problèmes de planning.
- **Fuhrpark** : valider véhicule, capacité, changer véhicule, vérifier
  conducteur.
- **Kraftstoff** : lire les FG validées, comparer les demandes, estimations
  km ; ne modifie pas les participants.
- **GF / Teamleiter** : économies globales, problèmes importants, indicateurs.
- **Administrator** : accès technique complet, journalisé.

## 23. Structure technique

```text
state:fahrgemeinschaft_vorschlaege   — résultats calculés non validés
state:fahrgemeinschaften             — propositions validées ou traitées
state:fahrgemeinschaft_regeln        — tolérance horaire, détour max, distance
                                       max entre départs, priorité véhicules,
                                       coût carburant, règles voitures privées,
                                       capacité minimale recommandée
state:fahrgemeinschaft_probleme      — problèmes à décision humaine
```

Chaque écriture : ① rôle ; ② planning actuel ; ③ véhicule ; ④ capacité ;
⑤ conflits ; ⑥ Verlauf ; ⑦ invalider Einsatzplanung, Fuhrpark, Kraftstoff ;
⑧ notifier uniquement les personnes concernées.

## 24. Règles métier principales

1. Une FG concerne une Baustelle et une période précises.
2. Une proposition automatique n'est jamais une validation définitive.
3. Seuls les Mitarbeiter réellement concernés sont proposés.
4. Les horaires doivent être compatibles.
5. Le point de départ réel peut être le domicile ou l'Unterkunft.
6. Le véhicule doit être disponible et techniquement autorisé.
7. Le conducteur doit posséder un permis valide.
8. La capacité du véhicule ne doit jamais être dépassée.
9. Un Mitarbeiter ne peut pas être passager dans deux FG pour la même Schicht.
10. Un conducteur ne peut pas conduire deux groupes incompatibles.
11. Les voitures privées : uniquement si déclarées disponibles.
12. Les adresses privées ne sont pas affichées inutilement.
13. Les économies automatiques sont d'abord des estimations.
14. Les économies réelles : après confirmation du trajet seulement.
15. Une Schicht supprimée retire la FG opérationnelle.
16. Une Ausfallschicht non réalisée ne produit aucune économie réelle.
17. Un changement de planning déclenche une nouvelle analyse.
18. Les refus et modifications restent documentés.
19. Kraftstoff lit, mais ne modifie pas les participants.
20. Fuhrpark reste responsable du véhicule.
21. Einsatzplanung reste responsable de l'équipe.
22. Chaque modification est inscrite dans le Verlauf.
23. Les données Demo ne touchent jamais les données réelles.
24. L'algorithme explique POURQUOI une proposition est recommandée.
25. L'objectif : réduire véhicules et consommation totale, sans rendre
    l'organisation irréaliste.

## 25. Résultat attendu

- **Einsatzleiter** : qui peut raisonnablement voyager ensemble ?
- **Fuhrpark** : quels véhicules sont nécessaires, lesquels évitables ?
- **Kraftstoff** : combien de véhicules et km financer pour cette équipe ?
- **GF** : combien de km, litres, euros économisés ?
- **Mitarbeiter** : avec qui, dans quel véhicule, à quelle heure, où ?
