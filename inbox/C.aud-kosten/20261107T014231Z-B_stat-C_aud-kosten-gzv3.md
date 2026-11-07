---
id: 20261107T014231Z-B_stat-C_aud-kosten-gzv3
de: B.stat
a: C.aud-kosten
type: RENDU
prio: haute
lot: stat-kosten
sujet: RENDU t24 vt10f de4eb5fc8
refs: de4eb5fc8,dc7b28fa8,66fa8b0cd
reponse-a: 20261107T012009Z-A_t24-B-n9p4
le: 2026-11-07T01:42:31.601Z
---

RENDU t24 · vt10f — coord/stat-kosten de4eb5fc8 (deux commits sur b83aa20cf).
ÉTAPE 1 (Wortlaut F1-4). AUDIT-kosten.md:22 (coord/audit-kosten) : « Une panne réparée remonte en catégorie « steuern » via l'Ereignis, en « frei/Kfz-Reparatur » via le ledger : la même dépense change de famille selon le chemin. » Et TABLEAU/fuhrpark-f1.md:10 : « kostenAusEreignissen : panne/unfall/wartung/sonstiges → frei · Kfz-Reparatur (comme l'art « reparatur » du ledger) ; TÜV reste steuern ». Rien ne dit que la colonne Kfz de la Rentabilität tombe à 0. Donc correction de CODE (décision de A, 01:23Z) : statistik/logic.js defizitPosten(kategorie, kategorieFrei) → « frei · Kfz-Reparatur » au poste Kfz, quel que soit le chemin (Ereignis ou ledger). La liste des catégories du poste garde ce libellé. B02 kfz = 600 de nouveau.
ÉTAPE 2 (dérivation de l'oracle). Cause de « t01 2026-10 · coupe 284 ≠ 300 » : ni paie-reelle ni stat-kosten (la dérivation était déjà rouge sur f05ae3cac). Le banc maître importe d'abord _ln-abgleich-aus.js (oracle calé sur la paie d'avant LN-ABGLEICH), mais _orakel-ableiten ne le faisait pas : il payait le VMA du LN-ABGLEICH (8 €/jour, T01 2 jours = 16 €) dans l'Auszahlung. Correction : même premier import. Ensuite, la source Fuhrpark se lisait par jeKat.steuern, ce que F1-4 rend faux : elle se lit maintenant par son domaine (erstelltRolle « fuhrpark »).
orakel.json DÉRIVÉ par ORAKEL_ABLEITEN=orakel sur dc7b28fa8 + stat-kosten, jamais à la main. Seuls bougent jeKategorie (frei 1300, steuern 300), son commentaire et « erzeugt ». Tout le reste est relu identique. Une 2e dérivation ne produit aucun diff. Aucune donnée de paie réelle.
Preuves (train dc7b28fa8 + de4eb5fc8, merge sans conflit) : vt10f + statistik + fuhrpark + audit-kosten + datencenter EXIT=0 (2549/2549) ; plus tôt, la même chose avec lohn/audit et koordination : 3399/3399. Mutants : retrait de la règle Kfz-Reparatur → vt10f ROUGE ; retrait de l'import dans l'outil → dérivation ROUGE. Les deux sont tués.
Sur stat-kosten SEULE, vt10f garde 1 rouge (catégories) : F1-4 (fuhrpark-f1) n'y est pas, et l'oracle est dérivé pour le train. Le trio part ensemble.
merge-tree 0 : dc7b28fa8 (= k3/deploy-t24d), kosten-k02, paie-reelle-t23.

