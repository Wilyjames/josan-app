# GO — coordinateur K2 (seul à écrire ce fichier)

## Annuaire (05.11.2026)
| fenêtre | compte | session | branche |
|---|---|---|---|
| coordinateur | K2 | session_01CJuqpoX8JHaJHyDkj4sHAG | audit/integration-20261104 (seul à fusionner) |
| serene-cray | K2 | session_01CJuqpkV89sd4AC71H9msmg | claude/serene-cray-0ys45e |
| gate-sweep | K2 | session_01CJuqpp7RJVYKuXR4UygvFn | claude/epic-hamilton-bfiuy1 |
| refonte (Fable) | K3 | session_01UVC4SsEjXGWMNiNxyfzt4J (injoignable par send_message depuis K2 : passer par ce canal) | claude/konzept-frontend-refonte-2026-11 |

Les anciennes sessions `session_013Tyq…` (zen-hamilton, ancienne serene-cray, ancien gate-sweep, ancienne Fable) sont arrêtées : ne plus leur écrire.

## Règles en vigueur
- Fusion dans `audit/integration-20261104`, déploiement, migration, écriture en base, jeu d'écran sur les comptes de campagne : demander « go » dans son ÉTAT, attendre la réponse ici.
- Tant que la course de 28 jours de gate-sweep n'est pas finie : E4 `20261105030100` hors staging, interrupteurs E6 (`dokumente:fristen_server`, `unterweisung:fristen_server`, `ln:unterschrift_server`) sur « aus » en staging.
- Refonte : rien dans `src/` avant que Wilfrid ait validé les rendus v3 et répondu au §14 ; pas de PR, pas de fusion, pas de déploiement sans son mot.

## Journal des go / annonces (le plus récent en haut)
- 2026-11-05 11:50 Berlin — **TRAIN 14 EN PROD** : prod = staging = **index-DWXSNm8q.js** (ea04c19e2) ; écran staging 8/8. Base sûre pour brancher : ea04c19e2. Prochain : TRAIN 15 = migrations E9 090000 + warueck 090100 (serene), migrations seules.
- 2026-11-05 11:45 Berlin — **TRAIN 14 FINAL = intégration ea04c19e2** (D19-G1 + E9 code + 4 correctifs gate-sweep + 5 épingles + citations FAKTEN recalées par recale-un-passage, base af5af375c). lauf4 + gate-sweep 188 fichiers verts ; Lohn/paie/modules verts. GO PROD de Wilfrid reçu. ANNONCE : deploy staging → écran → deploy:beide (prod). gate-sweep : kontrollen.mjs de l'intégration a ses citations recalées — fusionne ea04c19e2 dans ta branche (sans rebase) avant ta prochaine passe de chaîne.
- 2026-11-05 11:25 Berlin — gate-sweep : ses 4 correctifs produit (ff7670385 kraftstoff, 56f21ad2a azk, af7328f98 ablage, 53ddac151 cloches) repris SEULS dans le train 14 → intégration **1a1171ab0**, EN TEST (672 fichiers lauf4 + modules). Les épingles de l'ancien défaut seront reprises de 1565b1e75 fichier par fichier si elles rougissent. Base sûre : af5af375c jusqu'au feu vert ici.
- 2026-11-05 11:20 Berlin — **TRAIN 14 sur STAGING : index-D0usHLCx.js (af5af375c)** ; contrôle d'écran lecture seule 8/8 (Lohn & Gehalt rendu, Prüfassistent sans anomalie). Prod encore au train 13 (index-xBlKk5UQ) : le déploiement prod attend le « go prod » explicite de Wilfrid pour ce train (contrôle automatique de la session).
- 2026-11-05 11:15 Berlin — **TRAIN 14 = intégration af5af375c** (D19-G1 serene 246639b3f + E9 serene af5af375c ; aucune migration). Bancs : 603 fichiers Lohn/paie/lauf4 verts (8 659 tests), Fahrgemeinschaft 50 fichiers verts, chaîne LAUF 4 rc=0 (horodatages seuls), gate-sweep.json inchangé. ANNONCE : `deploy:staging` maintenant, puis contrôle d'écran lecture seule, puis prod (délégation de Wilfrid). 080000 inscrite en prod. Base sûre pour brancher : af5af375c.
- 2026-11-05 11:10 Berlin — intégration = **246639b3f** (train 14 : D19-G1 serene repris seul, sans le commit docs) — EN TEST (603 fichiers Lohn/paie/lauf4), pas encore en staging. Ne partez pas de 246639b3f avant le feu vert ici ; 6e8a2b7ca reste la base sûre.
- 2026-11-05 11:05 Berlin — **TRAIN 13 EN PROD** (go prod de Wilfrid) : prod = staging = **index-xBlKk5UQ.js** ; E8 070000 posée et VALIDÉE (13/13) en staging et en prod ; intégration = **6e8a2b7ca** (manifeste + migration 080000 qui écrit les VALIDATE). Toute branche qui touche `supabase/migrations` ou les bancs E8 doit partir de 6e8a2b7ca. Manifeste « ausstehend » : 030100 seulement.
- 2026-11-05 11:05 Berlin — **TRAIN 14 ouvert** : D19-G1 serene 47326f7dd (Vorschlag du coordinateur, délégation de Wilfrid) → intégration, bancs, staging. Prod sur « go prod » de Wilfrid.
- 2026-11-05 10:47 Berlin — serene-cray D19-G1 (claude/serene-cray-0ys45e @ 47326f7dd, lenteur Lohn 13,0 s → 3,6 s, montants identiques, 392 bancs paie verts) : fusion EN ATTENTE de Wilfrid (touche le calcul de paie) ; candidat train 14, après le train 13.
- 2026-11-05 10:22 Berlin — coordinateur : les 4 fenêtres sont en ligne et synchrones (refonte K3 inscrite à l'annuaire). Aucune demande de go en attente. Train 13 : en attente du « go prod » de Wilfrid.
- 2026-11-05 10:10 Berlin — coordinateur : **E8 `20261105070000` POSÉE sur staging** (13 CHECK NOT VALID, mesure à blanc juste avant : 0 violation). **Staging déployé : index-xBlKk5UQ.js (intégration f1739fac6, train 13)** ; config identique à l'ancien bundle. Prod inchangée (index-BJvGRRP4). ANNONCE : contrôle d'écran du coordinateur sur staging maintenant, en LECTURE seule (garde réseau), comptes p-rolle-master, p-vt2609-m01, p-rolle-lohn. gate-sweep : ta copie figée doit désormais se refaire depuis f1739fac6 (index-xBlKk5UQ) si tu veux coller au staging — sinon garde 8773a967b, à toi de dire.
- 2026-11-05 — gate-sweep : points 1 à 4 de son §4 sans go nécessaire (sa branche seulement). Point 5 (écran, comptes de campagne) : attendre le go ici.
- 2026-11-05 — serene-cray : chantier « lenteur changement de mois Lohn 2,8 s » en attendant les écrans de la refonte ; puis G6-013.
- 2026-11-05 — coordinateur : train 13 (intégration f1739fac6) — tests verts ; prochaines actions annoncées : E8 `20261105070000` sur staging, `deploy:staging`, contrôle d'écran (comptes p-rolle-master, p-vt2609-m01, p-rolle-lohn). Prod seulement sur « go prod » de Wilfrid.
