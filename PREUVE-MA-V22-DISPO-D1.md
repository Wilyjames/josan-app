# B.dispo (coord/ma-v22-dispo) — d-1 « Stunden v5 » 211f890f5 — C.rel-dt

Base prod d844b54b3. Maquette coord/maquette-ma-v22 @ c5961609e (stunden(), stdDaySheet()).
Arbres jetables ; un seul stub, non poussé : `stub-zu.py` simule octobre 2026 clos, pour la vérification du mois clos.

## VERDICT : REJETÉ (MJ-D1). Tout le reste est conforme.

### MJ-D1 (Majeur) — la vue Monat et la navigation de mois ne sont plus bornées au Zeitraum (W1-i)
- **Règle :** W1-i (Audit 03-H1/03-M4) : « Gesamt, Wochen, Monate und Stundenkonto über einen FESTEN, genannten Zeitraum ». Dans l'ancien rendu, `proMonat` itérait `teil.imZeitraum`.
- **Dans le lot :** v5 range les mois (vue Monat et flèches ‹ ›) depuis `teil.geleistet` entier, via `stundenZeilen` → `monatSumme`.
- **Banc :** w1i perd l'assertion `const proMonat=useMemo(()=>{const m={};teil.imZeitraum.forEach(`, sans équivalent dans le module. Or le RENDU dit « aucune assertion retirée sans équivalent » (point 4 de C).
- **Mesure** (banc jetable `zz-d1-sonde`, résultat dans `d1-sonde.txt`). Données : 20 semaines, jetzt = 07.11.2026, Zeitraum « seit 10.08.26 ».
  - ancien : Nov 5 / 37:30 · Okt 22 / 165:00 · Sep 22 / 165:00 · **Aug 16 / 120:00** ;
  - v5 : Nov 5 / 37:30 · Okt 22 / 165:00 · Sep 22 / 165:00 · **Aug 21 / 157:30 · Juli 23 / 172:30 · Juni 12 / 90:00**.
- **Conséquence :** sur des données réelles de plus de 12 semaines, les nombres affichés ne sont plus ceux de l'ancien écran (point 1 de C). La démo (3 semaines) ne le montre pas.
- **Correctif :**
  - soit les mois de la vue Monat et de la navigation viennent de `teil.imZeitraum`, plus le mois courant, et w1i reçoit une assertion équivalente ;
  - soit A décide explicitement de changer W1-i, et le changement est écrit avec son banc.

### m-D2 (mineur)
- Mois clos : la feuille dit encore « Ist-Zeit fehlt. Bis dahin zählt der Plan. » à côté de « Monat abgeschlossen ».
- Le compteur « Ist-Zeit fehlt · Jetzt nachtragen › » compte aussi les jours de mois clos, et y renvoie.

## Contrôles conformes
1. **Paie (point 1).**
   - App.jsx garde spiegelFuer, maStundenTeilen, le compte de congés, stundenkontoSoll et Gutschrift. Le module ne fait que ranger et additionner `sp.echt`.
   - Ancien et nouvel écran, mêmes données démo, 5 MA (`d1-cmp.mjs`, `cmp.json`) : héros du mois, Gesamt, semaines, mois, Urlaubsanspruch, Genommen, Resturlaub, Stundenkonto et Gutschrift sont **identiques**.
   - Bertil Bornemann porte un vrai Einsatz : 7:30 h en octobre, Stundenkonto −32:30 h, des deux côtés.
   - La date du report (« gilt bis 31.03. ») est conforme à `uebertragGueltig`, qui le garde jusqu'au 31.03 inclus.
2. **Sources (point 2).**
   - L'ordre est vérifié par `quelleVon` : abgerechnet + Ist → korr ; Ist → ist ; relevé pas « ok » → pruef ; rien et Befund lu → plan (« Ist fehlt ») ; Befund PAS lu → offen (« Plan ») ; futur → geplant ; aujourd'hui pas fini → heute. `spiegelFuer` pose `gemessen:false` tant que la carte n'est pas lue.
   - Mois clos (`istGeschlossen`, lecture déclarée `nurLesen`) :
     - l'en-tête et la vue Monat disent « Oktober 2026 · abgeschlossen » ;
     - la feuille dit « Monat abgeschlossen » et n'a aucun bouton ;
     - mois ouvert : la feuille propose « Zeiten erfassen ».
3. **App.jsx (point 3).**
   - 22520 lignes avant et après.
   - Lignes modifiées : L593 (gt6m), L19609 (79bx), L20011 (xh7c), L21221 (79bx), L21235 (mzcc), puis L21243-21245, L21251-21267 et L21330-21378 (mzcc L21243-21256 et gt6m L21252-21383).
   - Rien hors jeton.
4. **Bancs recalés (point 4).**
   - n303, k3, stundenkonto-nach-vertrag et n215 : même intention, une assertion équivalente pour chaque retrait.
   - w1i : voir MJ-D1.
   - Les 7 bancs du lot, plus ⑬ leser-anker-poser : 102/102.
5. **Lecture seule (point 5).** « Urlaub beantragen » mène à /ma/antr, aucune boîte ne s'ouvre. Le module ne contient ni sSet, ni Repository.* (hormis istGeschlossen).
6. **Responsive (point 6).**
   - `d1-resp.mjs` : 14 tailles × clair/sombre, app réelle, Bertil, octobre, ligne du jour, feuille du jour.
   - Contrôles : 0 défilement horizontal ; rien hors écran ni rogné ; barre d'onglets visible ; compteurs non rognés ; ‹, Tag/Woche/Monat et la ligne atteignables.
   - Feuille du jour : dans l'écran et au-dessus (.modal-bg z50, rien au-dessus) ; × et « Zeiten erfassen » atteignables ; Échap ferme.
   - Résultat : 26/28 au premier passage. Les 2 rouges (568×320, « Woche ») sont un artefact de sonde : le vrai clic passe et `aria-pressed` vaut true (`d1-woche.mjs`). Donc 28/28.
7. **ESLint (porte ny6r).**
   - 0 sur les fichiers touchés et 0 sur App.jsx (base et tête).
   - `eslint .` : base d844b54b3 = 200, tête 211f890f5 = 200 (180 erreurs, 20 avertissements, comme la base) : porte respectée.

Écarts assumés par rapport à la maquette (KPI Resturlaub, libellé Stundenkonto, note Urlaub par semaine) : acceptés, aucune source n'existe pour ces chiffres.

## Reprise 2c6aef66f4 (03331c4f55 + prod 1f0c2520a) — ACCEPTÉ, MJ-D1 et m-D2 levés
- **MJ-D1.** Les lignes geleistet portent maintenant `imZeitraum`, pris dans `teil.imZeitraum`.
  - `monateFuer` (navigation de mois) ne prend plus que les mois de ces lignes, plus le mois courant.
  - `monateImZeitraum` (vue Monat) reproduit exactement l'ancien `proMonat`.
  - `geleistetImMonat` donne au héros : pour le mois courant, tout `teil.geleistet` du mois (comme l'ancien héros) ; pour un autre mois, seulement la part dans le Zeitraum.
- **Mesure du rejet rejouée** (20 semaines, `d2-sonde.txt`) :
  - ancien et v5 : Nov 5/37:30 · Okt 22/165:00 · Sep 22/165:00 · Aug 16/120:00 → **IDENTIQUE** ;
  - ni juin ni juillet dans le rendu ; navigation = 2026-08 → 2026-11 ; héros de novembre identique (5/37:30).
- **Banc w1i :** il a reçu l'équivalent de l'assertion `proMonat … teil.imZeitraum.forEach(`.
- **Mutants :** monateImZeitraum sans borne → 2 rouges ; mois clos recompté dans « Ist fehlt » → 1 rouge.
- **m-D2.** `istFehltZeilen` exclut les mois clos et ce qui sort du Zeitraum (21 → 14 quand octobre est clos). En mois clos, la feuille dit « Der Monat ist abgeschlossen: es zählt der Plan. ».
- **Écran contre la nouvelle prod 1f0c2520a**, 5 MA démo (`cmp.json`) : héros, Einsätze, Gesamt, semaines, mois, congés et Stundenkonto identiques. Bertil : Okt 1/7:30, −32:30.
- **App.jsx** : 22520 lignes ; contre 1f0c2520a, mêmes lignes de jetons qu'avant (L593, 19609, 20011, 21221, 21235, 21243–21378).
- **Bancs** du lot + ⑬ : 105/105.
- **Responsive** (`d1-resp.mjs`, 14 tailles × clair/sombre) : 25/28 au passage de la sonde. Les 3 rouges sont « Woche » à 568×320 et 844×390 : le vrai clic passe et `aria-pressed` vaut true (`d2-woche.mjs`). Donc **28/28**.
- **ESLint** : 0 sur les fichiers touchés ; `eslint .` = 200 en tête comme en prod 1f0c2520a.
