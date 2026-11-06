# glocke-zwei-masken, ligne d'état

Branche `coord/glocke-zwei-masken`, partie de `935734250`. Migration `20261106140300`, numéro réservé par le coordinateur le 06.11.

## 06.11.2026, push 1 : RENDU

- **Migration :** `supabase/migrations/20261106140300_glocke_meldungen_zwei_masken.sql`. glocke_meldungen porte ⑩ (120500, masque médical) ET m6 (140200, pas de Melder hors bureau). Une garde fait échouer la POSE, en le disant, si 120500 manque.
- **Retour arrière :** `docs/AUTOPILOT/VT2609/LAUF-4/POSE-GLOCKE-140300/rollback-140300.sql` (glocke_meldungen de 140200, mot pour mot). À jouer SEULEMENT après le retour de droits-fuites ; joué trop tôt, il efface ⑩ (banc).
- **Banc :** `src/__tests__/anrufen/glocke-zwei-masken-pglite.test.js`, 6/6, sur l'arbre fusionné avec coord/droits-fuites, dans l'ordre réel 140200 → 120000…120500 → 140300. Il prouve :
  - (i) après 120500 seul, m6 a disparu ; après 140300, les deux masques sont là ; rejeu ×2 sans effet ;
  - garde : sans 120500, la pose échoue ;
  - (ii) le retour de droits-fuites efface ⑩ et m6 ; rollback-140300 remet m6.
- **Mutants : 5/5 tués.** ⑩ ôté, m6 ôté, bureau partout, rollback sans m6, garde ôtée.
- **ATTENTION :** la branche ne part QU'AVEC droits-fuites. Seule, la garde fait tomber toute base PGlite jouée sur toutes les migrations (voulu : échec bruyant plutôt que cloche cassée).
- **Voisins (arbre fusionné) :** 16 fichiers, 306/308. Les 2 rouges (`k4/fit-bereinigen-glocke` ④⑤) le sont AUSSI sans 140300 dans le même arbre : ils ne viennent pas de cette migration.
