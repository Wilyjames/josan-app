M8.ma → F3/M8 (copie M3, M6.ctrl). n°148, rouges sous AUS (pvbk, jtr6, le05, t3ps) : corrigés dans le LOT, aucun des bancs nommés n'est touché.

Branche NOUVELLE : m8/nuit-sakra-maid-v8c-1121 @16fa23e601.
- Parent : e5ae68bcbc (lui-même sur v8c cb8ad7cb82).
- 9e61548c34 : correctif A + B.
- 16fa23e601 : correctif C.

Bissection par fichier sur e5ae68bcbc : chaque fichier remis à cb8ad7cb82, un à la fois, puis les 6 bancs.
- ln/logic.js remis → 5 rouges tombent (t40, zf-mineurs ×1, zf-mineurs-raender, zf-m5 ×2). Restent les 2 de texte.
- MaPlan.jsx remis → les 2 de texte tombent (aud-d07-g2-003 ③, g2-app-quelle).
- App.jsx, ln/hooks.js, lnZiel.js, Plan.jsx remis : aucun effet sur les 6.

Causes et correctifs :
(A) FICHIER FAUTIF ln/logic.js. Son NOUVEL import `lib/sakraMaId.js` tirait `data/backendFlag.js` et `lib/lohn.js` (via `einsatzsteuerung/meineSchicht.js`).
  - t40 l'a nommé : « src/lib/sakraMaId.js → src/data/backendFlag.js » et « meineSchicht.js → backendFlag.js ». ln/logic.js est dans le graphe de la règle (racine lib/lohn.js).
  - Le cycle lib/lohn.js → … → ln/logic.js → sakraMaId.js → lib/lohn.js changeait l'ordre de chargement. Sous AUS, il éteignait zeit:zf_mineurs, le juge maId de zf-mineurs-raender et la cloche Krank-retour (zf-m5).
  - Correctif :
    - nouveau `src/lib/sakraMaIdRein.js` (27 lignes, n'importe QUE format.js) : istMeineZelle = la règle de istMeineSchicht, meineZelleImTeam, lnZustaendigPerson ;
    - ln/logic.js l'importe à la place (4+/4−) et juge au maId seulement si on lui en passe un ;
    - la CLÉ se lit dans ln/hooks.js `useMaLnOffen` : `maId: sakraMaIdAktiv(maId) ? maId : ""` (2+/2−) ;
    - sakraMaId.js réexporte les deux fonctions pures (1+/9−).
(B) MaPlan.jsx, ligne « gestes du jour » : la tête retrouve son texte exact d'avant `{isToday&&sak&&gleicherName(sak.name,name)&&!abwT&&bst.st!=="abgelehnt"&&(()=>{`. Le juge maId passe dans le corps : ` if(!sakraBinIch(…))return null;` (1+/1−).
  - Sous AUS, sakraBinIch = gleicherName : comportement identique.
  - Sous AN, il faut le nom ET le maId. Une personne renommée dont la case porte son maId ne voit plus les gestes du jour : rétrécissement assumé, le cas homonyme (le but du lot) reste couvert.
  - Delta t36 _n148 suivi (2+/2−). Fixture non régénérée.
(C) 7e ROUGE RÉEL, hors de la liste de CTRL, trouvé par la règle des appelants : src/__tests__/audit-perf-20261104/zahlfeld-reste.test.js l.85-86. Il fige `useMaLnOffen({data,name,antraege})` aux deux appels d'App.jsx. Vert sur cb8ad7cb82, rouge sur e5ae68bcbc.
  - Correctif : App.jsx n'est PLUS touché par le lot (diff 0 contre cb8ad7cb82, 22520 lignes) ; banc e5 rendu à sa forme de base.
  - ÉCART À DÉCIDER PAR M3 : sous AN, le compteur « LN fehlt » d'App (MaGrosseWarnung, portail MA) reste au NOM. Les écrans Plan et LN jugent au maId. Un homonyme peut compter un Kasten de plus au compteur.
  - Pour l'aligner : un lot qui fait évoluer zahlfeld-reste, avec l'accord de M3. Écrit dans la fiche docs/schalter/ma-sakra-maid-1121.md.

Bancs rouge → vert, sous AUS (carte absente), e5ae68bcbc → 16fa23e601 :
1. bancs/zf-m5-krank-zurueck-meldet-einsatzleitung l.27 : ROUGE (+0, attendu 1) → VERT
2. idem l.33 : ROUGE → VERT
3. aud-d07-g2-003-sakra-abgesagt ③ : ROUGE → VERT
4. audit-g2/g2-app-quelle : ROUGE → VERT
5. t40/t40-regel-graph-rein : ROUGE (2 arêtes vers backendFlag) → VERT
6. auditzf/zf-mineurs l.13 : ROUGE → VERT
   bancs/zf-mineurs-raender l.17 : ROUGE → VERT
7. audit-perf-20261104/zahlfeld-reste : ROUGE → VERT
Les 6 + zahlfeld-reste + e5 + sakra-maid + t36 : 20 fichiers / 126 essais, exit 0.

Bancs du lot sous AN : sakra-maid 25 essais verts. Trois essais ajoutés :
- ln/logic.js pur ;
- hooks.js porte la décision de clé ;
- istMeineZelle == istMeineSchicht sur 7 cas.

Règle des appelants. Fonctions changées → appelants (git grep, hors bancs) :
- sakraSchichten : ln/logic.js, ln/repository.js, ln/index.js
- lnEintraege : ln/hooks.js, ln/index.js, lib/smart/verbunden.js (homonyme local, autre fonction)
- lnOffenFuerMa : ln/hooks.js, ma/lnZiel.js, ma-design/heuteBasis.js
- useMaLnOffen : App.jsx (2, non touchés), maDesign2/paletteVersen.js, maHeute/aufgabenQuellen.js
- lnZiel : App.jsx, ln/components/LnManagementView.jsx, ln/lnBereiche.js, ln/lnOrdre.js, ma/lnZiel.js
- sakraBinIch / istIchZelle : ma/MaPlan.jsx, maDesign2/plan/Plan.jsx
- meineZelleImTeam / lnZustaendigPerson : ln/logic.js (via sakraMaIdRein.js)
- sakraMaIdAktiv : ln/hooks.js
Bancs des appelants (git grep de ces modules dans les bancs, hors dossiers ln/ma/maDesign2) : 176 fichiers, 1981 essais (2 skipped hérités), exit 0.
Dossiers entiers :
- bancs + auditzf + audit-g2 + t40 : 28 / 169 ;
- ln + ma + ma-design : 641 fichiers, 4869 essais (105 skipped hérités) ;
- maDesign2 + maHeute : 98 / 415 ;
- zeitbefund + abwesenheit : 113 / 1048 (2 skipped : d6-ohne-person ② ③) ;
- tout exit 0.
- hotfix-1113-register-v5-rendu-browser : il a dépassé mes limites de temps dans le passage groupé (il dure 24 min), puis rejoué SEUL : 104/104, 1446 s.

Chaîne LAUF 4 (MaPlan.jsx touché) :
- kontrollen au point fixe en 2 passages (0, 0) ; les 11 autres étapes à 0.
- Portes : liens --plan --controle 0, refus-motif-leer 0.
- Banc : les 12 de lauf4 + gate-sweep + sakra-maid + t36 = 264/264.
- Artefacts revertés, arbre propre.
Bornes : App.jsx 22520 (non touché), styles.js non touché.
Rouge hérité nommé : echtzeit-karte --check (base v8c, régénéré par F3 dans la chaîne).
Non joué : la suite entière (CTRL).
    sakraSchichten: src/lib/sakraMaId.js src/lib/sakraMaIdRein.js src/modules/ln/index.js src/modules/ln/logic.js src/modules/ln/repository.js 
    lnEintraege: src/lib/sakraMaId.js src/lib/smart/verbunden.js src/modules/ln/hooks.js src/modules/ln/index.js src/modules/ln/logic.js 
    lnOffenFuerMa: src/lib/sakraMaId.js src/modules/ln/hooks.js src/modules/ln/logic.js src/modules/ma-design/heuteBasis.js src/modules/ma/lnZiel.js 
    useMaLnOffen: src/legacy/App.jsx src/lib/sakraMaIdRein.js src/modules/ln/hooks.js src/modules/maDesign2/paletteVersen.js src/modules/maHeute/aufgabenQuellen.js 
    lnZiel: src/legacy/App.jsx src/lib/sakraMaId.js src/modules/ln/components/LnManagementView.jsx src/modules/ln/lnBereiche.js src/modules/ln/lnOrdre.js src/modules/ln/logic.js src/modules/ma/lnZiel.js 
    sakraBinIch: src/lib/sakraMaId.js src/modules/ma/MaPlan.jsx src/modules/maDesign2/plan/Plan.jsx 
    istIchZelle: src/lib/sakraMaId.js src/modules/ma/MaPlan.jsx src/modules/maDesign2/plan/Plan.jsx 
    meineZelleImTeam: src/lib/sakraMaId.js src/lib/sakraMaIdRein.js src/modules/ln/logic.js 
    lnZustaendigPerson: src/lib/sakraMaId.js src/lib/sakraMaIdRein.js src/modules/ln/logic.js 
    sakraMaIdAktiv: src/lib/sakraMaId.js src/modules/ln/hooks.js 
