# besoins/I141b — rouges anciens (maxalter, speicher-r6, liste-karte) — BESOIN COMPTE 1

Tête de référence : `reprise/pose-1218-n-essai` @ **813997e1de**. Les deux patchs passent `git apply --check` sur cette tête.
Chaque banc a été joué seul, avec `--maxWorkers=1`, en TZ=UTC et en TZ=Europe/Berlin. Le grep `failed|skipped|:: *$` est vide sur chaque journal vert. Aucune assertion n'a été retirée.

## maxalter-band-1219 — DÉJÀ VERT
4/4 en UTC et à Berlin sur 813997e1de. Le patch `besoins/integration/maxalter-band/01-tete-5943522338.patch` est déjà posé (374d95f630) : rien à faire.

## 01-speicher-r6-ergebnis-echt.patch (cause C1)
- **Cause** : **85fa90b5cb** (REPRISE, « V2 A8 : Ergebniskontrolle sur les données réelles », clé concept:v2_ergebnis_echt_1219 AUS).
  `ansicht/ergebnis/V2Ergebniskontrolle.jsx:21` importe `dossierLesen, messungenLesen` de `dossier/speicher.js`. La liste fermée des
  lecteurs de `speicher-r6.test.js` ne le nommait pas.
- **Correctif** : le lecteur est ajouté nommément, avec sa clé, comme les lecteurs a53 et A2 déjà listés. Tout autre importeur reste rouge.
  Le lecteur ne sert que sous la clé : `V2Ergebniskontrolle.jsx:163`, `const mitEcht = echt && v2ErgebnisEchtAn();`.
- **Bancs** : speicher-r6 9/10 → **10/10** en UTC et à Berlin.

## 02-liste-karte-hote-de-la-tete.patch (cause C1, banc c2)
- **Cause** : le cas « Lage clé AUS = V2LageVoll.jsx d'avant » comparait l'hôte actuel à une base FIGÉE (d5ad28b54b). Depuis,
  C1 a changé l'hôte hors de toute clé : **0f091c6ddc** (C LANGUE : « Schichten prüfen » devient „Schichten prüfen“) et **a131179421**
  (null-statt-0 : `data-v2l-gesamt`). Le rendu AUS diffère donc par ces textes, pas par le montage liste-karte.
- **Correctif** : l'hôte « d'avant » est reconstruit depuis la TÊTE en retirant exactement les 4 ajouts du montage cb5839e187.
  Chacun doit être présent **une seule fois**, et il ne doit plus rester ni `ListeKarte` ni `lk.`. Le rendu est ensuite comparé à l'octet pour chaque
  valeur AUS et chaque mode, comme avant. C'est plus strict qu'une base figée : tout ajout du montage hors de ces 4 chaînes fait rougir le banc.
- **Contre-épreuve** : `ListeKarte.jsx:49` AUS `knopf: null` → `"x"` : ROUGE (fichier remis).
- **Bancs** : liste-karte-1219 8/9 → **9/9** en UTC et à Berlin.

## 03-zulaessigkeit-banc-a23-exclu.patch (zone C1, autonomie ; R56, R59)
- **Cause** : **0fec36947a** (REPRISE, A23) a créé le banc `src/__tests__/a23-1219/selbst-zahlen-gezaehlt.test.js`, qui cite `v2/autonomie`.
  Le cas « pureté transitive ; aucun écran n'importe le lot » de `autonomie/__tests__/zulaessigkeit.test.js` compte tout fichier hors v2
  qui cite `v2/autonomie`, y compris les bancs. Or un banc n'est pas un hôte.
- **Correctif** : seul CE banc est exclu, par son chemin exact (`BAENKE = [join(SRC, "__tests__/a23-1219/selbst-zahlen-gezaehlt.test.js")]`).
  Aucun motif n'est ajouté, et tout autre fichier hors v2 reste compté.
- **Contre-épreuve** : un fichier `src/__tests__/a23-1219/zz-contre-epreuve.js` qui importe `v2/autonomie/index.js` (même dossier) rend le banc ROUGE (fichier supprimé ensuite).
- **Bancs** : zulaessigkeit 17/18 → **18/18** en UTC et à Berlin.

## (d) fiche population : correctif seul, pas un patch
`reprise/c2-seul-rouges-anciens-3-1219` @ 68a2765af1 (1 commit COMPTE2 sur 813997e1de) : `docs/schalter/concept-v2-population-1219.md`
n'a plus qu'une ligne « **Profil** : ». La ligne I147 (« Pforte der Hosts ») est fusionnée dans la première, sans perdre de texte. fichenIndex : le script
`scripts/zwilling-fichen-index.mjs` a été relancé et ne change rien. registre-recette-1218 : 7/8 sur la tête → **8/8** en UTC et à Berlin.
