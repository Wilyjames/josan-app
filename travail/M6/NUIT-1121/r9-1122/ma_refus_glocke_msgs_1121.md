# R9 staging · ma:refus_glocke_msgs_1121 (niveau 2)

**Verdict : IMPOSSIBLE** (geste non reproductible avec les comptes r9 actuels).

- Valeur au staging avant l'essai : absente (= AUS). Valeur à la fin : **"an"** (posée à 11:40 UTC).
- Déclencheur (legacy/App.jsx:19887, `onEntscheidung` de la cloche du MA) : refuser une Schicht depuis la cloche (« Ablehnen » + motif). Sous la clé, `abgelehntZeile` ajoute la ligne « ✕ ABGELEHNT » au fil.
- Pourquoi c'est impossible : la cloche de r9-ma contient 10 avis, tous de type Fahrzeug, avec **0 bouton Ablehnen**. r9-ma n'a aucune Schicht en KW 47, 48 et 49. Une Schicht passée serait de toute façon refusée (`selbstAntwortErlaubt`).
- Nombre de lignes « ✕ ABGELEHNT » (exigence : 1, sans double) : **non mesuré**.
- Pour lever le blocage : envoyer à r9-ma une Schicht future (avis de Zuweisung dans la cloche), puis « Ablehnen » avec motif, en AUS puis en AN. Compter les lignes dans le fil et dans la charge de l'écriture msgs. Attendu : AUS 0, AN 1.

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
