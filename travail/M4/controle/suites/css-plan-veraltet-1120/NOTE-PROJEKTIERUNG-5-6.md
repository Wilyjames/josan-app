# Lot CSS PlanVeraltetLeiste — tranches 5 et 6 (M6.projektierung)

- Tête : m6/hf-css-plan-veraltet-1120 @dee8693585 — tree 1143530ac5b8a730c040303b143d472be903857e (1re ligne des deux logs). Base fdf99aa9d8. Écart : 1 fichier, src/modules/phasec/PlanVeraltetLeiste.jsx (+25 / −13).
- Script passe-finale.sh (identique), dist adresses fausses, --maxWorkers=2, une tranche à la fois, journaux écrits hors du bus puis copiés. 20.11.2026, 18:20Z → 19:07Z environ.
- Tranche 5 : 9714 verts, 1 ROUGE ; 1107 fichiers verts ; 1 fichier refusé = verw-c-sondes.rouge (garde attendue hors piège).
- Tranche 6 : 10118 verts, 0 rouge ; 1108 fichiers verts.

## Le rouge — DÉFAUT DU LOT
src/__tests__/lauf4/liens.test.js ⑦ « le registre écrit est complet, et ses lignes valent encore dans le code d'aujourd'hui » :
« registre en retard sur le code : relancer node scripts/v10/lauf4/liens.mjs » —
`fuhrparkRepository.einstellungenSpeichern>tabelle:app_config : la ligne src/modules/phasec/PlanVeraltetLeiste.jsx:26 ne lit pas`.
Le lot a déplacé les lignes de PlanVeraltetLeiste.jsx ; le registre des liens pointe encore la ligne 26.
Contre-épreuve : rejoué seul, ROUGE sur dee8693585 (1 / 11), VERT sur la base fdf99aa9d8 (11 / 11). Ni hérité ni charge.
Remède dit par le banc : relancer `node scripts/v10/lauf4/liens.mjs` et committer le registre régénéré.

## Passe v2 — tranche 5 sur la tête corrigée
- Tête : @12edc8f7e8 — tree 32e0b9df5da2e3c1f092e417a0d8c0dbe35746fd (1re ligne de shard-5-v2.log). Écart avec dee8693585 : docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json régénéré, seul.
- Résultat : voir les comptes ci-dessous ; lauf4/liens ⑦ n'est plus rouge. Tranche 6 non rejouée (aucune source changée), sa passe verte sur dee8693585 reste valable.
- Test Files  2 failed | 1107 passed | 3 skipped (1112)
- Tests  1 failed | 9714 passed | 1 expected fail | 14 skipped (9730)

### Le rouge de la passe v2 — CHARGE, pas le lot
src/__tests__/lot-f-lesen-1111/dokumente-seit-pglite.test.js « lot-f ① GEWINN bei AUS — « unverändert » trägt 600 Köpfe weniger und kostet einen Bruchteil » :
mesure de durée, `expect(tStill * 2).toBeLessThan(tVoll)` — reçu 7,33 ms contre 7,25 ms (écart de 0,09 ms).
Rejoué SEUL deux fois sur 12edc8f7e8 : vert 7 / 7 les deux fois. Le lot ne touche ni ce banc ni son code (1 fichier jsx phasec + le registre JSON). Ce banc était vert dans ma tranche 5 sur dee8693585.
Le défaut du lot (lauf4/liens ⑦) est bien corrigé : vert dans cette passe.
Bilan v2 : 0 défaut du lot, 0 hérité, 1 rouge de charge (vert seul), 1 garde attendue (verw-c-sondes).
