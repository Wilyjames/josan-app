# PREUVE — KOMM-6 · claude/komm-design @ 8d154cefcc (demande C zgz0 / A sljq) — bancs + charte
Relecteur : C.rel-cets · 08.11. Delta KOMM-6 : 29db38c7c0..8d154cefcc (21 fichiers) ; charte jugée sur la tête contre la prod 1e070f0f67.

## Portes
- Prod ancêtre ; invariants 22520/1901/21440 ; ESLint fichiers du delta : 0 erreur (2 avertissements).
- Bancs du delta + dispoteam + lib/demo + team-aufgaben + ma-chat-termin-ui : 330 VERTS / 1 rouge (ma-chat-termin-ui ⑤, connu, non compté) / 1 sauté (dispoteam-modern-browser, `runIf(DT_FOTOS)`, ancien).
- merge-tree × claude/ma-design : CONFLIT dans src/styles/qualitaet.js (à résoudre au train).

## Hex
- Delta KOMM-6 : nouveaux hex SEULEMENT dans tokens.js (teamAv0–11, teamName0–11). team-tokens.js n'a que des `${C.…}`. Les hex de kommAnsicht.js sont dans des commentaires.
- Branche contre prod :
  - komm/roh/TeamAppRoh.jsx, 24 hex : DEV seul (`import.meta.env.DEV ? lazy(...) : null`, `?komm=roh`) → hors bundle, accepté ;
  - dispoTeam.js `var(--akzent-tinte,#fff)` : un hex en repli → Mineur.

## Charte (branche contre prod)
- schrift-einheitlich : 52 contre 49. +3 :
  - styles/team.js `font-size:64px` (7a19545c1f, komm-design-2 → KOMM) ;
  - anschlaege/brettKanal.js `font-size:18px` (0dfb3a4cd6, ma-v22-k5) ;
  - chat/maKanaele/MaTeamKanaele.jsx `font-size:18px` (09f66fd610, ma-v22-k5).
- klassen-existieren : 69 contre 62. +7 :
  - KommTeam.jsx `.qreact` (4c1e987be5, komm-design → KOMM) ;
  - MaAnschlaege.jsx `.brk-zeile/-ic/-t/-pfeil/-hinweis/-fuss` (0dfb3a4cd6, ma-v22-k5).
- Aucun de ces 10 n'est né dans le delta KOMM-6, mais la tête KOMM les porte vers la prod.

## Mutants (5)
| # | mutant | résultat |
|---|---|---|
| T5 | fristTag « Morgen » → « Heute » | TUÉ (komm-design-6 ①②) |
| T1 | AVC décalé d'un rang (avatar ≠ palette) | SURVIT (le seul rouge est un banc de perf < 16 ms, instable, non compté) |
| T2 | jeton `--tm-av-5` retiré de team-tokens | SURVIT |
| T3 | couleurs des groupes inversées | SURVIT |
| T4 | hex teamAv5 changé | SURVIT (même rouge de perf, instable) |

## Mineurs
- Les couleurs d'avatar et de groupe (C.teamAv*/teamName*, --tm-av-*, grpFarben) ne sont gardées par aucun banc.
- KommRubriken.jsx `style={{ marginTop: 8 }}` : un style en ligne en px (7f1b condition 3) → classe + `--sp-2`.
- dispoTeam.js : `#fff` en repli de var().

## Tête eb0130cc3b (C iurx + aucj / A 3jh3) — delta 8d154cefcc..eb0130cc3b (69aa34c8c4, 1492756a28, 4aeaa243b8, passation)
- Bancs dispoteam + lib/demo + team-aufgaben + termin : 332 verts. Rouges : ⑤ termin (connu) et le banc de perf « 1000 Nachrichten < 16 ms », qui passe seul (8/8) → instable sous charge, non compté.
- Invariants OK ; ESLint delta 0.
- Charte : klassen 69, schrift 52 → MAJEUR-1 inchangé.
- Hex : 0 nouveau hors tokens.js. Nouveaux styles en ligne en px dans KommRubriken.jsx (statut Info) : `padding:"8px 0"`, `gap:10, marginTop:10`, `padding:"10px 30px"`, plus `color:var(--green)`. S'ajoutent au `marginTop: 8` → Mineur.
- Mutants API e/f/g :
  - E2 « dringend » retiré d'INHALT_KEYS → TUÉ (API e) ;
  - E1 `leise` relance l'erreur au lieu du repli → SURVIT : aucun banc ne prouve le repli silencieux quand la RPC manque ;
  - E3 `fehlt()` toujours faux (journalisation seulement) → SURVIT, sans effet visible.

## KOMM-7 d135318a7b (C 89gm / A a6bn) — delta eb0130cc3b..d135318a7b (5 fichiers)
- Bancs dispoteam + lib/demo + team-aufgaben + termin : 344 verts. Rouges : ⑤ termin (connu) et le banc de perf « 1000 Nachrichten < 16 ms » (instable, non compté). komm-design-7 : 12/12 (18 avec komm-design-6).
- Invariants OK ; ESLint delta 0 ; aucun nouveau hex.
- Nouveau style en ligne : KommTeam `style={{ position:"absolute", zIndex:30 }}` (menu des réactions) et `style={{ color:"var(--green)" }}` → Mineur 7f1b.
- Charte : klassen 69, schrift 52 → MAJEUR-1 maintenu. La part ma-v22-k5 est corrigée sur coord/ma-v22-k5 (a24f7a5494), pas encore reçue ici ; reste à KOMM : team.js 64px, .qreact.
- Mutants :
  - N1–N4 : garde nurLesen retirée de alleErledigt / alleReagieren / gruppeErledigt / alleSenden → TUÉ ;
  - N5 : repli `leise` relancé → TUÉ (mon Mineur-4 de 5qxg est LEVÉ) ;
  - N6 : nurAnsicht toujours faux → TUÉ ;
  - N7 : `GRUPPE_ERLEDIGT_SERVER &&` retiré de `erledigbar` (KommTeam:224) → SURVIT (le banc ne teste que la constante) ;
  - N8 : `{ nurLesen }` retiré de l'appel `alleErledigt` (KommTeam:563) → SURVIT : aucun banc ne garde les points d'appel. L'interface masque déjà le bouton sous nurLesen (alleAnzeige), donc la protection reste double → pour C.aud-droits.

## KOMM tête 3 dfea08a45e (C vbbo / A) — 5qxg + charte, base fe359b50aa fusionnée
- Bancs dispoteam + lib/demo + team-aufgaben + termin : 351/351 (+1 sauté, ancien), avec origin/coord/team-dispo-server-k7 rapatriée (0167b28ad0). SANS ce rapatriement, komm-vertrag : 4 rouges (`git show origin/coord/team-dispo-server-k7:…` échoue).
- ESLint delta 0 ; invariants OK ; repli silencieux g gardé (komm-design-7, cas SILENCIEUX vert).
- 5qxg Mineur-5 LEVÉ : plus de style en ligne en px dans KommTeam/KommRubriken (10 retirés, classes km-* dans kommRahmen.css). Il reste des `style={{ color:"var(--green|--muted|--green-d)" }}` et `--ab`/`color: m.nc` (des données).
- Charte contre la base fe359b50aa (klassen 1, schrift 34) : tête klassen 8, schrift 35 → PLUS ROUGE que la base.
  - schrift +1 : styles/team.js:282 `.teamapp .av.xl{--s:200px;font-size:64px}` (KOMM).
  - klassen +7 :
    - 6 classes km-* / typanh sont DÉFINIES dans komm/kommRahmen.css, une feuille que le banc ne lit pas ;
    - `.qreact` (KommTeam.jsx) n'est définie NULLE PART.

## KOMM tête 4 · 92e7ba8dc8 (C vf6c / A bb4m)
- Delta : komm-vertrag (+55), KommRubriken, KommTeam, kommRahmen.css (+26). 0 hex, 0 fontSize, 0 nouveau style en ligne. Les px de kommRahmen.css sont de la géométrie (44px cibles, 520/760/1000px seuils) ; aucune taille de police.
- Bancs dispoteam + lib/demo + team-aufgaben + termin : 352/352 (+1 sauté). Ici, le banc de perf modern-browser ① est vert.
- Charte contre la base fe359b50aa (1/34) : tête klassen 9, schrift 35 → INCHANGÉ (MAJEUR-1 de 0cxj), plus `.km-regeln-btn` (nouvelle, dans kommRahmen.css, que le banc ne lit pas).
- modern-browser ① : rend DispoTeamPanel.jsx, que l'historique KOMM a modifié (komm t1c fdec110807 et suivants). Le dire « hors KOMM » est donc approximatif ; c'est un banc de perf qui ne rougit que sous charge.

## Tête 5 · a9d52981cd (oawr / i942)
- Delta b74046c7f4..a9d52981cd : 9 fichiers. Aucun ne touche le banc klassen, KommTeam.jsx/KommRubriken.jsx ni styles/team.js.
- Dump klassen : 9 classes (base fe359b50aa : 1). Les nouvelles sont .km-eigen, .km-einst, .km-regeln-btn, .km-fuell, .km-halbfett, .km-min0, .qreact et .typanh. Ce sont les mêmes que rro8.
- Dump schrift : 35 (base 34). La nouvelle est styles/team.js `font-size:64px`, la même que rro8.
- Invariants 22520/1901/21440 OK.
- Merge-tree contre fcb152fd5a : un seul conflit, docs/.../LIENS-LAUF-4.json, un artefact régénéré (Mineur).
- vitest chat + dispoteam : 697/697 (1 skipped). team-reaktionen pglite : 11/11.
- Mutants ✅ (2/2 tués) : REAKTIONEN_SCHNELL à 6 → komm-vertrag/komm-design-7 rouge 1 ; REAKTIONEN à 6 → 2 rouges.
- Mineur : kommAnsicht.js:34 QUICK (la barre .qreact de KOMM et l'ordre d'Alle) reste à 6 sans ✅. ✅ ne peut donc pas être posé depuis KOMM et se range en dernier (rang 99).
- Verdict : REJETÉ, charte rro8 inchangée (Majeur).

## KOMM-8 tête 2 · 4c6d83ca18 (ovyc)
- Contrairement à l'annonce, la tête TRAITE rro8 :
  - le banc klassen lit kommRahmen.css (KOMM_RAHMEN_CSS ajouté à STYLE) ;
  - team.js .av.xl passe à `font-size:calc(var(--s)*.32)` ;
  - .qreact est défini.
- Dumps : klassen 1 (.mc-frist, la même qu'en base fe359b50aa) et schrift 34 (0 nouveau). **rro8 est LEVÉ.**
- Mutants charte :
  - .km-rsuche retiré → klassen +1, tué : le témoin du banc élargi fonctionne ;
  - 64px remis → schrift 35, tué ;
  - .km-umfrage retiré → reste vert. C'est une limite connue du banc, qui ne juge que les classes posées seules (ici className="rb2 km-rweiss km-umfrage"). Mineur.
- Invariants 22520/1901/21440. ESLint 0 (dispoteam, kommWelt, team-taps). Build 0.
- dist : aucune trace de Glatteis, komm-a3, kommWelt, komm-u1 ni « Wann passt die Baubesprechung ». La branche n'a pas seed-prod-banc, le contrôle a été fait à la main.
- vitest dispoteam + chat + charte : 717 verts + 1 skip. Les 2 rouges sont klassen et schrift, au niveau exact de la base (rouges hérités, résolus par la coque).
- Mutants Umfrage :
  - U1 (DM non trié) → 3 rouges, tué ;
  - **U2 (garde nurLesen retirée de onAbstimmen, KommTeam.jsx:662) → VERT, SURVIT.** Les écritures Umfrage (anlegen, abstimmen, schliessen) n'ont qu'une garde d'écran. Contrairement à gruppeErledigt, kommServer ne porte pas de garde nurAnsicht(o), et aucun banc n'éprouve la garde. Sous viewAs, retirer la garde ferait écrire le compte qui regarde, sans que rien ne rougisse. Majeur.
- Mineurs :
  - `.km-antw .ib{width:24px;height:24px}` : px bruts ;
  - merge-tree contre la coque 3e901ea7a0 : conflits dans design.klassen-existieren.test.js (les deux ajoutent une feuille à STYLE), qualitaet.js et tokens.js. Il faut une union, et A tranche l'ordre de la cascade.
- Verdict : REJETÉ (Majeur U2). rro8 est levé.

## KOMM-10 · 0b1a9b660a (t68x)
- Invariants 22520/1901/21440. klassen 1 (.mc-frist, base) et schrift 34 (base) : 0 nouveau. ESLint 0 (dispoteam, kommWelt). Build 0. dist sans Glatteis, komm-u1 ni kommWelt.
- vitest dispoteam + chat : 718 + 1 skip.
- **U2 LEVÉ** : kommServer.umfrageAnlegen/Abstimmen/Schliessen portent nurAnsicht(o), et KommTeam passe { nurLesen }.
  - U2a (garde serveur de umfrageAbstimmen retirée) : rouge, tué ;
  - U2c ({ nurLesen } non passé) : rouge, tué ;
  - U2b (garde d'écran seule retirée) reste vert, mais la garde serveur éprouvée prend le relais : acceptable.
- Masquage du bloc du haut, mutants :
  - tués : K1 (ouvert par défaut), K2 (Archiviert non compté), K4 (data-kopf figé) ;
  - K3 (règle CSS data-kopf="zu" neutralisée) reste vert dans vitest. C'est l'affaire des captures et de team-taps (k4, dt). Mineur.
- Mineurs précédents levés : .km-antw .ib en jetons ; .km-umfrage désormais couvert (banc kmFehlend avec mutant) ; QUICK 7.
- Verdict, pour ma part : ACCEPTÉ.

## KOMM-9 · e9a3d8560c (za4z), contient KOMM-10 0b1a et la base 0b072c4552
- Invariants OK. klassen 1 (.mc-frist, appartient à 1b) et schrift 34 (appartient à B1) : 0 nouveau. Le banc lit kommRubriken.css, qui ne contient aucun px.
- ESLint 0. Build 0. dist sans kommWelt, komm-u1 ni Glatteis.
- dispoteam + chat + notifications + gate-sweep + team-dispo-server-k7 + d1 : 1462 + 1 skip. **gate-sweep est VERT sur cette tête.** ChatTermin (rouge hérité de KOMM) est vert.
- Mutants :
  - E8 : ligne « Quelle · n von m » réduite au nom → rouge, tué ;
  - P1 (::after du pied retiré) et P2 (zone à 100 % au lieu de --tap) → VERTS. La cible 44 du pied Benachrichtigungen n'est éprouvée par aucun banc statique. Mineur, à mesurer par css.
- Verdict : ACCEPTÉ pour ma part.

## KOMM-9 B5 · 76dedf795d (d4bo annonce 5b97e6d7f7, qui N'EXISTE PAS sur origin ; la pointe de claude/komm-design-9 est 76dedf795d « tête 8 : B5 complet », qui contient e9a3)
- Invariants 22520/1901/21440. KommTeam.jsx : 851 lignes (inchangé). klassen 1 et schrift 34 (base). ESLint 0. Build 0. Le seed komm est absent de dist.
- dispoteam + chat + gate-sweep : 775 + 1 skip. **gate-sweep VERT.**
- Mutants, 4 tués :
  - M1 : garde de markieren retirée ;
  - M2 : garde d'entmarkieren retirée ;
  - M3 : défaut de MarkierenEintrag ouvert ;
  - M5 : garde de lesen retirée.
- **MAJEUR M4** : KommRubriken.jsx:183, retirer `nurLesen={nurLesen}` de <MarkiertListe> laisse tout VERT (332/333).
  - MarkiertListe({ nurLesen, … }) n'a PAS de défaut fermé, contrairement à l'annonce. Sans la prop, elle lit (team_markierte_lesen) et montre « Entfernen », qui écrit (team_nachricht_entmarkieren) sous la vue empruntée.
  - Remède : `nurLesen = true` dans MarkiertListe, et un banc qui rend EinstellungenPanel/MarkiertListe sous nurLesen (aucune lecture, pas d'« Entfernen »).
- Verdict : REJETÉ (M4).

## KOMM-10 claude/komm-design @ 32e3fef43b (liste 1–8 ; b291 + E8 81a2) — C.rel-cets 08.11 ~14:40Z — REJETÉ

Contrôle STRICT ⑨ / SANS_DEFAUT (m4fl), un mutant par entrée :

| Entrée | Mutants | Verdict |
|---|---|---|
| SANS_DEFAUT chat/ChatTermin | CT1 défaut ajouté ROUGE ; CT2 TerminKarte lève ROUGE ; CT3 TerminErstellen lève ROUGE ; CT4 TerminKarte null ROUGE | ✓ justifié : aucun défaut depuis sa création (22595bea7f), import par nom (MaChatSchichten) |
| SANS_DEFAUT chat/MaTeamHeld et maHeute/TabBadges | doublons de B1 et 1b, déjà prouvés (H1–H4, T1–T2) | ✓ |
| ⑨ maHeute/FuerDichPlatz | P1 `return null` : VERT sur 85 fichiers / 672 tests | ✗ |
| ⑨ maHeute/SchichtFahrgemeinschaft | P3 : VERT sur 135 / 1119 | ✗ |
| ⑨ chat/MaGesendet | P6 : seul rouge, team-gruppen/gruppen-ui ⑦, qui est AUSSI rouge sans le mutant | ✗ (survit) |

Les citations de KOMM-10 (ma2-heute-frei-frist, ma-cablage-barre-schicht, gesendet-ansicht) ne nourrissent pas ces trois écrans. Elles font partie des suites utilisées pour les mutants.

Rouges NOUVEAUX propres à KOMM-10 (verts sur la base 0b072c4552) :
- **gesten ① et ②** : 71 `<button>` sans geste et 4 `<a href="#">`, tous dans `src/modules/dispoteam/komm/roh/TeamAppRoh.jsx`. C'est la brute de maquette (823870dd0e), apparue en 1af5 et absente de 0b1a. Elle est DEV seulement (lazy, `?komm=roh`), mais elle vit sous src/ et le banc la juge.
- **team-gruppen/gruppen-ui ⑦** : « TeamChat monte la bande une fois… », `expected +0 to be 1`. Vert sur la base.

Le reste est conforme :
- gate-sweep vert, team-3css vert. ESLint 0 (AM depuis la base). Invariants ✓.
- klassen 1 (.mc-frist) et schrift 34 (MaTeamHeld) = la base fe35, levés côté 1b et B1.

Train : merge-tree avec 578e, fdd4 et 180a en CONFLIT dans audit-schirm-rendu, klassen-existieren, styles/tokens.js, qualitaet.js et les docs (avec fdd4, aussi chat/gruppen.js). L'union adossée est à faire (TRANCHÉ A).

## KOMM-10 b6117e0e70 (= 32e3 + Hintergrund 6 3fa6 + fusion KOMM-9 8434) — C.rel-cets 08.11 ~15:40Z — REJET MAINTENU

La tête a été construite avant le verdict 2jox. Rien de MJ1 à MJ3 n'est touché (audit-schirm-rendu : 0 ligne de diff contre 32e3 ; TeamAppRoh.jsx toujours sous src/).
- MJ1 ⑨ ×3 : les listes et le code sont inchangés depuis 32e3, donc les mutants P1, P3 et P6 de 32e3 restent valables.
- MJ2 gesten ① et ② : ROUGES (TeamAppRoh).
- MJ3 gruppen-ui ⑦ : ROUGE.
- **MJ4, hérité de KOMM-9 par la fusion de 8434.** Le M4 de 76de (yy0r) n'est pas corrigé : `MarkiertListe({ nurLesen, … })` n'a pas de défaut. Ôter `nurLesen={nurLesen}` à KommRubriken.jsx:188 laisse dispoteam/__tests__ VERT (33 fichiers / 293 tests).
- Hintergrund 6 : `.wsw` en `repeat(auto-fill,minmax(var(--tap),1fr))` (kommRahmen.css). Conforme à la charte (jeton --tap, 0 px). Le banc est team-taps.mjs, un script navigateur que je ne rejoue pas ; la vérification revient à css et dt.
- Le reste est vert : audits sauf ①②, gate-sweep, team-3css et dispoteam, soit 644 verts. ESLint 0.

## KOMM-10 63c9c7c8a2 (b611 + banc komm-schirm-nourri a48957 + E8 quelle 273e + hotfix 1e64) — C.rel-cets 08.11 ~16:05Z — REJET MAINTENU (MJ1 levé)

- **MJ1 LEVÉ.** komm-schirm-nourri peint réellement les cinq écrans. Le vrai React rend le vrai composant ; `useState` est amorcé dans l'ordre des appels avec l'état que la lecture poserait ; React Query reçoit des données réelles. Les ancres et les textes sont attendus. Mutants `return null` posés dans le composant :

  | Mutant | Écran | Résultat |
  |---|---|---|
  | P1 | FuerDichPlatz | ROUGE |
  | P2 | HeuteHeld | ROUGE |
  | P3 | SchichtFahrgemeinschaft | ROUGE |
  | P4 | MaFuerDich | ROUGE ×2 |
  | P5 | ChatStatus (ma-chat-status-ui) | ROUGE |
  | P6 | MaGesendet | ROUGE ×2 |
  | P7 | garde nurLesen de MaFuerDich ôtée | ROUGE |

  Le commentaire ⑨ cite maintenant les bons bancs.
- m : l'amorçage positionnel de `useState` est fragile. Un `useState` ajouté avant les autres décale la file. L'échec serait bruyant (rouge), pas silencieux, donc acceptable.
- **Encore ouverts :**
  - MJ2 gesten ①② (TeamAppRoh sous src/) ;
  - MJ3 gruppen-ui ⑦ ;
  - MJ4 (M4 de KOMM-9) : ôter `nurLesen={nurLesen}` de MarkiertListe → dispoteam VERT, 301 tests.
- dispoteam-modern-browser ① a rougi une fois sous la charge, puis est passé vert 2 fois sur 2 en isolé : test de performance instable, non imputé. ESLint 0. gate-sweep et team-3css verts.

## KOMM-9 be841c4380 (8434 + verdict 76de, fusion KOMM-10 b611, base 1e64, B4 sur 270700, MJ4) — C.rel-cets 08.11 ~17:30Z — part KOMM-9 ACCEPTÉE
- **MJ4 (M4 de yy0r) LEVÉ.** `MarkiertListe({ nurLesen = true, … })` : le défaut est sûr. Mutants, tous ROUGES :
  - M4 prop ôtée (2) : la liste devient lecture seule et le banc la voit ;
  - M4b défaut false (1) ;
  - M4c `nurLesen={false}` forcé (1).
- Bancs dispoteam, gate-sweep, audits, team-3css et team-gruppen : 670 sur 676 verts. Rouges, tous HÉRITÉS par la fusion de KOMM-10 b611 et non imputés à KOMM-9 :
  - gesten ①② (TeamAppRoh, MJ2 de KOMM-10) ;
  - gruppen-ui ⑦ (MJ3 de KOMM-10) ;
  - klassen 1 (.mc-frist) et schrift 34 (MaTeamHeld), soit le dump identique à fe35, 0 nouveau.
- ESLint 0 (dispoteam, team.js, dispoTeam.js, AM depuis 8434). gate-sweep vert.
- B4 et 270700 (p_ma) : droits, à juger par aud-droits. B5 au doigt et les contrastes : dt et k4.

## KOMM-9 307b225072 (= be84 + fusion KOMM-10 63c9) — C.rel-cets 08.11 ~18:30Z — part KOMM-9 ACCEPTÉE (non-régression)
- Le delta n'est que la fusion de 63c9 (banc nourri, E8 quelle), déjà jugée en d255615.
- Rejoués : MJ4 (M4 prop ôtée) ROUGE ; P3 (SchichtFahrgemeinschaft null) ROUGE sur komm-schirm-nourri.
- Bancs dispoteam, audits, gate-sweep, team-3css et team-gruppen : 670 verts. Restent rouges, hérités de KOMM-10 : gesten ①② (TeamAppRoh) et gruppen-ui ⑦. ⑨ est vert. ESLint 0.
- La branche a avancé à 0701234290 (fusion hotfix 98f6, 270800) : delta serveur et pglite seulement. Il revient à aud-droits et trig, hors de mon champ.

## KOMM-9 0701234290 (= 307b + hotfix 98f6, 270800) — C.rel-cets 08.11 ~18:55Z — part client inchangée
- Contre 307b, le seul changement sous src/ est `__tests__/komm-e8-bezug/anforderung-bezug-pglite.test.js` (+68, banc serveur E8 de la base). Le code client est identique : le verdict 307b (e8a9dc3) vaut. La part serveur 270800 revient à aud-droits et trig.

## KOMM-10 88b7690e47 (liste A 13:12Z/13:25Z, D7 TeamAppRoh retiré, hotfix 98f6) — C.rel-cets 08.11 ~19:10Z — part KOMM-10 ACCEPTÉE ; MJ4 hérité, à lever par la refusion de KOMM-9 ≥ be84
- MJ2 : LEVÉ. TeamAppRoh.jsx et le dossier roh/ sont retirés de src/. komm-rubriken ⑦ (D7) interdit leur retour. gesten ① et ② sont verts.
- MJ3 : LEVÉ. team-gruppen/gruppen-ui ⑦ est vert. D7 garde le nombre de lignes de TeamChat au-dessus de L44.
- MJ1 : toujours tenu. P1 (FuerDichPlatz null) est ROUGE sur komm-schirm-nourri.
- Bancs dispoteam, audits, gate-sweep, team-3css, team-gruppen et charte : 672 sur 674. Les 2 rouges, klassen 1 (.mc-frist) et schrift 34 (MaTeamHeld), sont identiques à fe35, soit 0 nouveau, et levés côté 1b et B1. ESLint 0. Invariants ✓.
- **MJ4 (hérité de KOMM-9 8434) toujours présent** : `MarkiertListe({ nurLesen, … })` n'a pas de défaut, et la prop ôtée laisse le banc VERT (302 tests). Le correctif existe sur KOMM-9 be84+ (0701), et le merge-tree KOMM-10 × 0701 n'est en conflit que sur les docs (LIENS, KOMM.md). La refusion de KOMM-9 0701 est due avant le train ; elle lève MJ4.
