# I149e — VERT-SUR-KOPIE, groupe 2-7 : bancs sur données réelles (tête 813997e1de, 19.12.2026)

10 nouveaux bancs, `echt-i149e-*-1219.test.js(x)`. Aucun code d'app ni banc existant n'est modifié, et aucune assertion n'est retirée.
Chaque banc :
- pose `concept:v2_echte_daten_1217` = "an", avec la clé de l'exigence ;
- dépose des données réelles simulées dans le lecteur (`appStandMelden`/`appStandTeilMelden` → `anschlussLesen`/`personalEingabeAusApp`/`datenWahl`, ou l'entrée réelle du moteur) ;
- joue trois scènes : réel (vraie valeur, distincte de la Kopie), source manquante (« nicht gelesen », 0 `[data-v2-kopie]` pour un rendu React), Kopie forcée (≠ réel, et la vraie valeur absente).
Contre-épreuve faite pour chaque fichier : le réel remplacé par la Kopie → rouge ; une fois remis → vert, et le fichier est identique à l'octet.

| Exigence | Banc | UTC / Berlin | Verdict |
|---|---|---|---|
| §2.1 | bildschirme/…/echt-i149e-bildschirme-1219.test.js | 14/14 · 14/14 | GETESTET-PRÊT |
| §2.4 | idem | idem | GETESTET-PRÊT |
| §2.5 | idem | idem | GETESTET-PRÊT |
| §3.1 | modell/…/echt-i149e-verstehen-1219.test.js | 5/5 · 5/5 | GETESTET-PRÊT (réserve a) |
| §4.1 | ansicht/…/echt-i149e-vergleich-1219.test.jsx | 12/12 · 12/12 | GETESTET-PRÊT |
| §4.3 | personal/…/echt-i149e-abdeckung-1219.test.js | 10/10 · 10/10 | GETESTET-PRÊT |
| §5.1 | modell/…/echt-i149e-ebenen-1219.test.js | 4/4 · 4/4 | GETESTET-PRÊT |
| §5.3 | auditreste/…/echt-i149e-reste-1219.test.jsx | 7/7 · 7/7 | GETESTET-PRÊT (durée de validité ; les relations n'ont pas de source réelle dans appStand) |
| §5.4 | ansicht/…/echt-i149e-vergleich-1219.test.jsx | 12/12 · 12/12 | GETESTET-PRÊT |
| §5.5 | idem | idem | **REPLI (I159)** — b, c |
| §6.1 | zeit/…/echt-i149e-zeit-kette-1219.test.js | 4/4 · 4/4 | GETESTET-PRÊT (réserve d) |
| §6.5 | auditreste/…/echt-i149e-reste-1219.test.jsx | 7/7 · 7/7 | GETESTET-PRÊT (réserve e) |
| §7.2 | szenario/…/echt-i149e-faisable-1219.test.js + personal/…/echt-i149e-antwort-1219.test.js | 8/8 · 8/8 (chacun) | moteur GETESTET-PRÊT ; écran choix **REPLI KOPIE** (f) |
| §7.4 | personal/…/echt-i149e-antwort-1219.test.js | 8/8 · 8/8 | GETESTET-PRÊT (réserve g) |
| §7.5 | szenario/…/echt-i149e-faisable-1219.test.js | 8/8 · 8/8 | moteur GETESTET-PRÊT ; écran choix **REPLI KOPIE** (f) |
| §7.7 | szenario/…/echt-i149e-baustelle-1219.test.js | 8/8 · 8/8 | scène réelle verte ; source manquante **non conforme** (h) |

## Pour I159 (reprise/c2-seul-sans-kopie-1219) — constats, code NON modifié

- (a) `modell/entscheidung.js:133` (par verstehen.js:61) : si les relations ne sont pas lues (null), la sortie dit « kein Zusammenhang » au lieu de « nicht gelesen ». Elle n'affirme jamais de cause.
- (b) `ansicht/terrain/V2TerrainLeitung.jsx:87` (`kopie={!echt}`) et `:51` : sans source, la carte terrain dit « Real festgestellt » et « Heute ist kein Einsatz… ». C'est un faux « réel », sans aucun « nicht gelesen ». Le test « CONSTAT I159 » l'épingle ; il passera au rouge quand ce sera corrigé.
- (c) `anschluss/EchtAnsicht.jsx` (EchtVergleich, EchtWochenplan) : la marque d'état de travail n'apparaît pas, et la ligne « Neu berechnet » (§2.4) manque dans EchtVergleich.
- (d) `ansicht/lage/modell.js:89` : quand la chaîne manque, les maillons 1 à 5 et 7 disent « nicht gemessen ». Seul le maillon 6 dit « nicht gelesen ».
- (e) `fristStandDatiert` : sans échéance, la sortie dit « zu prüfen: keine Frist bekannt », pas « nicht gelesen ».
- (f) **REPLI KOPIE** — `ansicht/choix/choixWelt.js:31` (`kriseWelt()`) et `:72` (`abwaegungsWelt()`), monté sous le Vergleich réel (`V2Vergleich.jsx:67`) : avec les données réelles activées, l'Übung fictive s'affiche sous le Vergleich réel.
- (g) `personal/lesen/personenLesen.js:75` et `personal/antwortWirkung.js:88` : quand la Verfügbarkeit n'est pas lue, chaque personne est « Antwort offen ». La source manquante n'est nommée que dans le verdict du moteur.
- (h) Sans données, des zéros ou des affirmations favorables apparaissent dans les textes : `neueBaustelle.js:87` (« 0 Std. von 19 Std. möglich »), `aenderung.js:67` (« möglich … unter Bedingung »), `teamNachweis.js:150` (« alle Posten sind gemeinsam besetzbar » sur 0 poste).
- Autres :
  - `anschluss/lesen.js:126` ne recopie pas `geschuetzt` dans `welt.engagements` ;
  - `personal/lesen/quellen.js:32` ne lit les qualifications que pour les fonctions du plan ;
  - `personal/motor.js:499` : « 0 Std. von 0 Std. bereit » sans aucune source.
- Repli générique : `anschluss/schalter.js:16-19` `datenWahl` → Kopie quand le lecteur rend null. Aucun des écrans joués ici ne l'atteint : Vergleich et Wochenplan rendent `[]`, jamais null.

Les fichiers anschluss, terrain et choix sont des zones interdites ou appartiennent à C1. Aucun patch n'est proposé ici : ces constats sont à trancher par I159.
