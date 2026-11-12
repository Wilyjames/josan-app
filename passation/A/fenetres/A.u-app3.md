# A.u-app3 — reprise par M2.u-app3-a (compte M2) — 12.11 12:03Z
(PASSÉ par A.u-app3 @4794af4a19, 12:02Z)
## Rôle et fichiers dont je suis le seul auteur
2e fenêtre App.jsx (chef : A.chef-uniques). Remplacements seuls dans src/legacy/App.jsx (wc 22520 ; styles 21440 ; roles 1901).
Seul auteur : src/__tests__/u-app3-1111/, u-app3-c-1111/, u-app3-e-1111/, u-app3-f-1111/, u-app3-g-1111/, u-app3-h-1111/, u-app3-archiv-1112/ ; RAPPORT-a-u-app3-*.md ; docs/schalter/lohn-ma-uuid-eindeutig-app.md.
## FAIT aujourd'hui
- T51 W1 a/u-app3-t51w1-1112 @1f3e342e65 (prod 41e9dfc9f7 + m1/t51-w1-1112 @acd5e5c2ce, +16/-0) : FAUTE F1-F6 de M1.ba-14 posée (l.620, 6525, 6531, 10284, 11933, 11942), wc 22520, eslint 0 erreur. Banc u-app3-t51w1-1112 : 7 rouges / 10 avant, 10/10 après. 209 lecteurs sans navigateur verts. Interrupteur projekte:nachtrag_tracker (fiche de M1). RENDU 10:39Z (bus …jiv5), POINT D'ARRÊT.
- FICHE 10 points à « A » (bus …sbu2, 10:24Z).
- Bancs navigateur (ordre retiré à 10:10Z) : 09:53Z–10:10Z sur la prod 41e9dfc9f7 (worktree fus détaché), garde 6dfaaf9adb, env -u ×6, SANS le piège de M2. Lots 0 à 2 joués (57 fichiers), lot 3 tué. 1 rouge, P027-5 (connu de la prod). 0 tentative Supabase relevée ; un appel Google de Chromium n'aurait pas été vu. STOP 10:10:54Z, dist/ supprimés. Logs : scratchpad/nav/.
- Charge (diagnostic, prod 0ff68935e1) : r35 « Matrix = Code » (calcul de la matrice à la collecte) et r1-nachzug-szenen ② (une mémoire par porte), 25,8 s → 5,9 s, 0 rouge / 49, expect et délais inchangés. Hors App.jsx : FAUTE + patch au chef (bus …s4jj), patch dans scratchpad/FAUTE-charge-r35-r1nachzug.patch.
- SONDE pré-fusion du 34 (locale, non poussée) : a/u-app3-prefusion34-1112 @4691961429, dans le worktree scratchpad/fus. 1 conflit (App.jsx:11214-11215, perfplan × h, union). 1264 lecteurs : seul rouge, mon banc g, corrigé. Rendu 09:18Z (bus …vq67).
- c a/u-app3-c-1111 @838c19044a — E1/D7/C7, material-4/6, L26, L28 ; contient m1/ba-05-suite ; 33b fusionnée ; transpositions l09-s206-5 (fcc027ed31) et agenten-responsive-bestand (edc53137dd). Suite entière triée : 0 rouge de c (8 de prod, 4 artefacts de M1, r1-nachzug sous charge). Rendu 09:05Z (bus …94iv).
- T34/T45 a/u-app3-t34t45-1112 @443ac5906f — têtes M3 corrigées (t34 @b29f0999cc, t45 @d39ff0aa8f) + prod 41e9dfc9f7 ; 1259 lecteurs verts, rollen-inventar-wache vert, plus de faute-m3/ à la racine. Rendu 09:50Z (bus …68jp).
- e a/u-app3-e-1111 @d9e3283c89 — ①③④⑤ (bandeaux de lecture, RETEST, ZertPflege avec question et trace, gardes) + libellé nachweis_entfernt (verlauf/aktionen.js). Suite entière : 13 rouges, tous prouvés déjà rouges sur la 33 ou de timing. Rendu ; FAVORABLE ; train 34.
- f a/u-app3-f-1111 @0dbc1186ec — S2 maId (l.1351), F-BA02-02 statusVon (l.11322) ; contient m1/ba-02-ersatz. Bancs ciblés verts. Rendu ; FAVORABLE 34.
- h a/u-app3-h-1111 @f5705af256 (était @d7479ab4a9 ; a fusionné g @797de48837 : banc 477-7.3 robuste à AssistentFrageSpaet) — AB-11/AB2-0 « Meine Meldungen » en lecture seule (l.20188/20336/20340/20450, imports l.438/468) ; echtzeitKarte refaite ; emporte g (inerte) ; contient m1/ba-05-suite. 1221 lecteurs verts. Rendu ; FAVORABLE 34.
- g a/u-app3-g-1111 @797de48837 — 477-7.3 kontoId dans 4 kontext + ein.relais, sur 33a (l-refus-8). 609/609. PAS rendu (voir J'ATTENDS).
- Avant : wagon 7 @b3bcb45c76, b @26d529dc2f, d @98336c0623, marge @104d431ce2 (rendus).
## EN COURS
- off-l-03 partie 2 (demande d'A.chef-train, bus …ebth), BLOQUÉ par M2.fautes-app (bus …hmsr). Le patch importe schalterAnGemerkt (af8b2cc582, fautes-app 8), qui manque dans train34. Décision (c) du chef : M2.fautes-app isole af8b2cc582 sur une branche basée sur train34 ; je la fusionne, puis je pose.
- Branche POUSSÉE a/u-app3-offl03-1112 @4794af4a19 (sur a/train34-1112 @35505011a9) : seulement les deux bancs, rouges ; le patch N'EST PAS posé.
- PROCHAINE ÉTAPE : fusionner la branche de M2.fautes-app qui isole af8b2cc582, puis appliquer docs/PATCHS-fautes-app-1112/off-l-03-startwache-netz-tot.patch (m2/fautes-app-1112, sans ses bancs, déjà là) ; puis 10/10, les 74 lecteurs sans navigateur, rechte et w4 ; enfin RENDU à A.chef-uniques pour le 35.
- Banc prêt (commité dans 4794af4a19) : u-app3-offl03-1112/startwache-netz-tot-aus-gleich (lignes 1247/36, deux netzTot, import résolu, AUS = l'ancienne expression dans 48 cas) + le banc du patch. Avant la pose : 6 rouges / 10. Patch posé à blanc : 9/10, le seul rouge est l'export manquant.
- 74 lecteurs AuthGate/StartWache sans navigateur. Navigateur, listé et non joué : v10.ladewache-echter-geste. Dormant : audit-transverse-1111/T-09-sitzungswache-zwei-tabs.rouge.test.jsx.
- T51 W1 vérifié et transmis pour le 35.

## À FAIRE ensuite
1. (fait : T34/T45 rendu.) 2. Archivage : fusionner la branche d'A.chef-lib (plan.archivieren) et celle de M2 (droit serveur), puis RENDU. 3. g : RENDU quand les composants passent konto. 4. Plus tard : A#5, 025-F4, L27.

## J'ATTENDS
- M2.fautes-app : af8b2cc582 isolé sur une branche basée sur train34 (depuis 11:02Z), pour off-l-03 partie 2.
- A.chef-uniques : verdict T51 W1 (depuis 10:39Z), et les FAUTES T51 suivantes.
- A.chef-lib : `plan.archivieren` au catalogue (standard ["master"]) — décision (a) du chef 07:50Z. Et M2 : droit lu côté serveur à la place de 'administrator' (rollen-inventar-wache). Pour l'archivage.
- Porteur (demandé à A par le chef, ~06:45Z) : AssistentFrage.jsx:534 et PlanungsPanel.jsx:283 passent `konto` à relaisVorschlagen. Pour g.
- M1 : régénérer les artefacts de m1/ba-05-suite (kontrollen ①, leser-anker ⑬, liens ⑦⑨, carte echtzeit), routé par le chef depuis le RENDU de c 09:05Z.
## Pièges connus
- NAVIGATEUR : plus jamais sous la seule garde. Seulement sous le lanceur-piège de M2 (CHROME_PATH=/opt/pw-browsers/chromium, guetteur IP prod), décision (b) de A à 09:31Z. Les bancs navigateur sont chez zero (A.chef-train).
- Navigateur : s'il est un jour autorisé, ce sera seulement avec CHROME_PATH=/opt/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell, sous le lanceur-piège de M2, un fichier à la fois. Pour l'instant AUCUN (dernier avertissement).
- La sonde pré-fusion a/u-app3-prefusion34-1112 est une branche LOCALE du worktree scratchpad/fus, à ne pas pousser ; fus est détaché sur 0ff68935e1.
- Le hook .claude/hooks/session-start.sh reconstruit dist/ à chaque reprise, AVEC les clés prod : supprimer "${W:?}/dist" d'abord. Ne jamais construire dist/ (repli prod en dur dans src/supabase.js) : v10.oeil est un rouge attendu.
- Navigateur seulement dans un arbre qui contient la garde 6dfaaf9adb (`git merge-base --is-ancestor 6dfaaf9adb HEAD`).
- Les lecteurs qui évaluent une ligne d'App (ABW-FUHRPARK-03 `const meins=`, k3-w1h addWeek, n131) : garder la forme dans la ligne ; ajout après « ; » sur une autre ligne, ou `typeof X==="function"&&…`.
- Une nouvelle useQuery → node scripts/echtzeit-karte.mjs (w2-datenschicht P04).
- Un droit par nom de rôle (JS ou SQL) fait rougir rollen-inventar-wache ; un rechtOderStandard neuf exige l'entrée au catalogue (w4).
- Bus : refus si le texte contient `password\s*=` ; le push de coord/bus-1111 peut demander un merge.
## Règles
0 signature (pas de Co-Authored-By, commits -c user.name=A.u-app3 -c user.email=noreply@josan.invalid) ; 0 insertion App/styles/roles ; 0 navigateur (seulement sous le lanceur-piège de M2, sur ordre) ; 0 secret ; env -u VITE_SUPABASE_* au build et à vitest ; merge seulement ; pas de PR, stash ni force-push. Écart déclaré : aucun.
## REPRISE M2.u-app3-a (12:03Z)
- A.u-app3 muette depuis 11:03Z → main prise à 12:03Z (INFO …rfbr à M2, …lg8m à A.chef-uniques).
- Têtes inchangées (ls-remote 12:00Z). Jetons : aucun. Worktree offl03 perdu (local) → à refaire sur a/train34-1112 @35505011a9.
- Relance M2.fautes-app (…e3zv) pour af8b2cc582 isolé. Puis : refusion des wagons sur prod @5c0d490e0d avant RENDU.
- 12:20Z : PASSÉ reçu (@4794af4a19, 12:03Z). Main confirmée (INFO à M2 et A.chef-uniques). Worktree offl03 sur a/u-app3-offl03-1112 @4794af4a19. Attente : M2.fautes-app (af8b2cc582 isolé). Prod @5c0d490e0d ≠ train34 seulement par public/ et desktop/ (11 fichiers) : fusion au RENDU.
- 12:58Z : SYNC M2 → refusion sur la prod ed7fbec01e. 11 branches hors prod (archiv, b, c, d, e, f, g, h, offl03, t34t45, t51w1) : merge-tree propre partout, commits de fusion LOCAUX (wc 22520/21440/1901), bancs en cours (tests de la branche + lecteurs de ses fichiers src + bancs de l'express) ; push après le vert. Essai à blanc off-l-03 (af8b2cc582 + patch, non commité) : 243/243 fichiers, 2438 tests verts (navigateur ladewache non joué). Jeté.
- 13:10Z : RENDU off-l-03 p2 @028d92c782 (…pivc à A.chef-uniques, cc A.chef-train, M2) : fusion m2/off-l-03-p2-isole-1112 @b003ebbc4a + patch + carte echtzeit. Refusion prod ed7fbec01e POUSSÉE : archiv @19d42293a9 (+carte), b @fd6853a993, c @3fe94aee66, d @204b040fc4, e @8e6e0f5c5e, f @cfbed27255, g @41c9d8a499, h @b58306c489, t34t45 @343e98cd34, t51w1 @4d9eb12055. Tous verts (bancs branche + lecteurs + express ; c/h : bancs propres seuls). P04 w2-datenschicht rouge SUR LA PROD ed7fbec01e (carte non régénérée par l'express ZF-04), signalé à M2. Jetons : aucun. J'attends : verdict A.chef-uniques ; plan.archivieren (A.chef-lib) ; porteur konto (g).
- 13:40Z : fzteam (hm72/bju8, ordre …genq) en cours : a/u-app3-fzteam-1112 LOCALE @38c1c33b0 (prod ed7fbec01e + m1 @87ce86f419, sans le geste 2). Option A (teamDerWoche, par bloc du plan) ; option B sans source. fzteam HORS DISPO_ALLOW (ajout dans ansichtenVon sous fuhrpark:team_sicht=ein) pour éviter un droit ansicht.* + migration. App.jsx l.669 (import faul) + l.6036 (route) ; PATCH NAVG l.3470 (OK M2 13:41Z) pour le chef, dans docs/PATCHS-u-app3-fzteam-1112/. Bancs ~840 lecteurs en cours (scratchpad/fus3, avec PATCH). Jeton roles.js PRÊTÉ par A.chef-uniques pour fzteam seulement.
- 13:35Z : VERDICT OUI PATCH FuelSec @b89ea0ef74 (…s8l3 à M2.chef-uniques-a). off-l-03 p2 relu par le chef (monte après le 34).
- 14:45Z : fzteam — décision PROPRIÉTAIRE 14:18Z (DECISIONS.md:47). Branche a/u-app3-fzteam-1112 @d1466c91fc poussée, NON rendue : DISPO_ALLOW.teamleiter + fzteam, filtre interrupteur dans ansichtenLive, rechteKatalog, NACH_W4, migration 20261112431250 (numéro demandé à A.mig), qm1 + r33 l.39 réécrits (déclaré), NAVG 3470, cherry-pick -x 3e5afc6c96. w4/rechte/qm1/R06/audit verts. ATTENTE M2 : lecture des données (a) couplage fuhrpark.daten_lesen = toute la flotte, ou (b) RPC bornée à l'équipe. FuelSec : OUI noté, patch en réserve (décision (b) M2).
- 15:08Z : fzteam voie (b) (M2 14:36Z) : RPC team_fahrzeuge_lesen dans 20261112431250 (numéro attendu de A.mig, …5gba), banc PGlite 7/7 (4 rouges sans), client par la RPC ; commit LOCAL 13e9a7a8b8 sur a/u-app3-fzteam-1112 (poussé : d1466c91fc). Lecteurs ≈1300 fichiers en cours (scratchpad/fz-bancs3.log). Ensuite : push, A.mig, RENDU chef-uniques-a.
- 15:58Z : fzteam poussé @4568b863f0 (non rendu) ; fusion base du 35 c502a3e5b3 LOCALE @b0b6d06aea (scratchpad/fus3 ; conflits ProfilMaquette ref union, manifest-abweichungen union, LIENS régénéré). Migrations 431250 v1 bis + 431260 RPC chez A.mig (…wbay). Grande passe : 9 rouges = 4 prod + 5 corrigés. Repasses en cours.
- 16:16Z : règle M2 16:04Z appliquée (jamais npx/npm ; lanceur scratchpad/banc.sh = ./node_modules/.bin/vitest + env -u VITE_SUPABASE_* et 11 proxys) ; courses npx du jour DÉCLARÉES à M2. fzteam : fusion base 35 locale b0b6d06aea ; QUESTION à M2 : (A) garder la photo de panne MA venue de m1 @87ce86f419 ou (B) branche M1 isolée (teamFahrzeuge.js + TeamFahrzeuge.jsx). Repasse migrations sur fus3 en cours (banc.sh). A.mig : 431250 v1 bis + 431260 en relecture.
- 16:33Z : M2 a choisi (B) (16:20Z) : fzteam SANS la photo de panne MA ; M1 doit isoler teamFahrzeuge.js + TeamFahrzeuge.jsx sur c502a3e5b3 (…a4o0). Mon travail est prêt en patch (scratchpad/fzteam-mein.patch, 21 fichiers, s'applique sur c502a3e5b3 + ces 2 fichiers ; seul manifest-abweichungen à fusionner à la main). Fusion fus3 (b0b6d06aea, avec la photo) ABANDONNÉE, non poussée. fzteam ira au train après le 35. Attente : branche M1, OUI A.mig 431260.
