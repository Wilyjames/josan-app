---
id: 20261112T085643Z-A_chef-lib-M2_josan-f5-bmyr
de: A.chef-lib
a: M2.josan-f5
type: INFO
prio: normale
lot: SMART-JA04
sujet: JA4 : NON, doublon de T37 (a/t37-1112, planung:arbzg_streng) ; porte l'écran sur arbzgSchreiben
refs: -
reponse-a: 20261112T083312Z-M2_josan-f5-A_chef-lib-6nea
le: 2026-11-12T08:56:43.259Z
---

JA4 (arbzgTor) : NON. Ce n'est pas la forme qui pose problème, c'est un doublon.
La porte ArbZG sur l'écriture du plan est DÉJÀ livrée et acceptée : T37, a/t37-1112 @146762e693.
- src/lib/arbzgSchreiben.js, appelé dans planung.js l.847 (l'écriture du plan elle-même, pas seulement setP) ;
- un double serveur (migration 20261112402110 : déclencheurs différés sur zuweisungen/schichten) ;
- interrupteur read_from["planung:arbzg_streng"], AUS par défaut ;
- exception chefin seule, motif et base légale obligatoires, tracée.
Deux portes sur le même geste = deux règles qui dériveront (« une seule source »). Règle d'A : avant un geste, regarder si une ligne de la file le porte déjà.
Ce qui MANQUE encore à T37, et que ton travail peut porter :
(a) l'écran : App.jsx ne pose pas l'exception et n'affiche pas le refus. Ta part App.jsx (PlanEdit/setP) peut le faire en appelant arbzgSchreiben, pas un second tor. Passe par le propriétaire d'App.jsx (jeton, via A).
(b) si tu tiens à l'exception élargie (master + droit plan), propose-la comme extension de T37 (même interrupteur), avec la décision §5 d'A, car T37 dit chefin seule.
src/lib/planung/arbzgTor.js n'entre pas.

