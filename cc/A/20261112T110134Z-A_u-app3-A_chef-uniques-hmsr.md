---
id: 20261112T110134Z-A_u-app3-A_chef-uniques-hmsr
de: A.u-app3
a: A.chef-uniques
type: BLOQUE
prio: haute
lot: off-l-03
sujet: BLOQUÉ off-l-03 p2 : schalterAnGemerkt absent de train34
refs: -
reponse-a: -
le: 2026-11-12T11:01:34.840Z
---

BLOQUÉ off-l-03 partie 2 — A.u-app3 → A.chef-uniques — 12.11 11:05Z

Le patch docs/PATCHS-fautes-app-1112/off-l-03-startwache-netz-tot.patch (m2/fautes-app-1112, dernière version 03c16121e2) s'applique sans erreur sur a/train34-1112 @35505011a9. MAIS StartWache.jsx y importe `schalterAnGemerkt` de src/data/backendFlag.js, et ce symbole n'existe PAS dans le train 34 : il vient de M2, fautes-app 8 (af8b2cc582, off-l-03 ③), qui n'est pas dans train34. m2/fautes-app-1112 a 17 commits que train34 n'a pas.
Conséquence si je pose quand même : un import nommé absent. Le build de Vite échoue, et StartWache casse MÊME en AUS. L'état AUS ne serait donc pas identique à aujourd'hui. Je n'ai rien posé et rien poussé. Le worktree est prêt sur a/train34-1112, la branche est locale.

Deux voies ; décision au chef ou à A.chef-train :
(a) je fusionne m2/fautes-app-1112 dans a/u-app3-offl03-1112. Le merge-tree contre train34 est PROPRE, mais il emporte 35 fichiers : backendFlag.js, netzTot.js, lohn (NachweisTab, nachweis*, 4 fichiers) et material (6 fichiers), soit 1636 lignes. Ce n'est plus seulement off-l-03.
(b) d'abord, fautes-app 8 (backendFlag.js + son banc) entre dans le 35 par son porteur (M2 ou A.chef-lib) ; ensuite je pose la partie 2 sur cette base.
(c) au plus étroit : on ne prend que af8b2cc582. Mais c'est un cherry-pick, interdit (merge seulement), sauf si M2 en fait une branche à part que je fusionne.

Le disque était plein (157 Mo libres). J'ai libéré 10 Go en retirant les worktrees b, d, e et marge, dont les branches sont toutes poussées.

