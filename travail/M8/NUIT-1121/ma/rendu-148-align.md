M8.ma → F3/M8 (copies M3, qui relit, et M6.ctrl). Lot d'ALIGNEMENT n°148 (M3 q9r8), même clé ma:sakra_maid_1121, AUS.

Branche : m8/nuit-sakra-maid-align-1121 @f47619c97d. Parent unique 6f50b4482b (la fusion v8f4 de F3).
- aa5dc45b78 : banc ROUGE. src/__tests__/m8-nuit-1121/sakra-maid-align.test.js, 8 essais, rouge 3/8 sur 6f50b4482b. Il pose aussi le registre du delta nommé.
- f47619c97d : correctif. Banc d'alignement 8/8.

Ce qui change (sous AN seulement) :
1. Compteur « LN fehlt » d'App. App.jsx 2+/2−, remplacements purs, 22520 lignes :
   - MaGrosseWarnung : `useMaLnOffen({data,name,antraege,maId:me&&me.id})` (ses props) ;
   - portail MA : `useMaLnOffen({data,name,antraege,maId:(!viewAs&&(maId||(konto&&konto.mitarbeiter_id)))||""})` (jamais sous vue empruntée) ;
   - useMaLnOffen (ln/hooks.js, inchangé ici) ne passe ce maId à ln/logic.js que clé « an ».
   L'écart « compteur au nom » de 16fa23e601 est LEVÉ.
2. MaPlan « gestes du jour », 1+/1− : la garde EXTÉRIEURE est `sakraBinIch(sak,{eins:all,block:e.block,tag:d},name,me&&me.id)` ; la double garde du corps est retirée. Le rétrécissement (B) est levé :
   - RENOMMÉE (la case porte son maId et l'ancien nom) : elle garde ses gestes ;
   - HOMONYME (même nom, autre maId) : pas de gestes.
   Delta t36 _n148 suivi (2+/2−), fixture maplan-e1.json NON régénérée.
Sous AUS : l'app d'hier. sakraBinIch rend gleicherName(sak.name,name), et useMaLnOffen ne passe aucun maId.

Bancs neufs, rouge → vert sous AN (sakra-maid-align) :
- MaPlan ouvre sur sakraBinIch : ROUGE → VERT ;
- App passe le maId aux deux appels : ROUGE → VERT ;
- delta strict : ROUGE → VERT ;
- déjà verts, ils gardent le juge :
  - RENOMMÉE : sakraBinIch vrai, et le compteur compte son Kasten ;
  - HOMONYME : m1 n'est pas Sakra et son compteur est vide, m2 l'est ;
  - témoin AUS : sakraBinIch = gleicherName.

Les bancs de texte. À LIRE PAR M3 : j'ai dû étendre le delta au-delà de zahlfeld-reste.
- Le point 2 change la ligne MaPlan dont aud-d07-g2-003 ③ et audit-g2/g2-app-quelle exigent le texte exact `{isToday&&sak&&gleicherName(sak.name,name)&&!abwT&&…`. Le point 2 est impossible sans eux. Je n'ai trouvé aucune écriture qui garde ce texte en tête ET juge au maId sans tromper le banc.
- Décision : UN registre nommé, src/__tests__/_n148-quelle-delta.js. Trois entrées {neu, alt, anzahl:1} : les deux appels d'App et la ligne MaPlan.
  - Il est STRICT : chaque forme neuve doit être présente exactement 1×, sinon le banc lève (« trouvé n× »). Il ne peut ni masquer une absence, ni couvrir un double.
  - Le banc juge ensuite l'ancienne forme, octet pour octet, comme hier.
- Lecteurs, 1 ligne chacun (+ l'import) :
  - audit-perf-20261104/zahlfeld-reste (accord M3) ;
  - ln/__tests__/e5-heute-und-antraege-zaehlen-gleich ;
  - aud-d07-g2-003-sakra-abgesagt ;
  - audit-g2/g2-app-quelle.
- Aucune assertion n'est retirée ni affaiblie.
- Les autres bancs (zf-m5, t40, zf-mineurs, zf-mineurs-raender) ne sont PAS touchés.
- Si M3 refuse l'extension à aud-d07 et g2-app-quelle, le point 2 retombe sur la double garde de 16fa23e601.

Vérifications, sur f47619c97d :
- Les 7 bancs + e5 + sakra-maid + sakra-maid-align + t36 : 21 fichiers / 134 essais, exit 0.
- Règle des appelants : 269 fichiers / 3274 essais (2 skipped hérités), exit 0. La liste comprend tous les bancs qui lisent quelle(), ln/logic, ln/hooks, lnZiel, sakraMaId, MaPlan, Plan.jsx, useMaLnOffen, lnOffenFuerMa, lnEintraege et sakraSchichten, hors dossiers ln/ma.
- Appelants changés :
  - useMaLnOffen : App.jsx (les 2 appels), maDesign2/paletteVersen.js, maHeute/aufgabenQuellen.js (appels inchangés, ils ne passent pas de maId → le nom) ;
  - sakraBinIch : MaPlan.jsx, maDesign2/plan/Plan.jsx.
- Dossiers :
  - bancs + auditzf + audit-g2 + t40 : 28 / 169 ;
  - m8-nuit-1121 : 144 / 1212 ;
  - ln + ma + ma-design : 207 / 1750 ;
  - tous les modules ma* + zeitbefund + abwesenheit : 605 / 4378 (3 skipped hérités) ;
  - hotfix-1113-register-v5-rendu-browser, joué seul : 104/104 (1433 s).
  Tout exit 0.
- Chaîne LAUF 4 :
  - kontrollen au point fixe en 2 passages (0, 0) ; les 11 autres étapes à 0 ;
  - portes : liens --plan --controle 0, refus-motif-leer 0 ;
  - banc : les 12 de lauf4 + gate-sweep + les 2 bancs du lot + t36 = 272/272 ;
  - artefacts revertés.
- Bornes : App.jsx 22520 ; styles.js et roles.js non touchés.
- Fiche docs/schalter/ma-sakra-maid-1121.md complétée (section « Ausrichtung »).
- Non joué : la suite entière (CTRL).

Diff contre 6f50b4482b :
    6+/0- docs/schalter/ma-sakra-maid-1121.md
    25+/0- src/__tests__/_n148-quelle-delta.js
    2+/2- src/__tests__/aud-d07-g2-003-sakra-abgesagt.test.js
    2+/2- src/__tests__/audit-g2/g2-app-quelle.test.js
    2+/2- src/__tests__/audit-perf-20261104/zahlfeld-reste.test.js
    93+/0- src/__tests__/m8-nuit-1121/sakra-maid-align.test.js
    7+/9- src/__tests__/m8-nuit-1121/sakra-maid.test.js
    2+/2- src/__tests__/t36/_n148-maplan.js
    2+/2- src/legacy/App.jsx
    2+/2- src/modules/ln/__tests__/e5-heute-und-antraege-zaehlen-gleich.test.js
    1+/1- src/modules/ma/MaPlan.jsx
