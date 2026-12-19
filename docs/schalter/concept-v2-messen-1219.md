# concept:v2_messen_1219 — V2 · mesurer l'intérêt pour Josan (concept §18.6 ; compte 2, fenêtre C2-NUTZEN, lot 14)

**Clé** : `read_from["concept:v2_messen_1219"] = "an"` — AUS par défaut. Lue par `src/modules/v2/messen/schalter.js` (`v2MessenAn`).
**Empfehlung: an** — rien n'est écrit, envoyé ni affecté : la clé n'ouvre que des calculs en lecture.
Les moteurs de `src/modules/v2/messen/` sont PURS et ne lisent aucune clé. Aucun fichier hors `messen/` ne les importe aujourd'hui :
clé AUS → app identique à l'octet (banc `src/modules/v2/messen/__tests__/nutzen-18-6.test.js`).

**Rückweg** : clé absente ou ≠ "an" → personne n'appelle `messen/` ; `gedaechtnis/nutzen.js` (non modifié) reste seul, comme avant.
App identique à l'octet. En base : rien n'est écrit, aucune migration — rien ne reste.

**Profil** : Geschäftsführung (chefin) und Administrator (master) lesen die Kennzahlen; kein Bildschirm in diesem Lot — eine spätere Anzeige läuft über den Rechtefilter der V2 (`src/modules/v2/anschluss/sicht.js`).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun montant de paie n'est lu ni calculé ; aucun projet, Auftrag, Nachtrag ni Angebot n'est touché.

## Ce que la clé ouvre
- `messen/indikatoren.js` : les six indicateurs du tableau §18.6 que `gedaechtnis/nutzen.js` laissait « nicht gemessen » faute de calcul :
  faux « prêts », heures non assurées (pertes établies ≠ ouvertes), délai de réaction (médiane, P90, par domaine et gravité),
  anticipation (« zu spät » si l'alerte arrive après l'échéance), stabilité du plan (par motif), facilité de décision (avant/après).
  Un fait non lu (null) ou vide → « nicht gemessen » avec la donnée qui manque, jamais 0.
- `messen/nutzenVoll.js` : le tableau complet ; sans fait nouveau, sortie identique à `nutzenMessen` (banc).
- `messen/ausgang.js` : les cinq conditions de sortie du §18.6, lues sur la recette (`v2/recette/geprueft.gen.js`, lecture seule).

## Valeurs par défaut posées (§2bis) et leur source
| Valeur | Défaut | Source |
|---|---|---|
| Soll faux « prêts » | 0 (signal dès le 1er) | §18.6 « Toute occurrence appelle une analyse des dépendances et des dates » |
| P90 minimal | 10 cas | rang le plus proche : sous 10 valeurs le P90 est le maximum, non interprétable |
| Médiane minimale | 3 cas | même seuil que R47 (« trois paires seulement » = non interprétable en dessous) |
| Soll des autres indicateurs | valeur de la période de référence, reprise d'office | §18.6 « objectifs chiffrés fixés après la première mesure fiable » ; population différente → « nicht vergleichbar » |
| Conditions de sortie | les 5 « erfüllt » | §18.6 « Conditions de sortie proposées » ; cas : R03 R08 R16 R37 R43 · R30 R31 R32 · R33 R41 R59 · R17 R18 R20 R22 R35 R60 · R32 R59 |

## Signal (BESOIN COMPTE 1)
`falsch_bereit` > 0 → un type à ajouter dans `src/modules/signale1216/signalPlan.js` (zone du compte 1) :
`v2_falsch_bereit` · an: einsatzleiter (porteur de la Disposition), teamleiter · kanal: digest · frist: { wt: 1 } · familie: v2_messen ·
GF seulement au 3e palier.

## Pas encore
Aucun lecteur réel ne fournit aujourd'hui les faits (instants de détection, de prise en charge, de publication, exercices
chronométrés) : chaque indicateur sans lecteur reste « nicht gemessen ». Aucune migration.
