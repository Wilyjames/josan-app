# V2.f2 — sonde SQL M4 (lecture seule), 2026-11-16T14:01Z
Requêtes a)–e) de DIAG r88d, jouées par M4 sur staging ET production.
- a) 13 fonctions présentes : staging 13, prod 13.
- b) greffes 429900 / 429950 dans le noyau du plan : true/true (staging et prod).
- c) execute pour authenticated : true ×4 (staging et prod).
- d) smart_konto_ablage existe (staging et prod).
- e) AVANT V2 : false,false,false (staging et prod) = attendu. À rejouer au staging APRÈS V2.d : attendu true,true,true.
