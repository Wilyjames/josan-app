# PREUVE — relecture adverse K3, tour 3 (06.11.2026)

Relecteur : session `session_016ocQJaQ9TpcEvwkHgvPupu` (LAUF4 · relecture K3-t3), pour le coordinateur `session_016ocQJaH35WqXWHrxctauHm`.
Base : 78c7a3e0d. Prod : 0da52d588 (t21). Lus d'abord : coord/preuves-k3-t2 PREUVE.md, lots/k3.md §1, lots/rouges-toleres.md points 1 et 2.
Deux worktrees jetables dans le scratchpad, node_modules en lien symbolique. Rien n'est écrit sur une branche de lot ni sur main. Aucun stash, aucun force-push, aucune PR, aucun commentaire GitHub. Aucune connexion à la prod ni au staging.

## Verdicts

| # | Branche | Tête | Patch-id (base) | Verdict |
|---|---|---|---|---|
| 1 | k3/fn-datencenter | e40076eb6 | b65e7238f9ec… (78c7a3e0d) ✓ | **ACCEPTÉ** (Mineurs) |
| 2 | k3/ecrans-2 | 42a4ac82d | b59e1c9c0634… (78c7a3e0d) ✓ | **REJETÉ** |
| 3 | k3/rouges | 974376f61 | ee3d54dcd171… (78c7a3e0d) ✓ | **ACCEPTÉ** |
| 4 | k3/fin-telefon | aab9a5d7f | e364ed57fc29… (78c7a3e0d) ✓ | **ACCEPTÉ** (Mineur) |
| 5 | k3/fn-retours | ae59b7248 | 0908a99f8d59… (78c7a3e0d) ✓ | **REJETÉ** |
| 6 | k3/wiedervorlage-geteilt | ed751c4b7 | 372c02231873… (bc940d41e) ✓ | **ACCEPTÉ** (Mineurs) |
| 7 | k3/fn-assistent | bdd7212be | 31ad4b2e4da8… (78c7a3e0d) ✓ | **REJETÉ** |

Toutes les têtes contiennent 78c7a3e0d (`merge-base --is-ancestor`). Les têtes ont été vérifiées par `git ls-remote` au début de la relecture.

## Invariants (wc -l, chaque tête)

- App.jsx 22520, roles.js 1901 et styles.js 21440 sur les 7 têtes, et sur la fusion locale des 7 au-dessus de 0da52d588.
- numstat App.jsx :
  - ecrans-2 58/58 : les 59 paires de lignes ne font qu'ajouter `kvFarbe(` … `)` autour d'une couleur (word-diff : seuls jetons `{+kvFarbe(+}` ×61 et `{+)+}` ×61). Aucune expression logique changée.
  - fin-telefon 2/2 (l. 17403 et 17493).
  - fn-assistent 8/8 (l. 281, 5973, 6167, 7872-7874, 7882, 7888 ; les l. 7873-7888 deviennent des commentaires).
  - Les autres : 0.
- styles.js : fin-telefon 1/1 à la l. 3604, et la règle garde un seul `!important`.
- Aucun artefact fabriqué du LAUF 4 : aucun fichier hors `src/` et `supabase/migrations/`, aucun json de diagnose ni LAUF-4.

## Portes au code nu (`node scripts/v10/lauf4/liens.mjs --plan --controle; echo $?` et `node scripts/v10/lauf4/refus-motif-leer.mjs; echo $?`)

`liens=0` et `refus=0` sur 78c7a3e0d et sur chacune des 7 têtes.

## Build et ESLint

- `npm run build` : EXIT=0 sur chacune des 7 têtes, et sur la fusion locale des 7 (9 s).
- ESLint sur les fichiers .js/.jsx/.mjs touchés : 0 erreur partout ; fn-assistent est à 0, donc le B1 de t2 est levé.
- fn-retours garde 1 avertissement, préexistant sur la base (AbwesenheitWaechter.jsx:76, exhaustive-deps).

## Fusionnabilité (`git merge-tree --write-tree`)

- Chaque tête contre 78c7a3e0d : 7/7 sans conflit.
- Chaque tête contre 0da52d588 (t21) : 6/7 sans conflit.
  - fn-retours : 1 conflit dans `src/__tests__/audit-schirm-rendu.test.js` (l. 693-699), entre la liste des écrans muets de fn-rappels (`todo/ErinnerungenSenden`) et celle de fn-retours (`lohn/SammelRuecknahmeKnopf`, `abwesenheit/MaAntragZurueckziehen`).
  - Classe : textuel, banc.
  - Résolu par l'union dans la fusion locale (chaque nom une fois) ; audit-schirm-rendu vert sur la fusion (voir plus bas).
- Les 21 paires entre les 7 : 20 sans conflit.
  - **fn-datencenter × wiedervorlage-geteilt : 1 conflit**, `DatencenterAuffaelligkeiten.jsx:34-38`, sur la signature du composant (`onZuordnen = null` d'un côté, `tuer = zurueckTuer, modus: modusStart = "unbekannt"` de l'autre).
  - Classe : textuel, union des props ; le bouton « Ziel zuordnen » est conservé dans le rendu (l. 98-100 de la fusion).
  - Ce conflit n'était pas annoncé ; le train doit le résoudre par l'union.

## Rouges, verts, mutants

### 3 · k3/rouges
- **Point 1 (rouges-toleres)** : entre 7aed5e9b6^ et 78c7a3e0d, `git diff --stat` de `src/modules/unterkunft/repository.js` donne 2 insertions et rien d'autre.
  - Ce sont les deux lignes de 7aed5e9b6 (l. 1277-1278 : le commentaire W6 et `if (z.beendet && clean(z.bis) === ende) return z;`).
  - Aucun autre commit ne touche ce fichier dans 7aed5e9b6..78c7a3e0d.
  - Le fichier passe de 2419 à 2421 en `wc -l`, soit 2420 → 2422 dans le compte `lignes()` du banc.
  - Aucune assertion n'est retirée, aucune autre ancre ne change. La citation est recalée sur un diff nommé, lu et voulu.
- **Point 2** : le banc flex-zeilen n'est pas modifié et le registre `src/diagnose/flex-zeilen.json` n'est pas régénéré (git status vide après le banc).
  - Le correctif est le remède documenté par le banc lui-même (`min-width:0` → `min-width:min(100%,X)`, flex-zeilen.sweep.test.js:90). Aucune borne n'est montée.
- Rouge sur la base :
  - sim5-t6u ⑨ : 1 failed / 8, EXIT=1 ;
  - flex-zeilen : 1 failed / 14 (`TeamleiterBereich.jsx:438` et `:440 koo-betraege>kf-lt-b`), EXIT=1.
- Vert sur la tête : 9/9 EXIT=0 ; 14/14 EXIT=0.
- Mutants :
  - MR2, une ligne ajoutée à unterkunft/repository.js : TUÉ (⑨).
  - MR1, `min(100%,0px)` : **SURVIT**. C'est une faiblesse de l'instrument (scripts/v10/gardes/flex-zeilen-sweep.mjs), qui accepte un plancher nul. Elle est préexistante et n'est pas due à la branche.
  - MR3, `min-width:auto` : survit, mais c'est un plancher légitime (min-content), donc équivalent.

### 4 · k3/fin-telefon
- Banc de la tête rejoué sur la base : 4 failed / 6, EXIT=1. Sur la tête : 6/6 EXIT=0 ; agenten-responsive-shell 25/25 EXIT=0.
- Mutants :
  - MF1, boîte ≤620 retirée : TUÉ (③).
  - MF2, `:not(.co-monat)>` ôté : TUÉ (④).
- **Playwright** (Chromium, CSS réel `css` de styles.js, banc HTML) :

| Largeur | Base `.fin-bst-liste` | Tête `.fin-bst-liste` | Monat cols | autres `.kpis.big` | `.kpis` | dz | hauteur de page base → tête |
|---|---|---|---|---|---|---|---|
| 360 / 390 / 410 | (absente) 3590 px | **496 px = 62vh, overflow auto, sh 3600** | 1 → **2** | 1 → 1 | 1 → 1 | 2 → 2 | 4394 → 1166 |
| 430 / 620 | 3590 px | 496 px, boîte | 2 → 2 | 2 → 2 | 2 → 2 | 2 → 2 | 4042 → 938 |
| 621 / 1440 | bloc | `display:contents` (0 px, enfants en place) | = | = | = | = | **4011 → 4011 ; 3856 → 3856** (bureau inchangé) |

- JSX équilibré (build OK, le banc ① vérifie l'ouverture et la fermeture).
- `overscroll-behavior:auto` : le défilement imbriqué passe à la page en butée.
- Aucune autre page touchée (diff limité à FinanzenView et à la règle 3604).

### 2 · k3/ecrans-2
- Bancs modifiés (4) : chaînes attendues alignées sur `kvFarbe(...)` / `lesbar(...)`, sens inchangé. Sur la tête : 10/10, 45/45, 17/17, 7/7, EXIT=0.
- **Contraste mesuré** (Playwright, CSS réel, ratio WCAG, texte sur `.app-bg`, `.card`, `.sec`, `.kpi`, `.bst-card`) :
  - En clair : identique à la base pour slate, red, amber, green et primDeep (light-dark rend la couleur d'origine). Aucune régression.
  - En sombre : couleur brute de 1,91-3,49:1 → kvFarbe de 6,87-9,37:1.
- **Mutant ME1** : `const kvFarbe=(f)=>f` (tout le contraste sombre annulé, App.jsx:915) → **SURVIT** sur les 4 bancs (17/17 w3-bestaetigung, etc.). Les bancs ne lisent que des chaînes ; aucun ne mesure le contraste.
- Restes, couleur brute en ligne en sombre : `App.jsx:21094` « bestätigt » `color:C.green` (même ligne que le « abgelehnt » corrigé, écran Ist du Mitarbeiter, W3b) et `App.jsx:11540` « nichts zu reparieren » `color:C.green`. Ratio mesuré pour C.green brut en sombre : 2,50:1 sur `.card`, 2,76:1 sur `.app-bg`.

### 1 · k3/fn-datencenter (nouveau depuis bc940d41e)
- Banc fn-ziel-zuordnen-am-schirm sur bc940d41e : module absent, EXIT=1. Sur la tête : 14/14 EXIT=0.
- Mutants :
  - MD1, cible hors liste acceptée (zielWahl.js) : TUÉ.
  - MD2, première cible pré-choisie (ZielWahl.jsx) : TUÉ.
  - MD3, pièce close acceptée (planSchritt.js) : TUÉ.
  - MD5, sans question : TUÉ.
  - **MD4**, bouton de la fiche sans `darfDateien` (DatencenterView.jsx:862) : **SURVIT**. Le panneau reste gardé par `darfDateien && ficheZuordnen`, donc rien ne s'écrit, mais le bouton peint sans droit.
- Identifiant `kasten` `${w.tag}|${bi}` : même convention que `zielNamen` (blicke.js:92).

### 6 · k3/wiedervorlage-geteilt
- `ansicht.datencenter` et `schreiben.dateien` existent dans role_permissions (20261028030000_w4_rechte_einheit.sql:298, 496-499).
- pglite sur bc940d41e : 10 rouges (migration absente), EXIT=1. Sur la tête : 10/10 EXIT=0, ce qui couvre le rejeu, l'absence de politique DELETE, ②, ②ter, ② bis, ③ DELETE refusé, ④ A→B et ⑤ lever.
- Écran : k3-wiedervorlage-geteilt-tuer 11/11, fn-veille-plaene 13/13, EXIT=0. Le repli local (table absente) est banqué dans tuer.
- Mutants SQL :
  - MS1, SELECT `using(true)` : TUÉ (②).
  - MS2', UPDATE seul `using(true)/with check(true)` : TUÉ (②).
  - MS3, trigger neutralisé (`when (false)`) : TUÉ (① ④ ⑤).
  - MS4, `security invoker` sans search_path : TUÉ.
  - **MS5**, `set search_path` retiré, definer gardé : **SURVIT** (10/10).
- Données : `anomalie_id` et `fakt` = JSON `[id, wurzeln, werte]`. Pour la veille (lib/dokument/veille.js:101-171), `werte` contient sha256, merkmal, `ziel {art,id}`, ids de version et dates. Aucun nom, aucun texte médical ; mais des références pseudonymes (id de Mitarbeiter, racine `md:<id>`) lisibles par tout porteur de `ansicht.datencenter`.

### 5 · k3/fn-retours (au-dessus de e269fd2d9)
- Bancs de la tête rejoués sur e269fd2d9 :
  - selbstrueckzug-knopf : 6 failed / 18 (M3, (a)×3, (c)×2), EXIT=1 ;
  - sammel-ruecknahme-tt : 2 failed / 2, EXIT=1.
- Sur la tête : selbstrueckzug 18, fehler71 19, tt 2, soit 39/39 EXIT=0.
- M3 : la sonde R2 de t2 (2024-01 → 2026-12, 2026-06 clos) est couverte par « 40 mois : refus nommé, rien écrit ». monateVon ne tronque plus.
- Mutants :
  - MRa, écrire la liste entière : TUÉ.
  - MRm3, borne retirée : TUÉ.
  - MRc, `typ: a.typ` : TUÉ (2).
  - MRb, tt retiré : TUÉ.
  - **MRd**, un appelant `abwesenheitTor?.zurueckziehen(` posé dans src/modules/zz/sonde.js : **SURVIT**. fehler71 reste 19/19, le juge ne voit pas le chaînage optionnel.
- **Sonde R5** (relecteur, non posée) : Dispo pose `genehmigt` sur LA MÊME demande entre la lecture de la porte et l'écriture. Alors `zeilenSchreiber("s-1")(neu)` → `ok=true`, statut final `storniert`, `entschiedenVon` perdu. **ROUGE** (`expected 'storniert' to be 'genehmigt'`).

### 7 · k3/fn-assistent
- Sur la tête : ein-kontext-zwei-wege 14, verfuegbar-gelesen 8, tour3 16, die-vier-module 22, grosser-schirm 10, puces 14, s8 51, s10 36 ; tous EXIT=0.
- Mutants :
  - **MA1** = le mutant survivant de t2 (garde `darfAnsicht(plan)` de la simulation, fachfragen.js:249) : **TUÉ** (2 dans tour3).
  - **MA2**, garde « plan » de frageStellen neutralisée (faktenraum.js:1236) : **SURVIT** sur les 6 bancs fn-assistent.
  - MA3 (les deux) : TUÉ.
- **Sonde R6** (relecteur, non posée), monde s8 :
  - Chemin A = `assistentCtx` avec un `tuerKontext` construit avec une matrice des distances (ce que PlanEdit passe : `distanzMatrix=distQ.data`, App.jsx:7263).
  - Chemin B = `assistentCtxFuer` tel que la l. 5973 l'appelle (aucune matrice, d'où `{}` à assistCtx.js:121).
  - Question : « Was wäre wenn Adel Muster ausfällt? ».
  - A propose `["Stefan Beispiel","Stefan Beispiel","Stefan Beispiel"]`, B propose `["Malik Beispiel","Malik Beispiel","Stefan Beispiel"]`. **ROUGE**.
- Coût : `welt` est une fonction appelée à la question (AssistentFrage.jsx:336-352), et `ctxFuer` calcule par semaine, à la demande. Rien au rendu.
- Code mort : aucun export inutilisé (`weltLeser`, `fachsaetze`, `assistCtx` sont importés). PlanEdit garde son `verfAmTag` et sa boucle `monthH` locaux, en double de `verfAmTagVon` / `monatsMinutenVon` ; c'est un doublon, pas du code mort, imposé par le budget de lignes.

## Bancs sur la fusion locale des 7 (0da52d588 + 7 têtes, conflits par union ; jamais poussée)

Fusion locale c77295bd6…30604a5de (jamais poussée). App.jsx 22520, roles.js 1901, styles.js 21440 ; build EXIT=0.

| Banc | Résultat | Code |
|---|---|---|
| audit-schirm-rendu.test.js | 260 passed (260) | EXIT=0 |
| sim5-t6u-cascade-16-le-refus-se-propage.test.js | 9 passed (9) | EXIT=0 |
| flex-zeilen.sweep.test.js | 14 passed (14) | EXIT=0 |
| k3-fin-telefon.test.js | 6 passed (6) | EXIT=0 |
| agenten-responsive-shell.test.jsx | 25 passed (25) | EXIT=0 |
| w3-bestaetigung-plan-durchfuehrung.test.jsx | 17 passed (17) | EXIT=0 |
| fn-ziel-zuordnen-am-schirm.test.jsx | 14 passed (14) | EXIT=0 |
| k3-wiedervorlage-geteilt-tuer.test.jsx | 11 passed (11) | EXIT=0 |
| fn-veille-plaene-am-schirm.test.jsx | 13 passed (13) | EXIT=0 |
| k3-wiedervorlage-geteilt-pglite.test.js | 10 passed (10) | EXIT=0 |
| k3-fn-retours-selbstrueckzug-knopf.test.jsx | 18 passed (18) | EXIT=0 |
| fehler71-erfassen-hat-seinen-rueckweg-in-entscheiden.test.js | 19 passed (19) | EXIT=0 |
| fn-assistent-ein-kontext-zwei-wege.test.js | 14 passed (14) | EXIT=0 |
| fn-assistent-tour3.test.js | 16 passed (16) | EXIT=0 |
| s8-unite-faktenraum.test.js | 51 passed (51) | EXIT=0 |

15 fichiers, 15 verts : audit-schirm-rendu 260/260 avec l'union des listes d'écrans muets (fn-rappels + fn-retours).

## Constats

### Bloquant
Aucun.

### Majeur
- **M1 fn-retours** — `src/modules/abwesenheit/repository.js:243-248` (`zeilenSchreiber`) : la ligne fraîche est remplacée sans vérifier qu'elle est encore non tranchée. La porte juge `abwesenheitUnentschieden` sur SA lecture (l. 217), puis attend `monatZuFuer` (import dynamique et jusqu’à 24 `monatZu`, l. 221).
  - Scénario : le MA retire sa demande « eingereicht » ; pendant ce temps Dispo la passe à « genehmigt » ; l'écrivain relit l'état (genehmigt) et y écrit « storniert ». La décision de Dispo est perdue en silence, et le Verlauf dit `vorher: eingereicht`.
  - Sonde R5 rouge. Le critère « aucune décision Dispo simultanée perdue » n'est tenu que pour les AUTRES lignes.
  - Remède : dans `zeilenSchreiber`, refuser (faux, ou `entschieden`) si `!abwesenheitUnentschieden(frais.status)` ou si le statut frais diffère de celui lu par la porte.
- **M2 fn-assistent** — `src/legacy/App.jsx:5973` et `:6167` + `src/lib/assistent/assistCtx.js:121` : l'écran assistent construit `tuerKontext` avec `distanzMatrix: {}`, alors que PlanEdit passe la matrice lue (`distQ.data`). Or le classement lit cette matrice (`naeheStufe`, `src/lib/planungsAssistent.js:725-731`).
  - Dès qu'une distance « gemessen/berechnet » existe, la même question donne d'autres candidats selon le chemin (sonde R6 rouge).
  - Le banc ein-kontext-zwei-wege ne le voit pas : son monde n'a pas de matrice.
  - La limite déclarée de lots/k3.md §5 (« `{}`, comme PlanEdit à vide ») n'est vraie que tant que la matrice est vide.
  - Remède : passer la matrice lue (même requête `DISTANZ_QK`) à `assistentCtxFuer`, la compter dans `gelesen()`, et ajouter un cas avec matrice au banc.
- **M3 ecrans-2** — la correction annoncée « W3b Bestätigung en sombre » et le « 0 défaut sous 4,5:1 » du commit e3115e5ed ne tiennent pas.
  - `src/legacy/App.jsx:21094` « bestätigt » reste en `C.green` brut sur l'écran Ist du Mitarbeiter (2,50:1 sur carte sombre), à côté du « abgelehnt » corrigé ; `App.jsx:11540` aussi.
  - Aucun banc ne tient le contraste : ME1 (`kvFarbe` = identité) survit.
  - Remède : passer ces deux couleurs par `kvFarbe`/`var(--green)`, et un banc qui calcule le ratio, ou au moins qui juge le sombre (comme la sonde Playwright ci-dessus).

### Mineur
- fn-datencenter :
  - `DatencenterView.jsx:862` : MD4, le bouton « Ziel zuordnen » de la fiche n'est pas banqué contre le droit au niveau de la vue.
  - `zielWahl.js:28-35` : une Baustelle d'un mois clos est proposée sans mention. Le Zeiger va au registre, pas aux données du mois ; aucun chiffre clos n'est écrit, mais la couverture d'un mois clos change.
  - Mineurs t2 non traités sur cette branche :
    - `BefundRueckwege.jsx:22`, raison du gris en `title` seulement ;
    - `Wirtschaft.jsx:304/730`, mois inconnu traité comme ouvert pendant le chargement ;
    - `zurueckstellung.js:13`, clé non préfixée par le profil. Elle est remplacée par la table partagée de wiedervorlage-geteilt, mais reste dans le repli local.
- ecrans-2 :
  - `light-dark()` en style en ligne, sans repli. Sur un WebView plus ancien que Safari 17.5 ou Chrome 123, la déclaration est ignorée et le texte prend la couleur héritée : une alerte rouge en clair devient de l'encre.
  - Motif préexistant (App.jsx:915), désormais étendu à environ 70 endroits.
- fin-telefon : `agenten-responsive-shell.test.jsx:160`, la regex accepte l'ancienne et la nouvelle forme (disjonction). Le fait est tenu ailleurs par k3-fin-telefon ④.
- rouges : l'instrument flex-zeilen accepte `min(100%,0px)` (MR1 survit). Il est préexistant et hors de la branche.
- wiedervorlage-geteilt :
  - MS5, `set search_path` de la fonction SECURITY DEFINER n'est tenu par aucun banc ;
  - `fakt` porte des ids pseudonymes (Mitarbeiter, `md:`), lisibles avec `ansicht.datencenter` ;
  - le conflit textuel avec fn-datencenter n'est pas annoncé (union).
- fn-retours : le juge de fehler71 ne voit pas `?.zurueckziehen(` (MRd).
- fn-assistent : MA2, la garde « plan » avant toute lecture (faktenraum.js:1236) n'est tenue par aucun banc. Sans elle, les gardes de famille refusent encore ; seule la lecture de `woerterDerWelt` précède alors le refus.

## Ce qui n'a pas été fait
- La suite entière : la consigne était un fichier vitest à la fois. Les verdicts « rouges » reposent sur les bancs ciblés seuls et sur la fusion.
- Le jugement sous charge reste à faire au train (lots/rouges-toleres.md, règle « suite entière »).
