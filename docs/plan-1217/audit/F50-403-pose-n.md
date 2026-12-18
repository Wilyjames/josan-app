# F50 · C2-403-RELANCE — nouveaux 403 de la pose n (essai) par rapport à la pose m

Écrit par la fenêtre C2-403-C2 (compte 2), 19.12.2026. Aucun fichier de paie ouvert, aucune migration, aucun fichier du compte 1 modifié.

## Méthode
- Même outil, même version, sur les deux poses : `node scripts/c2-403/scan.mjs --json=… --md=…` lancé dans un arbre de
  chaque branche (front ET monde PGlite = ses propres migrations, droits de prod, clés read_from « an »).
  - pose m : `origin/reprise/pose-1218-m @ 99486d59bc` → 690 cibles.
  - pose n essai : `origin/reprise/pose-1218-n-essai @ 58cd803f58` → 698 cibles.
- Comptes : 15 profils du bureau + connecté sans profil (= les 16) + Mitarbeiter ; anon pour le 401.
- « Nouveau 403 » = une cible refusée (42501) à un compte qui ne l'était pas dans la pose m (cible neuve, ou compte en plus).
  On regarde aussi les nouveaux lieux d'appel des cibles déjà refusées, et les P1.

## Résultat : 3 nouveaux 403 (tous latents : aucun écran ne les appelle)

| prio | appel | fichier:ligne | profils 403 | cause | propriétaire | état |
|---|---|---|---|---|---|---|
| P3 | rpc `zwilling_entscheidung_zweiter_setzen` | src/modules/v2/dossier/zweiter.js:29 | sans profil, MA | garde `zwilling_regler_garde` « Nur für das Büro » | **compte 1** (B, AUDIT §17 K1, migration 20261218550000) | latent |
| P3 | rpc `zwilling_entscheidungen_meine` | src/modules/v2/dossier/zweiter.js:37 | sans profil, MA | idem | **compte 1** | latent |
| P2 | rpc `zwilling_entscheidung_zweite_lesen` | src/modules/v2/dossier/zweiter.js:47 | sans profil, MA | idem | **compte 1** | latent |

Pourquoi latent : `zweiter.js` est derrière les clés `v2audit:k1_zweiter_1218` + `concept:v2_dossier_1218` (AUS), la porte
`rpc` est injectée, et **aucun fichier du front ne l'importe** (vérifié : aucun import hors bancs). Le jour où un écran le
monte : il ne doit le faire que pour un compte du bureau (garde client, comme `zwilling/bueroTor.js`), ou le serveur doit
répondre vide au lieu de 42501 pour MA / sans profil.

## Autres changements entre m et n
- Cible déjà refusée, nouveau lieu d'appel : rpc `zwilling_ereignis_melden` (MA, sans profil) depuis
  `src/modules/v2/kanal/einmal.js:28` — **compte 2** (F16 chat). Déjà gardé côté client (`useC2Quellen` : `istProfil` +
  thème « problem ») ; avec de vrais arguments (`chat_problem`), aucun profil du bureau refusé (banc
  `scripts/c2-403/__tests__/c2-403-c2.test.mjs` ④). Rien à faire.
- P1 : 11 dans m, 11 dans n (les mêmes) ; aucune cible refusée n'a disparu.
- `zwilling_buero_offen_lesen` (MA, sans profil) était déjà refusée dans m ; la garde client est sur
  `reprise/c2-403-c2-1219` (`zwilling/bueroTor.js`) — **pas encore dans la pose n essai** : à fusionner.
- Tables : aucun nouveau refus.

## BESOIN COMPTE 1
1. Fusionner `reprise/c2-403-c2-1219` dans la pose n (garde client de `zwilling_buero_offen_lesen`, AUDIT-403-C2.md).
2. `v2/dossier/zweiter.js` (vos 3 RPC) : avant de monter un écran qui l'appelle, garde client « compte du bureau » ou, côté
   serveur, `zwilling_regler_garde` → réponse vide pour MA / sans profil au lieu de 42501. Rien d'urgent : aucun appel aujourd'hui.
3. Les 11 P1 de AUDIT-403.md (pose m) sont toujours là dans n.

## Contre-épreuve demandée : `scan.mjs --branche=origin/reprise/pose-1218-n-essai --gegen=origin/reprise/pose-1218-m`
Front AJOUTÉ par n (157 fichiers, 64 imports nouveaux, 23 appels, 18 cibles), monde = migrations de n. Refus trouvés :
- les **3 mêmes nouveaux** (zweiter.js, compte 1) ;
- déjà refusés dans m, atteints par du code ajouté : `zwilling_ereignis_melden`, `zwilling_fakten_lesen` (+ `fakten_melden`,
  `ausfall_melden`, présents dans laden.js mais non appelés) — compte 2, gardés côté client (AUDIT-403-C2.md) ;
  `zwilling_entscheidung_speichern/_entscheiden/_verwerfen/_messen`, `zwilling_entscheidungen_lesen`,
  `zwilling_entscheidung_messungen_lesen` (speicher.js, importé par zweiter.js) — compte 1, latents comme zweiter.js.
Même conclusion : **3 nouveaux 403, compte 1, aucun appel aujourd'hui.**
