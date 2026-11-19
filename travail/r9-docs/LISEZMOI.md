# R9 Projektierung — documents inventés et parcours

Tout est inventé (Musterstadt, Beispielheim, Altdorf, « Planerin Banc ») : aucun vrai plan, aucun nom réel, aucun mot de passe.

- `erzeugen.mjs` : refabrique les trois PDF (`node travail/r9-docs/erzeugen.mjs`, depuis la racine).
  - `betra-lf-erfunden.pdf` : Betra « Q12 3456 27 », 3.1.1 avec 7 signaux Lf sur 5 km distincts, pied de page avec le code XMS.
  - `sipla-gewoehnlich-erfunden.pdf` : plan XX9-27-00001, voie voisine en mesure 5 → une feuille, Annäherungsstrecke 840 m.
  - `sipla-feste-absperrung-erfunden.pdf` : plan XX9-27-00002, voie voisine en mesure 2 (Feste Absperrung) → aucun feuille, seul l'Abschnitt 1 FA.
- `parcours.cjs` : joue A (Lf), B (FA), C (Projektierung) à 390 et à 1280 et rend du JSON (exit 0 si tout est bon).
  - Staging : `R9_EMAIL=… R9_PW=… node travail/r9-docs/parcours.cjs <sortie>` (`BASIS` pour une autre adresse).
  - Local : `R9_LOKAL=1 BASIS=http://localhost:5173 node travail/r9-docs/parcours.cjs <sortie>` (`R9_KM=1` : km_dreistellig allumée en mémoire).
- Attendu : A lesung « Lf-Signale aus der Betra gelesen: 7 », 5 points, mauvais document dit et points gardés ; B `nurAbschnitt1` et `zeileDatum` vrais ;
  A et B : eingabe = nom/téléphone/date tapés, `unterschrieben: "ja"`, PDF téléchargé ; C : 840 m, 2 Warngeber, PDF du dossier ;
  partout `konsole: []` et `scrollWidth` = largeur. Clé km_dreistellig : C `ortGleisKm` « km 11,560 – 13,840 » (AN) contre « km 11,56 – 13,84 » (AUS).
