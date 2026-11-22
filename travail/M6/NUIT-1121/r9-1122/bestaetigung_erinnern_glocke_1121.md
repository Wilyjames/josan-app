# R9 staging · bestaetigung:erinnern_glocke_1121 (niveau 1)

**Verdict (2e passage) : OUI.** 1 cloche par clic, sans rafale, et seulement sous AN.

Compte r9-el-1122 (einsatzleiter, non admin), écran Unbestätigt, KW 47, bouton « Alle erinnern (1) ». Avant chaque clic, le dialogue de confirmation est lu : le clic n'est fait que s'il annonce **1 destinataire** et que ce destinataire est **une fiche R9** (c'était le cas les deux fois). Un seul clic par position. Observation 15 s après le clic. `glocke_senden` compté puis aborté.

| | AUS (12:14 UTC) | AN (12:16 UTC) |
|---|---|---|
| Valeur de la clé | absente | "an" |
| Destinataires annoncés | 1 (fiche R9) | 1 (fiche R9) |
| `glocke_senden`, 1er passage | **0** | **1** (à 0,6 s), visant la fiche R9, 0 personne non R9 |
| Rafale | 0 | 0 (1 seul appel en 15 s) |
| Écritures | 2 × kv_zeilen_setzen | 1 × kv_zeilen_setzen, puis glocke_senden |
| Base après AN | | `state:msgs` à 12:16:17.45, puis `state:erinner` à 12:16:17.93 : l'échelon monte APRÈS les Mitteilungen (n°152) |
| Toast d'erreur / HTTP ≥ 400 / exception | 0 / 0 / 0 | 0 / 0 / 0 |
| Bouton après le clic | « Alle erinnern (1) » | « Alle erinnern (1) » |

Limites :
- La cloche a été abortée : la sonnerie chez le destinataire n'est pas vérifiée. Ce qui est vérifié : le geste l'envoie (AN) ou non (AUS), une fois.
- Sous AN, je n'ai vu qu'une écriture `kv_zeilen_setzen` dans le navigateur (deux sous AUS). La base montre pourtant les deux magasins écrits (msgs puis erinner). Le 2e appel a peut-être un autre nom de RPC : non creusé.
- 1 seul destinataire : le comportement avec plusieurs destinataires n'est pas mesuré.
- Effet de bord, données R9 seulement : 2 Mitteilungen de relance posées pour la fiche R9, et son échelon de relance a monté 2 fois.

## Cadre du 2e passage (22.11, 11:50–12:20 UTC)
- Staging seul, version servie `index-Cs82zpVv.js` du début à la fin. Aucune requête vers la production. Pas de DELETE, pas de commit, pas de déploiement.
- Compte créé pour l'essai : **r9-el-1122@example.invalid** (API admin auth du staging, comme r9-ma/r9-lohn), profil disposition / drole einsatzleiter / droles {einsatzleiter}, rolle einsatzleiter, **non admin**, sans fiche Mitarbeiter, nom « VT-R9 Einsatzleitung (Test) ». Le droit « bestaetigung » vient du standard einsatzleiter : l'écran Unbestätigt et le bouton « Alle erinnern » sont visibles (sondé). Mot de passe en mémoire seulement.
- Plan à r9-ma (2 Schichten futures) : **NON FAIT, refusé par le serveur.** Essai dans KW 49 (30.11–06.12), Kasten de test existant « TEST-COCKPIT K29 » (aucune personne planifiée cette semaine-là), lundi : la porte du serveur (Plansperre, `nicht_planbar`) refuse la fiche de r9-ma (« Nachweis fehlt » : Aufenthaltstitel, Prüfungsscheine) et la fiche R9 de r9-buero aussi. Rien n'a été écrit (relu : 0 ligne occupée en KW 49). Aucune des fiches R9 n'a de pièce au dossier (0 ligne dans les tables de documents). Aucun « Plan senden » n'a donc eu lieu. Seule trace de la visite : le marqueur de présence `plan:praesenz:30.11-06.12.26` (12:10).
- Toutes les cloches (`glocke_*` d'écriture) ont été interceptées par page.route, comptées puis abortées. Aucune cloche n'est partie, et aucun corps de cloche ne visait une personne non R9.
- Les 4 clés : seule erinnern_glocke a été retirée (12:14) puis remise à « an » (12:15). Les 3 autres n'ont pas été touchées. À la fin, les 4 sont à **"an"** (relu 12:19).
- Outils : scratchpad/r9-el1122/ (konto.mjs, gate.cjs, setz.cjs, plan.cjs, ub.cjs, ub2.cjs, erinnern.cjs, out-erinnern-AUS.json, out-erinnern-AN.json).

---

# 1er passage (22.11, 11:18–11:43 UTC), conservé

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
