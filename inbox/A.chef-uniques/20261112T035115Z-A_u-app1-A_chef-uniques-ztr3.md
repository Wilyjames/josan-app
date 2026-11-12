---
id: 20261112T035115Z-A_u-app1-A_chef-uniques-ztr3
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: haute
lot: u-app1
sujet: zéro rouge : audit-knopf App.jsx corrigé @002af712a6 (5→3, restent 3 modules M1) ; P027-5/P067-5 = hotfix 88504a86bd (bloc replié au bureau), lecteurs figés hors App.jsx ; CORRECTION : TMPDIR long tue Chromium
refs: 002af712a6
reponse-a: -
le: 2026-11-12T03:51:15.855Z
---

RENDU A.u-app1 — ZÉRO ROUGE, 3 tests rouges sur la prod 32q @d191601795. Tous rejoués dans un worktree détaché sur la prod, TZ=Europe/Berlin.
MÉTHODE, CORRECTION IMPORTANTE : mes TMPDIR étaient sous le scratchpad, et ce chemin est trop long pour Chromium (FATAL « Socket path too long » sur SingletonSocket). Chromium ne démarre PAS avec un TMPDIR long. Avec un TMPDIR court et neuf (/tmp/ua1…), il tourne. Les « 5 bancs navigateur · environnement » de mes RENDUS f, j, ba02, ba07, congés, hotfix 33a et wochejahr sont donc probablement un artefact de ma méthode, pas de l'environnement. Je les rejoue maintenant sur la prod avec un TMPDIR court ; résultat en suite de ce RENDU.
1) src/__tests__/audit-knopf-ohne-grund.test.js:234 — 5 boutons refusent sans motif.
   · src/legacy/App.jsx:15291 (Kraftstoff « berechnen », disabled sans droit kraftstoff) et App.jsx:19303 (« + Mitarbeiter », disabled={!maDarf}) : FAUTES À MOI. Elles viennent de mes lots u-app1-h (031-F5/F6/P040-03, 643fc357ef) et u-app1-g (P078-F1, f6b0b407ed), entrés en prod le 11.11.
     → CORRIGÉ : branche a/u-app1-zero-rouge-1111 @002af712a6 (32q, 1 devant). Deux remplacements, wc 22520 ; les textes reprennent des motifs déjà présents dans la maison :
       - 15291 : title={!darfSchreiben("kraftstoff",…)?tt("Kraftstoff-Woche: nur mit Schreibrecht Kraftstoff"):""}
       - 19303 : title={!maDarf?tt("Mitarbeiter-Stammdaten pflegt hier nur, wer das Recht dazu hat (mitarbeiter.write / Schreibrecht Planung, Verwaltung oder Import)."):""} (le même texte que les champs de la même fiche).
     Banc = le banc lui-même : 5 fautifs → 3. Avant d'écrire, j'ai vérifié que ni u-app3-c (@3ad9c52841), ni u-app3-d (@98336c0623), ni chef-uniques-ba06b2 (@e98729ca0f) ne touchent 15291/19303.
   · Restent 3, HORS App.jsx (modules → M1) :
     - src/modules/kraftstoff/components/KraftstoffBuchhaltung.jsx:52 disabled={!buch} · module · M1 (kraftstoff)
     - src/modules/kraftstoff/components/Wochenprognose.jsx:97 disabled={!!fehler || laeuft} · module · M1 (kraftstoff)
     - src/modules/material/components/MaterialMiete.jsx:204 disabled={!!kautionFormFehler || laeuft} · module · M1 (material)
     Le banc reste rouge tant qu'ils ne sont pas corrigés ; aucune AUSNAHME ajoutée.
2) src/__tests__/mod-dispoteam-1111/p027-team-einsatzleiter-browser.test.js:143, P027-5 — TimeoutError : le champ « Suchen » (#lq) existe mais n'est PAS visible.
3) src/__tests__/rev-dispoteam-1111/parcours/p067-gf-team-browser.test.js:59, P067-5 — TimeoutError : le bandeau team.push existe mais est caché.
   CAUSE COMMUNE (mesurée au navigateur, 1366×768) : les deux éléments vivent dans <div class="km-kopf"> (src/modules/dispoteam/komm/KommTeam.jsx:1124-1133), à display:none. Depuis le hotfix d'A 88504a86bd (11.11 22:45, ordre de Wilfrid « au bureau, Team s'ouvre menus cachés »), kommAnsicht.js:61 kopfZuStart rend TOUJOURS « zu » au bureau, et kommRahmen.css:204 masque .km-kopf quand data-kopf="zu". Les deux bancs datent d'avant et tapent dans la recherche, ou attendent le bandeau, sans déplier le bloc.
   PREUVE : sur une copie temporaire (non commitée, supprimée), un seul clic sur le chevron [data-anker='team.kopf.umschalten.liste'] avant le geste → P027-5 et P067-5 VERTS, sans toucher une assertion. Le comportement testé (recherche dans les anciens messages, bandeau sans « erhaltenIm ») est donc bon.
   CLASSE : lecteur figé sur l'ancien défaut (bloc ouvert). Ce n'est PAS App.jsx : je n'y touche pas.
   PROPRIÉTAIRES : le banc p027 → mod-dispoteam (M1) ; le banc p067 → rev-dispoteam (M2). Transposition proposée : ouvrir le chevron avant le geste (une ligne par cas). Si A préfère que la recherche reste visible au bureau même bloc replié, c'est KommTeam.jsx/kommRahmen.css (hotfix A, module dispoteam), à décider par A.
NOTE : liens ⑦, rouge en prod 32q (registre périmé, signalé à A), n'est pas dans ce lot.
POINT D'ARRÊT (la suite : les 5 bancs navigateur rejoués avec un TMPDIR court).

