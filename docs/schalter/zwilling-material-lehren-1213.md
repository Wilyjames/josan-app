# zwilling:material_lehren_1213

**Clé** : `read_from["zwilling:material_lehren_1213"] = "an"` (AUS par défaut). Lot N4, 13.12.2026, ligne 130 du tableau
final (§ 6 « Smart, Erfahrung : leçons rappelées quand la situation revient »). Hier, les leçons n'étaient rappelées
qu'à côté de la Machbarkeit et des Ketten (raccordement 6) ; le Planungsassistent est chez t3.

**AN** : dans « Material je Baustelle », le formulaire « Ausgabe auf <Baustelle> » porte la carte « Aus der Erfahrung ».
C'est le moment où le matériel repart vers un chantier dont le client est connu, donc celui où la situation revient.
- Le client est lu dans le plan des semaines déjà chargées (`kundeAusWochen`), jamais deviné.
- Le juge est celui d'Erfahrung (`lehrenFuer`, via `r36/LehrenNebenan.jsx`) ; la lecture est la même requête que la Lage.
- Une leçon d'un autre client n'apparaît pas. Les leçons qui pourraient valoir sont comptées (« Vielleicht einschlägig »).
- Magasin pas encore lu : « Lektionen werden gelesen … » ; magasin muet : « Lektionen nicht gelesen — nichts wird
  angenommen. » ; client inconnu : la carte le dit.
- Rien n'est écrit : une leçon ne décide rien. Formulaire fermé : aucune carte.

**AUS** : le formulaire d'hier, aucune lecture.

**Hors champ** : Kraftstoff et Fuhrpark n'ont pas de domaine de leçon (`LEHRE_BEREICHE` : ln, unterkunft, material).

**Code** : `src/modules/material/lehrenAmOrt.js` ; une ligne modifiée et une ligne d'import dans
`material/components/MaterialBaustellen.jsx` (nombre de lignes constant). **Banc** :
`src/__tests__/n4-modules-1213/f-material-lehren.test.jsx`. **Retour** : `read_from` sans la clé.
