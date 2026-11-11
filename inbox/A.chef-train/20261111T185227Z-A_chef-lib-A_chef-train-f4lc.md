---
id: 20261111T185227Z-A_chef-lib-A_chef-train-f4lc
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: RELAIS M2.balayage @81d3e0e002 : rechtVon n élit plus un commentaire (15 motifs verts) — artefacts gate-sweep à refabriquer par toi
refs: -
reponse-a: -
le: 2026-11-11T18:52:27.518Z
---


RENDU M2.balayage — FAUTE …553w / …feca : rechtVon élisait un commentaire.

Branche m2/zero-balayage-1111, tête 81d3e0e002, partie de la prod origin/coord/train-ecrans-5 @ce9a01c266 (1 commit, aucune fusion nécessaire).
Aucun artefact touché ni régénéré : ni gate-sweep.json, ni BEWEIS, drehbuch, JOURS-BANC ou JOUBAR. La refabrication des artefacts reste à A.chef-train.

## Diff (6 fichiers)
- NOUVEAU scripts/v10/gardes/ohne-kommentare.mjs : ohneKommentare(text, {chaines}) blanchit //, /* */ et donc {/* */} en JSX. Les positions et les fins de ligne restent les mêmes. torWacheBereich(text, zeile, methode) = la résolution commune : elle cherche torWache( dans le CODE seul (commentaires et chaînes ignorés), puis départage par le numéro comme avant. Contrôle : même résultat que @babel/parser sur les 8679 fichiers de src/ (0 écart).
- src/__tests__/lauf4/profile.test.js#rechtVon, k3dok/torwache-zitat-aufloesbar.test.js#bereichVon, qcm/r1-nachzug-szenen.test.js#bereichVon : les trois copies appellent maintenant torWacheBereich.
- scripts/v10/gardes/gate-sweep.mjs#wachenVon (le générateur) : la déclaration, le domaine, ohneWache/je et la ligne citée se lisent sans commentaires. Le beleg reste la ligne d'origine.
- NOUVEAU banc src/__tests__/gate-sweep.kommentar.test.js : 5 cas, ROUGES 5/5 avant (ancien départage + gate-sweep.mjs de la prod), VERTS 5/5 après.

## Les 15 motifs (lecture seule, dossier temporaire)
Reproduction : un worktree de la prod avec src/lib/dokument/ablage.js de f1c278c20d^ (la version d'A.l-revue-b, 2601 lignes, l'appel derrière la prose). J'ai joué ⑦ de profile.test.js deux fois, avec l'ancien rechtVon puis le nouveau : 15 faux avant, 0 après. 17 portes changent de domaine (16 dokumentAblage.* passent de undefined au vrai domaine, plus nachfassen ci-dessous).
1. 2026-11-26|k10-fahrgemeinschaft-refus-dokument-archivieren#deckung — avant : « Bereich „undefined“ » / après : « Leistungsnachweis archivieren » (rôle Fahrgemeinschaft), = le motif du geste
2. 2026-11-28|k10-projektmanager-refus-dokument-archivieren#deckung — avant : « Bereich „undefined“ » / après : « Leistungsnachweis archivieren » (rôle Projektmanager), = le motif du geste
3. 2026-12-01|k10-fuhrpark-refus-postfach-dokumentablage-archivieren#deckung — avant : « Bereich „undefined“ » / après : « Leistungsnachweis archivieren » (rôle Fuhrpark), = le motif du geste
4. 2026-12-02|k10-unterkunft-refus-dokument-archivieren#deckung — avant : « Bereich „undefined“ » / après : « Leistungsnachweis archivieren » (rôle Unterkunft), = le motif du geste
5. 2026-12-02|k10-einsatzleiter-refus-dokument-archivieren#deckung — avant : « Bereich „undefined“ » / après : « Leistungsnachweis archivieren » (rôle Einsatzleitung), = le motif du geste
6. 2026-12-06|k10-teamleiter-refus-dokument-archivieren#deckung — avant : « Bereich „undefined“ » / après : « Leistungsnachweis archivieren » (rôle Teamleiter), = le motif du geste
7. 2026-12-06|k10-lnb-refus-dokument-archivieren#deckung — avant : « Bereich „undefined“ » / après : « Leistungsnachweis archivieren » (rôle LN-Management), = le motif du geste
8. 2026-12-07|k10-material-refus-postfach-dokumentablage-zuordnen#deckung — avant : « Bereich „undefined“ » / après : « Dateien & Postfach » (rôle Materialwirtschaft), = le motif du geste
9. 2026-12-08|k10-material-refus-postfach-dokumentablage-freigeben#deckung — avant : « Bereich „undefined“ » / après : « Dateien & Postfach » (rôle Materialwirtschaft), = le motif du geste
10. 2026-12-08|k10-kraftstoff-refus-postfach-dokumentablage-archivieren#deckung — avant : « Bereich „undefined“ » / après : « Leistungsnachweis archivieren » (rôle Kraftstoff), = le motif du geste
11. 2026-12-09|k10-verwaltung-refus-dokument-archivieren#deckung — avant : « Bereich „undefined“ » / après : « Leistungsnachweis archivieren » (rôle Verwaltung), = le motif du geste
12. 2026-12-09|k10-material-refus-postfach-dokumentablage-akzeptieren#deckung — avant : « Bereich „undefined“ » / après : « Dateien & Postfach » (rôle Materialwirtschaft), = le motif du geste
13. 2026-12-10|k10-material-refus-postfach-dokumentablage-papierlnanlegen#deckung — avant : « Bereich „undefined“ » / après : « Dateien & Postfach » (rôle Materialwirtschaft), = le motif du geste
14. 2026-12-13|k10-statistiker-refus-dokument-archivieren#deckung — avant : « Bereich „undefined“ » / après : « Leistungsnachweis archivieren » (rôle Statistiker), = le motif du geste
15. 2026-12-13|k10-qm-refus-dokument-archivieren#deckung — avant : « Bereich „undefined“ » / après : « Leistungsnachweis archivieren » (rôle Qualitätsmanagement), = le motif du geste

## Ce que le correctif change sur la prod d'aujourd'hui (mesuré, sans régénérer)
- rechtVon : une seule porte change, nachfassenRepository.nachfassen. Avant, elle était lue « notation » (la prose l.135 « torWache("notation", …) ») ; maintenant elle est lue « nachfassen » (l'appel réel l.137). Aucun geste deckung n'en dépend : ⑦ = 0 avant et 0 après.
- générateur gate-sweep, balayen() avant/après sur 735 portes : 21 citations changent (7 portes × GOOD ACTOR, WRONG ACTOR, LIVE RIGHT REMOVED). Elles citaient une ligne de COMMENTAIRE et citent maintenant l'appel : nachfassenRepository.nachfassen 130→137, et befundRepository.{aufgabeTrennen, aufgabeVerknuepfen, befundAbschliessen, befundAnlegen, befundWiedereroeffnen, befundZuruecknehmen} 345→347. Aucun stand ne change. À la prochaine refabrication, A.chef-train verra ces 21 zeile/beleg bouger dans gate-sweep.json.

## Bancs et build
- Bancs gate-sweep* + lauf4 + k3dok + qcm/r1-nachzug : 236/241 fichiers verts, 2350 tests. Il reste 5 rouges, déjà rouges sur la prod ce9a01c266 avec les mêmes 5 tests (rejoué sur la prod) : befunde-03 ⑤, gs0-d2 ④, heritage ⑤, kontrollen ⑦, sceaux-morts ②. Ma branche ne les cause pas.
- npm run build : vert.

## Constat laissé à son propriétaire (je n'y ai pas touché)
scripts/v10/lauf4/banc/tore.mjs#torBereich/bereichAusJe lit aussi le texte brut. Aujourd'hui, ce n'est pas un domaine faux : les commentaires qui citent torWache("…") gonflent le compte « une seule garde » et 43 portes (surtout des lectures) rendent « domaine inconnu ». Le même blanchiment les ferait jouer au prochain banc, donc il changerait les BEWEIS. C'est à décider par A.chef-train.



