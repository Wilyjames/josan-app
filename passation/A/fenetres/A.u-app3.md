# A.u-app3 — session_016ocQJZpkXUU1GqQqbfaoRX — 12.11 08:30Z
## Rôle et fichiers dont je suis le seul auteur
2e fenêtre App.jsx (chef : A.chef-uniques). Remplacements seuls dans src/legacy/App.jsx (wc 22520 ; styles 21440 ; roles 1901).
Seul auteur : src/__tests__/u-app3-1111/, u-app3-c-1111/, u-app3-e-1111/, u-app3-f-1111/, u-app3-g-1111/, u-app3-h-1111/, u-app3-archiv-1112/ ; RAPPORT-a-u-app3-*.md ; docs/schalter/lohn-ma-uuid-eindeutig-app.md.
## FAIT aujourd'hui
- e a/u-app3-e-1111 @d9e3283c89 — ①③④⑤ (bandeaux de lecture, RETEST, ZertPflege avec question et trace, gardes) + libellé nachweis_entfernt (verlauf/aktionen.js). Suite entière : 13 rouges, tous prouvés déjà rouges sur la 33 ou de timing. Rendu ; FAVORABLE ; train 34.
- f a/u-app3-f-1111 @0dbc1186ec — S2 maId (l.1351), F-BA02-02 statusVon (l.11322) ; contient m1/ba-02-ersatz. Bancs ciblés verts. Rendu ; FAVORABLE 34.
- h a/u-app3-h-1111 @d7479ab4a9 — AB-11/AB2-0 « Meine Meldungen » en lecture seule (l.20188/20336/20340/20450, imports l.438/468) ; echtzeitKarte refaite ; emporte g (inerte) ; contient m1/ba-05-suite. 1221 lecteurs verts. Rendu ; FAVORABLE 34.
- g a/u-app3-g-1111 @ed232b8017 — 477-7.3 kontoId dans 4 kontext + ein.relais, sur 33a (l-refus-8). 609/609. PAS rendu (voir J'ATTENDS).
- Avant : wagon 7 @b3bcb45c76, b @26d529dc2f, d @98336c0623, marge @104d431ce2 (rendus).
## EN COURS
- c : suite entière dans la fusion LOCALE non poussée local/c-garde-NE-PAS-POUSSER (worktree scratchpad/c = a/u-app3-c-1111 @31acbdcd51 + garde 6dfaaf9adb). Log : scratchpad/suite-c34.log. Ensuite : fusionner la 33b (ed6b4c7ad0) dans a/u-app3-c-1111, rejouer les lecteurs de la l.16734, trier les rouges contre la 33b, puis RENDU. Relance : cd scratchpad/c && env -u VITE_SUPABASE_{URL,KEY}_{PRODUKTION,STAGING} TZ=Europe/Berlin TMPDIR=$T BANK_TMP=$T npx vitest run --reporter=default --reporter=json --outputFile.json=…
- T34/T45 a/u-app3-t34t45-1112 @939cfcec1c (33b + m3/t34 + m3/t45) : l.225, l.5697, l.5712. Lecteurs d'App en cours (scratchpad/t34-lecteurs.log). RENDU après.
- archivage a/u-app3-archiv-1112 @b5907b8f46 (33b + m2/zero-plan-woche-archiv @37dc2b14dc) : travail en cours poussé, sans RENDU.
## À FAIRE ensuite
1. RENDU T34/T45. 2. RENDU c. 3. RENDU archivage, quand ses deux rouges sont levés. 4. g : RENDU quand les composants passent konto. 5. Plus tard : A#5 part App (après la lib d'A.chef-lib) ; 025-F4 et L27 dans c (après lotc).
## J'ATTENDS
- A.chef-lib : `plan.archivieren` au catalogue (standard ["master"]) — décision (a) du chef 07:50Z. Et M2 : droit lu côté serveur à la place de 'administrator' (rollen-inventar-wache). Pour l'archivage.
- Porteur (demandé à A par le chef, ~06:45Z) : AssistentFrage.jsx:534 et PlanungsPanel.jsx:283 passent `konto` à relaisVorschlagen. Pour g.
- M3.t34-45 : kennzahlenSchirm/logik.js:23-24 lit le droit par nom de rôle (rollen-inventar-wache rouge) → rechtOderStandard("sonder.vollzugriff",…) ou istAdmin. Signalé 08:28Z.
## Pièges connus
- Le hook .claude/hooks/session-start.sh reconstruit dist/ à chaque reprise, AVEC les clés prod : supprimer "${W:?}/dist" d'abord. Ne jamais construire dist/ (repli prod en dur dans src/supabase.js) : v10.oeil est un rouge attendu.
- Navigateur seulement dans un arbre qui contient la garde 6dfaaf9adb (`git merge-base --is-ancestor 6dfaaf9adb HEAD`).
- Les lecteurs qui évaluent une ligne d'App (ABW-FUHRPARK-03 `const meins=`, k3-w1h addWeek, n131) : garder la forme dans la ligne ; ajout après « ; » sur une autre ligne, ou `typeof X==="function"&&…`.
- Une nouvelle useQuery → node scripts/echtzeit-karte.mjs (w2-datenschicht P04).
- Un droit par nom de rôle (JS ou SQL) fait rougir rollen-inventar-wache ; un rechtOderStandard neuf exige l'entrée au catalogue (w4).
- Bus : refus si le texte contient `password\s*=` ; le push de coord/bus-1111 peut demander un merge.
## Règles
0 signature (pas de Co-Authored-By, commits -c user.name=A.u-app3 -c user.email=noreply@josan.invalid) ; 0 insertion App/styles/roles ; 0 navigateur hors garde ; 0 secret ; env -u VITE_SUPABASE_* au build et à vitest ; merge seulement ; pas de PR, stash ni force-push. Écart déclaré : aucun.
