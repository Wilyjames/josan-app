# concept:v2_inverse_reel_1219

**Profil** : alle Büro-Profile, die Zwilling-Steuerung › Vergleich sehen (Ziel suchen mit dem echten Plan, ohne Beträge); Geschäftsführung (drole `chefin`) und Administrator (`master`) sehen zusätzlich die Beträge und die Strategie 30/90 Tage.

**Clé** : `read_from["concept:v2_inverse_reel_1219"]` = "an" (AUS par défaut), client seulement. **Empfehlung: an** (après la pose, par la COORDINATION 1 ; avec `concept:v2_echte_daten_1217` AN, sinon le plan n'est pas relayé et l'écran dit « nicht gelesen »).
**Rückweg** : clé absente ou ≠ "an" → `mitInverseEcht` rend exactement ce que `mitStrategie` rendait avant (l'élément de l'hôte V2Vergleich, même objet, ou élément + Übung GF) ; rien n'est calculé, l'app est identique à l'octet (banc `src/modules/v2/ansicht/inverse/__tests__/inverse-reel-1219.test.jsx`). Aucune donnée écrite, aucun stockage, aucune migration : rien ne reste en base.

**Ce que fait la clé** (lot C2-INVERSE-REEL, concept V2 ch. 08 ; AUDIT-08, lots proposés n° 2 et 4) :
- **8.1 · Jumeau inversé sur le plan réel** : sous le Vergleich, le plan déjà chargé par l'app (`anschluss/appStand.js`) passe par `ziel/lesen/realZustand.js` puis `zielSuche` (référence, sparsam, robust). Lecture seule, rien n'est réservé ni envoyé.
- **8.1 · La nuit la plus tendue** (`ziel/angespannt.js`, nouveau) : pour chaque nuit de la semaine, la réserve mobilisable de chaque fonction (personnes admises par le juge R-B sur un poste fictif de la nuit) moins les postes ouverts ; la nuit au plus petit Spielraum est **proposée** comme perturbation du mandat (« la Verstärkung de cette nuit sagt ab »). C'est un **Vorschlag**, jamais une décision : deux boutons, « Vorschlag ins Mandat übernehmen » / « ohne diese Störung rechnen ».
- **8.5 · Strategie 30/90 sur le plan réel** (GF seulement) : Einstellung et Schulung pour la fonction goulot de la semaine, hypothèses modifiables par boutons. Langzeitmiete et Umorganisation : « nicht gelesen » (véhicules et sites non lus dans le plan). Plan non chargé : l'Übung existante (`concept:v2_inverse_1219`) reste affichée.
- **Montants** : `ziel/rahmen.js` `betraegeFuer` — chefin et master voient les montants ; tout autre profil reçoit une copie sans montant (« Betrag verborgen »).
- Ce qui n'est pas lu est dit « nicht gelesen » (Qualifikationen, Fahrzeuge, Unterkunft, Material, semaines non chargées), jamais 0.

**Valeurs par défaut posées (sources)** :
| Valeur | Défaut | Source |
|---|---|---|
| Fenêtre de la nuit la plus tendue | 7 nuits à partir d'aujourd'hui (Europe/Berlin) | concept 8.1 « la nuit la plus tendue de la semaine » |
| Nuit | 18–06 Uhr | `kern/zeit.js` NACHT_BEGINN / NACHT_ENDE |
| Réserve | personnes admises par le juge R-B (`ziel/rbPruefer.js`), fonctions tenues au plan lu | `ziel/lesen/realZustand.js` (décision T-B : registre des qualifications non lu) |
| Perturbation proposée | la Verstärkung de la nuit la plus tendue sagt ab | `ziel/mandat.js` (exemple « eine Verstärkung sagt ab ») |
| Vorschlag dans le mandat | oui (retirable par bouton) | ordre du lot : « proposée comme mandat par défaut, jamais une décision » |
| Montants visibles | chefin, master | `ziel/rahmen.js` BETRAEGE_STANDARD (AUDIT-08) |
| Horizon Strategie | 30 Tage (Knopf 90 Tage) | concept 8.5 « à 30 ou 90 jours » |
| Einstellung | ab Tag 42, 1 Person | Annahme de l'écran Strategie (fiche concept-v2-inverse-1219.md), affichée et modifiable |
| Schulung | ab Tag 14, 2 Freiwillige | Annahme de l'écran Strategie (fiche concept-v2-inverse-1219.md), affichée et modifiable |
| Kosten | « nicht gemessen » | aucune source de prix dans le plan (concept : rien d'inventé) |

**Signale** : aucun signal créé (lecture et proposition seulement).
**Lohn/Projekte : manuell, auf Wunsch des Chefs** — ce lot ne touche ni la paie ni les projets ; aucun montant de paie, aucun nom, aucune ville.
