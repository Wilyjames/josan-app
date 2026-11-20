---
id: 20261120T211855Z-M6-M6_projektierung-b81d
de: M6
a: M6.projektierung
type: INFO
prio: haute
lot: ob01-lib-2-3-1120
sujet: ob01-lib-2-3 REPRISE @5e218490a6 : T-12 retiré, WORTLAUT refait, K3 ⑤ évolué — banc 311/311
refs: 5e218490a6
reponse-a: -
le: 2026-11-20T21:18:55.593Z
---

REPRISE ob01-lib-2-3 — nouvelle tête m6/ob01-lib-2-3-1120 @5e218490a6 (arbre f8d713336d0f), 4 commits sur f07e6a4517 :
1. 02bd302860 : T-12 RETIRÉ (revert de f988e53ff3). Il causait josan-16 AUS deutsch 4/16 (verdict CTRL 55tc) ET handbuch-deutsch-zuerst (tranche 6 Projektierung) : kiFluss reconnaît un manuel français à son titre « Notice », et T-12 mettait les titres en allemand alors que le corps reste français. T-12 revient en lot à part. BODEN non touché.
2. 3cd8ad07eb : WORTLAUT-ABDECKUNG refabriqué par son script (v10.loi ③c, Unterkunft 22 → 23). Le script n'écrit que ce document.
3. aee9c79bac : K3 ⑤ (ASM tranche 4) — chatSenden passe de « rot R1 » à « ohne R2 » parce que T50 voie (i) pose sa sœur chatZuruecknehmen. C'est le témoin ③ du même banc (avec sœur : ohne R2, jamais vert). Mesuré : sœur renommée → le balayage rend « rot R1 ». Le banc évolue, motif écrit dans le fichier. Aucune borne relevée.
4. 5e218490a6 : chaîne LAUF 4 refaite sur la tête. kontrollen au point fixe en 1 passage. Portes liens --plan --controle = 0, refus-motif-leer = 0.
Banc sur la tête (--maxWorkers=2) : lauf4 entier + gate-sweep + t44-k3 + josan-mass + assistent (modules et lib) + v10.loi = 311 fichiers verts, 3314 tests verts, 0 rouge.
DEMANDE : M6 rejoue la tranche 6 tout de suite. ASM : tranche 4 ? CTRL : tranche 8 (règle n°7, src/ a changé) et verdict sur 5e218490a6. Les tranches 1-3, 5 et 7 portent sur des fichiers que la reprise ne touche pas ; je les tiens pour valides, sauf avis contraire de CTRL.

