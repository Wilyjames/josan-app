# fix:v2_lage_kopf_raster_1221 — V2 · Lage : la grille du haut ne laisse plus la phrase écrasée (hotfix du Chef, 21.12)

**Clé** : `read_from["fix:v2_lage_kopf_raster_1221"] = "an"` — AUS par défaut (absente), client seulement. Lue par
`src/modules/v2/ansicht/lage/kopfRaster1221.jsx` (`kopfRasterAn`). Seul « an » allume ; carte absente, illisible ou toute autre
valeur = AUS. **Empfehlung: an** — elle ne change que la mise en page du haut de la Lage.

**Profil** : alle Profile, die die Lage V2 sehen. Am Schreibtisch (Karte ≥ 40rem) nimmt die Reihe der Gesten höchstens 55 % der
Breite ein und bricht um; der Satz links behält den Rest. Am Telefon ändert sich nichts.
**Lohn/Projekte : manuell, auf Wunsch des Chefs** — la clé ne lit ni n'affiche aucune donnée.

**Rückweg** : clé absente ou ≠ "an" → `kopfRasterDazu()` rend null, la Lage est identique à l'octet. Banc
`src/modules/v2/ansicht/__tests__/lage-kopf-raster-1221-chromium.test.jsx`. Aucune migration, aucune donnée.

## Ce que fait la clé
- Défaut vu sur la prod ffc286162c : `.v2e-top` (stil.js) vaut « 1fr auto » au-delà de 40rem ; avec 6 gestes, la colonne
  « auto » prend toute la ligne de boutons et la phrase « Bestätigung nicht gemessen » tombe à environ 19 % de la carte.
- Règle ajoutée (balise style juste avant le haut de la Lage) : sous `@container v2e (min-width:40rem)`,
  `.v2e-top{grid-template-columns:minmax(0,1fr) fit-content(55%)}` et `.v2e-top>.v2e-reihe{justify-content:flex-end}`.

## Standardwerte
- Plafond de la colonne des gestes : 55 % de la carte.

## Ce que la clé ne fait PAS
- Aucun texte, aucune couleur, aucune donnée ; rien sous 40rem. Pas de px. La refonte de toute la page Lage est un lot à part
  (css:v2_lage_seite_1221).
