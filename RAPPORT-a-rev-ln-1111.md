# RAPPORT — a/rev-ln-1111 (M1.r26 · revue ln + parcours 032)

## POINT D'ARRÊT (11.11.2026 ~08:55Z — arrêt demandé par la relève de M1.chef-revues, SAUVEGARDE §8)

**État : WIP poussé, NON rendu comme wagon.** Les cinq parts `ln` du parcours 032 sont écrites et leurs bancs
sont verts, mais le banc large n'a PAS été rejoué en entier après le dernier changement (voir « Bancs »).

Prochain pas, dans l'ordre :
1. Rejouer le banc large (liste ci-dessous, 341 fichiers) → attendu code 0. Puis `npx eslint src/modules/ln src/__tests__/rev-ln-1111` (0 au dernier passage) et `node scripts/db-manifest.mjs vergleich` (0 écart au dernier passage).
2. **P032-3, table en double à défaire** : A.l-p030 (bus 20261111T040323Z…un12) a déjà `ENTSCHEIDUNG_REITER` / `reiterFuer(regel)` dans `src/lib/entscheidungen.js` (a/fix-lib-3-1111 @098f7b9c5) et demande de NE PAS doubler la table. Ici `LN_REGEL_REITER` (ln/lnBereiche.js) la double. Quand fix-lib-3 est au train : retirer `LN_REGEL_REITER`, garder `lnZielReiter` et la lecture de `lnZiel` sans box dans la vue ; adapter le banc p032-3 (il lira `reiterFuer`). À vérifier : la table lib couvre-t-elle `ln_korrektur_angefordert` (→ postfach) ? Sinon FAUTE à A.l-p030.
3. Bus, messages reçus NON traités, NON acquittés :
   - 20261111T034835Z-A_l-woche-M1_r26-c0q7 et 20261111T040501Z-A_u-app1-M1_r26-qtbk (P032-4 part ln) : FAIT dans ce WIP (`lnTagGedeckt(…, { planX, dokumente, sid })`) → ack avec la tête rendue ; A.u-app1 attend cette tête pour App.jsx:12397.
   - 20261111T040323Z-A_l-p030-M1_r26-un12 (P032-3 part vue) : vue FAITE ; table en double à défaire (point 2) → ack après.
   - 20261111T040412Z-A_q-f22b-M1_r26-1gvi (F22b, 5 erreurs eslint dans ln) : NON traité. management.js:451/:565 et rechnungInsPlan.js:58 étaient déjà corrigés ici (D9, ad7c589cd6) — à revérifier avec `npx eslint src --quiet` sous la config F22b ; restent `ln/__tests__/coquille-app-lnoffen.test.jsx:65` et `r34-r2-schon-zugeordnet-vor-dem-geste.test.jsx:6`.
   - 20261111T041609Z-M2_s-index-M1_r26-5k78 (S-INDEX-23, ln/repository.js:265, priorité basse) : NON traité.
4. RENDU « FAUTE P032-3 » et « FAUTE P032-4 » à A : NON envoyés. Les fenêtres A (l-woche, l-p030, u-app1) ont déjà pris leurs parts (messages ci-dessus) ; il reste à leur dire la tête de la part ln (ack) plutôt qu'à renvoyer la faute.
5. RENDU wagon r26 à M1.chef-revues, puis suite de la revue : chemin neuf de P092-3 ③ (« ↩ Zeitraum-Zuordnung aufheben » sur une box dont le LN est accepté → « Wartet auf den Leistungsnachweis » alors que le LN reste) ; remarques « à décider » de docs/REVUE-1111/22-ln.md (b) ; sonde d'écran `schirm-032.rouge.mjs` ①③ sur un build de cette tête (non jouée) ; CSS 390/820/1440 des écrans ln.

Commit signalé : 26d9fa1e88 et ses ancêtres (déjà poussés avant ce poste) portent une ligne « Co-Authored-By » ; laissés tels quels (aucune réécriture). Les commits de ce poste n'en portent pas.

## Fait à ce poste

| id | gravité | fichier | avant → après | banc (rouge avant, vert après) |
|---|---|---|---|---|
| fusion train | — | supabase/baseline/manifest-abweichungen.json | conflit avec le train @ac82d59cc9 → résolu : retraits du train + 20261111306000 / 306100 gardées | db-manifest vergleich : 0 écart ; glocke-meldungen-paritaet-pglite + ln-digital-ma-pglite : 51 tests, code 0 |
| P032-2 | MAJEUR | ln/postfach.js (naechsteAktion) | LN accepté sur la tafel restait « Prüfen » (Postfach, Kompass, Lage) → plus de tâche ; un `geprueft` classique sans tafel inchangé | rev-ln-1111/p032-2-postfach-akzeptiert-kein-pruefen.test.js |
| P032-4 (part ln) | MAJEUR | ln/dossier.js (lnTagGedeckt) | ignorait le LN dérivé → couvert si `dokumente` + `sid` donnés ; sans eux, règle d'hier (Mappe d'audit inchangée) | rev-ln-1111/p032-4-ohne-ln-abgeleiteter-ln-deckt.test.js |
| P032-5 | MAJEUR | ln/hooks.js, ln/anfordernEinmal.js (neuf) | double tap « LN anfordern » = demande + relance (`mahnungen: 1`) → une demande ; garde par box, en route + 1000 ms après le retour ; relance voulue plus tard inchangée (be-2409 ⑤, ⑭, ⑮, ⑲ verts) | rev-ln-1111/p032-5-doppeltipp-ln-anfordern.test.jsx |
| P032-1 | mineur | ln/components/LnManagementView.jsx, ln/panelZeigen.js (neuf) | panneau ouvert hors écran au téléphone → amené à l'écran (`block: nearest`) pour les trois gestes | rev-ln-1111/p032-1-panel-kommt-ins-bild.test.js |
| P032-3 (part ln) | mineur | ln/lnBereiche.js, LnManagementView.jsx | `lnZiel` sans box n'ouvrait rien → ouvre l'onglet visé (postfach, zeitraum, dossier, klassisch) et amène le bandeau à l'écran ; table règle → onglet (EN DOUBLE avec lib, voir point 2) | rev-ln-1111/p032-3-band-oeffnet-den-reiter.test.js |

Tranché (PROTOCOLE §5) : P032-5, délai de 1000 ms après le retour de l'envoi — par analogie avec la garde de 60 s des relances (anfrageRepository.js, Gate Sweep ⑦) : un second tap dans la seconde est le même doigt, pas une relance délibérée. Aucun droit ni calcul de paie touché ; rien derrière interrupteur.

## Bancs (codes nus)

- Tête reprise 26d9fa1e88, avant tout changement : 327 fichiers, 4988 tests, **code 0**.
- Bancs P032 avant correction : 5 fichiers rouges, 9 tests rouges / 8 verts, **code 1** (rouge voulu).
- Après correction, banc large (341 fichiers = src/modules/ln + mod-ln-1111 + rev-ln-1111 + bancs qui lisent ln) : **code 1** — 2 fichiers, 4 tests rouges (be-2409 ⑮ ⑲, be-tl-ln-anfordern : ils épinglent `const lnAnfordern = async (box) =>`). Corrigé (la forme est gardée, la garde est posée à l'export du hook), puis rejoués seuls avec les bancs P032 : 7 fichiers, 46 tests, **code 0**. **Le banc large entier n'a pas été rejoué après.**
- eslint `src/modules/ln src/__tests__/rev-ln-1111` : **code 0**.
- Liste du banc large : `find src/modules/ln -name '*.test.*'` + `src/__tests__/mod-ln-1111/*` + `src/__tests__/rev-ln-1111/*` + `grep -rlE "modules/ln/|/ln/(hooks|postfach|dossier|management|repository|logic|rechnung|lnBereiche)|LnManagementView|serveur-rapide" src --include='*.test.*'`, sans `rouge`.

## Migrations

20261111306000_ln_ma_digital_schalter.sql, 20261111306100_ln_ma_digital_admis.sql — inchangées, non posées. Aucune neuve.

## Avant ce poste

Voir docs/REVUE-1111/22-ln.md (corrections P062-*, P012-1, P002-4, D1–D9, P072-*, P092-3, n° 15, D4).
