# RAPPORT — revue zeitbefund (`a/rev-zeitbefund-1111`)

Revue 48 · périmètre `src/modules/zeitbefund` · bancs neufs dans `src/__tests__/mod-zeitbefund-1111/`.

## État : FINI — aucun travail en cours

- Ma tête de travail (code) : **c4492d487d551734ab84a46cfb772b2efe4922f8**. Le commit qui ajoute ce fichier se pose dessus et ne change que lui.
- L'audit `a/mod-zeitbefund-1111` est fusionné à **edef9f4f1d08dc4becc8d6d943950cb8452842f3**. Ses 10 commits sont relus et jugés BONS.
- Le wagon `a/wagon-4-2-1111` = **e927f577b6** fond l'ancienne tête 57b0ae46c0.

## Reste à faire

1. **Prochain wagon :** fondre les commits **f18b5f769e** (décisions n° 2 et n° 27) et **c4492d487d** (P032-6), qui ne sont pas dans le wagon 4.2.
2. **Hors périmètre :** quatre corrections attendent leur propriétaire (liste plus bas).
3. **Nouvelle tête de l'audit :** si l'audit zeitbefund pousse une tête après edef9f4f1d, la fusionner et la relire.

## Corrections (hash · id)

| hash | id | ce qui change |
|---|---|---|
| 9ebbecbed9 | rev-1 | Korrektur : la catégorie est jugée avant la Begründung, le texte n'est plus perdu |
| bda0fc3c34 | rev-2 | Décompte ou Nachtrag refusé : le formulaire n'est plus vidé |
| 4e514a531f | rev-3 | Absence refusée : la ligne revient pré-remplie |
| d63917e2f7 | P002-3 (TRANCHÉ) | La cloche « Abweichung » du Mitarbeiter part de saveIst seul : plus de doublon ni de cloche pour un écart nul |
| 9754e51a7a | P062-3, P012-2 | Ist avec Beginn = Ende : refusée, bouton fermé (couvre aussi D2 de l'audit) |
| 9754e51a7a | P062-2, P012-4 | Catégorie de Korrektur : id, mots ou libellé acceptés, l'id est rangé, boîte sans corbeille |
| 9754e51a7a | P092-1 | Pas d'Ist pour une Schicht à venir (jour de Berlin) |
| 9754e51a7a | P092-2 | Seuil de 14 h : question à l'écran, `langBestaetigt` à la porte |
| 9754e51a7a | P062 (TRANCHÉ) | Ist 15:00→07:00 sur une Schicht 07:00–15:00 : demande de confirmation, aucun refus |
| 9754e51a7a | P015-F4 (TRANCHÉ) | Urlaub posé par un profil sans droit `urlaubkonto` : « eingereicht », pas « genehmigt » |
| 9754e51a7a | P015-F9 | Boîte d'absence sans danger (pas de corbeille, pas de bouton rouge) |
| 9754e51a7a | P015-F10 / F11b | Part zeitbefund : `herkunft: "zeiterfassung"` posé sur l'absence (le libellé reste hors périmètre) |
| 9754e51a7a | F11a | Plan « 7:00 » = Ist « 07:00 » (comparaison en minutes) |
| 9754e51a7a | M1, M2, M3 | Minutes bornées par le jour de 25 h ; jours d'absence pris dans le calendrier |
| 57b0ae46c0 | fusion audit | Conflits réglés ; banc mod1111-4 réécrit aussi strict (« eingereicht ») |
| f18b5f769e | n° 27 D3 | Le Sakra ne remet plus « noch offen » une présence qualifiée par l'Einsatzleitung |
| f18b5f769e | n° 27 D1 | Nom d'équipe comparé sans tenir compte des majuscules (porte = écran) |
| f18b5f769e | n° 2 | 14 h : l'app demande sans bloquer, dans toutes les vues (Sakra compris) ; la porte ne refuse jamais une saisie Sakra/Mitarbeiter (« offen », non payée) |
| c4492d487d | P032-6 | « Planzeiten übernehmen » saute une Schicht à venir avec son motif, rien n'est écrit |

## Décisions tranchées (délégation de le propriétaire, coordinateur)

- **n° 2 :** seuil de vraisemblance d'une Ist = 14 h (`IST_PLAUSIBEL_MAX_MINUTEN`, dans `logic.js`). Au-delà, l'app pose la question et ne bloque pas. Le même seuil vaut pour toutes les saisies.
- **n° 27 :** D3 et D1, tels qu'écrits dans le tableau ci-dessus.
- **P002-3, inversion Ist (P062), P015-F4 :** TRANCHÉS selon la recommandation la plus prudente. Le choix fait et l'alternative écartée sont écrits en tête de chaque commit.

## Bancs (dernier passage)

- **Commande :** `npx vitest run --maxWorkers=4` sur les 98 fichiers suivants :
  - tout `src/modules/zeitbefund/__tests__` ;
  - tout `src/__tests__/mod-zeitbefund-1111` ;
  - tous les bancs qui lisent `modules/zeitbefund` ou `zeitbefundRepository`.
- **Résultat :** code de sortie **0**, 1291/1291 tests.
- **ESLint :** `npx eslint src/modules/zeitbefund/ src/__tests__/mod-zeitbefund-1111/` → **0**.
- **Build :** `npm run build` → **0**, 133 fichiers dans `dist/assets` (limite 140).
- **Manifeste :** `node scripts/db-manifest.mjs vergleich` → 0 écart.
- **Invariants :** App.jsx 22520, styles.js 21440, roles.js 1901 lignes (diff vide).

## Migrations

Aucune. La plage réservée 20261111348000–348300 n'est pas utilisée.

## Fautes hors périmètre (à corriger par le propriétaire du fichier)

- **`src/modules/abwesenheit/logic.js:91` :** une absence de la Zeiterfassung s'affiche encore « telefonisch erfasst ». Correction proposée : lire `a.herkunft === "zeiterfassung" ? "vom Büro erfasst" : …` avant le cas « buero ».
- **Präsenz-Kontrolle (`src/modules/durchfuehrung`) :** il manque la même garde Beginn = Ende (P012-2) et la même question au-delà de 14 h (P092-2).
- **`src/legacy/App.jsx` `saveIst` (écran Mitarbeiter « Zeiten erfassen ») :** il doit poser la question des 14 h (décision n° 2) avec `istRueckfrage(plan, von, bis)`, exporté par `zeitbefund/zeiterfassung.js`. En attendant, la saisie reste « offen » et non payée.
- **`src/legacy/App.jsx:2573` (H1 de l'audit) :** une tolérance réglée à 0 est lue 15 (`istToleranz || 15`).
- **`src/legacy/App.jsx:20647` (H2 de l'audit) :** après minuit, le Sakra d'une Nachtschicht perd sa carte « mein Team ».
- **`src/components/Bestaetigen.jsx` :** une vraie liste déroulante pour la catégorie de Korrektur demanderait de changer ce fichier. Pour l'instant, le champ libre accepte l'id, l'id tapé en mots ou le libellé.

---

## Reprise M1.c-zeit (11.11, compte M1) — poste « zeitbefund, abwesenheit »

### Fait
- Branche reprise à 4852570c28 ; `a/mod-zeitbefund-1111` (edef9f4f1d) déjà contenue (`git merge-base --is-ancestor`) : rien à fusionner.
- `origin/coord/train-ecrans-5` @ac82d59cc9 fusionnée (merge, sans conflit) → **f618cfbaa5**.
- Devant le train : 20 commits (le wagon 4.2 @57b0ae46c0 n'est pas encore dans le train déployé ; f18b5f769e et c4492d487d non plus). Derrière : 0.

### Tranché (PROTOCOLE §5) — réserve des LOTS
`git diff --name-only train...lot` cite presque tous les fichiers de `src/modules/zeitbefund` pour `a/lot-c-sid-1111` et `a/lot-j-geld-sicht-1111`. Vérifié par `git log --no-merges <lot> --not train rev-zeitbefund rev-abwesenheit -- src/modules/{zeitbefund,abwesenheit}` : ces fichiers n'y figurent que parce que les lots ont FUSIONNÉ cette branche (wagon 4.2, fusion 36a09b04f). Les seuls changements propres à un lot dans mes dossiers sont cinq bancs du Lot C (e956ea8ee, 9a26aa6b3) :
`abwesenheit/__tests__/agenten-szenario-s25-…`, `…s36-die-tuer-liest-vor-dem-schreiben`, `…s36-ein-tag-zaehlt-nie-zweimal`, `audit1011-genehmigen-fragt-mit-rest`, `zeitbefund/__tests__/r33-umbenennen-…`.
→ Ces cinq bancs ne sont pas touchés avant le VERDICT du Lot C ; les sources du module restent ouvertes au propriétaire (raison : la règle protège le travail du lot, pas la copie de mon propre travail qu'il transporte).

### Bancs (après fusion du train, tête f618cfbaa5)
- `npx vitest run src/modules/zeitbefund src/modules/abwesenheit src/__tests__/mod-zeitbefund-1111 --maxWorkers=4` → **0** (91 fichiers, 923 tests).
- Tous les bancs qui lisent `modules/zeitbefund` ou `zeitbefundRepository` (92 fichiers) → **0** (1174 tests).
- `npx eslint src/modules/zeitbefund src/modules/abwesenheit src/__tests__/mod-zeitbefund-1111` → **0** (0 erreur ; 1 avertissement `exhaustive-deps` dans abwesenheit/AbwesenheitWaechter.jsx:76, suivi sur la branche abwesenheit).
- `npm run build` → **0**, 133 fichiers dans `dist/assets`.
- Invariants : App.jsx 22520, styles.js 21440, roles.js 1901.

### Migrations
Aucune (plage M1.c-zeit 20261111413000–413399 non utilisée).

### POINT D'ARRÊT
Wagon 1 rendu à A (tête f618cfbaa5). Suite : revue en profondeur (fonction, serveur, lenteur, collisions, CSS 390/820/1440) de ce qui n'a pas été fait ; fautes routées non envoyées avant l'arrêt de l'autre compte : P022-1, P022-3, P021-F6 (part module), P052-1…3.

---

## SAUVEGARDE §8 (11.11, ~09:00Z) — M1.c-zeit s'arrête ici

### Fait depuis le wagon 1 (87a72c5384)
- **rev-zeitbefund 10 (609b7bfd6) + WIP** — P022-1 : `qualifizieren` refuse « anwesend » et `durchfuehrungSetzen` refuse « durchgeführt » pour une Schicht à venir (`BEFUND_IN_DER_ZUKUNFT`, `tagInDerZukunft` dans logic.js) ; `kastenAnwesendAuftrag` / `kastenDurchfuehrungAuftrag` sautent la ligne future en la nommant ; l'écran dit le motif quand tout le Kasten est à venir. Constats négatifs d'avance (abwesend avec motif, nicht durchgeführt) : permis (TRANCHÉ, recommandation du parcours 022). Pas d'interrupteur (TRANCHÉ, par analogie avec P092-1 / P032-6).
- P022-2 : « Klärung » fermé avec son motif pour un profil sans la vue « ln » (matrice vivante `ansichtenVon`).
- P022-3 : déjà corrigé par c4492d487d ; banc du parcours repris.
- Bancs : `src/modules/zeitbefund/__tests__/p022-1…`, `p022-2…`, `p022-3…` (rouges avant : 4 ; verts après : 13).
- **Contrainte découverte** : `src/__tests__/lauf4/kontrollen.test.js` ① épingle des numéros de ligne de `Zeiterfassung.jsx` et `repository.js` (fichiers de jour du gate-sweep, que l'on ne prend pas). Toute correction dans ces deux fichiers garde le NOMBRE DE LIGNES (on remplace, on n'insère pas). Le commit WIP replie les lignes ajoutées par 609b7bfd6 : 1759 et 1467 lignes, comme avant.

### Bancs (tête de sauvegarde)
- Bancs lisant `modules/zeitbefund`, `zeitbefundRepository` ou `Zeiterfassung` + `src/modules/abwesenheit` → **0** (161 fichiers, 1925 tests).
- `npx eslint src/modules/zeitbefund` → **0**.
- Build NON rejoué après P022 (dernier build 0 à f618cfbaa5).

### À signaler
- Les commits 87a72c5384 et 609b7bfd6 (et a9e0905ca9 sur a/rev-abwesenheit-1111) portent une ligne « Co-Authored-By » avec un nom de modèle (posée par défaut par le harnais). Laissés tels quels (aucun force-push) ; plus aucun commit ne la porte.

### Fautes reçues NON traitées (boîte M1.c-zeit, non acquittées)
- `20261111T040410Z-A_q-f22b-M1_c-zeit-19f0` — F22b : 4 erreurs eslint dans des bancs (lib/storage.js, lib/lohn.js, zeitbefund) — non lue en détail.
- `20261111T041519Z-M2_p-gf-c-M1_c-zeit-repx` — PR-gf-c-15 (abwesenheit) : décider depuis une liste périmée renverse une décision en silence (genehmigt → abgelehnt, ok:true) — à comparer avec rev-abwesenheit 13 (2ac103a6e, P025-F7).
- `20261111T035243Z-M1_r15a-M1_c-zeit-tgvr` — P025-F7 abwesenheit : part module déjà corrigée par 2ac103a6e (autre compte) ; à vérifier puis acquitter.
- P021-F6 (403 RLS sur l'upsert `state:zeitbefunde`, « à confirmer ») : serveur → M2.s-paie ; non routée.
- P052-1/3 (lohn/buero) et P052-2 (durchfuehrung/kontrolle.js) : pas à moi ; non routées par moi.

### POINT D'ARRÊT
P022-1/2/3 corrigées et poussées, PAS encore rendues à A (wagon 2 = tête de sauvegarde ; rejouer `npm run build` avant le RENDU). Ensuite : F22b, PR-gf-c-15, puis revue en profondeur (serveur, lenteur, collisions, CSS 390/820/1440) — rien de cela n'est commencé.

---

## TRANSMISSION §9 (11.11, ~09:55Z) — relève M1.c-zeit arrêtée sur ordre (M1 → M2)

La relève (session ouverte ~09:50Z) n'a RIEN modifié dans le code : arrêt reçu avant tout geste.
- Pas de merge de `origin/coord/train-ecrans-5` (fddbebab1e) fait : branche 7 devant / 481 derrière. À faire d'abord (merge, jamais rebase), puis rejouer bancs + `npm run build`.
- Build NON rejoué depuis P022.
- Aucun patch en attente.

### Messages du bus NON traités (boîte M1.c-zeit, non acquittés)
- `20261111T035243Z-M1_r15a-M1_c-zeit-tgvr` — P025-F7 abwesenheit repository.js:56,161,165 (second poste écrase une décision) — vérifier si 2ac103a6e le couvre, puis acquitter.
- `20261111T091131Z-M2_p-dispo-c-M1_c-zeit-wbvj` — PR-dispo-c-12 MAJEUR : Zeiterfassung « Freigeben » depuis un écran périmé efface une correction (zeitbefund, paie).
- `20261111T091151Z-M2_p-tl-c-M1_c-zeit-dfa4` — PR-tl-c-03 : Zeiterfassung.jsx:1098, frappe en cours effacée par le temps réel (attention : ligne épinglée, remplacer sans insérer).
- `20261111T040410Z-A_q-f22b-M1_c-zeit-19f0` — F22b : 4 erreurs eslint dans des bancs.
- `20261111T041519Z-M2_p-gf-c-M1_c-zeit-repx` — PR-gf-c-15 abwesenheit (genehmigt → abgelehnt en silence, MAJEUR paie).
- byf8 / 56to (M1.r15a) : non présents dans la boîte à ce tour.
- À ROUTER (pas à ce poste) : P021-F6 → M2.s-paie ; P052-1/3 → M1.c-lohn1 ; P052-2 → M1.c-durch.

### POINT D'ARRÊT (transmission)
1. merge train-ecrans-5 → bancs (161 fichiers / 1925 tests, eslint) → `npm run build` → push → RENDU wagon 2 (P022-1/2/3) au chef.
2. Fautes ci-dessus (PR-dispo-c-12 et PR-gf-c-15 d'abord : paie, MAJEUR ; correction de calcul/droit derrière interrupteur AUS).
3. Revue en profondeur (serveur, lenteur, collisions, CSS 390/820/1440) : non commencée.

---

## REPRISE M2 (11.11, ~12:00Z) — M1.c-zeit continue au point d'arrêt §9

### Fait
- `git merge origin/coord/train-ecrans-5` (fddbebab1e, train 30 + 30b) : zeitbefund → 43b8301ad0 (merge propre), abwesenheit → 12fb484bd1 (merge propre). Aucun rebase.
- P022-1/2/3 : corrections déjà posées (609b7bfd6 + WIP 58a8a92199). Bancs `.rouge` du parcours 022 (origin/a/parcours-022-1111) joués TELS QUELS sur la tête fusionnée (copie temporaire, non commitée) + copies du module : 6 fichiers / 22 tests verts.
- Nombre de lignes épinglé intact : Zeiterfassung.jsx 1759, repository.js 1467.

### Bancs (tête fusionnée)
- zeitbefund + voisins (fichiers lisant modules/zeitbefund, zeitbefundRepository, Zeiterfassung, modules/abwesenheit ; dont lauf4/kontrollen.test.js) : 4 tranches, 216 fichiers / 2507 tests verts, 0 rouge.
- a/rev-abwesenheit-1111 @12fb484bd1 : 89 fichiers / 762 tests verts.
- `npx eslint src/modules/zeitbefund src/modules/abwesenheit` → 0. `npm run build` → vert.

### POINT D'ARRÊT
WAGON 2 (P022-1/2/3) rendu à A. Suite : PR-dispo-c-12 et PR-gf-c-15 (MAJEUR paie), puis PR-tl-c-03, P025-F7 (vérifier 2ac103a6e), F22b ; routages P021-F6 → M2.s-paie, P052-1/3 → M1.c-lohn1, P052-2 → M1.c-durch.

### Suite (11.11, ~12:45Z) — fautes de la boîte
| hash | id | quoi |
|---|---|---|
| 937c1eeaec | PR-dispo-c-12 | « Freigeben » passe `erwartet` (heures VUES) ; `istSetzen` refuse (IST_INZWISCHEN_GEAENDERT) si la case a changé depuis. Sans `erwartet` (Präsenz-Kontrolle) : inchangé. Banc `pr-dispo-c-12-freigeben-erwartet.test.js` 4/4. Le banc .rouge du profil (m2/p-dispo-c-1111) appelle `istSetzen` SANS `erwartet` : il reste rouge — la porte seule ne peut pas distinguer ce geste d'une correction + « ok » légitime de la Präsenz-Kontrolle (istMarkeNachKorrektur). Dit à M2.p-dispo-c. |
| 76f9f40440 | PR-tl-c-03 | état dérivé de la ligne : seul un champ non touché suit le magasin ; la frappe reste, « Inzwischen gespeichert: … · Ihre Eingabe ist noch nicht gespeichert. » Banc de comportement `pr-tl-c-03-frappe-bleibt.test.jsx` (miniHooks) : rouge 2 avant, vert 3 après. Le banc d'écran du profil (deux Chromium) ne rejoue pas son scénario ici : ses témoins tombent aussi (monde différent) — non concluant. |
| 901bc344d1 | F22b | 4 `no-unused-vars` dans des bancs zeitbefund, lignes remplacées ; eslint --quiet 0 ; 17/17 verts. |
| (abwesenheit) 4e038fa73b | PR-gf-c-15 | `entscheiden` accepte `erwartet` (= `vorher` de P025-F7) et rend `veraltet`. Bancs .rouge gf-c-15 et P025-F7 tels quels : verts. Part App.jsx:13409 → A.u-app2. |
- P025-F7 : part module vérifiée au banc (verte) → acquittée. P021-F6 et P052-1…4 : déjà routées par d'autres postes (s-droits, r16b) → rien à faire ici.
- Pas d'interrupteur : aucun temps compté changé, aucun droit retiré (les deux gardes ne s'activent que si l'appelant dit ce qu'il a vu).
- Bancs : 223 fichiers / 2599 verts (4 tranches) ; eslint zeitbefund + abwesenheit 0 ; build vert. Lignes : Zeiterfassung.jsx 1759, repository.js 1467, abwesenheit/repository.js 317.

### POINT D'ARRÊT
Wagon 3 (PR-dispo-c-12, PR-tl-c-03, F22b ; abwesenheit PR-gf-c-15) rendu à A. Boîte vide. Reste : revue en profondeur (serveur, lenteur, collisions, CSS 390/820/1440) — non commencée.

## REVUE EN PROFONDEUR (11.11, ~13:15Z, demande de M2) — passe 1 : collisions sur les portes de la paie
| hash | id | quoi |
|---|---|---|
| 6318d3a155 | REV-ZB-17 | Deux Lohn-Manager sur la même journée : B (écran sans décompte) posait 420 min par-dessus les 480 de A, en silence — la ligne de B devenait la paie. L'écran passe `erwartetAbrechnung` (id vu, ou null) ; la porte refuse « Für diesen Tag wurde inzwischen anders abgerechnet … » (ABRECHNUNG_INZWISCHEN). Sans le paramètre : inchangé. Banc `rev-zb-17-abrechnung-veraltet.test.js` : rouge 1 avant, vert 3 après. |
- Sondé, PAS une faute : deux reprises simultanées du même décompte (`abrechnungZuruecknehmen`) — la porte est sérialisée (`seriellesRepository`), la seconde est déjà refusée ; banc vert avant toute correction → rien changé.
- Vu, non corrigé (à instruire) : `qualifizieren` / `durchfuehrungSetzen` / `korrigieren` posent un statut sans savoir ce que l'écran voyait (dernier écrit gagne, Verlauf garde la trace) — même famille que PR-tl-c-02 (Präsenz-Kontrolle, M1.c-durch) ; abwesenheit `entscheiden`/`erfassen` passent la liste ENTIÈRE à l'écrivain d'App.jsx (fenêtre courte, `zurueckziehen` a déjà son `zeilenSchreiber`).
- Bancs : 224 fichiers / 2602 verts ; eslint 0. Lignes : repository.js 1467, Zeiterfassung.jsx 1759.

### POINT D'ARRÊT
Wagon 4 (REV-ZB-17) rendu à A. Revue suite : statuts sans « vu » (ci-dessus), serveur (RLS state:zeitbefunde, P021-F6 chez s-droits), lenteur, CSS 390/820/1440 — non faits.

## REVUE — passe 2 (11.11, ~13:45Z) : statuts posés sans savoir ce que l'écran voyait
| hash | id | quoi |
|---|---|---|
| 6d27962983 | REV-ZB-19 | `qualifizieren` (Präsenz) et `durchfuehrungSetzen` reçoivent `erwartet` (statut vu). A pose « abwesend »/« nicht durchgeführt » ; B, écran « offen », posait « anwesend »/« durchgeführt » par-dessus, en silence (paie). Refus dit (PRAESENZ_INZWISCHEN / DURCHFUEHRUNG_INZWISCHEN). Gestes de masse (« Alle anwesend », « Kasten durchgeführt ») : `erwartet: "offen"`, la ligne changée est sautée et NOMMÉE, les autres passent. |
| bc06a44e52 | REV-ZB-19 suite | « Speichern » de l'Ist passe la case vue ; la porte compare aussi une case vide (saisie arrivée d'ailleurs = refus dit). Avec PR-tl-c-03 l'écran montre « Inzwischen gespeichert » quand le temps réel arrive ; l'utilisateur qui enregistre APRÈS l'avoir vu passe. |
- Banc `rev-zb-19-status-veraltet.test.js` : rouge 3 avant, vert 7 après. Bancs épinglant le texte de l'écran respectés (S206-2, mod1111-8) : le texte des boucles et `grund: spaet.grund })` gardés.
- Sans `erwartet` : chaque porte agit comme avant. Pas d'interrupteur (aucun temps compté changé, aucun droit retiré).
- `korrigieren` : append-only, pas de collision. abwesenheit `entscheiden`/`erfassen` : la liste entière part à l'écrivain d'App.jsx (fenêtre courte entre relecture et écriture) — non instruit, App.jsx n'est pas à moi.
- Bancs : zeitbefund + abwesenheit + durchführung (voisins) 282 fichiers / 3739 verts (5 tranches) ; eslint 0 ; build vert. Lignes inchangées (1467 / 1759 / zeiterfassung.js 756).

### POINT D'ARRÊT
Wagon 5 (REV-ZB-19) rendu à A. Passes 3 (serveur), 4 (lenteur), 5 (CSS 390/820/1440) : non faites. Noté pour la passe 3/4 : chaque geste relit puis réécrit la clé ENTIÈRE `state:zeitbefunde` (zusatzSchreiben, repository.js:213-221) — à mesurer contre la porte de ligne de lib/storage.js avant toute conclusion.

## REVUE — passes 3/4 (11.11, ~14:00Z) : serveur et lenteur
- Constat : chaque geste relit puis réécrit la clé ENTIÈRE `state:zeitbefunde` (zusatzSchreiben l.213-221) ; `state:ist`/`state:anwesen` passent par `spiegelEintrag` (même forme). Ce n'est PAS une faute à router : ces trois clés sont déjà dans le déménagement vers des tables par ligne (lib/umzug/d6Ziele.js:20-22 → `ist_zeiten`, `durchfuehrung_kv_eintraege`, `zeitbefunde` ; `state:zeitbefunde` sous la Listen-Wache trg_19, d6Anmelden.js:29-36), propriété de lib/umzug. Rien de neuf pour le serveur côté module ; P021-F6 (RLS upsert) est chez s-droits.
- Aucun SQL écrit (aucune migration neuve nécessaire pour mes modules à ce stade).

## REVUE — passe 5 (CSS 390/820/1440) : NON lancée
L'ordre de départ du poste dit « Hotfix tablettes : porté par A.hotfix-bureau et A.hotfix-ma ; ne lance aucun tour responsive », alors que M2 (11:32Z) demande la passe 5. Question posée à M2. Seul ajout visuel de ce poste : la ligne `ze-ist-inzwischen` (classe existante `ze-funktion`, PR-tl-c-03), affichée seulement en cas de collision.

### POINT D'ARRÊT
Passes 1–4 faites (wagons 4 et 5 rendus). Passe 5 suspendue à la réponse de M2. Boîte vide.

## TRAIN 31 (11.11, ~12:00Z) — delta rejoué
- `git merge origin/coord/train-ecrans-5` (@d39850566f, train 31 en prod @40295b7045) : zeitbefund → 4b70b77ad5, abwesenheit → 46e27a00e8. Merge propre, aucun rebase.
- Migrations : AUCUNE dans les wagons 2–5 (diff supabase/migrations contre le train : vide) → rien pour le train 32.
- Bancs : zeitbefund + abwesenheit + durchführung (voisins) 281 fichiers / 3669 verts ; a/rev-abwesenheit-1111 90 / 763 verts ; eslint 0 ; build vert. Lignes inchangées (1467 / 1759).

### POINT D'ARRÊT
Delta rejoué sur le train 31, tout vert. Passe 5 (CSS) suspendue à la réponse de M2 (ordre « aucun tour responsive »).

## EXPRESS 31b + REVUE passe 5 (11.11, ~12:15Z) — RAPPORT FINAL du poste M1.c-zeit
- Merge `origin/coord/train-ecrans-5` @05b3aff10f (express 31b, hotfix écrans/tablettes) : zeitbefund → e6d530dd89, abwesenheit → 449b926629 ; propre ; aucun de mes fichiers touché par 31b. Delta rejoué : 281 fichiers / 3669 verts.
- Passe 5 (CSS NON responsive, taille par défaut — ordre M2 11:52Z ; le tour responsive est à A.hotfix-bureau / A.hotfix-ma) :
  - b91e35af46 : la ligne « Inzwischen gespeichert » (PR-tl-c-03) était une légende grise en capitales (`ze-funktion`) glissée entre le champ « bis » et « Speichern » dans la rangée flex → placée APRÈS le bouton, en puce ambre existante (`wchip amber ze-chip`). Aucune classe neuve (design.klassen-existieren vert).
  - Contraste des pilules abwesenheit (clair et sombre) : couleurs déjà relevées (tokens.js K-1902, amber 5,64:1) — rien à faire. Aucun débordement relevé dans les règles `ze-*`/`abw-*` (min-width:0, overflow-wrap posés).
  - Aucune faute responsive vue en passant → rien envoyé aux hotfix.
- Bancs finaux : Zeiterfassung + design 88 fichiers / 1122 verts ; build vert ; eslint 0. Lignes : Zeiterfassung.jsx 1759, repository.js 1467.

### Bilan du poste (11.11)
Wagons rendus à A : 2 (P022-1/2/3), 3 (PR-dispo-c-12, PR-tl-c-03, F22b, PR-gf-c-15), 4 (REV-ZB-17), 5 (REV-ZB-19). Aucune migration. Boîte M1.c-zeit vide. Routé : PR-gf-c-15 part App.jsx → A.u-app2.
Restes connus (non à moi ou non instruits) : .rouge profil dispo-c-12 (appelle la porte sans `erwartet`) ; abwesenheit `entscheiden`/`erfassen` écrivent la liste entière via App.jsx ; écritures blob entier → déménagement D6 (lib/umzug).

### POINT D'ARRÊT FINAL
Poste FINI. Têtes : a/rev-zeitbefund-1111 @(ce commit), a/rev-abwesenheit-1111 @449b926629. Rien en cours, rien en attente.

## REPRISE 13:32Z (M2) — express 31d + P051-F3/F4 (écran) + PR-tl-c-03
- Merge `origin/coord/train-ecrans-5` @eadc4e6a19 (express 31d, prod) → fd699490e1, propre. `git diff origin/coord/train-ecrans-5 HEAD -- src/modules/zeitbefund` = exactement mon delta (wagons 2–5 pas encore dans le train).
- 70f0e65368 P051-F3/F4 (routées par M1.c-durch) : la porte `durchfuehrungSetzen` passe `gesehen` (= `erwartet`) à `durchfuehrung.setzen` et rend sa `krankmeldung` ; Zeiterfassung dit « Krankmeldung nicht angelegt — der Befund ist gespeichert ; bitte die Krankmeldung unter Abwesenheiten nachtragen. » quand `angelegt:false`. Banc `p051-f3-f4-zeitbefund-durchfuehrung.test.js` : rouge 2 avant, vert 4 après.
- Intégration (worktree jetable : ma tête + origin/a/rev-durchfuehrung-1111 @74b50e79c4, merge propre) : bancs parcours-051 `krank-aus-durchfuehrung-still` et `zwei-tabs-feststellung-ueberschrieben` TELS QUELS → 2/2 verts ; zeitbefund + abwesenheit + durchführung voisins 257 fichiers / 3479 verts.
- PR-tl-c-03 : la sonde `tl-c-praesenz-zeit.rouge.test.js` (m2/p-tl-c-1111 @8260487ab3) était rejouée contre la PROD 31d, qui n'a pas encore le wagon 3 (76f9f40440). Rejouée ici, telle quelle, build de banc neuf, BANK_TMP court neuf, **TZ=UTC** (sous Europe/Berlin le monde de banc décale la semaine — défaut O1 connu de welt.mjs:99 — et les témoins tombent faussement : la sauvegarde de l'EL part sous la clé « 08.11-14.11.26 ») :
  - prod 31d : PR-tl-c-03 ROUGE (frappe effacée), PR-tl-c-02 rouge ;
  - ma tête : PR-tl-c-03 VERT (témoin 15:45 vert, frappe « 16:00 » gardée, l'écran dit « Inzwischen gespeichert: —–15:45 ») ; PR-tl-c-02 rouge (Präsenz-Kontrolle, pas à moi) ;
  - ma tête + a/rev-durchfuehrung-1111 : **4/4 verts**.
- Lignes : Zeiterfassung.jsx 1759, repository.js 1467. eslint 0.

## PASSE 5 CSS 390/820/1440 (11.11, ~14:00Z, accord M2 13:32Z — mes modules seulement)
Sonde locale (build de banc de la tête, monde PGlite, Chromium, réseau coupé hors 127.0.0.1, TZ=UTC, BANK_TMP court neuf) : Zeiterfassung, Abwesenheiten › Übersicht, Abwesenheiten › Zeiterfassung, profil Einsatzleitung, 390×844 / 820×1180 / 1440×900.
- Défilement de page : 0 partout. Élément qui sort de l'écran hors conteneur défilant : 0. Texte coupé (ellipsis/hidden) dans mes écrans : 0 (seules les légendes du menu `zentrale-glied-u`, voulues, pas à moi).
- Captures relues : 390 propre (fiches, onglets défilants voulus).
- FAUTE (styles.js, compte A) → A.hotfix-bureau (bus …6k2f) : le tableau Zeiterfassung (~1240 px) laisse « Durchführung »/« Mehr » hors cadre à 1440, et quatre colonnes à 1024/820 (défilement latéral sans indice). Rien à changer dans le module.
- Aucun changement de code dans cette passe.

### POINT D'ARRÊT
Wagon 6 rendu à A.chef-train (à fondre avec a/rev-durchfuehrung-1111 @74b50e79c4). Passe 5 faite, 1 FAUTE routée. Boîte vide. Rien en cours.
