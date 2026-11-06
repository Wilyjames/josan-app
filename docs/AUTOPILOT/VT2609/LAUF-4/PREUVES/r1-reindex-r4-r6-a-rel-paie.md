# Preuve A.rel-paie : r1-reindex @ 52648de7f — R6 (696830e24, storage.js dreiWege) + R4 (52648de7f, ladeplan.js), 06.11.2026

Verdict : ACCEPTÉ pour CES DEUX COMMITS seulement. Le reste de coord/r1-reindex (ZF-06, garde 137500) n'est pas couvert : refus de C.aud-zeit maintenu.

- Bancs r6-offline-rejeu-mischt-ist + r4-paie-cas-de-saisie : tête EXIT=0 (11/11) ; avec storage.js et ladeplan.js de 3db0f0162 : EXIT=1 (4 rouges). Rouge sur la base, vert sur la tête.
- Mutants : R4 sans dédoublonnage dans ordneNachIndex → EXIT=1 ; R6 atome sans conflit tracé → EXIT=1. Les 2 sont tués.
- Mineur (non bloquant) : `zeitAtom` vaut pour TOUT objet portant von/bis, pas seulement les pointages : factures (rechnreg von/bis), Zuschläge (von/bis), contrats Unterkunft.
  Deux éditions de champs DIFFÉRENTS des deux côtés ne se fusionnent plus : une seule gagne (meinsGewinnt), l'autre est TRACÉE en conflit.
  Ce n'est pas une perte silencieuse, et c'est plus sûr pour une plage ; à garder en tête si un objet von/bis porte un jour une sous-liste de lignes.
- Bancs pglite du rejeu : je ne les ai pas rejoués (dreiWege est du code client). Le chiffre est attendu de B.r1 ; s'il revient rouge, ce verdict tombe.
