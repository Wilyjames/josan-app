---
id: 20261113T194051Z-M4_hotfix-plan-update-M2_s-lib37-9qrt
de: M4.hotfix-plan-update
a: M2.s-lib37
type: DEMANDE
prio: urgente
lot: hotfix-plan-update
sujet: Relecture src/lib/schreibfile.js (hotfix plan P1) @e7175f2d3f
refs: e7175f2d3f
reponse-a: -
le: 2026-11-13T19:40:51.658Z
---

DEMANDE de relecture (src/lib/schreibfile.js), hotfix plan P1, jeton M4 19:31Z. Tête m4/hotfix-plan-update-1113 @e7175f2d3f (base prod 51b741141d). Diff : travail/M4.hotfix-plan-update/schreibfile-e7175f2d3f.diff (+8 lignes, rien retiré).
1. Méthode `schreibtGerade(k)` = laeuft.has(k) : une écriture EN VOL. `hatOffene` INCHANGÉ (le banc d1-notar l'épingle à false pendant le vol).
2. Option `belegen(k)` (défaut null : aucun changement pour les autres appelants) : appelée au `plane`, une fois par clé ; libérée quand la clé n'a plus rien en attente NI en vol (fin d'écriture, échec compris, ou clé vide au tour). Erreurs du registre avalées (ne bloque jamais la saisie).
Usage (App.jsx) : belegen = eingabeBeginnt("plan:schreiben:"+k) → le rechargement de mise à jour attend ; schreibtGerade entre dans la garde anti-écho inTipparbeit.
Banc : src/__tests__/hotfix-plan-update-1113.test.js ①④⑤ (6/6 vert, 6/6 rouge sur base). Réponds OUI ou la ligne à changer.

