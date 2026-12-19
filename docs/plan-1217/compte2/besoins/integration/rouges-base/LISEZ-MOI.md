# rouges-base (#26) — 2 commits non posés : conflit avec un banc de zone interdite

Les commits `7e1546c436` (C2-ROUGES-BASE (e) : cibles 2.75rem de C2-ZUGANG / C2-LANGSAM derrière la clé AUS `concept:v2_zugang_1219`)
et `21d98087b7` (fichenIndex régénéré, fiche concept-v2-zugang-1219) sont ici sous forme de patch. Ils ont été résolus en union
(I138b, 19.12) sur la tête n @8eb5d3e2ae :
- Teile.jsx et V2LageVoll.jsx : l'import de `zugang.js` est ajouté dans la ligne d'import de n, sans ligne de plus ;
- schalterManifest et fichenIndex : régénérés par leurs scripts.

**Pourquoi ils ne sont pas posés** : dans n, C1 a recalé `src/modules/v2/ansicht/warum/__tests__/warum-dossier-aus-1218.test.jsx`
(zone interdite v2/ansicht/warum). Ce banc EXIGE les deux règles F17 (`min-height:2.75rem`) sans clé, exactement une fois
(`ohneF17`). Le patch les met derrière la clé : sur n, le banc passe de 4/4 à 1/4 (« règle F17 : expected 0 to be 1 »).

**Décision C1**, au choix :
- (a) garder les règles sans clé, comme n aujourd'hui : rien à poser ;
- (b) poser ces patchs ET retirer `ohneF17` du banc warum-dossier-aus-1218 (zone C1), pour revenir au relevé d'avant F17.

Bancs du patch (sur la tête n @8eb5d3e2ae, UTC = Berlin) : zugang-1219 7/7, langsam-daumen-chromium 9/9. Les autres sont identiques à n :
c2-zugang-chromium 15/19, lot6-konvergenz 9/10, pilot-173 15/17. Aucun chemin de paie.
