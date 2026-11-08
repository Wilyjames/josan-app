# PREUVE — MA-DESIGN-B1 r5 · claude/ma-design-b1 @ 285e2e86ba (RENDU B.b1 jywd) — charte + bancs
Relecteur : C.rel-cets · 08.11.

## Portes
- Prod ancêtre ; invariants 22520/1901/21440 ; ESLint maTeamB1 + App.jsx : 0.
- Branchement App.jsx : L663 et L20012 (`teamAlt() ? MaChat : TeamMaB1`).
- maTeamB1 + maTeamB2 + ma-design : 143/143.

## Charte
- team-b1.css : 0 px brut hors commentaires. Il reste `64em / 63.9375em` (media) et `letter-spacing:-.01em`, des valeurs relatives. 0 hex ni rgba dans maTeamB1 (hors werkzeug et __vorschau__).
- Tailles : `font-size:var(--fs-sm)` ×4 et `var(--fs-md)` ×1, l'échelle de la maison et NON les --mx-fs-* de la coque, contrairement à ce que dit le RENDU (§1).
- schrift 50 contre 49 : +1, le reste ma-v22-k5 (18px), corrigé sur coord/ma-v22-k5 et pas encore fusionné. Rien de B1.
- klassen 83 contre 62 : +21.
  - 6 viennent de ma-v22-k5 (.brk-*, corrigé ailleurs).
  - 13 viennent de B1/B2 et sont DÉFINIES dans team-b1.css / team-b2.css. Ces feuilles .css ne sont pas lues par klassen (STYLE = styles.js + PW_STIL + MQ2_CSS + index.html) → le banc les voit comme absentes.
  - 2 sont VRAIMENT non définies : `.ma-team-b1-fil` et `.ma-team-b1-fehler` (TeamMaB1.jsx). Aucune règle nulle part.

## Mutants team-b1-keine-rohen-px et voisins
| # | mutant | résultat |
|---|---|---|
| P2 | `font-size:13px` dans team-b1.css | TUÉ (①) |
| P4b | hex dans TIC.tausch | TUÉ (garde couleurs) |
| P1b | `fontSize: 13` ajouté APRÈS `"--c": …` (TeamChats) | SURVIT : la regex ② `^\{ "--c": (g\.farbe\|r\.farbe\|soft \?\|)` accepte tout ce qui commence par `"--c":` (alternative vide) |
| P3 | `style={{ color:"red" }}` dans TeamMaB1.jsx | SURVIT : ② ne lit que 5 fichiers nommés |

## Delta 285e2e86ba → 70dcc0479a (4k9e : 534d81401e + 70dcc0479a)
- Bancs maTeamB1 + B2 + ma-design + maDesign2 + chat : 554/555. Rouge : team-ma-t2a ① (barre L19915 → MaNav), hérité (déclaré par B.b1). App.jsx 22520.
- MAJEUR-2 : le seed B1 est dans le bundle de PROD.
  - chat/gruppen.js (module prod) importe statiquement maTeamB1/paletteTeam.js, qui importe SEED_MA_TEAM_B1. `paletteAktiv()` rend faux en prod, mais l'OBJET seed est embarqué.
  - `vite build` de la tête : « Arbeiten im Gleisbereich », « Unterweisung Gleisbereich » dans dist/assets/geteilt-b-*.js et geteilt-spaet-*.js ; « g-unt-gleisbereich » dans geteilt-spaet-*.js. Ces chaînes sont absentes de src en prod 1e070f0f67 et à 285e2e86ba.
  - seed-prod-banc reste à exit 0 : ses 6 marques ne couvrent pas le seed B1 → banc aveugle.
- paletteVersen.js (fichier d'A) : clés `chat:` versées telles quelles. DEV seul, à valider par A.
- MAJEUR-1 (klassen 83/62) : non touché par ce delta.

## Delta 2 · 2110f3dec9 (msxa)
- Base fe359b50aa fusionnée. Invariants : App.jsx 22520.
- klassen 0, schrift 33 contre la base 1/34 → MAJEUR-1 LEVÉ.
  - team-b1.css et team-b2.css sont lues par le banc, avec témoin ;
  - .ma-team-b1-* sont remplacées par .mx-team-huelle et .mx-team-fehler, définies.
- Mineurs LEVÉS :
  - ② exige l'objet entier : P1b (`…, fontSize: 13 }}`) → TUÉ ;
  - ② balaie tout maTeamB1 : P3 (`style={{color:"red"}}` dans TeamMaB1) → TUÉ ;
  - tailles en --mx-fs-*.
- MAJEUR-2 (import du seed B1) LEVÉ pour le chemin B1 : gruppen.js → paletteLaden (import dynamique DEV). Aucune trace de « g-unt-gleisbereich », « unt-gleisbereich-ma13 », « team-unterweisungen » dans dist.
- MAIS dist n'est PAS propre : dist/assets/App-*.js contient
  - `Object.freeze({name:"MA-13",rolle:"Sakra",pastillen:…})` (SEED_PALETTE_NAV),
  - et les données de src/modules/maTeamB2/seedPalette.maTeamB2.js (michId "ma-13", fil x44/x47 « Unterweisung: Arbeiten im Gleisbereich »).
  La cause est le glob EAGER de la coque (seedPalette.js:93), corrigé sur claude/ma-design b2a76a1ed5 mais pas encore fusionné ici. seed-prod-banc (9 marques B1) ne voit ni rolle:`Sakra` ni le seed B2.
- merge-tree avec claude/ma-design : CONFLIT dans scripts/maquette/seed-prod-banc.mjs (MARKEN) → union à faire (8 marques coque + 3 B1, avec la normalisation des citations).

## Delta 3 · d3fc85c811 (sp02)
- 5 fichiers : team-b1.css (+3 règles, 0 px), chatsZeilen.js `< 7` → `<= 7`, seed, 2 bancs. maTeamB1 83/83.
- Mutant : `<= 7` remis à `< 7` → team-chats-zeilen ROUGE → TUÉ.
- chatsZeilen.js est une règle de PROD (TeamMaB1 monté à App L20012). Avec `<= 7`, une date vieille d'exactement 7 jours s'affiche avec le jour de la semaine d'aujourd'hui (« Montag » un lundi) → ambiguïté possible avec « aujourd'hui ». À valider par A.
- coque b2a76a1ed5 toujours NON fusionnée → la réserve dist de 2110f3dec9 tient.

## Delta 4 · 24c65d2151 (zdtd/djq6)
- Contient b2a76a1ed5 (merge-base vérifié).
- seed-prod-banc : union 11 marques (BS-014, seedPalette., paletteWelt, Südkreuz, paletteVersen, palette-fg-mi, SEED_PALETTE_NAV, rolle:"Sakra", g-unt-gleisbereich, unt-gleisbereich-ma13, team-unterweisungen) + normalisation quotes/·  → exit 0.
- dist : aucun rolle:`Sakra`, michId:`ma-13`, g-unt-gleisbereich, MA-13, SEED_PALETTE_NAV ; hits « x47 » = bruit base64 (id:`x47` absent).
- Invariants 22520/1901/21440 OK. klassen vert.
- Bancs maTeamB1+B2+ma-design+klassen+schrift : 171/172 ; seul rouge schrift=33, 0 nouveau vs base fe359b50aa (MaTeamHeld 9 + maHeute/stil.js 24) → hérité, résolu par fusion coque bb70929fc8.
- Verdict : réserve zcfk (dist) LEVÉE. ACCEPTÉ delta 4. Porte brute : k4.

## B1-r6 · e52ce1643f (ltd1)
- Contient fcb152fd5a, 24c65d2151 et b2a76a1ed5. Merge-tree contre fcb152fd5a : propre. Contre la coque 69ae164319 : seul LIENS-LAUF-4.json est en conflit (artefact).
- Invariants 22520/1901/21440. ESLint maTeamB1 : 0. Build : 0. seed-prod-banc (11 marques) : exit 0.
- Charte :
  - klassen 0 ; le banc lit team-b1.css (témoin), et .mx-team-tabik est défini ;
  - schrift 33, avec 0 nouveau contre fe359b50aa (hérité, résolu par la coque) ;
  - aucun px ni hex brut dans team-b1.css.
- Bancs maTeamB1 + ma-design + maDesign2 : 171/171.
- Mutants, 5/5 tués :
  - M1 : sans la règle sombre « Einschalten », kontrast-dunkel EXIT 1 (1,88) ; la tête est à EXIT 0 (9,14).
  - M2 : icônes d'onglets visibles au téléphone → ⑥ rouge.
  - M3 : TeamKopf sans icône → ⑥ rouge.
  - M4 : dégradé inversé → ⑤ rouge.
  - M5 : colonne liste retirée → ⑥ rouge.
- Mineurs :
  - `font-weight:normal` ×3 au lieu de var(--fw-text) ;
  - `calc(var(--mx-fs-4xl) - var(--sp-1)*.3125)` mêle un jeton d'espace et une taille de police ;
  - kontrast-dunkel attend des délais fixes (2,5 s et 5 s) ;
  - compteurs d'onglets à 1,93:1 en sombre (A1, --mx-team-zahl), listés mais non jugés.
- Verdict, pour ma part : ACCEPTÉ. La porte (7,06 %) et la réserve de 124 px relèvent de C.rel-k4.

## B1-r6 bis · 93e6861387 (dub2) : B2 réconciliée (21d9304fbf) et coque bb8e
- Contient bb8e336ce4, 21d9304fbf et e52ce1643f. Merge-tree contre la coque 5635f4d2a8 et contre la base 8af76ac805 : PROPRES.
- Invariants 22520/1901/21440. ESLint 0 (maTeamB1, maTeamB2, seed-prod-banc). Build 0.
- seed-prod-banc : 12 marques, union B1 + bobe + pal-chat-014, exit 0. Aucune chaîne du seed B1 ou B2 dans dist (10 sondées).
- Charte : klassen 0, schrift 0. Le banc lit team-b1.css, team-b2.css et MQ2_CSS.
- Bancs maTeamB1 + B2 + ma-design + maDesign2 + maHeute + charte : 303/303.
- Mutants, 2 tués sur 2 (plus un essai B3 raté, non compté) :
  - surcharge du dégradé 110deg remise → ⑤ rouge ;
  - borne bureau `height:100vh;overflow:hidden` retirée → ⑧ rouge.
- Verdict, pour ma part : ACCEPTÉ. La porte (6,27 / 5,71 %) relève de k4.

## B1-r6 · aedec79603 (tgih) : coque b587, M27/M28/M24/M16, jetons abt
- Invariants 22520/1901/21440. klassen 0, schrift 0. ESLint 0 sur maTeamB1, maTeamB2 et chat/gruppen.js. Build 0. seed-prod-banc (12 marques) exit 0.
- Bancs maTeamB1, B2, chat, ma-design, maDesign2, maHeute : 725/725.
- Mutants :
  - R1 : Mitteilungen ungelesen inversé → rouge, tué ;
  - R2 : ohnePalette retiré de teamLeser → vitest vert, mais palette-kein-rpc EXIT 1 (4 appels), tué ;
  - seed : garde DEV de paletteLaden retirée → seed-prod-banc dit « SEED EN PROD : paletteTeam-*.js « g-unt-gleisbereich » », tué ;
  - R3 : garde palette retirée de chat/gruppen.js:58 → palette-kein-rpc EXIT 0, SURVIT. Le banc ne parcourt que Team, où teamLeser court-circuite déjà. Sur Heute (aufgabenQuellen gruppenQ → gruppenServer.meine), l'appel n'est pas couvert. Mineur.
- M13, constaté chez 1b : aufgabenQuellen.js:157, le useMemo n'a ni gruppenQ.data ni nurLesen dans ses dépendances (gruppenQ L75, utilisé L127). Le défaut signalé par B est réel.
- ESLint MaHeute.jsx : hérité de 1b (24pc).
- Verdict, pour ma part : ACCEPTÉ. La porte (390 5,96 %) relève de k4.

## B2-r claude/ma-design-b1-sous @ 2b78a0868a — C.rel-cets 08.11 ~13:05Z — REJETÉ (1 Majeur, correction d'une ligne)

Bancs : maTeamB2 8/8 (47 tests), klassen et schrift verts. Les rouges d'audit et de gate-sweep sont les mêmes 8 que sur la base aedec79603 (hérités : ③, ⑨, ChatTermin, MaTeamHeld, TabBadges, gate-sweep ×3), rien de nouveau. ESLint 0, invariants ✓, merge-tree contre b1 355a propre.

| Mutant | Résultat |
|---|---|
| MB1 garde `sakra && nurLesen` ôtée | ROUGE ✓ |
| MB2 garde `gruppe && nurLesen` ôtée | ROUGE ✓ |
| MB3 `ladeGruppe` sans nurLesen | ROUGE ✓ |
| **MB4 `bestaetigenGeste` sans `if (palette)`** | **VERT ✗** |
| MB5 style en ligne `--c` remis | ROUGE ✓ |
| MB6 `gap:5px` | ROUGE ✓ |
| MB7 règle .mx-b2-c-info ôtée | VERT (limite connue de klassen : classe composée dynamiquement) — non imputé |

- **MJ1 — vert vide.** team-b2-wache-nurlesen, « welt=palette : 0 appel », appelle `bestaetigenGeste(... nachrichtId: "n0")`. Or le seed n'a pas de « n0 » : le message en attente est **x44**. `wartetAufMich(undefined)` renvoie déjà `ok:false`, donc la garde palette n'est jamais testée. Même si on l'ôte, un clic dans le monde palette appellerait `server.bestaetigen`. Correction : `nachrichtId: "x44"` (et l'assertion `s.r` reste `[]`).
- m1 : MB7, limite du banc klassen, non imputable à B2-r.

## B1-r7 TÊTE FINALE fdd44550ee (= 09b6881b88 + docs ; contient b1-sous 2b78 et 1b 10789) — C.rel-cets 08.11 ~14:10Z — REJETÉ (1 Majeur, une ligne)

- **SANS_DEFAUT `chat/MaTeamHeld` : la correction du banc est justifiée.**
  - MaTeamHeld.jsx n'a jamais eu de défaut : depuis sa création (ac6dc0b2fb), il exporte MaTeamHeld et TeamSuche par nom. `git log -S"export default"` est vide, et MaChatSchichten l'importe par nom.
  - Mutants :

    | Mutant | Résultat |
    |---|---|
    | H1 `export default` ajouté | ROUGE (3) |
    | H2 MaTeamHeld lève une exception | ROUGE (4) |
    | H3 TeamSuche lève une exception | ROUGE (4) |
    | H4 MaTeamHeld `return null` | ROUGE (chat) |

  - C'est la seule entrée ajoutée par B1. Les autres, venues de 10789, sont jugées côté 1b.
- schrift et klassen : verts (le rouge hérité « schrift 34 » est levé). MaTeamHeld « sans poison » : vert.
- Rouges restants :
  - ChatTermin « sans poison », hérité de KOMM-10 ;
  - gate-sweep ×3, hérité de 1b, levé en 578e. Admis.
  - Bancs : 794 sur 798 au vert (audits, gate-sweep, charte, maTeamB2, chat).
- ESLint 0 (AM depuis 10789). Invariants ✓.
- Merge-tree :
  - avec 578e, C1 4604 et C2 261d : propre ;
  - **avec 2b 180a : CONFLIT App.jsx:20011-20017**. B1 a la ligne chat `teamAlt()?…`, 2b a `nurLesen={nurLesen}` sur Stunden. Il faut l'union des deux (nombre de lignes inchangé). À faire au train.
- **MJ1 — le bilan B2-r n'est pas intégré.** team-b2-wache-nurlesen.test.jsx:40 et :74 ont toujours `nachrichtId: "n0"`. Le mutant MB4 (garde palette de bestaetigenGeste ôtée) reste VERT sur fdd4 (47/47). Correction : "n0" → "x44" (et l. 40 aussi, par cohérence).

## B1-r8 a73eec7395 (partielle : « heute-frei px + tap complet dus » selon B) — C.rel-cets 08.11 ~18:05Z — MJ1 LEVÉ, verdict final à la tête complète
- MJ1 (n0 → x44) : LEVÉ. team-b2-wache-nurlesen.test.jsx:40 et :74 sont passés à x44 ; le mutant MB4 (garde palette ôtée) est maintenant ROUGE.
- SANS_DEFAUT MaTeamHeld : H1 (défaut ajouté) reste ROUGE (3). Fusions de 1b (578e, 50680e65f6) et de la base 1e64 : les listes ⑨ et gesten l.435 sont reprises de 1b.
- Bancs maTeamB2, maTeamB1, audits, gate-sweep, charte et vide-par-dessein-nourris : 490 sur 491. Le seul rouge, ChatTermin, est hérité de KOMM-10. gate-sweep vert. ESLint 0. Invariants ✓.
- **À corriger dans la tête finale (charte, même exigence que B3)** : MaTeamHeld.jsx:39 `.mth-suche input{…min-height:44px}` (était 42px brut) → `var(--mx-ziel)`.

## B1-r8 bd7ef862d9 (MaTeamHeld:39 → --mx-ziel) — C.rel-cets 08.11 ~19:45Z — point charte LEVÉ
- `.mth-suche input{…min-height:var(--mx-ziel)}`. Le mutant `44px` remis rougit team-suche-ziel-token. ESLint 0. Bancs maTeamB1, maTeamB2, audits et charte : 482 sur 483 (ChatTermin hérité). gate-sweep vert.
- m (hors B1, signalé à 1b) : MaTeamHeld.jsx garde des px bruts. Ligne 37 (`gap:8px`, `min-height:44px`, `border-radius:12px`) date de ac6dc0b2fb (k6) ; ligne 40 (`.mth-suche button{min-width:44px;min-height:44px}`) date de la coque bb70929fc8.
- Le verdict final de B1 sera donné sur la tête complète (css attendu).

## B1 fd3645e706 (coque fa30 fusionnée) — C.rel-cets 08.11 ~20:15Z — ACCEPTÉ (part cets)
- gate-sweep vert. maTeamB1, maTeamB2, audits et charte : 488 sur 489. Le seul rouge est ChatTermin (KOMM-10, hérité). schrift vert. MaTeamHeld sans poison est vert.
- Mutants rejoués : MB4 (garde palette) ROUGE ; H1 (SANS_DEFAUT MaTeamHeld, défaut ajouté) ROUGE (3). Le point charte de bd7e est tenu (--mx-ziel). ESLint 0. Invariants ✓.
- Train :
  - propre avec B3 28c3 ;
  - LIENS (docs) seulement avec C1 et C2 ;
  - **App.jsx avec 2b 5225** : conflit connu (ligne chat B1 contre Stunden nurLesen de 2b), union à faire ;
  - avec KOMM-10 88b7 : listes du banc, klassen, tokens, qualitaet, gruppen.js et docs. Union adossée.
- Le résidu MaTeamHeld:37/:40 (px bruts de k6 et de la coque) relève de 1b et reste noté.
