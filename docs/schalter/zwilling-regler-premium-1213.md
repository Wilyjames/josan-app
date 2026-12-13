# zwilling:regler_premium_1213

**Clé** : `read_from["zwilling:regler_premium_1213"] = "an"` (AUS par défaut). Z1, HOTFIX 3 (13.12.2026), plainte de la
propriétaire sur l'écran « Regler & Simulation » (entrée de menu « Regler »). Clé **client** seulement (aucune migration,
aucune porte serveur neuve) : fiche seule, pas d'ETAT-CIBLE.

**Dépend de** : `zwilling:regler_1213` (la page). La chaîne dans « Ziele » demande aussi `zwilling:stundenkette_1213` ;
sa mesure est celle de HF1 (`ketteBerechnen`, `kettePremium/wahrheit.js`), juste sous `fix:stundenkette_wahrheit_1213`.

**AN** : les cinq onglets premium (`src/modules/zwillingRegler/reglerPremium/`, langage commun `src/modules/zwillingRegler/premium/`) :
- **Ziele** : l'objectif général en tête (une phrase, un chiffre fort : part des heures beauftragées sans perte, écart au
  Soll en heures) ; la chaîne en flux continu (Ist vs Soll par maillon, perte entre maillons, écart en heures, goulot
  encadré) ; un maillon non mesuré ou pas encore saisi n'est jamais « 0 % » ni « Engpass » ; les objectifs d'Ablauf triés
  par écart (Ist, Soll, tendance 12 semaines, « Was hilft? », lien « Stellschrauben ») ; ceux sans activité repliés en UNE
  ligne dépliable. Détail d'un objectif : 12 semaines contre le Soll, chaque Frist et l'effet rejoué de ses variantes,
  avant / après côte à côte.
- **Szenarien** : Ersatz-Simulation en avant / après (lignes sans destinataire, charge par profil) ; deux scénarios
  enregistrés côte à côte (A / B, chacun rejoué sur ses entrées). Aucune heure inventée : l'unité du simulateur.
- **Selbstständigkeit** : répartition sur les 5 niveaux, échelle de 5 marches par ligne, ce qui manque pour monter.
- **Übersicht** : chiffres clés et tableau premium ; **Verlauf** : chronologie par jour, filtres, état vide élégant.
- Chargement et échec du panneau : squelette et état d'échec premium.

**AUS** : les onglets d'aujourd'hui, mêmes props, même HTML (branchement `Wahl`, une ligne par onglet dans
`etape7/ReglerSeite.jsx`).

**Bancs** : `src/modules/zwillingRegler/__tests__/hotfix-regler-1213.test.jsx` (chiffres de la capture). Scène :
`src/modules/zwillingRegler/__tests__/browser/hotfix-regler.html` (`?premium=1`, `?tab=…`, `?dark=1`, `?leer=1`, `?fehler=1`).

**Retour** : retirer la clé de `read_from`. Rien à défaire côté serveur.
