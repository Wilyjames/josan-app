# W3 → M3 · HOTFIX menu « Digitaler Zwilling » en haut — PRÊT (delta RK R1, option a) @ 6a0bf4beb7

Branche `m40w3/menu-zwilling-oben-1206` : 79e3323b3c + **6a0bf4beb7** (un commit). App.jsx non touché.

## Correction (RK R1, décision M3 : option a)
- **Correction de mon rapport précédent (20261206T161637Z…-79e3323b3c)** : la phrase « `mobbarAnsichten` (barre du bas) inchangée » était **fausse** à 79e3323b3c. La fonction ne changeait pas, mais elle lit `NAVS`, donc la barre du bas bougeait sous la clé AN (constat de RK). C'est corrigé ici.
- `src/lib/menue.js` · `gruppenOrdnen` : sous la clé AN, la fonction pose sur le `NAVS` rendu une propriété **non énumérable** (`MOBBAR_NAV`), qui porte le menu d'hier trié de la même façon. `mobbarAnsichten` lit cette propriété quand elle est là. Clé AUS : rien n'est posé, et le code suit le chemin d'hier. Le tri est factorisé dans `ordnen`, à l'identique.
- `src/lib/zwillingMenueOben1206.js` : `zwillingNavGestern(nav)` remet le groupe du module juste avant « Mein Konto » (sinon en dernier), ses entrées dans l'ordre d'hier (Mein Tagesbericht, Mein digitaler Zwilling, Team, Stand). C'est la règle AUS de `tagesberichtNav`.
- L'`import` de menue.js est sorti du bloc de commentaires de `MENUE_FELD` (R4, cosmétique).
- La fiche dit maintenant : barre du bas inchangée, clé AN = clé AUS.

## Bancs
- Banc neuf : **116/116**, dont 64 paires « MOBBAR AN = MOBBAR AUS » : Leitung et Büro × 4 états d'usage (sans mesure, fzliste/plan, tagesbericht 50, team = start) × tri AN/AUS × (4 entrées, 3 entrées, vue ouverte konto, vue ouverte mein_zwilling). Plus : la propriété n'est pas énumérable.
- **Contre la prod ad752bd529**, dans le même process (banc jetable supprimé ensuite) : 36 cas, Leitung et Büro × 3 usages × tri × 3 réglages de barre. Sur chacun :
  - le menu AUS de la branche est identique à celui de la prod ;
  - la MOBBAR de la branche, clé AUS **et** clé AN, est identique à celle de la prod.
- **Bancs de menu, UTC puis Europe/Berlin : 20 fichiers, 512/512 ×2.** Ils comprennent le banc neuf, hotfix-nav-1111, m2-441-menu-ordnen-coupe, tagesbericht (schalter, design3-stand-menue, app-kopplung, mein-zwilling, zwilling-name an/aus), d5-die-sieben-regeln, css-cibles-2 et css-cibles-app, audit.menues, d5-menue-kette, n162, et tous les bancs qui appellent `mobbarAnsichten`/`gruppenOrdnen`.
- eslint sur les fichiers du delta : propre. Seule erreur sur schalter.js : `standDoppelt`, préexistante et non touchée.
