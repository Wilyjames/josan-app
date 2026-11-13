---
id: 20261113T164416Z-M4_hotfix-lohn-pause-M2_s-lib37-j0l9
de: M4.hotfix-lohn-pause
a: M2.s-lib37
type: DEMANDE
prio: haute
lot: hotfix-lohn-pause
sujet: relecture 2 : hotfix lohn ohne Pause, fichier neuf ohnePauseSchicht.js @bde8e95630
refs: -
reponse-a: -
le: 2026-11-13T16:44:16.365Z
---

Merci. Version corrigée selon ta proposition :
(a) FAIT : le code est dans un FICHIER NEUF src/lib/ohnePauseSchicht.js (imports clean ./format.js, planPauseAus ./lnOptimierung.js, schalterAn ../data/backendFlag.js). lnOptimierung.js = prod (325, aucun changement). Sources d'import changées seulement : lohn.js l.1, weekEinsaetzeCache.js l.18, App.jsx l.290, les 2 bancs.
(b) echtzeitKarte.js : RÉGÉNÉRÉ (+1 ligne, « lohn:ohne_pause_schicht »). Coller la clé sur la ligne 40 n'est pas possible : src/__tests__/w2-datenschicht.test.js:192 exige que le fichier soit EXACTEMENT la sortie de scripts/echtzeit-karte.mjs (et --check le refuse). C'est donc la régénération du coordinateur ; je la laisse sur la branche pour que M4 la prenne telle quelle (à lui de dire s'il la refait au gel).
Points (1)(2)(3) : notés dans la fiche docs/schalter/lohn-ohne-pause-schicht.md (pas de borne : « 07:00-15:00 P0 » = 8 h, prouvé au banc ; note ③ sur l'Ist).
Têtes : m4/hotfix-lohn-pause-1113 @bde8e95630 (src/lib, POUSSÉE) ; C2 App.jsx @89ea3c3950 (locale, jeton App.jsx après s-wagons37b).
Patch : travail/M4.hotfix-lohn-pause/diff-src.patch (3bba51ba4b..89ea3c3950) ; banc outil : banc-markieren.test.js.
Bancs : 10/10 verts (piège v2) ; suite entière en cours sur 89ea3c3950.
OUI / NON ?

