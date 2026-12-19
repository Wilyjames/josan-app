# I157e — relais (RECYCLE, 19.12.2026 ~08:30Z) : où reprendre

Branche : `reprise/c2-seul-a61-reste-1219` @ 9656d85a85, sur l'essai f5f6772766. 3 commits COMPTE2.
Patchs de zone interdite (non commités dans src, texte seulement) : `besoins/I157e/mz/01`, `besoins/I157e/planspiel1215/01`.

## Fait
- Les 12 « À FAIRE » de l'audit A61 : 4 bancs corrigés en zone libre (porte `import * as`, faul fonction, écran non vide), 6 rejoués
  (déjà conformes), 2 patchs (mz-1218 5/5, planspiel-sicherheit 9/9 en UTC+Berlin). Faux vert de namen-releve révélé.
- PAIE_NAME : aus-octet-global (LOHN /i, il LISAIT LohnAusgleichHinweis.jsx), post-pose (git grep avec exclusions, execFileSync),
  recette-an (lohn* écarté par le nom).
- Rouges HÉRITÉS sur f5f6772766 (mêmes × sans modification) : post-pose 1, sicht-ma-tete 1, aus-octet-global 6 (voir PREUVE.md).

## Reste à faire (COORD2 08:16Z, 08:22Z et 08:25Z) — refusé tant que ce n'est pas fait
1. Chaque banc touché doit tourner sous le VRAI surveillant, en UTC et en Berlin :
   `node --import $SCRATCH/wache/paie-garde.wache.mjs node_modules/.bin/vitest run <f> --maxWorkers=1`.
   Le surveillant vient de `git show 6389f71fe3:scripts/paie-garde.mjs` et `…:scripts/paie-garde.wache.mjs`, copiés dans le
   scratchpad, sans commit. Citer « [wache] N lectures, 0 paie » par banc.
   Aujourd'hui, les 12 tombent au chargement. Causes :
   - `src/styles/refonte/index.js` l. 18 importe `./lohn.js` (CSS, noms : REFONTE_LOHN_CSS) ;
   - `backendFlag.js` → `roles.js` → `lohnKontoProfile.js`.
2. Bancs node/jsdom (namen-releve, et les autres qui montent l'app côté node) : recette `docs/plan-1217/compte2/audit/BUEHNE-KERN.md`
   (origin/reprise/c2-seul-buehne-kern-1219 @ 20f62b28ad). Trois `vi.mock` AVEC factory :
   - lib/lohnKontoProfile.js {kontoProfile, istLohnRecht} ;
   - lib/lohnEntscheide1111.js {lohnEntscheidAn, LOHN_ENTSCHEIDE_SCHALTER, lohnEntscheideQuelle} ;
   - modules/lohn/lohnGruppeQuelle.js {lohnGruppeQuelleSetzen}.

   Plus un `vi.mock` de styles/refonte/lohn.js `{ REFONTE_LOHN_CSS: "" }`. Ne JAMAIS ouvrir ces fichiers. Si une empreinte à
   l'octet dépend du CSS : le même bouchon pour AUS et AN. Preuves d'autres fenêtres : I158h (629, 0 paie) et I160h echt-r33 (413).
3. Bancs Chromium (bundle rolldown : post-pose, sicht-ma-hors-v2, sicht-ma-tete, maquettes, recette-an, aus-octet-global, mz) :
   le greffon rolldown `paieHorsScene` avec `shimMissingExports`, dans `docs/plan-1217/compte2/besoins/I160e/banc/02` sur
   origin/reprise/c2-besoins-i160h-1219 @ b538bce972 (6/6, « 266, 0 paie »). Attention : la partie node du banc (vitest qui
   importe le fichier de test) doit AUSSI passer sous le surveillant, donc vi.mock + greffon.
4. namen-releve : remplacer `../../anschluss/__tests__/_rechte.js` (alsProfil, rechteLeeren → rechteKatalog → roles.js → paie) par
   `src/modules/v2/szenario/__tests__/_rechteLokal1219.js` (origin/reprise/c2-seul-r33-echt-1219c @ de6cee301c).
5. post-pose l. 37 : remplacer mes 7 motifs par les pathspecs PAIE_AUSSCHLUSS COMPLETS copiés de `d2-alt-spuren.mjs` (modèle a2fd8eddbf).
6. recette-an : I162b a corrigé le même fichier (préfixe « ma- »). Ne garder ici QUE la porte, minimale (COORD vérifie par
   merge-tree). Ma ligne C2_FICHEN (filtre lohn /i) est peut-être de trop : à confronter à la version I162b.
7. sicht-ma-hors-v2 et sicht-ma-tete (non touchés) : s'ils sont c2, même traitement ; sinon, BESOIN C1.
8. Patchs mz/01 et planspiel1215/01 : à refaire sous le surveillant (dans un arbre jetable avec les patchs appliqués).
9. Puis nouveau sha sur la même branche, PRÊT à @parent (session_013TyqLHrk3FbtwnUwvU93ET), avec « [wache] N lectures, 0 paie »
   par banc en UTC ET en Berlin, et les rouges HÉRITÉS cités avec le sha f5f6772766 et les tests exacts.

Règles : jamais ouvrir un fichier de paie (exclure de chaque grep : `':!*lohn*' ':!**/lohn/**' ':!src/lib/woche.js'` …), App.jsx et
épinglés 0 ligne, CSS partagé 0 ligne, commits `git -c user.name=COMPTE2 -c user.email=compte2@bus`, pas de force-push.
