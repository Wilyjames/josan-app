# PREUVE · Heute + coque FINALE · 69ae164319 (n9x1/2j3s)

## Composition
- 69ae164319 = c6ced59223 + la base fcb152fd5a. Elle contient bb70929fc8, b2a76a1ed5 et 153535077e. Elle ne contient pas 24c65d2151 (B1), ce qui est attendu.
- Merge-tree contre fcb152fd5a : propre. Contre B1 24c65d2151 : propre.
- Merge-tree contre KOMM a5844b2180 : CONFLITS dans src/styles/tokens.js et src/styles/qualitaet.js, en plus des artefacts docs.
  - tokens.js : teamMa* (2b) contre teamAv*/teamName* (KOMM). C'est une union simple.
  - qualitaet.js : MA_APP_TOKENS_CSS + MA_APP_CSS contre TEAM_TOKENS_CSS + TEAM_CSS. Il faut une union avec un ordre de cascade décidé par A.

## Gardes
- Invariants 22520/1901/21440 : OK.
- ESLint sur les fichiers touchés : 0.
- Build : 0. seed-prod-banc : exit 0.
- dist ne contient aucun de ces marqueurs : SEED_PALETTE_NAV, pal-chat-014, « Bin um 06:15 am Depot », seedPalette, paletteVersen, CHAT_PALETTE_MONTAG. bobe tient.
- Mineur : seedPalette.chat.js, nouveau seed, n'a pas de marqueur dans seed-prod-banc (8 marques ici, 11 sur B1). Il faut ajouter pal-chat-014 à l'union au moment de fusionner avec B1.
- Charte :
  - klassen : 0 (base 1) ;
  - schrift : 0 (base 34) ;
  - aucun des deux bancs n'est affaibli, seul MQ2_CSS est ajouté à STYLE (déjà jugé en 2b) ;
  - nouvelles règles .mx-q-links : uniquement des jetons var(--sp-*), aucun px.

## Bancs
maHeute + ma-design + maDesign2 : 160/160.

## Mutants sur les règles de aufgabenQuellen (7)
| Mutant | Ce qu'il change | Résultat |
|---|---|---|
| A | DRINGEND trié lui aussi | tué (⑥) |
| B | tri inversé | tué |
| C | Verfügbarkeit toujours en g2 | tué (⑦) |
| F | aeltesteZuerst non appliqué | tué |
| A-bis | sed raté, rejoué en A | — |
| **D** | heuteBasis sans `seit: l0.datum` | **SURVIT** (160/160) |
| **E** | Tankbeleg sans `seit: t0.gesendetAm…` | **SURVIT** (160/160) |

Les mutants D et E montrent que ⑥ n'éprouve aeltesteZuerst que sur des lignes au `seit` synthétique. Le câblage depuis les vraies sources (la ligne LN de heuteBasis, la ligne Tankbeleg) n'est éprouvé par rien. Si on retire l'un ou l'autre, la règle 3a est morte en prod et les bancs restent verts. C'est la même classe de défaut que y8d2 (geaendert).

## Verdict
REJETÉ, Majeur : D et E.

Correctif demandé, en un banc :
1. heuteBasis({lnFehlt:[…]}) → la ligne « ln » porte `seit` = la date montrée ;
2. la ligne Tankbeleg de useHeuteAufgaben porte `seit` = gesendetAm, sinon erstelltAm ;
3. sur des sources réelles, un LN et un Tankbeleg du même groupe g1/g2 s'ordonnent du plus ancien au plus récent.

## Tête 5f42bc68c1 (ppoz), qui remplace 69ae et f1147cd749
- Le delta ne touche que des jetons et règles sombres (ma-app-tokens.js, ma-app.js, palette-zu-modul.cjs) et le banc kontrast-dunkel.test.js.
- aufgabenQuellen.js et heuteBasis.js sont INCHANGÉS. Les mutants D et E combinés restent VERTS (164/164). **Le Majeur seit n'est pas levé.**
- kontrast-dunkel : 4/4. Mutants, 5 tués sur 6 :
  - tués : K1 (bascule --mx-gold-tief retirée), K2 (.mx-bdg), K3 (--mx-team-zahl clair), K4 (.nbell-ruf-k retiré), K5 (--mx-team-aktion-b clair) ;
  - K6 SURVIT : une surcharge plus loin dans la cascade (.nbell-ruf-k → --tx-gold). Le banc vérifie le texte de la règle, pas la valeur calculée. Mineur.
- Invariants OK. ESLint 0. klassen et schrift verts. Bancs 174/174.
- Mineur charte : 5 hex neufs dans ma-app-tokens.js (#087A60, #15803D, #137A3A, #0E7A5A, #0B6B50). La règle les veut dans tokens.js (C.*), comme 2b l'a fait pour teamMa*. Le fichier contient déjà 37 hex de jetons de la coque : c'est toléré, pas bloquant.
- Verdict : REJETÉ maintenu, seul D/E reste ouvert. La partie contraste sombre est ACCEPTÉE.

## Tête bb8e336ce4 (5ms5) = 5f42 + 6e5c971faa + 07d50cba5f + bb8e336ce4
- Le nouveau banc heute-seit-quellen.test.jsx travaille sur des sources réelles : heuteBasis(lnFehlt) et le cache Kraftstoff passé par useHeuteAufgaben.
- Il a trouvé un vrai bug, corrigé ici : `a0.erstelltAm` n'existe pas, le champ réel est `a0.createdAt`.
- Mutants, 6/6 tués (170 → rouge) :
  - D : sans seit sur LN ;
  - E : sans seit sur Tankbeleg (2 rouges) ;
  - E2 : retour à erstelltAm ;
  - D2 : seit du mauvais LN ;
  - K6 : surcharge en fin de cascade (.nbell-ruf-k), tuée par ⑥ ;
  - K7 : avatars sans .mx-av-f.
- **Majeur seit (6f41/s9tx) LEVÉ.** Le Mineur cascade est levé aussi.
- Invariants OK ; ESLint 0 ; klassen et schrift verts ; bancs 170/170 ; build 0 ; seed-prod-banc (9 marques, dont pal-chat-014) exit 0.
- Hex neufs : uniquement dans tokens.js (C.team*). Le Mineur ma-app-tokens est LEVÉ.
- Mineurs, pour C.rel-css et A. Ce sont les couleurs de team.png, en clair :
  - heure non lue #2DB257 sur blanc : 2,76:1 (texte) ;
  - blanc sur « Einschalten » #1F7AEC : 4,16:1, si le libellé est blanc ;
  - blanc sur rouge #EB003A : 4,57:1, OK.
- Verdict : ACCEPTÉ.

## Contrôle court · 3e901ea7a0 (tbq4) = bb8e + Neu in Team + T9
- Invariants OK ; ESLint 0 ; bancs (avec klassen et schrift) 183/183.
- Mutants, 6/6 tués :
  - N1 : MaHeuteTor sans neuInTeam (2 rouges) ;
  - N2 : onTeam → « team » ;
  - N3 : maId d'un autre MA ;
  - N4 et N5 : teamZeit et teamPush remis aux couleurs de l'image (2 rouges chacun) ;
  - D+E : seit retiré (3 rouges). Le Majeur seit tient.
- Hex neufs seulement dans tokens.js (teamPush #1472E9, teamZeit #228742).
- Mineur perf : useNeuInTeamDaten tourne aussi à 390, alors que la carte n'est rendue que si `breit`. Cela fait jusqu'à 6 lectures de fils de Baustelle et les Abteilungen sur le téléphone, pour rien. Remède : passer `enabled: breit` aux requêtes, ou monter le hook seulement au bureau.
- Note : la branche a avancé à 8184e3f569 (M21, ma-maquette.css retiré). Non jugée ici.
- Verdict : ACCEPTÉ.

## 5635f4d2a8 (bnr6) · M20, cibles de 44 px (sur 8184e3f569)
- Invariants OK. Bancs ma-design + maHeute + maDesign2 + klassen + schrift : 186/186.
- Mutants, 4 tués sur 5 :
  - tués : Z1 (.mx-tkv retiré), Z2 (zone ramenée à 100 %), Z4 (--mx-ziel à 40px), Z5 (position:relative retiré) ;
  - **Z3 (.mx-hm retiré de la liste) SURVIT.** La liste du banc ② ne contient pas .mx-hm, que le commentaire annonce pourtant (le lien du héros, 24 px). Mineur.
- Spécificité : `:is()` prend celle de `.mx-side nav button`, la règle vaut donc (0,2,2). J'ai cherché un élément visé qui serait en absolute, fixed ou sticky : aucun (le FAB B1 est .mx-team-fab, sans .mx-btn). Le ::after de B1 sur .mx-team-push .mx-btn est compatible.
- Mineurs :
  - `.mx-tseg{padding-block:2px;margin-top:-2px;margin-bottom:8px}` : px bruts, le banc ③ fige ces valeurs ;
  - les zones invisibles se recouvrent entre boutons voisins (TeamFuerDich ja/nein, .mx-btn sm), et la sonde elementFromPoint n'a tourné qu'à 1374 px. C'est à C.rel-css de vérifier à 390.
- Verdict : ACCEPTÉ.

## 5ac88a4d5e (ndb4) · M22, px → jetons (sur 5635)
- Invariants OK. ESLint 0. Bancs maHeute + ma-design + maTabbar + charte : 151/151.
- Banc stil-jetons, mutants 4/4 tués :
  - J1 : margin 12px dans stil.js ;
  - J2 : border-radius 14px ;
  - J4 : margin-inline 6px ;
  - J3 : padding 20px dans maquette-tabbar.css.
- Px bruts restants :
  - comme annoncé : 1px (×13), rayon 3px, 232px (A), --mx-tabbar-h (60px), @media 640/721/1023/1024, max-width:360px en @media ;
  - non annoncé, hors du champ du banc (qui ne lit que les marges et rayons) : `flex:1 1 140px` dans stil.js. Mineur.
- Verdict : ACCEPTÉ, avec 5635 (v8ub).

## b5874232f3 (4qty) · seed Neu in Team, jetons abt, colonne 421
- Invariants 22520/1901/21440. Bancs ma-design + maHeute + maDesign2 + charte : 205/205. Build 0. seed-prod-banc exit 0.
- Contrastes recalculés : clair kr 4,79 · qu 9,95 · ei 5,75 · ma 5,05 · ve 7,96 ; sombre kr 10,08 · qu 11,92 · ei 9,92 · ma 9,50 · ve 11,73. C'est conforme à l'annonce (≥ 4,79 et ≥ 9,5).
- Hex neufs seulement dans tokens.js (C.teamAbt*).
- Mutants, 5 tués sur 6 :
  - tués : A1 (KrFg éclairci), A2 (fg sombre non inversé), A3 (colonne 450), N2 (« gestern » retiré, 2 rouges) ;
  - N1 SURVIT : la branche « aujourd'hui » de neuZeit, jugée en UTC au lieu de Berlin, reste verte (Mineur, près de minuit seulement).
- **GARDE ESLint ROUGE** : MaHeute.jsx:387 et :394, deux erreurs `react-refresh/only-export-components` (exports neuZeit et neuAvatar). Elles sont nouvelles : la base 5ac88a4d5e est à 0 sur ce fichier.
- Mineurs :
  - 421px brut dans .mx-tdk et .mx-top (« jeton de A », mais pas de jeton CSS) ;
  - « gestern » calculé par jetzt − 86 400 000, ce qui est fragile au changement d'heure ;
  - le bouton Urlaub désactivé, et non absent (REJET 2b rzzw), est entré dans la coque par la fusion de fe4a0833f2.
- Merge-tree contre B1 93e6861387 : CONFLIT App.jsx L20011–20016. B1 enveloppe Chat par teamAlt(), 2b ajoute onUrlaub à Stunden. Il faut une union à la main.
- Verdict : REJETÉ, garde ESLint.

## 692116408c (f7mx/tmmz) = b587 + 8a1f (M16/M17) + 2b d658 + avatars
- Invariants OK. Bancs 221/221. Build 0. seed-prod-banc exit 0.
- Contrastes : blanc/#5C6AD4 4,70 · blanc/#3C7B9D 4,65 · nuit/#A5AEF0 8,44 · nuit/#8CC0DC 9,10. Hex seulement dans tokens.js.
- Mutants, 3/3 tués :
  - V1 : avatarNeu éclairci (2 rouges) ;
  - V2 : avatarSeeNacht assombri ;
  - V3 : réserve M17 retirée.
- **GARDE ESLint ROUGE, MAINTENUE (24pc)** : MaHeute.jsx:388 et :395, react-refresh/only-export-components (neuZeit, neuAvatar). Non corrigé.
- Mineurs :
  - `.macontent.macontent.macontent` : spécificité forcée par répétition de classe ;
  - restes 2b entrés par la fusion, notés sans bloquer 1b (48pl) : Urlaub désactivé et non absent, et « Meine Verfügbarkeit » présent sous nurLesen (9c3d).
- Verdict : REJETÉ, garde ESLint seule.

## 8f4f3740cb (q584) = 692 + M2 option c
- Bancs maHeute + ma-design + maDesign2 : 216/216. Mutant W4 (logic.js de 692, l'ancienne règle des 21 jours) : 6 rouges, tué.
- **MAJEUR : les frontières de la règle tranchée ne sont pas éprouvées.** Trois mutants survivent (216/216) :
  - W1 : `d >= t0` retiré, les jours passés de la semaine en cours comptent. Le cas ② « un jour passé de la semaine en cours » pose le 08.11 alors que jetzt est le lundi 09.11 : ce jour est dans la semaine PRÉCÉDENTE, il n'éprouve donc rien ;
  - W2 : la semaine commence le dimanche (getDay()%7) ;
  - W3 : 2 semaines au lieu de 3. Aucun cas « semaines 1 et 2 tenues, semaine 3 vide → true ».
- La référence `alt` du banc est réimplémentée dans le test : elle ne met pas le code à l'épreuve. Mineur.
- **GARDE ESLint toujours ROUGE** : MaHeute.jsx:388 et :395 (24pc).
- Verdict : REJETÉ (ESLint + frontières M2).

## 1b 10789cc699 (= 82ae2c0030 + n301 ④) — C.rel-cets, 08.11 ~12:40Z — REJETÉ

Contrôle STRICT des ajouts aux listes du banc (s7xt, nzsb) : un mutant par entrée, le comportement réel est retiré et l'entrée reste en place.

| Entrée ajoutée | Mutant | Résultat |
|---|---|---|
| gesten ③ SERVEUR_SQL `faelligkeit` → l.400 | S2 : retirer 'faelligkeit' de l.400 | ROUGE ✓ |
| idem | S1 : retirer 'faelligkeit' de **team_fuer_dich_lesen l.435** (le RPC lu par todoKarten.js:59) | audit ③ VERT ✗ ; t2k anforderungen-pglite ROUGE |
| SANS_DEFAUT `maHeute/TabBadges` | T1 : `export default Pastille` | ROUGE ✓ (4) |
| idem | T2 : TeamPastille lève une exception | ROUGE ✓ (3) |
| ⑨ maHeute/FuerDichPlatz | P1 : `return null` toujours | **VERT** sur 109 fichiers / 755 tests ✗ |
| ⑨ maHeute/HeuteHeld | P2 : `return null` toujours | ROUGE ✓ (ma-cablage-held-unterschrift) |
| ⑨ maHeute/SchichtFahrgemeinschaft | P3 : `return null` toujours | **VERT** sur 159 fichiers / 1202 tests ✗ |
| ⑨ anforderungen/MaFuerDich | P4 : `return null` toujours | ROUGE ✓ |
| ⑨ chat/ChatStatus | P5 : `return null` toujours | ROUGE ✓ |
| ⑨ chat/MaGesendet | P6 : `return null` toujours | **VERT** sur 142 fichiers / 1086 tests ✗ |
| n301 ④ portail MaKopfSlot | K1 : cible `document.body` | ROUGE ✓ |

Suites larges utilisées pour P1, P3 et P6 : modules maHeute, ma-design, chat, anforderungen, maTabbar et `src/__tests__/ma-*` (plus fahrgemeinschaft pour P3, plus `__tests__/team` pour P6). Les tests cités dans le commentaire ⑨ (« Tous PEIGNENT nourris : heute-aufgaben-palette, ma-cablage-heute, chat/__tests__/ma-chat-plus, team-ma-gesendet ») ne nourrissent pas ces trois écrans. `team-ma-gesendet` n'existe pas, et `ma-chat-plus` est sous `src/__tests__/`.

### Majeurs
- **MJ1 — ⑨ : trois entrées non adossées.** FuerDichPlatz, SchichtFahrgemeinschaft et MaGesendet sont déclarés « muets par dessein, PEIGNENT nourris ». Aucun banc ne les peint nourris : un écran éteint pour toujours reste vert, l'entrée ⑨ comprise. C'est une borne montée, ce qui viole la règle de Wilfrid. Correction : pour chacun, un banc qui le rend NOURRI et attend son ancre ou son texte (mutant `return null` → ROUGE). Il faut aussi corriger les citations.
- **MJ2 — gate-sweep GARDE ROUGE** (3 tests) : dokumentAblage.unterschreiben, WRONG ACTOR et LIVE RIGHT REMOVED, passent de gruen à ohne. Le propriétaire est 1b (ge3p) ; le train MA reste bloqué.

### Mineurs
- m1 : la preuve SERVEUR_SQL `faelligkeit` cite l.400, qui appartient à **team_anforderungen_lesen**. Le commentaire, lui, dit team_fuer_dich_lesen ; le bon champ est à l.435 (comme fuerDichAnsicht.js:25). Le comportement est gardé par t2k pglite (S1 ROUGE), donc rien n'est masqué. Il faut seulement corriger la ligne : 435.
- m2 (M13, reconduit) : aufgabenQuellen.js:158, `useMemo` sans `gruppenQ.data` ni `nurLesen`. `gelesen` attend maintenant gruppenQ.isSuccess, alors que la liste peut rester figée.

### Levés / verts
- W1, W2 et W3 : les 3 mutants passent au ROUGE (heute-verf-wochen ③④⑤). Levé.
- TabBadges ✓, gesten ③ sur le fond ✓, HeuteHeld, MaFuerDich et ChatStatus ✓, portail MaKopfSlot ✓.
- `.mc-frist` est défini (maHeute/stil.js:26, MA_CABLAGE_CSS) ; klassen ne relève plus que 0 absence (base : 1) et aucune exception n'a été ajoutée. Le seul changement du banc klassen, MQ2_CSS (feuille réelle de 2b), est légitime. schrift : 0 fautif (base : 34), 10/10 vert.
- Invariants 22520 / 1901 / 21440 ✓. ESLint à 0 sur les fichiers touchés (AM depuis fe35). seed-prod-banc : SEED ABSENT (code 0).

## 1b 578e013dab (= 10789 + semis paletteUnterschriften.demoData.js) — C.rel-cets 08.11 ~13:45Z — MJ2 gate-sweep LEVÉ ; 1b reste REJETÉ (MJ1 ⑨ ×3)

Contrôle STRICT (hqw7) :
- (a) **C'est un vrai semis.**
  - paletteUnterschriften.demoData.js n'est importé que par palette.demodata.js, lui-même chargé seulement par demoWeltOktober.js (SCHRITTE).
  - Son `seede` sort d'emblée si `!import.meta.env.DEV`.
  - Dans le build de prod, le chunk palette.demodata fait 160 octets. Il ne contient ni « unterschreiben », ni le trait base64, ni « ohne Gabarit », et aucun chunk ne nomme andereUnterschreiben ou paletteUnterschriften.
  - seed-prod-banc : exit 0. ✓
- (b) **Le champ du banc est intact.** Les appelants « code » de `dokumentAblage.unterschreiben(` sont les mêmes qu'en 789859abbb : MaDokument.jsx et PhaseCSchirme.jsx. Il ne s'y ajoute que le semis. ✓
- (c) **Mutants.**
  - G1 : le fichier renommé en `paletteUnterschriften.js` (non-semis) fait passer gate-sweep au ROUGE ×3 ✓.
  - G2c : un nouveau fichier de code `src/lib/demo/g2mutant.js` qui appelle la porte fait aussi passer au ROUGE ×3 ✓.
  - Note : G2b, un appel via l'alias `dokumentAblage as __dA` dans logic.js, reste VERT. C'est une limite de détection de `rufer` (alias), pas imputable à 1b ; je la signale pour le lot du filtre de B.
- (d) W1 et W3 passent au ROUGE sur 578e ✓.
- gate-sweep : 40/40 et palette-demodata 2/2 au vert. ESLint 0 sur les 2 fichiers.

Le diagnostic d'A est confirmé : le filtre W0 (`gate-sweep.mjs:2971`, `(saat|demoData|demoWeltRest|global)\.js$`) est sensible à la casse, si bien que `palette.demodata.js` comptait comme du code et déclenchait la tolérance W0. La dette de banc revient au lot B : filtre insensible à la casse, mutant, et alias.

Dus (x5in), inchangés :
- MJ1 ⑨ ×3 (FuerDichPlatz, SchichtFahrgemeinschaft, MaGesendet) ;
- m1 (l.435) ;
- m2 (M13).

## 1b 289c891275 (= 578e + 50680e65f6 x5in + banc nourri de KOMM-10) — C.rel-cets 08.11 ~16:35Z — ACCEPTÉ

Mutants rejoués sur SA tête :

| Mutant | Résultat |
|---|---|
| P1 FuerDichPlatz `return null` | ROUGE (2) |
| P2 HeuteHeld | ROUGE |
| P3 SchichtFahrgemeinschaft | ROUGE (2) |
| P4 MaFuerDich | ROUGE (3) |
| P6 MaGesendet | ROUGE (3) |
| S1 'faelligkeit' ôté de team_fuer_dich_lesen | audit ③ ROUGE (preuve l.435) |
| LN-gelesen (lnQ.isSuccess ôté de `gelesen`) | ROUGE (2) |
| M13 (gruppenQ.data et nurLesen ôtés des deps) | ROUGE |
| W1 | ROUGE |
| W3 | ROUGE |

- MJ1 : LEVÉ. Bancs nourris komm-schirm-nourri (identique à 63c9, 0 ligne de diff), vide-par-dessein-nourris et vide-par-dessein-fg-nourrie ; ChatStatus via ma-chat-status-ui.
- m1 : LEVÉ (l.435). m2 (M13) : LEVÉ, et un banc garde maintenant les deps.
- S1 (css) : `lnQ` partage la clé ["ln","state"] avec l'hôte, donc aucun appel de plus. `gelesen` attend state:ln.
- Bancs : 516 sur 518. Les 2 rouges sont hérités : ChatTermin (KOMM-10) et MaTeamHeld (B1, corrigé en fdd4). gate-sweep vert, ⑨ vert, klassen et schrift verts.
- ESLint 0 (AM depuis fe35). Invariants 22520 / 1901 / 21440 ✓. seed-prod-banc exit 0.
- Merge-tree : propre avec 2b 94fb, B1 fdd4 et C1 56c7. Conflits de liste avec KOMM-10 63c9 (audit-schirm-rendu, klassen, tokens.js, qualitaet.js) ; union adossée au train, et le banc nourri est identique des deux côtés.

## 1b c0ad0dda14 (= 289c + menu de l'avatar fxwi) — C.rel-cets 08.11 ~17:05Z — ACCEPTÉ
- KopfGesten est exporté. L'Avatar décoratif (sans geste ni mot) est filtré. L'amorce du tutoriel reçoit « Diese Seite erklären », et la ligne se tait par CSS `:has` si l'amorce ne rend rien.
- Mutants, tous ROUGES :
  - A1 : filtre istDekoAvatar ôté (2) ;
  - A2 : branche de l'amorce ôtée (2) ;
  - A3 : règle `:has` ôtée (1).
- Bancs : ma-design, gate-sweep, audits et charte, 432 sur 434. Les 2 rouges sont hérités : ChatTermin (KOMM-10) et MaTeamHeld (B1). ESLint 0. Invariants ✓. 0 px ajouté.

## 1b 936cd24fe3 (= c0ad + bannière « Neue Benachrichtigung » dans le flux, C ebhm) — C.rel-cets 08.11 ~17:45Z — ACCEPTÉ
- Trois règles portées par l'en-tête de la palette : `.mx-top:has(.nbell-ruf){flex-wrap:wrap}`, l'enveloppe `.nbell-wrap` en `display:contents` le temps de la bannière, et la bannière en `position:static` sur toute la largeur.
- Spécificité : `.maapp .mx-top .nbell-ruf` (0,3,0) l'emporte sur `.nbell-ruf{position:fixed}` (0,1,0) de styles.js:2562 (@media ≤ 620), et il n'y a pas de !important. Les top/left/right hérités sont sans effet en static. Jetons seuls (--sp-2).
- Mutants, tous ROUGES :
  - B1 : `position:fixed` remis (2) ;
  - B2 : `display:contents` ôté (1) ;
  - B3 : une autre règle `.nbell-ruf{position:fixed}` ajoutée dans la coque (1).
- Bancs ma-design, notifications, gate-sweep, audit-schirm-rendu et charte : 1044 sur 1046. Les 2 rouges sont hérités : ChatTermin et MaTeamHeld. ESLint 0.
- m : le chevauchement 0 px² est affirmé par une sonde navigateur, mais il n'est pas rejoué (pas de JSON commité). La vérification à l'œil revient à css.

## 1b c7717c45cf (= 936c + salut en bas dans l'app MA, grussVorname) — C.rel-cets 08.11 ~18:20Z — ACCEPTÉ
- `.app-bg:has(.maapp) > .wtoast{top:auto;bottom:calc(--sp-7 + 2×--sp-3 + safe-area)}`, et `bottom:--sp-6` au bureau. La règle (0,2,1) bat `.wtoast{top:…}` de styles.js:240 (0,1,0). Le toast est enfant direct de l'app-bg principal (App.jsx:3147/3262). Jetons seuls.
- grussVorname : premier mot, ou "" s'il ressemble à un identifiant (MA-13, chiffres, e-mail). App.jsx L962 et L71 sont des remplacements purs : invariants 22520 / 1901 / 21440 ✓.
- Mutants, tous ROUGES :
  - G1 : règle .wtoast ôtée ;
  - G2 : filtre d'identifiant ôté (2) ;
  - G3 : filtre e-mail ôté ;
  - G4 : ancien `split(" ")[0]` remis dans App.jsx.
- Bancs ma-design, gate-sweep, audits et charte : 438 sur 440. Les 2 rouges sont hérités : ChatTermin et MaTeamHeld. ESLint 0.
- m : le salut de la Dispo et du bureau change aussi (même WelcomeSplash). Un nom contenant un chiffre ne reçoit plus de suffixe. C'est voulu et couvert par ③.

## 1b fa30a7d668 (= c771 + palette DEV saatBereit, A 13:44Z) — C.rel-cets 08.11 ~20:00Z — ACCEPTÉ
- **Rien en prod** :
  - `seede` sort sur `!import.meta.env.DEV`, AVANT le try/finally (invalidateQueries et attente de 3 s). Le build de prod garde un chunk palette.demodata de 160 octets, sans invalidateQueries. seed-prod-banc exit 0.
  - paletteSaat : `fertig = !paletteSaatAktiv()`, et `paletteSaatAktiv` vaut false hors DEV. `saatBereit` est donc toujours vrai en prod ; aucun délai, aucun minuteur armé.
- Mutants :
  - F1 (jamais prêt) : ROUGE (3) ;
  - F2 (`saatBereit` ôté de gelesen) : ROUGE ;
  - F3 (garde DEV ôtée de paletteSaatAktiv) : VERT. vitest tourne en DEV, donc la garde ne peut être éprouvée que par le build.
- m : il faudrait un contrôle de source (paletteSaatAktiv commence par `!import.meta.env.DEV`), parce que sans cette garde un lien de prod `?dev=ma&welt=palette` retiendrait « Für dich » 15 s.
- Bancs : 517 sur 519. Les 2 rouges sont hérités : ChatTermin et MaTeamHeld. gate-sweep vert. ESLint 0.
