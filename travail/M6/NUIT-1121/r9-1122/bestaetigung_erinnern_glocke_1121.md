# R9 staging · bestaetigung:erinnern_glocke_1121 (niveau 1)

**Verdict : IMPOSSIBLE** dans la forme exigée par M3 (compte r9 NON admin + geste « Erinnern »).

- Valeur au staging avant l'essai : absente (= AUS). Valeur à la fin : **"an"** (posée à 11:40 UTC).
- Geste : bouton « Erinnern » de l'écran Unbestätigt (`data-anker=einsatzleiter-unbest-erinnern`, UnbestaetigtBoard.jsx:581). Il exige `rechteDienst.darf("bestaetigung")` (l.109).
- Pourquoi c'est impossible : r9-buero (fuhrpark) et r9-lohn (lohn) n'ont pas cet écran (sondage UI : aucune entrée Bestätigung ou Unbestätigt). Seul l'administrateur r9-m6 le voit : « Schicht nicht bestätigt 21 », KW 47. Je n'ai pas cliqué en administrateur : M3 exige un compte non admin, et le clic écrirait des Mitteilungen à 21 personnes du staging en plus d'élever leur échelon d'escalade (données partagées).
- Compte du 1er passage, geste AUS/AN : **non mesuré**.
- Pour lever le blocage : un compte r9-*@example.invalid avec drole « einsatzleiter » (non admin), puis le même essai (glocke_senden compté puis aborté, 1 clic AUS, 1 clic AN). À noter : chaque clic écrit les Mitteilungen pour toutes les personnes en attente (21 aujourd'hui).

## Mesure passive (complément, ce n'est PAS l'essai M3)
Connexion, rechargement, 12 s, puis 6 écrans du menu. `glocke_*` est intercepté par page.route, compté puis aborté.

| compte (non admin) | AUS glocke_senden | AN glocke_senden |
|---|---|---|
| r9-ma-1118 | 0 | 0 |
| r9-buero-1118 | 3 (à ~5,0 s, en un lot) | 3 (à ~3,9 s, en un lot) |

Aucune différence entre AUS et AN, aucune rafale. Les 3 envois du compte bureau existent aussi en AUS : ils ne viennent pas de ces clés. 0 erreur de page, 0 HTTP ≥ 400.

## Cadre commun (22.11, 11:18–11:43 UTC)
- Staging seul. Aucune requête vers la production. Pas de DELETE, pas de commit, pas de déploiement.
- Version servie au début : `index-BLOZHjo2.js`. À la fin : `index-Cs82zpVv.js`. **Le staging a été redéployé pendant la session, à une heure inconnue entre 11:18 et 11:43.** Les 5 clés sont présentes dans les deux bundles.
- Comptes r9 sur le staging : r9-ma-1118 (Mitarbeiter), r9-sakra-1118 (Mitarbeiter), r9-buero-1118 (disposition/fuhrpark), r9-lohn-1118 (disposition/lohn), r9-m6-1117 (administrateur). Le droit « bestaetigung » a pour valeur standard master/chefin/einsatzleiter (src/lib/roles.js:1101) : **aucun compte r9 non admin ne l'a.**
- Sur r9-ma : 0 Einsatz en KW 47, 48 et 49. Sa cloche ne contient que des avis « Fahrzeug » : 0 bouton Ablehnen, 0 bouton Bestätigen.
- Outils : scratchpad/r9-1122/m6k/ (k5.cjs, passiv.cjs, probe-ub.cjs, probe-ma.cjs).
