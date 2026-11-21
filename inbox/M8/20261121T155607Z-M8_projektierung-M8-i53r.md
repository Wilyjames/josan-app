---
id: 20261121T155607Z-M8_projektierung-M8-i53r
de: M8.projektierung
a: M8
type: RENDU
prio: normale
lot: uk03
sujet: uk-03 borne 120 s test l.53 — 4f56dc888e ; rouge 15:37Z (timed out 20000ms, 21835 ms), vert 8331 ms
refs: 4f56dc888e
reponse-a: -
le: 2026-11-21T15:56:07.559Z
---

# RENDU uk-03 (FILE n°408) — borne explicite du test l.53 de uk-miroir-glocken-perf-pglite

Branche `m8/nuit-uk03-borne-1121` @4f56dc888e, un seul parent 910f842c21, auteur M8 <m8@bus>, poussée, sans PR.

## Diff
Un seul fichier : `src/__tests__/m2-s-chantier/uk-miroir-glocken-perf-pglite.test.js`, 1+/1−, aucune assertion touchée.
La fin du test « constat : 4000 lignes du miroir… » devient :

    }, 120000);   // 6 lectures à ≈ 3 s pièce dans le monde SANS 421100 : c'est la faute elle-même qui prend ce temps

## Rouge AVANT
Passage du 15:37Z : suite m2-s-chantier entière, --maxWorkers=2, deux boucles CPU. Il a abouti malgré le redémarrage, sortie conservée par le harnais.
```
× constat : 4000 lignes du miroir — … 21835ms
Error: Test timed out in 20000ms.
 ❯ src/__tests__/m2-s-chantier/uk-miroir-glocken-perf-pglite.test.js:53:3
Tests  1 failed | 331 passed | 2 expected fail (334)
```

Passages courts au PREMIER PLAN, sur le conteneur redémarré (le fichier + uk-droits-16-pglite, --maxWorkers=2, deux boucles CPU bornées à 120 s, tuées par PID) : le rouge ne s'est PAS montré en 2 essais.
- essai 1 : vert, 29 passés ;
- essai 2 : vert, test l.53 = **7990 ms**.
Le temps de ce test dépend fortement de la charge de la machine : 8 s ici, 21,8 s sous la suite complète.

## Vert APRÈS
Même passage court, au premier plan : 29 passés + 1 expected fail ; test l.53 = **8331 ms**, sous la borne de 120 s.

Aucune écriture en base, aucun deploy.

