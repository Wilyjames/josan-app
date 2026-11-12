# SIM5 · S4 — où se lisent les 56 oracles à l'écran, et sous quel compte

Dressé le 21.10.2026 par la ligne S4, **depuis le contrat lui-même** :
chaque oracle de `paket/02-SOLL-144-ETAPES.json#numeric_oracles` porte ses
`source_steps`, et chaque étape porte ses `actors` et son chemin de menu.
Ce n'est donc pas une supposition de ma part : c'est ce que le contrat dit.

## Le constat qui compte pour la coordination

**La ligne S4 porte les 56 oracles, mais ses deux comptes (`p-rolle-fuhrpark`,
`p-rolle-material`) ne donnent accès qu'à 3 d'entre eux.** Les 53 autres se
lisent sous des profils qui appartiennent à d'autres lignes. S4 ne peut donc
pas fermer seule la relecture à l'écran des 56 : soit les lignes propriétaires
les relèvent sur leurs propres écrans, soit la coordination redistribue les
comptes. Je ne prends évidemment aucun compte qui n'est pas le mien.

| Ligne propriétaire | Oracles | Lesquels |
|---|---:|---|
| S1 | 1 | PSA-STOCK-DELIVERED |
| S2 | 22 | SHIFT-GROSS-M01, SHIFT-GROSS-M02, SHIFT-GROSS-M03, SHIFT-GROSS-M04, SHIFT-GROSS-M05, UP-M03, BUERO-M05, PAID-MINUTES, GROSS-ALL, MONTH-GROSS-M01, MONTH-GROSS-M02, MONTH-GROSS-M03, MONTH-GROSS-M04, MONTH-GROSS-M05, FINAL-MONTH-GROSS-M05, FINAL-GROSS-ALL, FINAL-PAID-MINUTES, ADVANCE-REMAINDER, ADVANCE-AFTER-STORNO, AZK-CLOSING, RATE-AFTER, NIGHT-NET |
| S3 | 30 | OTHER-COSTS, WAGES-A, COST-A, REVENUE-A, RESULT-A, WAGES-B, COST-B, REVENUE-B, RESULT-B, WAGES-C, COST-C, REVENUE-C, RESULT-C, PROJECT-COST, PROJECT-REVENUE, PROJECT-RESULT, COMPANY-COST, COMPANY-RESULT, C-EXTRA-REVENUE, C-EXTRA-COST, C-FINAL-COST, C-FINAL-REVENUE, C-FINAL-RESULT, COMPANY-FINAL-COST, COMPANY-FINAL-REVENUE, COMPANY-FINAL-RESULT, C-PROFIT-DELTA, FUEL-PROPOSAL, FUEL-BALANCE, PSA-COST |
| S4 (moi) | 3 | MATERIAL-STOCK-ISSUED, MATERIAL-STOCK-PARTIAL, MATERIAL-STOCK-RETURNED |

### Comment j'ai attribué les lignes, et ce que vaut cette attribution

Les colonnes « acteurs » et « étapes » sont **tirées telles quelles du contrat**
et ne se discutent pas. La colonne « ligne propriétaire », elle, est **ma
déduction** : j'ai rapproché l'acteur du contrat (`Lohnbuchhaltung`,
`Statistiker`, `Kraftstoff`, `Verwaltung`…) du tableau des comptes de
`PERIMETRES-SIM5.md`. Deux réserves honnêtes :

- Plusieurs oracles ont **plusieurs acteurs** et peuvent se lire sur plus d'un
  écran ; j'ai retenu un seul propriétaire par oracle, le plus spécifique.
  `PSA-COST` (acteurs « Services concernés puis Statistiker / Verwaltung ») est
  ainsi compté en S3, mais `Verwaltung` (S1) le voit sans doute aussi.
- `FUEL-PROPOSAL` et `FUEL-BALANCE` portent l'acteur **`Kraftstoff`**, compte de
  S3 — et non `Fuhrpark`, qui est le mien. Le carburant a beau toucher au
  Fuhrpark, le contrat ne me le donne pas : je ne me l'attribue donc pas.

Si la coordination corrige une de ces attributions, le chiffre « 3 pour moi »
bouge un peu — mais pas l'ordre de grandeur, ni le constat.

## Ce que je peux relever moi-même, dès que le monde existe

| Oracle | Checkpoint | Soll | Unité | Acteurs du contrat | Étapes |
|---|---|---:|---|---|---|
| `MATERIAL-STOCK-ISSUED` | VARIANTS | 3 | pièces | Materialwirtschaft / Destinataire A / Mitarbeiter destinataire B / Mitarbeiter / Responsable matériel | S069 S070 S071 |
| `MATERIAL-STOCK-PARTIAL` | VARIANTS | 5 | pièces | Mitarbeiter / Responsable matériel | S071 |
| `MATERIAL-STOCK-RETURNED` | VARIANTS | 10 | pièces | Mitarbeiter / Responsable matériel / Responsables de A B et C | S071 S139 |

## Les 53 autres, par ligne propriétaire

### S1

| Oracle | Checkpoint | Soll | Unité | Acteurs du contrat | Étapes |
|---|---|---:|---|---|---|
| `PSA-STOCK-DELIVERED` | VARIANTS | 15 | pièces | Verwaltung | S020 |

### S2

| Oracle | Checkpoint | Soll | Unité | Acteurs du contrat | Étapes |
|---|---|---:|---|---|---|
| `SHIFT-GROSS-M01` | BASE | 17600 | centimes EUR | Lohnbuchhaltung / Bureau habilité / Mitarbeiter pour proposition / Geschäftsführung / Teamleiter / Administrator / Lohn (automatisch) | S008 S080 S082 S126 S127 S130 |
| `SHIFT-GROSS-M02` | BASE | 15200 | centimes EUR | Lohnbuchhaltung / Bureau habilité / Mitarbeiter pour proposition / Geschäftsführung / Teamleiter / Administrator / Lohn (automatisch) | S008 S080 S082 S126 S127 S130 |
| `SHIFT-GROSS-M03` | BASE | 16800 | centimes EUR | Lohnbuchhaltung / Bureau habilité / Mitarbeiter pour proposition / Geschäftsführung / Teamleiter / Administrator / Lohn (automatisch) | S008 S080 S082 S126 S127 S130 |
| `SHIFT-GROSS-M04` | BASE | 14400 | centimes EUR | Lohnbuchhaltung / Bureau habilité / Mitarbeiter pour proposition / Geschäftsführung / Teamleiter / Administrator / Lohn (automatisch) | S008 S080 S082 S126 S127 S130 |
| `SHIFT-GROSS-M05` | BASE | 18400 | centimes EUR | Lohnbuchhaltung / Bureau habilité / Mitarbeiter pour proposition / Geschäftsführung / Teamleiter / Administrator / Lohn (automatisch) | S008 S080 S082 S126 S127 S130 |
| `UP-M03` | BASE | 7600 | centimes EUR | Verwaltung / Mitarbeiter / Lohnbuchhaltung / Lohn (automatisch) | S017 S018 S126 S127 |
| `BUERO-M05` | BASE | 8000 | centimes EUR | Lohnbuchhaltung / Lohn (automatisch) | S128 S126 S130 |
| `PAID-MINUTES` | BASE | 2880 | minutes | Lohnbuchhaltung / Lohn (automatisch) | S126 S127 S130 |
| `GROSS-ALL` | BASE | 98000 | centimes EUR | Lohnbuchhaltung / Lohn (automatisch) | S126 S127 S130 |
| `MONTH-GROSS-M01` | BASE | 17600 | centimes EUR | Lohnbuchhaltung / Lohn (automatisch) | S126 S127 S130 S131 |
| `MONTH-GROSS-M02` | BASE | 15200 | centimes EUR | Lohnbuchhaltung / Lohn (automatisch) | S126 S127 S130 S131 |
| `MONTH-GROSS-M03` | BASE | 24400 | centimes EUR | Lohnbuchhaltung / Lohn (automatisch) | S126 S127 S130 S131 |
| `MONTH-GROSS-M04` | BASE | 14400 | centimes EUR | Lohnbuchhaltung / Lohn (automatisch) | S126 S127 S130 S131 |
| `MONTH-GROSS-M05` | BASE | 26400 | centimes EUR | Lohnbuchhaltung / Lohn (automatisch) | S126 S127 S130 S131 |
| `FINAL-MONTH-GROSS-M05` | C-EXTENSION | 31000 | centimes EUR | Lohnbuchhaltung / Lohn (automatisch) | S126 S127 S130 |
| `FINAL-GROSS-ALL` | C-EXTENSION | 102600 | centimes EUR | Lohnbuchhaltung / Lohn (automatisch) | S126 S127 S130 |
| `FINAL-PAID-MINUTES` | C-EXTENSION | 3000 | minutes | Lohnbuchhaltung / Lohn (automatisch) | S126 S127 S130 |
| `ADVANCE-REMAINDER` | VARIANTS | 2500 | centimes EUR | Mitarbeiter / Geschäftsführung/Teamleiter / Lohnbuchhaltung / Lohn (automatisch) | S049 S129 |
| `ADVANCE-AFTER-STORNO` | VARIANTS | 4000 | centimes EUR | Lohn (automatisch) | S129 |
| `AZK-CLOSING` | VARIANTS | 360 | minutes | Lohn (automatisch) | S127 |
| `RATE-AFTER` | VARIANTS | 19200 | centimes EUR | Lohnbuchhaltung | S008 S126 |
| `NIGHT-NET` | VARIANTS | 450 | minutes | Bureau habilité / Mitarbeiter pour proposition / Lohnbuchhaltung / Geschäftsführung / Teamleiter / Administrator | S080 S082 |

### S3

| Oracle | Checkpoint | Soll | Unité | Acteurs du contrat | Étapes |
|---|---|---:|---|---|---|
| `OTHER-COSTS` | BASE | 60000 | centimes EUR | Verwaltung / Statistiker / Services concernés puis Statistiker | S121 S122 S123 S124 S125 |
| `WAGES-A` | BASE | 32800 | centimes EUR | Services concernés puis Statistiker / Statistiker / Wochen-Übersicht, Wochenbilanz, Cockpit et Monat & Statistik | S124 S125 S136 |
| `COST-A` | BASE | 48800 | centimes EUR | Statistiker / Services concernés puis Statistiker | S123 S124 S125 |
| `REVENUE-A` | BASE | 72000 | centimes EUR | Projektmanager / Profil autorisé / LN-Management / Statistiker | S024 S094 S095 S125 |
| `RESULT-A` | BASE | 23200 | centimes EUR | Statistiker / Wochen-Übersicht, Wochenbilanz, Cockpit et Monat & Statistik / Tous les collègues autour de A B et C | S125 S136 S144 |
| `WAGES-B` | BASE | 38800 | centimes EUR | Services concernés puis Statistiker / Statistiker / Wochen-Übersicht, Wochenbilanz, Cockpit et Monat & Statistik | S124 S125 S136 |
| `COST-B` | BASE | 67800 | centimes EUR | Statistiker / Services concernés puis Statistiker | S123 S124 S125 |
| `REVENUE-B` | BASE | 64000 | centimes EUR | Projektmanager / Profil autorisé / LN-Management / Statistiker | S024 S094 S095 S125 |
| `RESULT-B` | BASE | -3800 | centimes EUR | Statistiker / Wochen-Übersicht, Wochenbilanz, Cockpit et Monat & Statistik / Tous les collègues autour de A B et C | S125 S136 S144 |
| `WAGES-C` | BASE | 18400 | centimes EUR | Services concernés puis Statistiker / Statistiker / Wochen-Übersicht, Wochenbilanz, Cockpit et Monat & Statistik | S124 S125 S136 |
| `COST-C` | BASE | 33400 | centimes EUR | Statistiker / Services concernés puis Statistiker | S123 S124 S125 |
| `REVENUE-C` | BASE | 48000 | centimes EUR | Projektmanager / Profil autorisé / LN-Management / Statistiker | S024 S094 S095 S125 |
| `RESULT-C` | BASE | 14600 | centimes EUR | Statistiker / Wochen-Übersicht, Wochenbilanz, Cockpit et Monat & Statistik / Tous les collègues autour de A B et C | S125 S136 S144 |
| `PROJECT-COST` | BASE | 150000 | centimes EUR | Statistiker / Wochen-Übersicht, Wochenbilanz, Cockpit et Monat & Statistik / Tous les collègues autour de A B et C | S125 S136 S144 |
| `PROJECT-REVENUE` | BASE | 184000 | centimes EUR | Statistiker / Wochen-Übersicht, Wochenbilanz, Cockpit et Monat & Statistik / Tous les collègues autour de A B et C | S125 S136 S144 |
| `PROJECT-RESULT` | BASE | 34000 | centimes EUR | Statistiker / Tous les collègues autour de A B et C | S125 S144 |
| `COMPANY-COST` | BASE | 158000 | centimes EUR | Statistiker / Tous les collègues autour de A B et C | S125 S144 |
| `COMPANY-RESULT` | BASE | 26000 | centimes EUR | Statistiker / Tous les collègues autour de A B et C | S125 S144 |
| `C-EXTRA-REVENUE` | C-EXTENSION | 12000 | centimes EUR | Projektmanager / Projet C / Statistiker | S096 S097 S125 |
| `C-EXTRA-COST` | C-EXTENSION | 7600 | centimes EUR | Projektmanager / Projet C / Services concernés puis Statistiker / Statistiker | S096 S097 S124 S125 |
| `C-FINAL-COST` | C-EXTENSION | 41000 | centimes EUR | Projet C / Statistiker | S097 S125 |
| `C-FINAL-REVENUE` | C-EXTENSION | 60000 | centimes EUR | Projet C / Statistiker | S097 S125 |
| `C-FINAL-RESULT` | C-EXTENSION | 19000 | centimes EUR | Statistiker / Tous les collègues autour de A B et C | S125 S144 |
| `COMPANY-FINAL-COST` | C-EXTENSION | 165600 | centimes EUR | Statistiker / Tous les collègues autour de A B et C | S125 S144 |
| `COMPANY-FINAL-REVENUE` | C-EXTENSION | 196000 | centimes EUR | Projet C / Statistiker / Tous les collègues autour de A B et C | S097 S125 S144 |
| `COMPANY-FINAL-RESULT` | C-EXTENSION | 30400 | centimes EUR | Statistiker / Tous les collègues autour de A B et C | S125 S144 |
| `C-PROFIT-DELTA` | C-EXTENSION | 4400 | centimes EUR | Statistiker / Tous les collègues autour de A B et C | S125 S144 |
| `FUEL-PROPOSAL` | VARIANTS | 2800 | centimes EUR | Mitarbeiter / Kraftstoff | S073 S074 |
| `FUEL-BALANCE` | VARIANTS | -300 | centimes EUR | Kraftstoff / Mitarbeiter / Mitarbeiter pour manque/perte / Lohnbuchhaltung si passage prévu | S075 S076 S077 |
| `PSA-COST` | VARIANTS | 2000 | centimes EUR | Verwaltung / Services concernés puis Statistiker | S020 S124 |

## Les quatre checkpoints, qui ne s'additionnent jamais

- **BASE** — 32 oracles.
- **C-EXTENSION** — 12 oracles.
- **VARIANTS** — 12 oracles.

`DAY0` n'apparaît dans aucun des 56 : la fixture isole les missions `DAY-*`
comme « checkpoint d'exercice séparé de FIN-* ; ne pas les additionner au
contrôle financier ». BASE et C-EXTENSION ne s'additionnent pas non plus :
C-EXTENSION est l'état APRÈS extension, pas un supplément à ajouter à BASE.

Repères de le propriétaire, retrouvés tels quels dans la mesure au moteur :
BASE `GROSS-ALL` = 98000 ct = **980 €** pour `PAID-MINUTES` = 2880 min = **48 h**,
`COMPANY-RESULT` = 26000 ct = **260 €** ; après extension C,
`FINAL-GROSS-ALL` = 102600 ct = **1 026 €** pour 3000 min = **50 h**,
`COMPANY-FINAL-RESULT` = 30400 ct = **304 €**. Les quatre concordent.
