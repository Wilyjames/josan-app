# Relecture indépendante M13 — fusions de train25b

- **SHA relu : 3c754e67d3** (m3/train25b-1205). Base : train25 9a974c34a3 (en prod).
- Lots : M12 lot 5 329bfd98bb (avance rapide), K2 7427b9038c (f07832b2f6), R17 hotfix premium e44a62188e (2edba3a6f6), int6 f7dcc0fc8d (6c50d47fd3), régénération lauf4 3c754e67d3.

## Verdict
- **Fusions : GO.** Les points (a) à (e) sont conformes.
- **Train à poser : NON en l'état.** Un banc est rouge, causé par le hotfix R17 lui-même et non par une fusion (ci-dessous). À lever avant la pose.

## (a) Chaque delta de fusion égale son lot
`git merge-tree --write-tree p1 p2` comparé à l'arbre commité :
- f07832b2f6 (K2) : 0 conflit, arbre commité = arbre automatique.
- 2edba3a6f6 (R17) : 1 conflit, ANKER-APP-A-POSER.md (lauf4, régénéré ensuite) ; le reste est égal.
- 6c50d47fd3 (int6) : 4 conflits, ANKER, LIENS-LAUF-4.json, LIENS-PLAN.json (lauf4, régénérés) et ETAT-CIBLE.md (b) ; le reste est égal.
- Aucune résolution perdue. Les trois lots ne se recouvrent ni entre eux ni avec l'int6 côté src : 7, 3 et 5 fichiers contre 43, intersection vide.

## (b) ETAT-CIBLE.md : union exacte
- Base 79 lignes → fusion 89 = base + 1 ligne (M12, ui:emoji_gemeinsam_1205) + 10 lignes (int6) − 1 ligne retirée par l'int6.
- La ligne retirée est l'ancienne ligne lot 32 de `zwilling:schritt_steuerung_1204` ; son contenu (100800, `netz_steuerung_anwenden`) est repris dans la ligne int6 de la même clé.
- 0 ajout perdu, 0 ligne inventée, 0 ligne de base perdue, 0 doublon ; la tête = la fusion.

## (c) Générateur
- Rejoué sur 3c754e67d3 en TZ Berlin : `liens.mjs`, `liens.mjs --plan`, `leser-anker-poser.mjs`, tous rc 0.
- Seul diff : `erzeugtAm` dans LIENS-LAUF-4.json et LIENS-PLAN.json (1 ligne chacun) ; ANKER inchangé. Copie de relecture remise propre.

## (d) Intouchables et migrations
- App.jsx, styles.js, roles.js, AuthGate.jsx : 0 ligne changée depuis 9a974c34a3.
- Migrations neuves : 17, **exactement celles de l'int6**, 20261204200300…201990 + 20261205101300. M12 lot 5, K2 et R17 n'en ont aucune.
- Fichiers de rollback : ajoutés ou modifiés par l'int6 seule.
- Ordre : 16 migrations sont datées 20261204… alors que des 20261205… sont déjà en prod. pose-sure.sh fichier par fichier, comme pour 100000.
- Build factice : 0 domaine réel dans dist/, distPruefen 0.

## (e) Les 3 clés client restent AUS = prod en présence de l'int6
- Clés : `ui:emoji_gemeinsam_1205` (M12), `zwilling:mein_zwilling_ma_1205` (K2), `ui:mein_zwilling_premium_1205` (R17).
- Leurs bancs AUS et AN sont verts sur la tête, en UTC et en Berlin : lot5-aus-prod, lot5-an, mein-zwilling-ma, mein-zwilling-ma-browser, mein-zwilling-premium-aus, mein-zwilling-premium-an.
- L'int6 ne touche aucun de leurs fichiers.

## Bancs ciblés
- 253 fichiers : les bancs changés par les fusions, ceux qui importent un fichier src changé, t12 et audit-schirm-rendu.
- UTC : 3347 verts, 3 fichiers rouges. Berlin : 3347 verts, 2 fichiers rouges.
  - Note : Berlin a été relancé à partir de la tranche 2, après la limite de temps de ma tâche de fond.

Rouges, rejoués seuls :
1. **`src/__tests__/audit-schirm-rendu.test.js`, ROUGE réel (UTC et Berlin).**
   - « tagesbericht/MeinZwillingPremium se peint sans poison » : le composant tombe au rendu sans ses props, `Cannot read properties of undefined (reading 'heute')` (props absentes : daten, heute, satz, leerText, meldung, laeuft, melden, quittieren).
   - Par conséquent, « aucun écran ne … tombe quand le lecteur n'a pas le droit » : 5 chutes au lieu des 4 admises.
   - Seul : rouge 2 sur la tête 3c754e67d3, **rouge 2 sur le hotfix e44a62188e seul**, vert 574/574 sur la prod 9a974c34a3.
   - Cause : le composant neuf `MeinZwillingPremium.jsx` (R17), pas la fusion.
   - Remède (R17, revue M11) : rendre le composant sûr sans props (garde sur `daten` et `heute`), ou, si c'est voulu, l'inscrire dans la liste du banc avec sa justification, comme K2 l'a fait pour MeinZwillingPlatz (VIDE_PAR_DESSEIN). Ne pas affaiblir l'assertion.
   - En prod, la clé AUS ne monte pas l'écran : aucun effet utilisateur. Mais le train est rouge.
2. `m10-t45/t45-bestand-niedrig-server-pglite` (UTC, plafond < 1 s) : charge. Seul, 11/11 sur la tête et sur 9a974c34a3.
3. `tagesbericht/zwilling-verteilung-1204-browser` (Berlin, « gestes < 1 s ») : charge. Seul, vert sur la tête et sur l'int6 f7dcc0fc8d.

## Note : 2 clés client sans ligne dans ETAT-CIBLE.md
- `ui:mein_zwilling_premium_1205` et `zwilling:mein_zwilling_ma_1205` ont leur fiche (docs/schalter/…) mais pas de ligne dans ETAT-CIBLE.md.
- **Pas bloquant pour t12** : `t12-etat-cible-pglite` ne vérifie que les gardes LUES PAR UNE MIGRATION (read_from via SQL, c15, schreib/lies_zeile, kv_spiegel), contre ETAT-CIBLE.json. Ces 2 clés sont client seules. t12 est vert sur la tête (UTC et Berlin).
- Pour la cohérence de la fiche, une ligne « clé client seule » comme celle de M12 serait souhaitable ; c'est de la documentation, non bloquant.
