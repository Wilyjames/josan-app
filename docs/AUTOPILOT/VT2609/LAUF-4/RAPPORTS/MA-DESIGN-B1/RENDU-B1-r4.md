# MA-DESIGN-B1 · B1-r4 — les 5 consignes de B

1. **Coque A1 fusionnée** (claude/ma-design f34eb327dd, sans conflit). Classes de la palette TELLES QUELLES : .mx-trow (~77 px), .mx-cav rond 50 px, .mx-tseg en pilules, texte 17/15, .mx-tdk 450 px. team-b1.css : retirés `.mx-tseg button{white-space:nowrap}`, `.mx-tseg.mx-team-seg2{grid-template-columns}` et le forçage `.mx-tl-head{display:flex}` au téléphone ; aucune classe parallèle.
   **Porte** (coque entière, werkzeug/coque-team.cjs ; bandes 120 + --tolerance 3) :
   | | brut (ecart-bandes.cjs) | masque héros + pastilles (werkzeug/ecart-bandes-maske.cjs) | avant (B1-r2) |
   |---|---|---|---|
   | team.png, 390, DPR 530/390 | 23,64 % | **10,83 %** | 31,00 % |
   | dk-team.png ÷ 1,083 → 1269×825, DPR 1 | 15,40 % | **5,43 %** | 47,05 % (autre échelle) |
   Masque : app = rectangles DOM .mx-hero / .mx-ub / .mx-tseg i (coque-team.cjs RECTS=) ; maquette = bloc vert sombre du héros + composantes rondes vert de statut (10–60 px). Rien d'autre n'est masqué.
   Côte à côte : b1r4-cote-390.jpg, b1r4-cote-1269.jpg. Les 3 plus gros écarts restants, avec leur cause :
   1. teintes d'avatar (.mx-cav --c) : Bau or `--mx-gold-tief` contre orange, Alle bleu nuit contre bleu, Sakra/Brett lila → couleurs de la maison (A 05:31Z : « les couleurs restent celles de la maison ») ; la carte AB est dans l'écran B1 (TeamChats.jsx), c'est donc A qui tranche ;
   2. bouton flottant « Neue Nachricht » or contre vert, et décalage de 28 px de la barre du bas (le FAB est empilé au-dessus du J, fm7e : on le garde) → écran B1 / décision fm7e ;
   3. rendu du texte (anticrénelage, graisse « Archiviert ») sur toutes les lignes, et pilules sans icône (★/🔔 dans dk-team) → composant palette .mx-tseg (A1).
2. **« Anträge & Belege »** : AntraegeKnopf.jsx → MaKopfSlot de la coque (portail dans header.mx-top). Plus aucun bouton dans le corps (TeamChats : .mx-tl-head retiré, le titre « Team » est celui de la coque ; TeamKopf : bouton retiré). Repli ma.kopf=alt seulement : `ersatz` = le bouton d'avant.
   SIGNALÉ à B : la place est posée par MaKopfTor (KopfSlotPlatz, L73), le composant de la fuite viewAs relevée par C (glockePalette → markGelesen sur le `who` affiché, L37-44). Rien n'a été contourné : défaut côté A.
   tap-team.cjs : 14 tailles × 2 thèmes = 28 passes, EXIT=0, 0 rouge (nouveaux rouges : antraege-im-koerper, -nicht-im-kopf, -verdeckt, -tap, en Chats et en Für dich). Contre-preuve sur les anciens TeamChats/TeamKopf : EXIT=1, 4 rouges.
3. **md-i → svg.mx-i** : Ikon.jsx (`className="mx-i"`), TeamChats.jsx (coche) ; `grep md-i src/modules/maTeamB1` = 0.
4. **quittungFaellig({quittiert, maId, msgs})** (dispoFaden.js, pure), utilisée par l'effet de DispoFaden. Banc team-dispo-quittung-faellig.test.jsx : il EXÉCUTE l'effet réel (useEffect lancé sur place) : en viewAs (maAnsichtLesequittung) setMsgs n'est jamais appelé, hors viewAs il est appelé une fois. EXIT=0 (3/3). Mutant M-quittung (retirer `!!quittiert &&`) : EXIT=1, ①② rouges (b1r4-m-quittung-mutant.txt).
5. **Sous-écrans de B2** : src/modules/maTeamB2/ pris de claude/ma-design-b2 eb4c056640 (ACCEPTÉ), plus src/modules/maTabbarB2/demoDaten.js de la même tête (le seed seedPalette.maTeamB2.js en dépend, chargé par le glob des seeds). Pas de fusion de toute la branche (198 fichiers, dont des migrations). Import STATIQUE dans TeamMaB1 (b2 toujours vrai ; groupe en viewAs : gesperrt). Banc dans l'app : werkzeug/sous-ecrans-recouvrement-app.cjs (coque réelle ?demo=ma, vrai tap sur la ligne gruppe / brett), 320×568, 568×320, 844×390, 390×844 → EXIT=0 : « Gelesen & verstanden » ne passe jamais sous .mx-comp/.mx-ro (4 boutons du Brett ; les groupes de ?demo=ma sont déjà confirmés, ils n'ont pas de bouton ouvert).

Décisions validées par B, reprises : « Neue Nachricht » ouvre le fil Disposition ; Umfrage, Termin, Sprache et Korrektur restent dans ChatFil (« Alle Funktionen ») ; CH-03 en brouillon prérempli.
