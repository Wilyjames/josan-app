# RAPPORT — A.u-prep1 (branche a/u-prep1-1111)

Poste : préparateur App.jsx, fautes des parcours 001–050. Je n'écris JAMAIS dans `src/legacy/App.jsx` : chaque faute a son fichier `PATCHS-APPJSX/<faute>.md` (ligne, AVANT, APRÈS, même nombre de lignes) et son banc `src/__tests__/u-prep1-1111/<faute>.rouge.test.js`. Le porteur (A.u-app1 puis A.u-app2) applique.
Base : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30). Lignes relevées aussi sur `origin/a/u-app1-1111` @7db290422.

Invariants (je ne touche à aucun des trois) : `src/legacy/App.jsx` 22520 · `src/styles.js` 21440 · `src/lib/roles.js` 1901.

## Outils (dans mes fichiers)
- `PATCHS-APPJSX/appliquer.mjs <source> <sortie> <faute.md>…` : applique un patch, refuse si l'AVANT ne se trouve pas UNE fois mot pour mot ou si le nombre de lignes bouge. Sert à fabriquer la copie corrigée hors dépôt (moi) et à poser le patch (porteur).
- `src/__tests__/u-prep1-1111/_app.js` : socle des bancs (méthode du Lot C : exécute les vraies lignes d'App.jsx trouvées par leur contenu) ; `UPREP1_APP=<fichier>` = juger une autre App.jsx.
- Méthode de preuve par patch : banc sur l'App.jsx du train → rouge ; sur celle d'u-app1 → rouge ; sur la copie corrigée d'u-app1 → vert ; sur la copie corrigée du train → vert ; la copie corrigée entière se compile (oxc) ; 22520 lignes.

## Fait — état par faute : `PATCHS-APPJSX/INDEX.md` (fait foi)

### Lot 1 (7 patchs prêts)
P041-V1 (5732) · P041-V2 (12724) · P040-04 (4716) · P037-F3 part App (4713) · P023-F2 (18970) · P045-2 part 13337 (+ import 593) · P021-F4 (6425, 6426, 6436).
Bancs, codes nus (avant train / avant u-app1 / après u-app1 / après train) : 1 / 1 / 0 / 0 pour chacun des 7.
Les 7 ensemble sur la copie d'u-app1 : `appliquer` 0, syntaxe 0, `npx vitest run src/__tests__/u-prep1-1111/` → 0 (7 fichiers, 27 tests) ; sur l'App.jsx actuelle → 1. `npx eslint src/__tests__/u-prep1-1111/ PATCHS-APPJSX/appliquer.mjs` → 0.

### Lot 2 (5 patchs prêts)
P040-03 (4820, 4830, 4953) · P038-5 part App (12642) · P040-01 part App (5003, 5282, 5284, 5606) · P024-05 part App (15898, couplé material) · 026-1 part App (7870, 9661-9662, 9709-9710, 10105, couplé einsatzsteuerung).
Bancs, codes nus : 1 / 1 / 0 / 0 pour chacun des 5 ; copies corrigées : syntaxe 0, 22520 lignes.

## Tranché (PROTOCOLE §5)
- P041-V1, P023-F2 : fermer un bouton qui finissait en refus n'ôte aucun droit (le geste échouait déjà) → pas d'interrupteur. Wortlaut l.7880 par analogie ; décision n° 10 (« l'écran s'aligne sur le serveur »).
- P021-F4 ③ : « bestätigen ✓ » fermé pour une Ist-Zeit dont la Schicht n'est plus au plan — aucune paie changée (une Ist-Zeit orpheline n'entre pas dans le Lohn), « ablehnen » reste. Règle (1) du 04.09 citée dans le code. Le banc sépare ①② de ③ si le chef veut poser sans ③.
- P040-03 : seul le Retour / Avance du navigateur (popstate) vers une vue refusée devient muet ; une adresse tapée, un lien, un favori passent toujours par `go` (la trace S83 du 04.09 reste) — plus étroit que la proposition du rapport.
- P040-01 : filtre écrit dans App.jsx avec ce qu'elle importe déjà (pas de fonction neuve dans src/lib) ; rien n'est effacé des listes.
- 026-1 : la part App ne change aucun verdict seule ; la part « porte » change qui est planifiable → interrupteur AUS proposé dans logic.js (analogie décision n° 22).
- P021-F3 : écartée, le Lot C a pris l'option « libellé ».
- P040-04 / P037-F3 : textes allemands à la place d'identifiants du code ; `details.profil` garde l'identifiant brut.

## Écartées : voir INDEX.md (table « Écartées »).

### Lot 3 (WIP, 2 patchs rédigés, bancs 1 / 1 / 0 / 0, PAS encore rendus au chef)
P002-8 part App (20582, 20583, 20597-20598, 20612) · 026-4 (6484, 6545, 6723, 11955).

## À CORRIGER AVANT POSE — trois patchs cassent une épingle de texte d'un banc existant (trouvé par grep, 11.11 ~08:30Z)
- **P040-03** (rendu au lot 2) : `src/lib/navigation/__tests__/n1-adresse.test.js:133` cherche `const ortAnwenden=(a)=>{` et `:138` exige `/if\(a\.view!==view&&!go\(a\.view\)\)/`. Réécrire le patch SANS changer la signature : l'écouteur popstate (4953) passe `(x=>x&&{...x,zurueck:true})(adresseLesen(window.location.pathname))` (`adresseNormal` ignore le champ en plus) ; ligne 4830 : mettre DEVANT l'instruction existante, sur la même ligne, `if(a.zurueck&&a.view!==view&&rechtNochDa()&&!allow.includes(a.view)){ortZiel.current=null;ortSchreiben(ortPfadRef.current,true);return;}` ; la ligne 4820 ne change plus. Adapter le banc p040-03.
- **P021-F4 ③** (rendu au lot 1) : `src/__tests__/bugs947/l01/S029-1.test.js` (l.24-60) exige le texte exact `disabled={!(r.von&&r.bis)}` et `if(!(r.von&&r.bis))return;`. Réécrire ③ sans toucher la balise : ne pas rendre « bestätigen ✓ » pour un orphelin (`{e&&<button …` ligne 6436 et `</button>}` ligne 6441), ou poser ①② seuls (lignes 6425-6426, sans épingle).
- **P002-8** (lot 3) : `src/__tests__/bugs947/l01/JOSAN-V2-R05.test.js:38` exige le texte exact `if(!istHM(von)||!istHM(bis))return toast(tt("Zeiten im Format HH:MM"),"warn");` → la substitution 2 la casse : le porteur réécrit l'épingle aussi stricte, ou on la garde autrement. Substitution 1 (`if(nurLesen)return sperrHinweis();`) : épinglée par lot7-apres-l-attente:127/149, relecture-oubli-d-etat:83, n303:224 (à vérifier si c'est la ligne de saveIst) → la retirer du patch (Plan.jsx ferme déjà le geste en lecture seule).
- Les autres patchs (P041-V1, P041-V2, P040-04, P037-F3, P023-F2, P045-2, P038-5, P040-01, P024-05, 026-1, 026-4) : aucune épingle trouvée par le même grep.

## Reçu du chef, NON TRAITÉ
- **P015-F1 part App.jsx** (routée par A.u-roles, prioritaire) : App.jsx:13167 et 13409, le Teamleiter voit un bouton de décision Gespräche / sonstige que la porte refuse ; décision n° 6. Rapport `origin/a/parcours-015-1111:docs/PARCOURS-1111/015.md` l.10, banc `parcours-015-1111/tl-gespraech-entscheiden.rouge.test.js` à reprendre. ATTENTION : le tableau du Lot C dit P015-F1 / F2 / P095-F2 CORRIGÉE 5643109239 et a touché 13167 et 13409 sur u-app1 → vérifier d'abord sur `origin/a/u-app1-1111` si la faute existe encore (zone Lot C).
- Consignes du chef : écrire en tête de chaque patch « = train » ou « zone Lot C » (pas encore fait dans les fichiers ; l'INDEX le dit par colonne) ; partage de la relecture : moi 001–025, A.u-prep2 026–050 (j'avais déjà relu 001–050 : rien d'autre à préparer que la liste ci-dessus) ; commits sans ligne Co-Authored-By.

## Reste à faire
1. Les trois corrections d'épingle ci-dessus, puis rejouer `jouer` (rouge/vert) et renvoyer P040-03 et P021-F4 corrigés au chef.
2. P015-F1 part App.
3. RENDU du lot 3 (P002-8, 026-4) ; en-tête « = train » / « zone Lot C » dans chaque patch.
4. Bus : envoyer les parts hors App.jsx des fautes non réparties (P024-05 → M1.c-material, 026-1 → M1.c-einsatz, P037-F3 → M1.t-dispoteam, P022-2 → M1.c-zeit, P002-8 → M1.c-ma2).
Outils de scratch (perdus avec la session, à refaire en 5 min) : copie d'App.jsx d'u-app1, `appliquer.mjs` sur les deux versions, vitest avec `UPREP1_APP`, contrôle de syntaxe oxc.

## POINT D'ARRÊT (11.11 ~08:35Z, sauvegarde et relève demandées par le chef)
14 patchs écrits : 12 rendus (lots 1 et 2), 2 en WIP (lot 3). Trois d'entre eux (P040-03, P021-F4 ③, P002-8) doivent être réécrits pour respecter une épingle de banc existant — NE PAS LES POSER tels quels. P015-F1 reçue, non commencée. Prochain geste : point 1 de « Reste à faire ».
