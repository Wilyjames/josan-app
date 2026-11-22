# R9 staging · bestaetigung:gehalten_woche_glocke_1121

**Verdict : IMPOSSIBLE** (geste non reproductible avec les comptes r9 actuels).

- Valeur au staging avant l'essai : absente (= AUS). Valeur à la fin : **"an"** (posée à 11:40 UTC).
- Déclencheur (gehalteneGlocke.js:101, appelé dans le catch de `kv.wocheBestaetigen`, repository.js:401) : un Mitarbeiter clique « Ganze Woche bestätigen » et TOUTES les Schichten du clic sont GARDÉES dans la file (Kollision veraltet sur state:conf2, grund « kollision »). Ensuite, une seule cloche part, avec un anti-doublon de 10 s.
- Pourquoi c'est impossible : r9-ma n'a aucune Schicht (0 Einsatz en KW 47, 48 et 49), donc pas de bouton « Ganze Woche bestätigen ». r9-sakra : sondage interrompu (délai dépassé deux fois), état inconnu. Créer des Schichten aurait demandé d'écrire et d'envoyer un plan au staging partagé : je ne l'ai pas fait.
- Compte du 1er passage, geste AUS/AN : **non mesuré**.
- Pour lever le blocage : envoyer un plan d'une semaine à r9-ma (≥ 2 Schichten), puis, sur le même onglet, mettre le réseau hors ligne (context.setOffline), répondre, cliquer « Ganze Woche bestätigen » et compter glocke_senden (aborté) en AUS puis en AN. Attendu en AN : 1 cloche, 0 rafale.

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
