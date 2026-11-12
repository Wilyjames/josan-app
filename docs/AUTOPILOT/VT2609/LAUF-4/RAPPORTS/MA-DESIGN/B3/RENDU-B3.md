# RENDU B3 — Tank + Material (palette le propriétaire) — branche claude/ma-design-b3, coque f34eb327dd fusionnée (une fois)

## Mesures brutes (ecart-baender.cjs ; STRICT · TOL3 · BANDES+TOL3) — images : rendu-app-*, rendu-palette-*, rendu-ecart-*
| écran | 390 px | bureau (×1/1,083) |
|---|---|---|
| Tank | 13,5 · 7,8 · 3,3 % | 10,1 · 7,1 · 3,9 % |
| Material | 19,2 · 14,9 · 5,6 % | 13,7 · 11,5 · 6,4 % |
Le seuil brut < 5 % n'est PAS atteint (strict 10–19 %) ; ce qui reste est hors de mon périmètre (coque : cloche/bouton or, tailles `--fs-*` vs `--mx-fs-*` à venir de A1) ou donnée (Inspektion : champ werkstattTermin câblé, repli sinon).

## Diff de montage (App.jsx, mes 6 lignes)
L636 + KraftstoffEinstieg · L739 + MaterialMaEinstieg · L20023 `<MaAntraege onTeam=…` · L20043 `<MaterialMaEinstieg Alt={MaterialMaBereich} onTeam=…` · L21467 `MaAntraege({onTeam,…` · L21494 `<KraftstoffEinstieg Alt={KraftstoffBereich} onTeam=…`.

droits-fuites : objets touchés = aucun droit, aucune migration, aucune matrice ; bancs-gardes = EXIT 0 sur maB3 (33/33 avec audit-gesten), banc bundle EXIT 0 (« SEED ABSENT DU BUNDLE DE PROD, 10 marques »).

## Tests
- `npx vitest run` complet (avant fusion de f34eb327dd) : EXIT 1 — 46 rouges / 28 fichiers. Sur la coque seule : 34 / 21 fichiers. Écart de 11–12 rouges = base (v2-socle/hotfix : domaine `chat_gruppen` → 58 domaines au lieu de 57 dans 6 bancs matrice ; ChatTermin/todoKarten/maHeute du chat : audit-schirm-rendu, datumfeld, flex-zeilen, gesten ③). AUCUN des 11 ne vient de maB3/demo. J'ai corrigé les miens : tuiles Meine Woche, cloche et profil sans geste (audit-gesten ①), fichiers de conversion brute retirés.
- Après fusion : les 28 fichiers rouges relancés = 45 rouges (même répartition) ; maB3 + gesten : seuls 2 rouges, tous deux hérités (HeuteBrut de la coque : 38 boutons).
- `eslint .` : EXIT 1, 201 problèmes (180 erreurs) — 0 dans maB3/demo/App.jsx ; 1 au-dessus du plafond, hérité (r34-checkliste 11, sim5-journal 7…).

## Contre-épreuves (benchs recalibrés) : voir les commentaires de tank-ma.test.jsx (④, mutant Zurück), material-ma.test.jsx (Foto zuerst, rouge sans le gating), blaetter.test.jsx, werkstatt-text.test.js (repli).

## Décisions prises
Seed en `modules/demo/` (écrivains DEV, hors bundle prod) ; Verlauf 7 lignes gardé (la sortie Absperrgitter 4 = position « Noch bei mir ») ; QR réel ; cibles 44 px = seule exception (images). Horloge fixe : les 4 moments Heute montrent « 2 Tankbeleg fehlt ».

## Manque serveur / donnée / écarts — un propriétaire par ligne
- Cloche blanche + « 5 » du seed, bouton or de l'en-tête : A1
- Jetons `--mx-fs-*` (aujourd'hui `--fs-*`, lg=15 au lieu de 14) : A1
- Numéro KA (`nummer`, migration 250900) : B.k5 ; repli « sans numéro » en place
- Inspektion FZ-07 : werkstattTermin (250700) : B.k5 ; câblé, seed FZ-07 nach_schichtende
- Texte Tankbeleg de Heute (aufgabenQuellen.js:62) : A1
- Cibles < 44 px (Senden, relances, Foto ansehen) : A1 (classes palette intactes)
- 11 rouges de base (chat_gruppen etc.) et 1 erreur eslint de trop : base v2-socle, coordinatrice

---
# DELTA 08.11 (tête 892445f256) — porte brute NON atteinte à l'origine (mesure brute inchangée, à refaire sur la coque finale) ; vitest complet de la tête : voir plus bas
Fusions : coque 5ac88a4d5e (contient bb8e336ce4 et M20), B1 93e6861387 (seed-prod-banc : UNION des 16 marques, dont pal-chat-014 ; contre-épreuve : une marque présente dans dist le rend ROUGE, EXIT 1, vue sur « Benachrichtigungen »), base coord/hotfix-accueil ca77b2a1fa (⊃ 8af76ac805).
1. Responsive (C.rel-css) : héros Material 2×2 < 390 px ; titre Übergabe à la ligne ; Tank 3 tuiles < 360 px. Preuve 16 tailles × 2 thèmes (data-theme) × Tank/Material : 64 cas, 0 débordement/rognage, 0 cible < 44 (preuve rendue sensible : page non vide exigée) — preuve-16x2-892445f256.txt. Contre-preuve sur a1c8c75621 : 8/8 rouges — contre-preuve-a1c8c75621.txt. Erreur de départ corrigée : première preuve vide (serveur tombé) et règles dans la feuille d'impression.
2. M20 : le lien « Kraftstoff » = ::after max(100%, var(--mx-ziel)), plus de marge négative ; banc ziel-kraftstoff (2 mutants ROUGES).
3. Or sombre (data-theme=dark réel) : jeton de la coque ; mesuré 8,63:1 sur Verlauf ansehen, Foto ansehen, Foto des Ablageorts, Ins Lager zurück (≥ 4,5).
4. M12 : Noch bei mir = Handlampe, Signalhorn, Funkgerät, Absperrgitter ; Beleuchtung / Warnmittel / Kommunikation / Absperrung (champ gruppe de l'article) ; BS ; « zurück bis Fr., 13.11. » ; ordre = ordre de la Zuordnung ; banc material-ma (M12) + 2 contre-épreuves. Données : monde palette seulement (modules/demo).
5. M25 : banc gesten-klick (9 gestes, 18 tests, mutants « sans onClick » et « onClick vide » ROUGES). Pas de DOM dans le projet : lecture de la ligne du geste ; le clic réel est joué par Playwright.
6. werkstattTermin câblé (repli) ; numéro KA : RPC kraftstoff_anfrage_nummern_lesen à brancher APRÈS verdict de C (pas fait).
Invariants : maB3 + ma-design + maHeute + kraftstoff + material + gesten + schirm-rendu = 5 rouges / 3114, tous hérités (chat/ChatTermin, chat/MaTeamHeld, maHeute/TabBadges, todoKarten.js:59, portée du rendu) ; eslint maB3/demo = 0 (breiteFein.js : 2 erreurs héritées).

## DELTA 2 (tête 63ef35973f) — fusions : coque 8a1f5106f9, prod coord/hotfix-accueil 407c22c317, B1 93e6861387 (déjà fusionné)
M17 : Material sans remplisseur de fin (6 px + 14 px d'écart) : 52 → 32 px sous la dernière carte à 390×844, page défilée en bas (palette 34) ; banc material-ende + mutant (l'ancien remplisseur) ROUGE. Série UNIQUE 16 tailles × 2 thèmes (data-theme) × Tank/Material, page non vide exigée : 64 cas, 0 mauvais (preuve-16x2-63ef35973f.txt) ; contre-preuve sur a1c8c75621 : 8/8 rouges (contre-preuve-a1c8c75621.txt). Bundle : SEED ABSENT (16 marques), EXIT 0. Invariants ciblés (maB3, ma-design, maHeute, kraftstoff, material, chat, gesten, schirm-rendu) : 5 rouges / 3531, tous hérités (ChatTermin, MaTeamHeld, TabBadges, todoKarten.js:59, portée du rendu). Conflit App.jsx : seule la ligne Stunden/chat (coque + TeamMaB1/teamAlt de B1), les deux conservées.

## DELTA 3 (tête 1b5c94747c) — coque 8f4f3740cb, base coord/hotfix-accueil 789859abbb, B1 93e6861387
- vitest COMPLET (tête c1870f3df5, avant le déplacement d'une fonction) : EXIT 1 — 37 fichiers / 53 tests rouges sur 55192 (log : vitest-complet-rouges-par-fichier.txt). Triage : sur la BASE 789859abbb seule les mêmes fichiers donnent 22 rouges ; sur la COQUE 8f4f3740cb seule 43. Les 5 rouges « hérités » (gesten ③, schirm-rendu ChatTermin / MaTeamHeld / TabBadges / portée ⑨) sont rouges à l'identique sur la base sans ma branche (rouges-sur-base-789859abbb.txt). Reste, hérités de la coque / de B1 / de la base (aucun ne cite maB3) : interaktion.invalidation et praefixliste (maTeamB1, ma-design), n301 (maDesign2/Blatt, MaKopfSlot), ma-weg-direkt (maDesign2, anforderungen), p0/p2/wortlaut-556 (dégradés 182 > 178/180 de la feuille de la coque), rollen-inventar (maTeamB2), wortlaut-459/484 et team-palette-quelle (maTeamB1), w2-datenschicht (carte echtzeit : team-alle / team-gruppen-meine), r35-view, r3637, sim5-a16, wache-sonden-t26 et kv-spiegel (migrations de la base), liens / leser-anker / gate-sweep (registres à régénérer par la coordinatrice).
- MIEN, corrigé : lauf4/kontrollen citait repository.js:3426 — mon insertion avait décalé les lignes ; la fonction est maintenant en fin de fichier : kontrollen vert (maB3 + kontrollen : 68/68).
- Brut remesuré (strict · tol3 · bandes+tol3) : Tank 390 = 15,9 · 11,4 · 3,2 ; bureau 9,5 · 6,6 · 3,4. Material 390 = 18,1 · 13,0 · 4,3 ; bureau 10,8 · 7,5 · 5,7. Porte brute < 5 % NON atteinte (strict). Images : rendu-*.
- KA-n : anfrageNummernLesen → RPC kraftstoff_anfrage_nummern_lesen({p_ids}), lecture seule, aucun appel en démo/palette ; banc ka-nummer (5 tests dont le mutant du garde-démo).
- eslint . : 203 problèmes (182 erreurs) — 0 dans maB3 / demo / repository.js (ajout) ; au-dessus du plafond 200, hérité (r34-checkliste, breiteFein…).

## DELTA 4 (tête = dernier commit de claude/ma-design-b3) — coque 50680e65f6, base coord/hotfix-accueil 1e6414f522, B1 93e6861387
0 entrée ajoutée à une liste d'exclusion/tolérance, aucune borne montée.
- fx90 : titre des cartes Meine Anfragen = une ligne + « … » (banc tank-titel-umbruch + mutant ; contre-preuve à 320 : 6 titres coupés nus sans la règle, 0 avec).
- Fin de Tank = « Mein Kraftstoff-Konto » avec le signe − (U+2212), sous-ligne de carte comme la palette ; formulaire de Beleg / km-Stand derrière le geste tkNew (aucune fonction retirée) ; bancs dans tank-ma + mutant.
- Material bureau 5,7 → 4,9 % (Verlauf comme l'image, cartes sur une ligne ≥ 1024) ; banc material-bureau-karte + mutant.
- Brut (bandes 120 + tol3) : Tank 390 = 3,3 ; bureau 3,4 ; Material 390 = 3,7 ; bureau 4,9. Reste visible : Verlauf 7 lignes (la 7e = sortie Absperrgitter 4 Stück 28.10., dont dépend la position), QR réels.
- Série responsive de fin (7 tailles × 2 thèmes × Tank/Material, page non vide, data-theme) : 28 cas, 0 mauvais — preuve-7x2-fin.txt ; la série 16×2 antérieure (preuve-16x2-63ef35973f.txt) + contre-preuve a1c8c75621 (8/8 rouges) restent valables.
- Bancs ciblés (maB3, ma-design, maHeute, gesten, schirm-rendu, klassen-existieren, schrift-einheitlich) : EXIT 1, 2 rouges / 536 = audit-schirm-rendu ChatTermin et MaTeamHeld (rouges sur la base sans ma branche).
