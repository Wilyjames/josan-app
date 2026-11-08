# MA-DESIGN-B1 · B1-r4 — les 5 consignes de B

1. **Coque A1 fusionnée** (claude/ma-design f34eb327dd, sans conflit). Classes de la palette TELLES QUELLES : .mx-trow (~77 px), .mx-cav rond 50 px, .mx-tseg en pilules, texte 17/15, .mx-tdk 450 px. team-b1.css : retirés `.mx-tseg button{white-space:nowrap}`, `.mx-tseg.mx-team-seg2{grid-template-columns}` et le forçage `.mx-tl-head{display:flex}` au téléphone ; aucune classe parallèle.
   **Porte BRUTE** (ordre de Wilfrid relayé par B, URGENT 06:09Z : sans masque, aucun écart accepté) — coque entière .maapp
   (werkzeug/coque-team.cjs), scripts/maquette/ecart-bandes.cjs, bandes 120 + --tolerance 3, seuil < 5 % :
   - team.png, 390, DPR 530/390 : **23,64 %** → ROUGE (B1-r2 : 31,00 %)
   - dk-team.png ÷ 1,083 → 1269×825, DPR 1 : **15,40 %** → ROUGE
   Côte à côte : b1r4-cote-390.jpg, b1r4-cote-1269.jpg. La mise en page tient (lignes, avatars ronds 50 px, pilules,
   450 px) ; l'écart est la couleur et le style, presque tout dans des jetons que la coque n'a pas — voir RESTE.

## RESTE (aucun écart accepté) — un propriétaire par ligne
Valeurs relevées au pixel dans ecrans/team.png (approchées, anticrénelage) : à relever exactement par A/A1.
| # | Écart avec team.png / dk-team.png | Ce qu'il faut | Propriétaire |
|---|---|---|---|
| 1 | Héros : nuit + or au lieu du dégradé vert (≈ #046051 → #0C896B), maison en filigrane, « Ich bin da » blanc | jetons Team du héros + variante Team de .mx-hero | A / A1 (coque, ma-app.js) |
| 2 | Teintes d'avatar : Bau orange ≈ #EA8F24, Alle bleu ≈ #1D8FE5, Unterweisung ardoise ≈ #6A8EA4, Sakra/Brett violet ≈ #7B5BD8 ; initiales sur fond pâle | jetons --mx-team-* (catégories) à la racine .maapp | A / A1 ; puis B1 les met dans TeamChats.jsx (AB) |
| 3 | Pastilles non lues, compteurs des pilules, heure « non lue » : vert de l'image (≈ #2ECC77) au lieu de --st-ok (#2A6B45) | jeton vert de l'image | A / A1 |
| 4 | « Anträge & Belege » et « Neue Nachricht » : vert de l'image (≈ #1FBB8B / #1DAB61) au lieu de l'or | jeton d'action Team | A / A1 ; B1 pour .mx-team-fab (team-b1.css) |
| 5 | Pilule active ≈ #D9FDD1 (vert pâle) au lieu de --akzent-weich ; icônes dans les pilules au bureau (dk-team) | .mx-tseg | A1 |
| 6 | Tailles de police : jetons --mx-fs-* à la racine .maapp (absents aujourd'hui ; les règles B1 utilisent --fs-*) | jetons --mx-fs-* | A / A1, puis B1 les reprend |
| 7 | Graisse : « Archiviert » et titres de ligne (halo du bandeau push : FAIT, plus d'ombre intérieure) | team-b1.css | B1 (après 3 et 6) |
| 8 | Données de démo Team (monde palette) : textes et comptes déjà comme l'image ; à revérifier une fois 1–6 posés | seedPalette.maTeamB1.js | B1 |
Exception tenue : cible tactile ≥ 44 px.

2. **« Anträge & Belege »** : AntraegeKnopf.jsx → MaKopfSlot de la coque (portail dans header.mx-top). Plus aucun bouton dans le corps (TeamChats : .mx-tl-head retiré, le titre « Team » est celui de la coque ; TeamKopf : bouton retiré). Repli ma.kopf=alt seulement : `ersatz` = le bouton d'avant.
   SIGNALÉ à B : la place est posée par MaKopfTor (KopfSlotPlatz, L73), le composant de la fuite viewAs relevée par C (glockePalette → markGelesen sur le `who` affiché, L37-44). Rien n'a été contourné : défaut côté A.
   tap-team.cjs : 14 tailles × 2 thèmes = 28 passes, EXIT=0, 0 rouge (nouveaux rouges : antraege-im-koerper, -nicht-im-kopf, -verdeckt, -tap, en Chats et en Für dich). Contre-preuve sur les anciens TeamChats/TeamKopf : EXIT=1, 4 rouges.
3. **md-i → svg.mx-i** : Ikon.jsx (`className="mx-i"`), TeamChats.jsx (coche) ; `grep md-i src/modules/maTeamB1` = 0.
4. **quittungFaellig({quittiert, maId, msgs})** (dispoFaden.js, pure), utilisée par l'effet de DispoFaden. Banc team-dispo-quittung-faellig.test.jsx : il EXÉCUTE l'effet réel (useEffect lancé sur place) : en viewAs (maAnsichtLesequittung) setMsgs n'est jamais appelé, hors viewAs il est appelé une fois. EXIT=0 (3/3). Mutant M-quittung (retirer `!!quittiert &&`) : EXIT=1, ①② rouges (b1r4-m-quittung-mutant.txt).
5. **Sous-écrans de B2** : src/modules/maTeamB2/ pris de claude/ma-design-b2 eb4c056640 (ACCEPTÉ), plus src/modules/maTabbarB2/demoDaten.js de la même tête (le seed seedPalette.maTeamB2.js en dépend, chargé par le glob des seeds). Pas de fusion de toute la branche (198 fichiers, dont des migrations). Import STATIQUE dans TeamMaB1 (b2 toujours vrai ; groupe en viewAs : gesperrt). Banc dans l'app : werkzeug/sous-ecrans-recouvrement-app.cjs (coque réelle ?demo=ma, vrai tap sur la ligne gruppe / brett), 320×568, 568×320, 844×390, 390×844 → EXIT=0 : « Gelesen & verstanden » ne passe jamais sous .mx-comp/.mx-ro (4 boutons du Brett ; les groupes de ?demo=ma sont déjà confirmés, ils n'ont pas de bouton ouvert).

Décisions validées par B, reprises : « Neue Nachricht » ouvre le fil Disposition ; Umfrage, Termin, Sprache et Korrektur restent dans ChatFil (« Alle Funktionen ») ; CH-03 en brouillon prérempli.

## ÉCART PROPOSÉ — incohérence entre deux images (A décide ; B a tranché « 3 » provisoirement)
Ligne BS-014 de Team : **3** non-lus, alors que team.png en montre **1** ; heute-vor.png montre « Schicht-Chat BS-014 · 3 ».
C'est le même fil (b_09-11-15-11-26_b0) dans un seul monde de données : demande de A (6ak0), tranchée par B.
Côte à côte : `b1r4-ecart-bs014-1-contre-3.png`.
- Beauté : aucun défaut. Même pastille verte .mx-ub, même place et même taille qu'en image ; un chiffre comme en image, rien de rogné ni de serré.
- Serveur : aucun problème. Le compte vient des données (chat:konv:*, gelesenVon) via useSchichtUnread, la même voie qu'en prod. Le monde palette est DEV seulement.
- Plus tard : aucun problème. Heute et Team lisent le même fil, donc ils restent d'accord. Si A choisit 1, il suffit de deux messages marqués lus dans le seed, sans toucher au code.
