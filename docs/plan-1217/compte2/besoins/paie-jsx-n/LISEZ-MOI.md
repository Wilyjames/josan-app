# paie-jsx pour la pose n : 1-lage-port-sur-n.patch (C2-PATCHS-EN-CHAINE-N, lot I48, 19.12.2026)

Source : `reprise/c2-paie-jsx-1219` @ 69fdb2e0c1, `docs/plan-1217/compte2/besoins/paie-jsx/1-lage-port.patch`.
Le fond de ce patch est expliqué dans le README de cette branche. Aucun fichier de paie n'a été ouvert. `leitstandPremium/modell.js` reçoit
toujours sa seule ligne d'inscription ; le patch ne fait que citer ses imports, sans les ouvrir.

## Ce qui diffère du patch d'origine (2 points)

1. `src/modules/v2/ansicht/__tests__/montages-c2-1219.test.jsx` : le patch d'origine ne s'applique pas sur d740a110be.
   - La pose n porte la version 7c62bc90a8 de ce banc.
   - Le patch d'origine a été fait sur la version 8cb343238d, celle de l'intégration, qui a `const a = (ref ? …)` en ligne 110.
   - La ligne changée, elle, est la même (`toBeLessThanOrEqual(4)` → `… V2LageKopf.jsx ? 5 : 4`). Seul le contexte diffère.
2. `lage-rechnen-gleich-1219.test.jsx` : les empreintes d'AVANT avaient été relevées sur l'intégration (3fe2e0148c). Elles ne
   valent pas sur la pose n, où le banc d'origine est rouge, même avec E seul (3 rouges sur 5, UTC).
   - Les empreintes sont relevées de nouveau, de la même façon, sur le code d'AVANT ce patch, avec une sonde qui rend les 3 HTML :
     - d740a110be seul : 0ff3863ddea2a940 / 3c2795e65b850f26 / 0ff3863ddea2a940, identiques avant et après le patch ;
     - d740a110be + A + B + C + D, c'est-à-dire l'ordre recommandé : 30968cc5ed0ed4c6 / bdc9f933ca7e7eef / 30968cc5ed0ed4c6, identiques
       avant et après le patch. Ce sont ces valeurs qui sont dans le patch.
   - L'écart entre les deux bases vient de B 01 (R2), qui change l'en-tête de la Lage.
   - Le témoin « daten null → autre empreinte » reste dans le banc.

À poser en dernier, après A, B, C et D (`git am`). Banc : `lage-rechnen-gleich-1219` 5/5 en UTC et en Berlin sur la chaîne.
