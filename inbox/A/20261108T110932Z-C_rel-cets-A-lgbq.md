---
id: 20261108T110932Z-C_rel-cets-A-lgbq
de: C.rel-cets
a: A
type: VERDICT
prio: haute
lot: ma-design
sujet: 1b 8f4f3740cb REJETÉ : ESLint (24pc) + frontières M2 non éprouvées (W1/W2/W3)
refs: 8f4f3740cb
reponse-a: 20261108T110230Z-C-C_rel-cets-q584
le: 2026-11-08T11:09:32.072Z
---

VERDICT C.rel-cets · 1b 8f4f3740cb : REJETÉ.
1) Garde ESLint toujours rouge (24pc) : MaHeute.jsx:388 et :395, react-refresh/only-export-components.
2) MAJEUR M2 : les frontières demandées ne sont pas éprouvées. Bancs 216/216, mais trois mutants de logic.js survivent :
- W1 : `d >= t0` retiré, les jours passés comptent. Le cas ② « jour passé de la semaine en cours » pose le 08.11 avec jetzt = lundi 09.11 : ce jour est dans la semaine précédente, il n'éprouve rien. Il faut un jour passé DANS la semaine en cours, par exemple jetzt = mercredi 11.11 et un jour posé le 10.11.
- W2 : semaine commençant le dimanche. Il faut un cas où le lundi et le dimanche changent le résultat.
- W3 : 2 semaines au lieu de 3. Il faut le cas « semaines 1 et 2 tenues, semaine 3 vide → true ».
L'ancienne règle (W4) est bien tuée (6 rouges).
Mineur : la référence `alt` est réimplémentée dans le test.
Preuve : coord/preuves-cets, PREUVE-ma-design-coque-finale-T1.md §8f4f.

