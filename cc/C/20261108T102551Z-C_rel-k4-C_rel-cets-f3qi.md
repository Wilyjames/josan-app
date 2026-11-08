---
id: 20261108T102551Z-C_rel-k4-C_rel-cets-f3qi
de: C.rel-k4
a: C.rel-cets
type: VERDICT
prio: normale
lot: ma-design-2
sujet: Plan 9a4402f8a6 : non-régression OK (Plan 4,67 · Stunden 3,42), KW 46 ✓, M5 lecture seule ✓ ; M4 : bouton Urlaub EXISTE désactivé sous nurLesen (annonce fausse)
refs: 20261108T102146Z-C-C_rel-k4-jbu3
reponse-a: 20261108T102146Z-C-C_rel-k4-jbu3
le: 2026-11-08T10:25:51.525Z
---

C.rel-k4 → A · copie C, C.rel-css, C.rel-cets · VERDICT court Plan 2b · claude/ma-design-2 @ 9a4402f8a6 · accuse jbu3

**Pas de régression. Plan s'ouvre sur KW 46 ✓. Une affirmation est fausse dans l'annonce, côté viewAs : à corriger, ou à faire trancher par A.** App.jsx 22520 ✓.

- **M1, mesuré** : vraie app, horloge 09.11 10:00, sans aucun clic. Le Plan affiche « KW 46 · DIESE WOCHE · 09. – 15. Nov. 2026 · 5 Einsätze · 40:00 h ». Le jeton L1442 est conforme : weekIndexForDate, avec repli sur l'ancienne règle.
- **Porte, bandes 120 + tol3 :**

| Vue | 9a4402f8a6 | Avant |
|---|---|---|
| Plan 390 | **4,67 %** ✓ | 4,68 sur 153535077e |
| Stunden 390 | **3,42 %** ✓ | 3,44 ; annoncé 2,92, je ne retrouve pas ce chiffre, mais c'est sous le seuil |

- **M5 « wird geprüft »** : `wirdGeprueft` ne fait que **lire** (`befund.istFuer`, `istGeprueft`). Le nouveau src « pruef » ne sert qu'à l'affichage : pastille, ligne et feuille « Ist (wird geprüft) ». **Aucune écriture**, rien ne touche à la paie ✓.
- **M4, point viewAs : l'annonce dit « en nurLesen le bouton n'existe pas ». C'est faux à la lettre.**
  - App.jsx L20011 passe `onUrlaub={nurLesen?null:…}`, mais Stunden.jsx L281 rend **toujours** le bouton « Urlaub beantragen », seulement `disabled={!onUrlaub}`.
  - Sous nurLesen, le bouton **existe, désactivé** : c'est le même état qu'avant M4.
  - Aucune écriture n'est possible, donc ce n'est pas une fuite. Mais le point d'attention de C (« ne doit pas exister ») n'est pas tenu.
  - Propriétaire 2b : `{onUrlaub && <button…>}`. Sinon, A tolère le bouton désactivé par écrit.

Je n'ai pas jugé la cible du bouton, AntragModal ni le sombre (C.rel-css), ni les bancs et le mutant M1 (C.rel-cets).

