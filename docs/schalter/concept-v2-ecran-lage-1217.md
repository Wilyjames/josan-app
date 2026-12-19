# concept:v2_ecran_lage_1217 — V2 · écran « Lage » : la phrase du haut et les verdicts (plan 1217, fenêtre V2)

**Clé** : `read_from["concept:v2_ecran_lage_1217"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/ansicht/schalter.js` (`v2LageAn`) ; montée par `src/modules/zwillingRegler/leitstand/Leitstand.jsx`
(ligne existante complétée : `<V2LageKopf …/>` devant la vue). Aucune migration, aucune écriture, aucune lecture de plus.

**Profil** : Geschäftsführung und Administrator — der Leitstand, über dem die Zeile steht, erscheint nur für die Profile chefin und master (`src/modules/smart/components/Lage.jsx:432`).

**Rückweg** : clé absente ou ≠ "an" → `V2LageKopf` rend `null` avant tout calcul : la Lage est identique à l'octet.

## Ce que fait la clé (concept 10.2, 2.2, 17.2 ; maquette `docs/v2-1216/maquette/index.html#lage`)
- AU-DESSUS de l'ouverture actuelle de la Lage (décision 1 de la coordination, 17.12 : les deux restent visibles) :
  une phrase, une valeur, une action — « 69 Std. noch zu klären » · « 211,5 von 280,5 Std. bestätigt » · 75,4 % ·
  [Schichten prüfen] (ouvre « Unbestätigt », module du maillon 3). Calcul : `v2/zeit/lage.js` `bestaetigungsLuecke` et
  `v2/l0` `anteil`, sur les maillons 2 (Geplant) et 3 (Bestätigt) que la Lage montre déjà (`leitstandRechnen`, semaine en
  cours). Maillon non mesuré : « nicht gemessen ». Le maillon 6 (paie) n'est pas lu.
- Dessous, replié : les verdicts de la première tranche (17.2) sur COPIE (bandeau « Kopie »), mêmes ids que le Wochenplan
  et le Dossier ; « Dossier öffnen » si `concept:v2_ecran_dossier_1217` est aussi AN.
- Marque « neu · V2 » et cadre pointillé or sur l'ajout.

Paie : rien lu, rien écrit. Aucun message, aucune affectation.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: an** — Tranche 17.2, in der Allumage-Reihenfolge zuerst (POSE-N-LISTE #160).
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
