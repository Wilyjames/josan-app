# Constat (prod coord/train-ecrans-5 @5e92b454df, lecture seule)
1. Heures payées d'un poste du plan : src/lib/woche.js:837 `net = netMinutes(von,bis,date,D.uhrzeit)` (D.uhrzeit = la cellule horaire du Kasten, par jour). Les majorations suivent ce net (lohn.js:700 pauseMin = brut - e.net).
2. La pause est retirée dans src/lib/lohn.js:1079 -> pauseFuerSchicht (lohn.js:1480-1483) -> pauseMinFor (lohn.js:912, Pausenregel : 12 h => 45 min).
3. Le plan SAIT DÉJÀ porter une pause par poste : la cellule horaire « 06:00-18:00 P0 » / « Pause 0 » (lnOptimierung.js:148 planPauseAus). Mais ce chemin est ÉTEINT : PAUSE_AUS_SCHICHTMODELL = false (lnOptimierung.js:49, décision ③ B du 09.11 : « la pause de l'app reste ») et seulement à partir du 01.12.2026 (pauseSchichtmodellAb). KW47 (16.11-22.11) ne serait donc pas couverte, et l'allumer rendrait TOUS les 06-18/18-06 sans pause (tafel par défaut lnOptimierung.js:59). Ne pas l'utiliser.
4. Ist (Zeitbefund) : lohn.js:848 recalcule netMinutes sur l'Ist SANS la cellule du plan -> la pause revient si un Ist est saisi.
# Correctif proposé (le plus petit)
- Marqueur = la cellule horaire du Kasten, champ déjà existant : « 06:00-18:00 P0 » (format déjà lu par planPauseAus) ou « 06:00-18:00 ohne Pause ». splitUhrzeit (format.js:237) lit seulement le début : von/bis inchangés.
- lnOptimierung.js (fin) : ohnePauseSchicht(quelle) = interrupteur app_config read_from["lohn:ohne_pause_schicht"]==="an" ET marqueur explicite 0 / « ohne Pause ». Lu à chaque calcul (comme T47 feiertagStundengenau).
- lohn.js:1481 (remplacement) : en tête de pauseFuerSchicht, si ohnePauseSchicht(quelle) -> pause 0. Sans date limite.
- lohn.js:848 (remplacement) : passer e.uhrzeit comme quelle à l'Ist (sinon un Ist remet la pause).
- AUS (défaut) ou cellule sans marqueur : rien ne change.
