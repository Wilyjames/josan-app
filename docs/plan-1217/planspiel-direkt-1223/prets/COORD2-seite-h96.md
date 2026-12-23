# COORD2 · la page du direct (`seite/`) contient maintenant tout ce qui a été corrigé pour h95b

PRÊT · `seite/` (ce commit) · construite et essayée le 23.12. à 04:49 : `pruefen-direkt.mjs` 223/223 à 1440 (avec et sans mouvement), 1920 et 390, données anonymes. Code de la page construite : 3d49313a, `direkt-c43041f4.js`.

**Ajouté à 04:50** : `ABNAHME3-E1-h95.patch` (la fenêtre d'un Handgriff nomme l'écran et ne promet plus de l'ouvrir ; en h96 `gesten.js` répond avant), `ABNAHME3-M3-seite.patch` (une maison dont une source manque le dit en haut), `K9-L14.patch` (deux problèmes sur une même Schicht), la ligne de K12 dans `b11-einst.js` et les séries de « zeit » qui peuvent manquer (C4-PROGNOSE).

**Dedans maintenant**
- `prets/K8-h95.patch` (M1, M2, B1, véhicule tombé après l'accord), accepté par C4-ABNAHME-2.
- `prets/K9-seite-h95.patch` (Schichten annulées, « bis jetzt », semaine sans le lundi suivant).
- `prets/ABNAHME3-seite-h95.patch` (V1 : la fiche défile au doigt ; V2 : la petite phrase reste visible).
- Mes corrections de h95b : téléphone couché, la ville d'un bord à l'autre (`teile/a3-karte.js`, `teile/c4-fenster.js`, `umland.webp` un peu plus clair au bord) ; « Freigegeben » dit « nicht gelesen » au lieu de 0 (`FREIT`) ; « Bestätigt » par personne, comme la tête du Wochenplan (`RE.sh.wo.bestaetigt`) ; la légende ne passe plus sur un long message en plein écran ; mots « Kopie » et « nicht verbunden » adaptés dans `direkt-bauen.py`.
- Épreuves : 07, 09, 11, 16, 17 calculent leurs heures et leurs retards depuis les données, donc elles valent pour n'importe quelle heure.

**Pas dedans** : `kern/kern.js` avec la règle des véhicules corrigée (`prets/COORD2-fahrzeug-kette.md`). C2-PLAN-MOTOR le rend, puis la page se reconstruit.

**Pour qui construit la page de h96** (C2-ROUGES-SUITE, C4-PLAN-WIRTSCHAFT) : partir de ce commit, pas d'une copie plus ancienne. `bauen.py`, puis `bauen-app.py`, puis `direkt-bauen.py`, puis `pruefen-direkt.mjs` aux trois tailles.
