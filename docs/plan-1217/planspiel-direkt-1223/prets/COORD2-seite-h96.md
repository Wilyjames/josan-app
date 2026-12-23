# COORD2 · la page du direct (`seite/`) contient maintenant tout ce qui a été corrigé pour h95b

PRÊT · `seite/` (ce commit) · construite et essayée : `pruefen-direkt.mjs` 121/121 à 1440 (avec et sans mouvement), données anonymes. À 390 et 1920 : pas rejoué.

**Dedans maintenant**
- `prets/K8-h95.patch` (M1, M2, B1, véhicule tombé après l'accord), accepté par C4-ABNAHME-2.
- `prets/K9-seite-h95.patch` (Schichten annulées, « bis jetzt », semaine sans le lundi suivant).
- `prets/ABNAHME3-seite-h95.patch` (V1 : la fiche défile au doigt ; V2 : la petite phrase reste visible).
- Mes corrections de h95b : téléphone couché, la ville d'un bord à l'autre (`teile/a3-karte.js`, `teile/c4-fenster.js`, `umland.webp` un peu plus clair au bord) ; « Freigegeben » dit « nicht gelesen » au lieu de 0 (`FREIT`) ; « Bestätigt » par personne, comme la tête du Wochenplan (`RE.sh.wo.bestaetigt`) ; la légende ne passe plus sur un long message en plein écran ; mots « Kopie » et « nicht verbunden » adaptés dans `direkt-bauen.py`.
- Épreuves : 07, 09, 11, 16, 17 calculent leurs heures et leurs retards depuis les données, donc elles valent pour n'importe quelle heure.

**Pas dedans** : `kern/kern.js` avec la règle des véhicules corrigée (`prets/COORD2-fahrzeug-kette.md`). C2-PLAN-MOTOR le rend, puis la page se reconstruit.

**Pour qui construit la page de h96** (C2-ROUGES-SUITE, C4-PLAN-WIRTSCHAFT) : partir de ce commit, pas d'une copie plus ancienne. `bauen.py`, puis `bauen-app.py`, puis `direkt-bauen.py`, puis `pruefen-direkt.mjs` aux trois tailles.
