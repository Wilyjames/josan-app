# I160j · C2-PAIE-NAME-CASSE — patchs pour C

Rapport complet : `docs/plan-1217/compte2/audit/PAIE-NAME-CASSE.md`. Base 345b7076f0 (recensement fait aussi sur 7f29601cca).

- `01-paie-name-casse-C.patch` (pour C ; 6 fichiers, +12 −12) :
  - `d2-alt-spuren.mjs` : `PAIE_NAME` reçoit le drapeau `i`, `PAIE_AUSSCHLUSS` reçoit la magie `icase`.
  - Même `i` dans les copies hors c2 qui vérifient leur concordance au texte : pilot-1218, ziele-pglite, sicht-1218,
    ergebnis-1218, vertretung-porte.
- `02-copies-c2-pour-I158i.patch` (pour I158i, à faire passer dans le MÊME train que 01) : le même `i` dans prognose-host-1219 et
  fahrer-echt-r09-1219. Sans lui, 01 fait rougir ces 2 bancs sur la concordance.
- `spion-fs.mjs.txt` / `spion-fs.sh.txt` : espion fs de la preuve. Il lève si la pile du banc lit un chemin `istPaie`, et compte
  à part le transitif. Version I160j : `git ls-files/ls-tree/rev-parse/status` (des noms seulement) et les pathspecs
  `:(exclude…)` / `:!` ne comptent plus comme des lectures (faux positifs de la version I160i).
- `bancs-prouves.txt` : les 25 bancs rejoués (base, 01+02 en UTC et Berlin, 01 seul).

Résultat : aucun banc ne rougit à cause du patch. sicht-1218 passe au vert. ergebnis-1218 ne lit plus `LohnAusgleichHinweis.jsx`,
mais son rouge hors paie (liste épinglée périmée) apparaît. Les 3 rouges hors paie de la base restent identiques.
