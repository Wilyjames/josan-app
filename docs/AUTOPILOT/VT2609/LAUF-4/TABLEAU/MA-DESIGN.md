# MA-DESIGN — palette MA (pour toutes les fenêtres) + Heute

Source unique (A, 08.11 reprise) : coord/uebergabe `maquettes/palette/` (INTEGRATION.md, ecrans/*.png).
Le prototype MA (md-, ma-maquette.css, ma-shell.css) est RETIRÉ : il n'est plus une référence.

## Palette (livrée, à prendre par toutes les fenêtres)
- `src/styles/ma-app-tokens.js` (MA_APP_TOKENS_CSS) + `src/styles/ma-app.js` (MA_APP_CSS, MA_APP_DRUCK_CSS non branché),
  branchés dans `QUALITAET_CSS` après MA_START_CSS. Classes `mx-` sous `.maapp`.
- `ma-app.js` est FABRIQUÉ : `node scripts/maquette/palette-zu-modul.cjs <palette/files> src/styles/ma-app.js`
  (fixed + safe-area pour barre/sheet/scrim/toast, .mx-side ≥ 1024, tabbar < 1024, anneau SVG, base du prototype sous :where()).
- `scripts/maquette/md-zu-mx.cjs` : passe un JSX md- à la palette (mx-X si défini, sinon modificateur nu).

## Heute (palette)
- `src/modules/ma-design/MaHeute.jsx` : 4 moments (vor / laeuft / nach / frei), données réelles (maHeute/logic,
  useHeuteAufgaben, Sakra-Mappe, Aushänge, check-in par checkinAusfuehren D2), bureau 2 colonnes.
- `MaHeuteTor.jsx` : la porte ; lit les props des éléments d'avant (Lage, SakraMappe) ; repli localStorage `ma.heute=alt`.
- Seed de dev : `vorschau/heuteSeed.js` + `vorschau/HeuteVorschau.jsx` (jamais importés par l'app).
- Banc : `src/modules/ma-design/__tests__/ma-heute-palette.test.jsx` (8).
- App.jsx : EN ATTENTE du jeton L71 (import de MaHeuteTor) — question posée à A.

## Mesures (seed, app à l'échelle des images 530/390, `ecart-bandes.cjs`, bandes 120 px recalées)
| Moment | Écart par bandes | Image |
|---|---|---|
| vor | 12,48 % | RAPPORTS/MA-DESIGN/heute-palette-vor.jpg |
| laeuft | 13,60 % | RAPPORTS/MA-DESIGN/heute-palette-laeuft.jpg |
| nach | 13,69 % | RAPPORTS/MA-DESIGN/heute-palette-nach.jpg |
| frei | 19,74 % | RAPPORTS/MA-DESIGN/heute-palette-frei.jpg |
| bureau 1440 (zone de contenu) | 17,09 % | RAPPORTS/MA-DESIGN/heute-palette-dk.jpg |
Porte < 5 % NON atteinte. Causes vues sur les images : les tailles des images sont celles du prototype en px, l'app
suit FS_SKALA (INTEGRATION.md : « il faut le remesurer dans l'app ») ; l'en-tête (date, salut, cloche) est celui
de la coque, pas de Heute ; quelques textes de données diffèrent (compteurs, avatars de Kontakte).

Dernier état : 2026-11-08 ~05:00Z — palette 6f72c5f69e + c716bb694a poussées ; Heute palette commité, câblage App en attente.

Dernier état : 2026-11-08 ~06:00Z — coque 3869d1c000 (une marge 16 px, titre d'écran hors Heute, pastille Material =
Übergaben, charte 4b .mx-ax/.mx-vl) + 70a027a442 (MaNav de B2 : .mx-tabbar / .mx-side). Bandes + tol 3 : vor 4.74 %,
läuft 4.37 %, nach 6.46 %, frei 6.05 % (halo). Attend paletteVersen (2b) pour la coque ?welt=palette mesurée.

Dernier état : 2026-11-08 ~07:00Z — coque complète + monde palette Heute (Aushang, Hinweise, Kontakte, Material 6/3/1,
FG « MA-14 fährt », check-in 06:52, Zur Unterschrift 3, cloche 5, pastilles). Coque entière, bandes + tol 3 :
vor 12.35 %, läuft 10.68 %, nach 12.45 %, frei 26.11 % — reste : liste « Für dich/Vor deiner Schicht » (magasins
Plan/Tank/Team), Kontrolle BS-014 (aucun semis de Kontrolle hors Kaiserslautern), Josan-Hinweis (Nachweise du profil).

## État (08.11, 07:15)
- Fin de page : sous la mx-tabbar, `.macontent:has(.mx-page)` garde `--sp-4` (la safe-area est déjà dans le 84 px de `.maapp`) ; Heute à 390 : 17 px entre la dernière carte et la barre. Stunden/Plan ne sont pas encore en mx-page sur cette branche : 120/136 px, rien de caché.
- `.mx-ur` nowrap, wrap sous 360 px (la carte Urlaub vient de 2b : non rendue ici).
- Mineur-5 (⑤ en jsdom) : en attente, aucune bibliothèque DOM dans le dépôt.

## État (08.11, ~07:50) — ordre « tout corriger » (plus aucun écart accepté)
Mesure BRUTE, coque entière, 390 px à l'échelle 530/390, bandes 120 + tol 3 :
vor 6.05 · läuft 5.82 · nach 10.03 · frei 10.00 %.
Corrigé ici : couleurs de l'image (ma-app-tokens.js, sous .maapp), halo et or en dégradé, tailles mesurées sur l'image
(--mx-fs-* à la racine .maapp), en-tête (pas, pastille dans la cloche), héros (Chat läuft, lien FG hors flux),
Zur Unterschrift à 4 documents (Kontrolle et LN BS-014 en attente), titres courts, « Schichten bestätigen » en une ligne,
Alles zur Schicht (BS-014, Kontakte, « N zu unterschreiben », Betra/SiPla, Schicht-Chat sur une ligne, ses non-lus),
« ✓ 1 heute erledigt » (le check-in), barre du bas de 60 px, titres de carte sans la hauteur du pouce.
Seule exception : les cibles de 44 px (RAPPORTS/MA-DESIGN/cibles-44px.png, image et app côte à côte).
Reste, avec son propriétaire :
 · MA-2 (maHeute/aufgabenQuellen.js) : libellés PSA / Einweisung SAS · 06:45 / Unterweisung / FG / Tankbeleg, ordre ;
 · B3 : Tankbeleg KA-118 ; A2 : FG du mardi, Schichten confirmées en frei, « Nichts mit Frist heute » ;
 · B1-r4 : 3 messages non lus de MA-13 dans le fil BS-014 KW 46 (le câblage les lit) ;
 · Josan-Hinweis Führerschein : il faut une Schicht de MA-13 après le 30.11 et un type de document obligatoire (Plan) ;
 · LN BS-021 « Version 2 · 2/5 », Checkliste « 2/3 », Kontrolle « 1/2 » : signatures d'autres personnes (à poser par la porte).

État 08.11 · tête 7587b5ce0a : brut vor 5,16 · läuft 6,84 · nach 13,44 (7,97 si une Schicht finie garde PSA/Präsenz ouvertes, question posée à A) · frei 8,75 %.
 · fait : liste Heute (aufgabenQuellen, ordre et libellés de la palette, bancs + mutants), LN abgelehnt d'abord, « 1 heute erledigt » = Einweisung Pflicht soldée, Josan Führerschein (KW 49 DEV + type obligatoire 150 SA) ;
 · reste à moi : coque Plan (cloche/semaine, boutons 1128–1129, .acc, bureau), « Vor Ort seit » vert, frei KW 45 + NS, stil.js 10px, .mc-frist, --mx-team-*, signatures des autres.

État 08.11 · tête b66d13eeb2 : brut vor 5,12 · läuft 6,81 · nach 13,18 (7,97 si PSA/Präsenz restent ouvertes après la Schicht — question à A) · frei 9,19 %.
 · fait : « Vor Ort seit » vert de l'image, pas du héros, frei « KW 45 · 🌙 Nicht stören », bureau sans avatar dans l'en-tête (menu par le panneau),
   barre du bas, stil.js sans 10px, .mc-frist, jetons --mx-team-*, signatures des autres (Checkliste 2/3, Kontrolle 1/2) ;
 · .acc déjà neutre sous .maapp (ma-start.js r363.8) ; boutons Bestätigen / Noch unsicher / Ablehnen : libellé entier (passe à la ligne) ;
 · reste : LN BS-021 « Version 2 · 2/5 » (5 zones : autre modèle ou feuilles), Unterweisung « Arbeiten im Gleisbereich · bis Di., 10.11. »
   (source = l'Unterweisung de Team, pas l'Aushang), « Profil · Sakra » du panneau (rolle non passé par App.jsx).

## Écarts tolérés (A)
| # | Écart | Image côte à côte | Décision |
|---|---|---|---|
| T1 | nach : « PSA & Kleidung bestätigen » et « Präsenz deines Teams melden » absents (heute-nach.png les garde après la Schicht) | `RAPPORTS/MA-DESIGN/nach-psa-praesenz-toleriert.png` (gauche image, droite app) | A 07:07Z : NON au changement, la règle et le banc ma-cablage-heute ④ restent ; une Schicht finie ne demande ni PSA ni Präsenz. Masque C.rel-k4 (A) sur ces deux lignes. Brut nach 13,18 % ; masqué (les deux lignes ôtées de l'image : `RAPPORTS/MA-DESIGN/nach-masque-image.png`) 5,00 %. |
| T2 | Zur Unterschrift : LN BS-021 « Version 1 · 0/2 » au lieu de « Version 2 · 2/5 » — le modèle LNW-INFRAGO a 2 zones ; 2/5 serait inventé | `RAPPORTS/MA-DESIGN/ln021-zonen-toleriert.png` | A 07:28Z : l'app montre le vrai compte de zones. |
| T3 | frei (dimanche 08.11) : Kontrolle BS-014 « 0/2 · Deine Unterschrift folgt … Feststellungen des Kontrolleurs » au lieu de « 1/2 » — les images se contredisent (heute-vor.png, lundi 06:40, plus tard, montre 0/2) | `RAPPORTS/MA-DESIGN/frei-kontrolle-toleriert.png` | A 07:59Z : le temps vrai est gardé (le Kontrolleur passe lundi 09:00). |
| T4 | frei : héros « Erhol dich gut. 2 mit Frist heute. » (n mit Frist heute, éléments überfällig) au lieu de « Nichts mit Frist heute » — les 2 sont les deux lignes DRINGEND que l'image montre aussi : « 3 Leistungsnachweise offen · überfällig » et « Tankbeleg seit einer Woche offen · seit 7 Tagen » (un retard compte « heute », règle stricte A 08.11 ; fristHeuteZahl compte le groupe g 0) : elle se contredit (mis à jour 08.11, A 08:45Z) | `RAPPORTS/MA-DESIGN/frei-frist-toleriert.png` | A 08:20Z : règle et donnée gardées ; masque sur la seule zone du compteur du héros. frei masqué T4 : 7,39 %. |
| T5 | läuft, nach (et son groupe à vor, läuft, nach) : Tankbeleg « seit 8 Tagen » au lieu de « seit 7 Tagen », et en DRINGEND (tankHeld.js : ≥ 7 jours) où l'image le met sous HEUTE & MORGEN (vor, läuft) ou après les LN (nach) — aucune heure de versement ne donne 7 à la fois à vor, läuft et frei | `RAPPORTS/MA-DESIGN/laeuft-tankbeleg-tage-toleriert.png` (gauche image, droite app) | A 08:34Z : toléré ; élargi à son groupe A 09:09Z (seuil de tankHeld.js inchangé) ; masque sur le SEUL chiffre (image x 410–426, y 1696–1717 ; app x 410–426, y 1342–1362, échelle 530). läuft masqué T5 : 4,55 % (brut 4,56). |
| T6 | vor / läuft / nach : Treffpunkt « Parkplatz an der Ladestraße, Bf Nordring » sur 2 lignes propres au lieu de « Parkplatz an der Ladestraße » sur 1 — le texte complet est celui de plan.png (seed de 2b), il sert aussi au Plan ; 335 px pour 302 disponibles à 390 | `RAPPORTS/MA-DESIGN/nach-treffpunkt-toleriert.png` (gauche image, droite app) | A 08:54Z : toléré ; ni coupe, ni police réduite, ni donnée raccourcie. Masque : la ligne du Treffpunkt peinte dans les deux (échelle 530, y 265–294, x 42–496) et la 2e ligne ôtée de l'app (y 294–321). nach masqué T1 : 4,61 % ; T1 + T6 : 3,97 %. |
| T8 | frei : DRINGEND « 3 Leistungsnachweise offen » puis « Tankbeleg seit einer Woche offen » ; l'image met le Tankbeleg devant — les images se contredisent (Tankbeleg derrière ou plus bas aux autres moments) | `RAPPORTS/MA-DESIGN/frei-tankbeleg-ln-toleriert.png` (gauche image, droite app) | A 09:09Z : la règle « le plus ancien d'abord » ne vaut qu'en HEUTE & MORGEN et SPÄTER ; DRINGEND garde l'ordre par type (LN puis Tankbeleg). Masque : les deux lignes de l'image échangées (échelle 530, y 735–861 ↔ 863–989). frei masqué T3 + T4 + T8 : 3,43 %. |
| T9 | Team (clair) : heure non lue #228742 au lieu de #2DB257 (2,76 → 4,55:1 sur blanc) et « Einschalten » #1472E9 au lieu de #1F7AEC (blanc dessus 4,16 → 4,55:1) — couleur de l'image assombrie pour la lisibilité (même teinte HSL, plus petite marche ≥ 4,5:1) | `RAPPORTS/MA-DESIGN/team-kontrast-toleriert.png` (gauche image, droite app ; haut « Einschalten », bas l'heure) | A 10:12Z : on assombrit (consigne de le propriétaire : pas de « pâle ») ; valeurs dans C.teamZeit / C.teamPush, banc team-thema ④ (mutant : valeur de l'image → rouge). Team 390 × B1 8741e17439 : 6,79 → 6,93 %. |

État 08.11 · Plan (2b fusionné sur cette tête, app-uhr.cjs KW 46, bandes 120 + tol 3) : 7,69 % → 6,17 %.
 · Ablehnen / Noch unsicher / Bestätigen : libellés entiers sur une rangée à 390 (12,5 px, jeu serré), passe à la ligne plus étroit ;
 · « Nur unbestätigte zeigen » : cible 44 px hors du flux (19 px sous le bandeau, comme l'image) ;
 · bande Josan de fin de page masquée dans le monde palette seulement (DEV, html[data-welt=palette]) : le Führerschein de KW 49 l'allumait sous Plan, Stunden… ;
 · .mx-mnav : pas touché (2b garde son 44×44, Stunden seul).

État 08.11 · Unterweisung de Team (DÉCIDÉ A 07:28Z) : aufgabenQuellen lit team_gruppen_meine (gruppenServer.meine, store B1-r4, lecture
seule, jamais en viewAs) → « Unterweisung lesen und bestätigen / <thème> · im Team / bis <Frist> » ; champs lus : typ « unterweisung »,
offen > 0, thema (sinon dernier message sans « Unterweisung: », sinon name), frist (ISO). Repli : l'Aushang du Schwarzes Brett.
Banc ⑤ heute-aufgaben-palette ; mutant (lecture en viewAs) : rouge. Le seed (frist 10.11 pour MA-13) : B1-r4.

État 08.11 · tête 92fd66bc17 : Plan 390 (2b fusionné) 5,15 % (barre du bas 36 % → 1,4 %) ; brut vor 5,51 · läuft 8,03 · nach 13,08 (masqué A 4,96) · frei 7,70 %.
 · « n offen · eine davon geändert » : lageMitarbeiter.geaendert (wochenStatus sur conf/conf2 déjà chargés, aucun appel serveur) ; vu sur la fusion 2b ;
 · cible « Nur unbestätigte zeigen » : hors flux au téléphone seulement ; feuille fermée sans ombre.

État 08.11 · tête après fusion 2b 8384f4e767 (Tankbeleg) : brut vor 3,88 · läuft 4,56 · nach 11,02 (masqué T1 4,52) · frei 6,49
(masqué T4 6,45 ; masqué T3 + T4 3,60) %. --mx-tabbar-h = 60 px (barre réelle 10 + 49 + 1), banc ma-tabbar-hoehe ; réserve de
fin de page lue du jeton ; chat-fab à 72 px au-dessus de la barre (12 + J 48 + 12).

État 08.11 · A 08:33Z : ① seedPalette en glob non eager, branche DEV seule — seed-prod-banc (citations du minifieur
normalisées, + SEED_PALETTE_NAV / rolle:"Sakra") : 41b64f68ed exit 1, b2a76a1ed5 exit 0 ; ② thème Team (héros, Anträge &
Belege, pastilles, pilule) sur --mx-team-*, crochet .mx-team pour B1, banc team-thema ; ③ bureau : plus de réserve de 120 px
sous le contenu (Stunden 152 → 32 px sous la dernière carte, Team 27), banc bureau-fin ; ④ bande « Unterlagen abgelaufen ·
Führerschein » = JosanBand (jd-band-ende, App.jsx L19573, Vorschau du Di. 01.12), masquée au monde palette depuis 2cc5c306a8 ;
⑤ team-ma-t2a ① lit MaNav (MA_NAV_TABS, MA_NAV_NEU) et son repli, mêmes six onglets. Brut 390 inchangé : 3,88 · 4,56 · 11,02 · 6,49 %.

État 08.11 · A 08:54Z : ⑥ « le plus ancien d'abord à urgence égale » (aeltesteZuerst, lignes datées `seit` : LN montré,
Tankbeleg envoyé) et ⑦ « Verfügbarkeit en g 1 un jour sans Schicht », prod aussi, bancs heute-aufgaben-palette ⑥ ⑦
(mutants rouges). T6 inscrit. Brut 390 : vor 4,00 · läuft 6,52 · nach 10,89 (T1 4,61 ; T1 + T6 3,97) · frei 6,27 %.
läuft et vor montent : la donnée met le Tankbeleg en Dringend à vor et läuft (l'image le met en Heute & morgen), la règle ⑥
le passe alors devant les LN.

État 08.11 · fusion 2b dca1d89a8d (seed nach, T7) : brut vor 3,97 · läuft 6,48 · nach 7,92 · frei 6,27 % ; masqué T1–T7 :
vor 3,97 · läuft 6,50 · nach 8,22 · frei 3,36 %. Règle ⑥ coupée (essai, non livré) : vor 3,85 · läuft 4,53 · nach 3,65 (masqué)
· frei 6,45 % — le Tankbeleg Dringend passe devant les LN à vor, läuft et nach (l'image l'y met après).

État 08.11 · A 09:09Z : règle ⑥ bornée à g 1 / g 2 (DRINGEND : ordre par type), banc ⑥ (mutants : règle retirée, règle en g 0).
T5 élargi, T8 inscrit. Brut 390 : vor 3,85 · läuft 4,53 · nach 8,05 · frei 6,45 %. Masqué T1–T8 : vor 3,85 · läuft 4,53 ·
nach 3,65 · frei 3,43 %.

État 08.11 · A 09:46Z (C1, 6ejq, jbnn) : en sombre, --mx-gold-tief = or clair (« Zum Plan » 3,17 → 8,63 ; codes semaine
3,49 → 9,51 ; « Im Profil ansehen » 3,14 → 8,54 ; « 150 SA » 3,14 → 8,54, mesurés à l'écran 390) ; pastilles .mx-bdg en nuit
(1,85–2,25 → ≥ 7) ; --mx-team-* sombres ≥ 5:1 sous le blanc. Banc kontrast-dunkel (3 mutants rouges). Clair inchangé.

État 08.11 · A 10:12Z : T9 (heure et « Einschalten » assombris ≥ 4,5:1). .mc-frist défini dans maHeute/stil.js depuis ef78815fe1
(klassen-existieren vert sur cette tête ; rouge seulement sur coord/hotfix-accueil, qui n'a pas ce commit). Team 390 × B1 : 6,93 %.

- 08.11 · M22 : maHeute/stil.js 115 → 20 px bruts, maquette-tabbar.css 14 → 9, en --sp-* / --r-* (0 écart numérique, 369 + 22 déclarations résolues). Restent : trait 1px, rayon 3px (sous --r-s), largeur du côté 232px (= .mx-side), --mx-tabbar-h, @media. Banc stil-jetons (mutant tué). Mesures 390 inchangées : vor 3.85 · läuft 4.53 · nach 8.05 · frei 6.45 (masqué nach 3.65 · frei 3.43).
- 08.11 · dk-heute (A 10:24Z/10:33Z) : seed 2b fe4a0833f2 fusionné ; Neu in Team « gestern », « MA-14 · BS-014 », avatars 2 / D / 14 (--lila comme Kontakte : l'indigo #5C6AD4 de l'image n'est pas un jeton de la maison) ; espacement des messages ; héros bureau : le Chat sur la rangée (margin-top 0 ≥ 1024). ÉCHELLE : dk-*.png = 1285 px CSS × 1,069 (barre latérale 250 px image = 232 CSS) ; capture 1285 × dpr 1,06926 → 4,79 % brut (avant 5,49 %). À 1374 × 1 (ancienne capture) : 8,27 %, fausse échelle.
- 08.11 · Pour B1 (A 10:25Z) : --mx-team-abt-{kr,qu,ei,ma,ve}-{bg,fg} en clair (valeurs d'A, ≥ 4,79:1) et en sombre (38 % de la lettre sur #13233A, lettre = fond clair, ≥ 9,5:1), hex dans C.* ; colonne Team bureau 421 px. Fahrgemeinschaft → « Ich bin vor Ort » au bureau : 23,4 px CSS chez nous contre 18,7 sur dk-heute.png à l'échelle 1285 : déjà plus large, inchangé.
- 08.11 · M16 : déjà tenu depuis f1147cd749 (or tief → or clair en sombre). Mesure sur l'écran en sombre : « Zum Plan » 8,63, codes de la semaine 9,5–9,65, « frei » 6,68, « Im Profil ansehen » 8,54:1, à 390 et 1285. M17 : réserve de fin de page --sp-6 sur tous les onglets sans .chat-fab (390 × 844, bas de page) : Tank 120 → 32, Heute / Stunden 32, Team 134 inchangé (chat-fab à 656–712). Restent hors coque : marges internes de Material (+40 → 72) et de Plan (+18 → 50). Palette ≈ 34 (heute-vor.png 46 px d'image / 1,359).
- 08.11 · A 10:45Z, tolérance --lila REFUSÉE → corrigé : --mx-avatar-neu #5C6AD4 (indigo de l'image ; Neu in Team et 2e avatar des Kontakte, que heute-vor.png montre aussi en indigo) et --mx-avatar-see #3C7B9D (3e avatar des Kontakte, bleu-vert de l'image, au lieu de --st-info). Sombre : teinte éclaircie sous la lettre de nuit (8,44:1 / 9,1:1) ; clair ≥ 4,65:1. Aucun pixel --lila dans les images. 2b origin/claude/ma-design-2 @ d658b5eff4 fusionné. Mesures : vor 3,81 · läuft 4,49 · nach 8,05 · frei 6,45 (brut 390) ; dk-heute 4,75 % (1285 × 1,069).
- 08.11 · M2 option (c) (A 10:54Z) : « Verfügbarkeit pflegen » reste tant qu'une des 3 semaines calendaires à venir n'a aucun jour posé (logic.js verfuegbarkeitOffen, prod). Avec les jours de c1 (18/21/22.11, tous en KW 47), la rangée reste dans les 4 moments. Banc heute-verf-wochen (mutant = ancienne règle, tué). Sur tête fusionnée (+ 8d0a534cb7 + a614b55a58) : B heute-x-profil-seed 4/4 « la ligne reste » verts ; ses 4 contre-preuves et le ② / mutant « 12.11 » de 2b (mq2-seeds-kreuz) rouges — ils posent l'ancienne règle avec ces mêmes dates, à mettre à jour par leurs fenêtres.
- 08.11 · Tête pour C (A 11:06Z/11:12Z) : ESLint 0 (neuZeit / neuAvatar dans neuInTeamAnzeige.js) ; neuZeit en jour LOCAL calendaire (banc 29/30.03 et 25/26.10, 2 mutants tués) ; 421 px → --mx-team-liste-b ; Menü (.mx-avb) dans les cibles 44 ; « Für dich » : squelette tant qu'une source manque (gelesen + Unterweisung de Team + Aushänge), banc fuer-dich-bereit (mutant tué) ; --mx-ic-m 18 px pour B (clair = sombre). Mesures inchangées.
- 08.11 · Tête complète pour C (A 11:21Z/11:28Z) : bancs M2 W1 (jour passé de la semaine en cours), W2 (semaines du lundi), W3 (semaine 3 vide) — 3 mutants tués ; H1 : messages Neu in Team à --sp-4 du bord au bureau (0 avant) ; rouges hérités de 789859abbb levés : gesten ③ (faelligkeit prouvée côté SQL, team_anforderungen.sql:400), TabBadges (sans défaut, 4 pastilles nommées), portée ⑨ (6 écrans muets par dessein, nommés). Restent ChatTermin (KOMM-10) et MaTeamHeld (B1). « 09.11. » : horloge réelle (dim. 08.11) contre le seed chat 2b daté du lun. 09.11 06:31 — à l'horloge du monde, 06:31 / gestern / gestern. dk-heute 4,53 %.

## Passation 08.11.2026 (arrêt quota, A) — 1b → compte B
FAIT :
- 13 : coord/train-ecrans-1 + hex-digue 006c42e32e fusionnés (9041c1d679) ; p0.design-premium et wortlaut-444 verts.
- M1b-1 / P2 : tuile « 0 / 1 » (733928e0ed, banc kopf-tutorial-kachel + 2 mutants, mesuré 320–1440 clair+sombre).
- 6 + 34 (PARTIEL, sans banc ni mutant, non mesuré) : MaAbweichungMelden prop `palette`/`onZu` (formulaire ouvert, titre non répété, boutons mx-btn line/pri, Abbrechen ferme) ; Sheet : croix mx-x (margin-left:auto) au lieu de mx-ib0. Cause n°6 : `.maapp :where(...)` = (0,1,0), égale à .mam-btn et déclarée plus tard. Tests audit/ma-cablage/mq2/ma-design verts (38 fichiers).
- T1-b : non reproduit sur train-ecrans-1 (1 rangée, 360–1280).
RESTE :
- 6/34 : banc + mutant, compte « 4 » seul dans .mam-kopf en mode palette (libellé à donner), mesure 390/1440.
- P1 marge bannière ; P4 croix menu (vérifier mx-x ≥ 44 à 1440) ; P6 emojis menu → icônes palette.
- Krank/frei 2,48:1 → ≥ 4,5:1 ; r35 « Anna Muster » ; praefixliste à revérifier.
- materialZeile 5 → 3 (MaHeute.jsx ~268) ; banc ④ réécrit (l'image prime sur L3, mutant).
- LN BS-021 en FWD dans le semis palette (palette.demodata.js lnPalette) ; heute-nach/frei < 5 % (pm5 : frei 7,75 %).
- cloche 1 px à 1440 ; inventaire 10, 11, 12, 23, 26, 41, 43.

## Passation 2 — 08.11.2026 (après la levée du gel, accès complet) — tête bc… → cb68c64643
FAIT (banc + mutant chacun, mesuré sur train-ecrans-1) :
- n°6 / n°34 ef8552a99a : feuille Abweichung en palette (mx-btn line/pri, titre ×1, croix .mx-x à droite) — banc abweichung-palette.
- P1 9d8c6e2bf2 : marge intérieure de .nbell-ruf-b dans l'en-tête (texte x15 au lieu de x3) — banc bannier-innenabstand.
- P4 : croix du menu = .mx-x (34 visible, zone 44) — banc abweichung-palette ③. P6 86366aa7f2 : Tutorial → learn, Suchen → search — banc kopf-menu-ikonen.
- C ehs4 7868544d18 : « frei » 2,48 → 5,53:1 en clair (--mx-blass = --tx-muted), sombre 6,68 — banc kontrast-blass.
- praefixliste : ma.team (B1), komm.team.wand / komm.team.ungelesen-markiert (KOMM) ajoutées (réglages d'affichage, sans contenu).
- materialZeile bc9a1991a8 : « 5 davon bei dir » → 3 (postes attendus seulement) — banc material-davon-bei-dir.
- banc ④ cb68c64643 : REMPLACE L3 — PSA / Präsenz non faites restent dues après la Schicht — banc heute-nach-faellig-bleibt.
- hex-digue 006c42e32e + train-ecrans-1 fusionnés : p0.design-premium et wortlaut-444 verts.
CONSTATS (pas à moi) : r35 ① « Bert » absent de Team = rouge déjà sur train-ecrans-1 (Team/KOMM) ; mq2-woche-urlaub-app ② (App.jsx L20011) rouge sur la base.
RESTE :
- LN BS-021 en FWD (palette seule) : ESSAYÉ ET RETIRÉ. Passer `{ ...k.kunde, lnwTyp: LNW_FWD }` à lnwVorbereiten dans lnPalette
  (palette.demodata.js, paramètre `typ`, appel KW45 BS-021) crée bien un LNW-FWD, mais il reste « Entwurf » (la libération
  ne passe pas, cause à lire dans le retour de lnPalette) et la feuille ne porte que MA-13 : les 5 zones de heute-*.png
  demandent 3 lignes de Mitarbeiter (zeilenZonen) — donc le semis Plan de BS-021 KW45 (2c) doit en porter 3, et une
  Version 2 avec 2 signatures posées. heute-frei reste à 7,75 % (pm5).
- cloche 1 px à 1440 pendant la bannière ; inventaire 10, 11, 12, 23, 26, 41, 43 (FINITIONS-PREMIUM.md, coord/uebergabe).
AJOUTS d'A (16:11Z, pour la relève) :
- viewAs sur Heute : en lecture seule les boutons sont ABSENTS (pas grisés « In dieser Ansicht nicht verfügbar », MaHeute.jsx / HeuteHeld.jsx) — même règle que Team et Profil ; banc + mutant (bouton présent → rouge).
- n°19 : .mx-comp input à 42 px (ma-app.js ~566) → ≥ 44.
- px bruts : n°10 (calc(… - 44px), .mx-hero .mx-meta .mx-hm) et n°41 (.mx-tkwk .mx-i top:11px / right:10px / 13px) → jetons.
- Krank/frei (--mx-blass) : déjà FAIT (7868544d18, jeton clair) — L247/L250 lisent le jeton, Plan compris.
- n°26 (MeineUnterschriften) part chez FIX-TANK : plus à MA-DESIGN.
- 2c (82e5e0fba2, claude/ma-design-2) : ma-app.js L142, rayon .mx-day en var(--r-knopf) ; à garder si on régénère (générateur ZWEI_B déjà aligné chez 2c).

## FIX-HEUTE (coord/fix-heute, depuis coord/train-ecrans-1)
- ① a635da2de0 viewAs : check-in, Abweichung, « Nicht erhalten » ABSENTS sous nurLesen ; « Öffnen und unterschreiben » → « Öffnen » ; sans porte, ligne lisible (div), plus aucun « In dieser Ansicht nicht verfügbar » — banc heute-viewas-absent (mutant check-in grisé : rouge). Bancs adaptés à la règle : ma-cablage-checkin ③ (désarmé → absent, + garde checkinAusfuehren), knopf-mit-grund (≥ 6 → exactement 3 boutons désactivés à motif).
- ② n°19 : .mx-comp input 42 → var(--mx-ziel) (rayon calc(--mx-ziel / 2)), réglé dans palette-zu-modul.cjs (FIX_TEAM) puis ma-app.js régénéré (régénération à l'identique vérifiée avant) — banc ziel-44-komponist (mutant 42px : rouge).
- ③ n°10 / n°41 en jetons : les 3 cibles hors flux (calc(1.45em − 44px)) et le lien de Josan lisent --mx-ziel / --sp-1 ; chevron .mx-tkwk .mx-i en --sp-3 et --mx-ic-xs (13 px, nouveau jeton de ma-app-tokens.js) — générateur (FIX_HEUTE) + ma-app.js régénéré ; banc px-jetons-heute (2 mutants : rouges) ; p0/p1 premium + wortlaut-444-ma verts.
- ④ inventaire (sondes Playwright, monde palette) : n°10 .mx-hm prend min-height --mx-ziel partout (1440 : 24,4 px → ligne à 0 px de flux ; après pas de 4 px) ; n°11 ≤ 359 px la pastille en mots (.mx-cnt-w) passe sous le titre (« Dokumente » 47 → 182 px) ; n°23 frise : taille qui suit la colonne (≤ --mx-fs-11), plus de coupe dans le mot (« abgeschlossen » 80,7 → 77,5 px pour 78,25) ; n°41 libellé arrêté avant le chevron (« Ausgezahlt (Schicht) » passe sur 2 lignes à 390). Banc finitions-heute-inventar (4 mutants rouges).
  NON faits : n°43 (fondu = dégradé ; coque à 0 dégradé, feuille au plafond 175 — question à A) ; n°12 (pastilles 16–40 / 280–304 dans la carte 16–304 à 320 ; plus petit casserait mq2-woche-tage-44) ; cloche 1 px à 1440 NON reproduite (bannière injectée dans .nbell-wrap : cloche 1364,29.53 avant/pendant, 0 pixel d'écart).
- ⑤ LN BS-021 (semis palette seul) : LNW-FWD, 3 lignes (MA-14, MA-17 posés sur une COPIE de la semaine, mitDazu ; MA-13), Version 2 (versionAnlegen → freigeben, dans paletteUnterschriften.demoData.js pour le gate-sweep), lignes de MA-14 et MA-17 signées par la porte. Sonde : v1 et v2 portent « freigabe », v2 signée zeile:blatt1:0 / :1. POURQUOI « Entwurf » : ce n'est pas un refus — le zustand d'un LN libéré reste « Entwurf », la libération est une décision (freigabeStand) ; le LN INFRAGO d'avant aussi. Heute montre « Version 2 · 0/2 unterschrieben · 2 zu unterschreiben » : l'image dit « 2/5 », mais unterschriftenStand (Wortlaut 510) laisse les zones de ligne hors du total imApp — hors semis, question à A. Banc palette-ln021-fwd (mutants : copie → en place, version2 retiré : rouges).
  heute-frei (dim. 08.11 09:00, coque-schirm 530/390, bandes 120 ±60 tol 3) : 12,53 % — 12,52 % SANS ce ⑤ (base de la branche) ; NON < 5 %. Causes hors LN : « Schichten bestätigen · 2 offen » (règle 2c : KW 47 Di + KW 49 Di ouverts, l'image n'en a pas) et Tankbeleg « seit 6 Tagen » en Heute & morgen (image : « seit 7 Tagen », Dringend) depuis la fusion de train-ecrans-1 ; la page dépasse l'image de 59 px (bandes « au-delà » : 5,5 % du total).
- ⑥ Mesure k4 FINALE (tête fe992cd86f + train-ecrans-1, coque-schirm 390 × 530/390, ecart-bandes 120 ±60 --tolerance 3, BRUT, aucun masque) : vor (lun. 09.11 06:40) 3,70 % · läuft (11:30) 4,34 % · nach (16:30) 3,66 % · frei (dim. 08.11 09:00) 12,53 %. Porte < 5 % : vor, läuft, nach OUI ; frei NON (causes au point ⑤).
Dernier état : 2026-11-08 ~18:20Z — FIX-HEUTE ①–⑥ poussés sur coord/fix-heute ; en attente d'A : n°43 (dégradé), n°12, cloche (non reproduite), total « 2/5 » (Wortlaut 510), frei (2c + Tankbeleg).
- Arbitrages d'A (17:05Z) : n°43 FERMÉ par le « … » (aucun dégradé, aucune borne montée) ; n°12 FERMÉ (à 320 la règle des 44 px prime, pastilles dans la carte bord contre bord) ; cloche 1440 FERMÉE (non reproduite, 0 px). Sonde gardée comme banc : `node scripts/fix-heute/sonde-woche-glocke.cjs <port>` (vite du même arbre) — EXIT 0 ; `--mutant woche` (pastille sans ses bords : 6–50 hors de 16–304) EXIT 1 ; `--mutant glocke` (enveloppe non effacée pendant la bannière) EXIT 1.
- heute-frei (DÉCIDÉ A 17:17Z, semis seul, règles intactes) : ① samedi 18:00 MA-13 confirme aussi KW 47 et KW 49 (seedPalette.heute.js samstagBestaetigt, avant lundi seulement, fusion Schicht par Schicht ; même récit que le Plan de 2c) → plus de « Schichten bestätigen » à frei ; vor « 5 offen · eine davon geändert » inchangé, mq2-bestaetigen-zahl vert ; le semis de 2c n'est pas touché. ② KA-118 versé le So. 01.11 07:45 (maB3Palette.js, KA118_VERSANDT, l'heure de 2b) → frei « Tankbeleg seit einer Woche offen · seit 7 Tagen » en Dringend ; Tank 390 inchangé (3,43 %). Banc frei-semis-ausrichtung (mutants : garde ôtée, ancienne date → rouges).
  Mesures brutes 390 : frei 12,53 → 6,41 % · vor 3,70 · läuft 4,33 · nach 3,67. Reste à frei : écarts déjà tolérés T2 (« 0/2 » au lieu de « 2/5 »), T3 (Kontrolle 0/2), T4 (« 1 mit Frist heute »), T8 (ordre Dringend) — aucun masque ajouté.
  portes.mjs --nur ma sur 5b7d615235 : Heute 390 4,45 % VERT ; 1440 : Heute 12,34 · Plan 13,80 · Stunden 10,75 · Team 11,76 · Tank 9,26 · Material 10,70 % (tous ROUGES). Même Heute bureau, mesuré au moment et à l'échelle de dk-heute.png (lun. 06:40, 1285 × 1,069) : 4,72 % ; à 10:00, même échelle : 7,73 %. La porte 1440 compare une image « vor » de 1285 px CSS à l'app à 10:00 en 1440 × 1.
- Recette APRÈS-A (A 17:20Z) : ① ma-kopf-menu 40 × 44 → boîte --mx-ziel × --mx-ziel, avatar au même endroit (générateur, banc kopf-menu-44, mutant rouge). ② « two children with the same key » (Heute bureau, jeu. 12.11) : les clés de Heute sont uniques ; CAUSE = le semis B3 (maB3Palette.js, mitUhr) remplace globalThis.Date pendant ses écritures, et la recette arrive sur Heute pendant ce temps (capture : « Ab morgen » à 13 cases, 02–07 « heute » puis 09–15). Heute attend la fin des semis (usePaletteSaatBereit, comme la cloche ; prod : prêt d'emblée) — banc heute-wartet-auf-saat (mutant rouge) ; sonde scripts/fix-heute/sonde-heute-schluessel.cjs (tous les remplacements de Date tombent pendant le squelette ; son mutant rouge ; la garde ôtée n'y rougit pas à coup sûr : la collision tient à quelques ms). À B3 : mitUhr reste un risque pour les autres écrans (Plan…). ③ Frag Josan : atteignable et utilisable — après le clic « Frag Josan », champ visible, focalisé, non recouvert (elementFromPoint), saisie OK à 390 et 1440. LE KIT VISE MAL : il remplit input[data-anker="assistent.eingabe"] sans cliquer « Frag Josan » (le champ reste caché tant qu'on ne le demande pas). Note : sans clic, /ma/heute s'ouvre parfois sur Plan (décision de le propriétaire).
- frei BRUT ET MASQUÉ (A 17:30Z : masques T2, T3, T4, T8 tels qu'au tableau, rien de nouveau) — 08.11 09:00, coque-schirm 390 × 530/390, ecart-bandes 120 ±60 --tolerance 3 : BRUT 6,41 % · MASQUÉ T2 + T3 + T4 + T8 3,11 % (< 5 %). Masques (`scripts/fix-heute/masques-frei.py <image> <app> <image-m> <app-m>`, échelle 530) : T8 lignes DRINGEND de l'image échangées (735–861 ↔ 863–989) ; T4 zone du compteur du héros (app 46–484 × 250–282 ← image +4) ; T2 texte « Version … unterschrieben » de LN BS-021 (app 128–470 × 1206–1256 ← image +43) ; T3 carte Kontrolle BS-014 de l'image (1566–1744) mise à la place de celle de l'app (1518–1771, plus haute : « Deine Unterschrift folgt … »).
Dernier état : 2026-11-08 ~18:50Z — FIX-HEUTE ①–⑥ et recette APRÈS-A poussés ; frei brut 6,41 · masqué 3,11 % ; vor 3,70 · läuft 4,33 · nach 3,67 %. Rien en attente côté FIX-HEUTE.
- A 18:02Z ① BUTTON.mx-avb = ma-kopf-menu (même élément, MaKopfTor.jsx ; TankMa/MaterialMa portent la même classe) : sur cette branche 44 × 44 à 390 sur Heute, Plan, Stunden, Tank, Material (sonde navigateur ; caché au bureau) — FIX-TANK mesurait un arbre sans 5b1273ad60. Aucun changement.
  ② Heute bureau, instrument coord/fix-team 6c38fde858 (dk-heute 06:40, 1285 × DPR, ses 4 fichiers posés sur un worktree de cette tête) : 5,60 → 5,52 %. Deux écarts de l'app corrigés : FG « · Abfahrt 06:15 » (aufgabenQuellen : départ fixé, sinon recommandé abfahrtEmpfohlen, comme FgVorschlaege) ; « Neu in Team » ne montre plus un message daté après maintenant (neuInTeamGemischt `jetzt`, passé par neuInTeamDaten seulement ; sans `jetzt` rien ne change). Banc heute-bureau-fg-neu (mutants rouges). Barre latérale de l'image collée sur l'app (2c, non touchée) : 4,40 %. Le reste : T2, T5 (Tankbeleg en Dringend), T6 (Treffpunkt), et le fil BS-014 du semis Team (maTeamB1 pal-sc-1 MA-3 06:30, champ `von` sans `vonName` → « Team ») là où l'image montre MA-14 gestern (semis chat 2b) — fichier de FIX-TEAM, non touché.
Dernier état : 2026-11-08 ~19:20Z — Heute bureau 5,52 % (4,40 hors barre latérale 2c) ; 390 inchangé.
