# Interrupteur `planung:duplikat_neu_zuordnen` (FAUTE-A2-plan-14, train 38)

- Clé : `read_from` → `planung:duplikat_neu_zuordnen`. Valeur d'allumage : `"an"`. Absente = AUS (l'app d'aujourd'hui).
- Ce qu'il change : quand « Kasten duplizieren » écrit la copie, mais que la semaine relue n'est pas celle annoncée (cas « anders », un autre poste a écrit entre-temps), l'écran ne s'arrête plus sur « bitte neu laden und prüfen ».
  - Si la copie est retrouvée UNE fois, et pas en tête, il propose « Kästen neu zuordnen? ».
  - Avec OUI, les magasins des Kästen suivants avancent d'un rang à partir de la place RÉELLE de la copie : LN, Rechnungszuordnung, Fotos, Datei-Status, Kontrollen, Durchführung, Hinweise, Ist/Anwesen/PSA, Chat, Bestätigungen.
  - Le décalage est le même que celui d'une duplication normale, avec les mêmes fonctions (`nachDuplikationReindexieren`, `bloeckeVerschieben`).
- Ce qu'il ne change pas : aucun droit, aucune vue. Sans la clé, le comportement est identique à avant.
- Code : `src/lib/duplikationFrisch.js` (`kopieStelle`, champ `stelle` du résultat « anders ») ; `src/legacy/App.jsx` (`dupB`, variable `nachBi`).
- Banc : `src/__tests__/audit-a2-plan-1113/duplikat-neu-zuordnen.rouge.test.js`.
- LIMITE CONNUE (remarque ③ de M2.s-lib37, 13.11) : `duplikatNeuZuordnen` n'est pas idempotent. Après un échec partiel, un deuxième passage décale deux fois les magasins déjà avancés. À corriger AVANT de passer la clé à « an ». Consigne d'exploitation : après un échec partiel, ne relancer que les magasins listés dans `gefallen` (ne pas relancer tout le décalage).
- Allumage : staging, puis sonde, puis prod (PROCEDURES, Interrupteur). Retour : `value - 'planung:duplikat_neu_zuordnen'`.
