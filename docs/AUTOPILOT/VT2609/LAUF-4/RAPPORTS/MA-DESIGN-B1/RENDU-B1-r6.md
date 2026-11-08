# MA-DESIGN-B1 · B1-r6 (porte brute, team.png / dk-team.png)

Horloge : coque-team.cjs fixe 2026-11-09T05:30:00Z avec timezoneId Europe/Berlin = 06:30 local (= Paris) : même état « vor » que la référence. Références lues sur origin/coord/uebergabe (maquettes/palette/ecrans/, absentes de ma branche).
Références vérifiées au sha256 (c1b28f29… / 83af2d39…, identiques à ref-palette/ de coord/preuves-k4). Base fcb152fd5a fusionnée (LIENS-LAUF-4.json : version de la base).
Porte BRUTE, app réelle, bandes 120 + tol3 : 390 **13,28 % → 7,06 %** ; bureau 1268×825 (dk-team ÷1,083, app découpée à 825) **11,99 % → 7,06 %** → toujours ROUGE (> 5 %).

## (a) corrigé, B1 (team-b1.css, banc ⑤ + contre-preuve rouge sur l'ancien CSS EXIT=1)
- héros : surtitre en casse normale/blanc atténué, lieu en graisse normale, pilules 37 px, hauteur 233→222 px (image 217) ;
- dégradé du héros foncé→clair (110°) : 12,44 → 7,56 % à 390 ;
- pied : compteur en disque blanc à chiffre vert, 53 px ; maison pleine et verte sur « Ich bin da » ;
- panneau « Wähle einen Chat » (bureau) : pastille verte 56 px.
Complément de B (09:10Z), fait : cloche du bandeau retirée au téléphone (visible au bureau, comme dk-team) ; onglets à icônes bulle/étoile/cloche au bureau (police 12 px pour tenir) ; colonne liste 450 → 414 px ; pastille « Wähle einen Chat » 56 px ; héros : titre 24,7 px, « Archiviert » 17 px normal ; lignes 78 px au téléphone (padding 14).
Réserve sous la liste : NON réduite à 3 px comme demandé. Sur team.png le FAB ne recoupe PAS la liste : il loge dans ≈125 px de blanc sous « Verwaltung », avant la barre (b1r7 de B l'a lu à l'envers). Réserve calée à 124 px (140 avant) ; à 3 px la mesure montait (7,8 %). La page de l'image (1654 px css) tient avec la barre ; l'écart de 2434 vs 2248 de C.rel-k4 vient du reste de la page, pas de cette réserve.
Sombre réel (html[data-theme=dark]) : « Einschalten » 1,9 → 9,1:1 (texte --auf-akzent) ; surtitre 4,2 → 6:1 (blanc 92 %) ; pilule et disque du pied blancs, chiffre vert (la version intermédiaire flaeche les rendait illisibles, 1,75:1, corrigé) ; lieu et titre ≥ 5,4:1. Banc werkzeug/kontrast-dunkel.cjs : EXIT 0 ; sur l'ancien CSS EXIT=1 (Einschalten 1,88, badge 1,75, « Ich bin da » 1,75). Compteurs d'onglets 1,93:1 : jeton d'A1 (voir b-12).
Essayé et retiré (aucun gain) : avatar 52 px.

## (b) hors B1 : sélecteur · attendu (team.png) · mesuré · propriétaire
1. `.maapp`, `.mx-tph` fond · rgb(254,254,254) · rgb(250,248,244) · jeton de fond, A1/1b (ma-app-tokens.js).
2. `.mx-tseg button[aria-pressed=false]` fond · ≈ rgb(239,240,242), texte gris · rgb(241,236,226) · ma-app.js L482-484, A1.
3. `.mx-team-push .mx-btn` (Einschalten) · ≈ rgb(29,123,236) · rgb(60,101,152) (--st-info #3C6598) · jeton A1.
4. `.mx-team-push` fond · ≈ rgb(235,243,254) · rgb(232,237,243) · jeton A1. Cloche `.mx-team-push-ic` : absente au 390 de l'image, présente (disque blanc) ; croix fine grise attendue, mesurée épaisse/foncée · A1.
5. `.mx-ub.mx-team-dringend` fond · ≈ rgb(229,1,54) · rgb(162,51,47) (--st-gefahr #A2332F) · jeton A1.
6. `small.mx-team-neu` (heure) · vert ≈ rgb(18,141,110), graisse normale · rgb(55,110,68) (--st-ok), 600 · jeton A1 (ma règle team-b1.css L39 le lit).
7. `.mx-cav svg`, icône Archiviert, coches : icônes PLEINES sur l'image, contour dans l'app · icônes de la palette (Ikon, A1).
8. Filigrane maison du héros : absent de l'app · décor A1 (.mx-hero).
9. Badge BS-014 : image 1, app 3 · décision A/B (6ak0), non touché.
10. Règle ma-app.js L1254 : dégradé du héros inversé (b→a) ; je le surcharge dans team-b1.css, A1 peut le corriger à la source puis je retire ma ligne.
12. Compteurs d'onglets `.mx-tseg i` : blanc sur --mx-team-zahl (vert vif) = 1,93:1 en clair comme en sombre · ma-app.js L1256 (A1). Texte sombre ou fond plus profond à choisir par A1 ; le banc de contraste les ignore volontairement.
13. Typographie : titres de ligne (17 px, 700) et hero ont la LARGEUR de l'image à 1 % près (« BS-014 Nordring » 136,9 contre 135,7 px) → pas d'échelle --mx-fs fautive ; seul le titre du héros était 5 % trop grand (corrigé dans team-b1.css).
11. Pane vide (bureau), fond blanc attendu · jeton 1 ; fin de page : rien ne diffère de façon mesurable dans les bandes.

## Bancs
maTeamB1 + ma-design + maDesign2 : 171/171 (maTeamB1 : 83 + ⑤ + ⑥) ; contre-preuve sur l'ancien CSS : ④ ⑤ ⑥ rouges, EXIT=1. Borne « < 80 règles » de team-ma-jetons TENUE sans la toucher : 79 (fusion de sélecteurs). tap-team 28/28. ESLint 0.
**droits-fuites : objets touchés = team-b1.css, bancs maTeamB1 (team-b1-keine-rohen-px) ; aucune table, RPC ni droit ; App.jsx 22520 / roles.js 1901 / styles.js 21440 inchangés ; bancs-gardes = EXIT 0 (voir message).**

## Suite 09:56Z (décision A dn3f)
- Fusionné : coque f1147cd749 puis base 8af76ac805 (seul conflit : LIENS-LAUF-4.json, version de la base). Invariants 22520 / 1901 / 21440.
- Banc de la coque : src/modules/ma-design/__tests__/kontrast-dunkel.test.js (autre fichier que mon werkzeug/kontrast-dunkel.cjs : pas de conflit, rien supprimé). Mon banc juge maintenant AUSSI les compteurs en sombre ; option « hell » pour le relevé en clair.
- Dégradé : la coque garde b→a (ma-app.js L1257, ex-L1254) → ma surcharge (a→b, 110°) est CONSERVÉE.
- Étiquette « Heute · 07:00–16:00 » : le fichier est TeamChats.jsx (pas de MaTeamHeld.jsx). Casse normale et blanc 92 % déjà dans e52ce1643f ; filigrane maison ajouté (fond SVG blanc 12 %, à droite, sans règle de plus : 79 règles). Capture app : b1r6-held-app390.png (image de référence non versée).
- Mesure : sombre réel : compteurs 5,02:1 (1,93 avant), Einschalten 9,14, surtitre 5,97, lieu/titre/pied ≥ 5,4 ; banc EXIT 0. Clair : compteurs 1,93 (jeton de l'image, relevé seulement), Einschalten 5,99, surtitre 5,97.
- Porte BRUTE : 390 **6,87 %** ; bureau **7,05 %** → toujours ROUGE (> 5 %) ; le reste est le thème clair d'A1/1b (liste b).

## Suite 10:05Z (A xdjr, remplace la consigne de 09:56Z) — coque 6e5c971faa + base 8af76ac805
- Réserve : ma réserve = --sp-2 (8 px) ; la coque pose .macontent 120 px + .maapp 60 px. Blanc réel entre « Verwaltung » et la barre : 128 px (277 avant), page 1677 px (image 1654). Outil : coque-team.cjs mesure maintenant jusqu'au bas de .macontent (padding de fin de page compris), sinon la porte voyait une page plus courte que la vraie.
- Bureau, protocole : vue réelle 1285×836 à DPR 1373/1285 = capture de 1373×894 (même rapport que dk-team.png, 1,0686). Tête : .mx-top[data-tab=chat] padding 14 / 2 px (titre −9, onglets −22 : le titre était à y 24, il est à 14 ; la rangée d'onglets à 90, elle est à 68) ; libellés d'onglets 14 px, pilules larges (padding 12 px, flex:none).
- Arête de colonne (ti4p) : la coque fixe l'en-tête à 450 px (ma-app.js L1232) et la grille à 450 ; MA surcharge à 414 px faisait deux arêtes (682 contre 646) : surcharge RETIRÉE, une seule arête à 682, continue (en-tête + liste). Écart restant, décision d'A (« 450 px ») : l'image donne 450 px NATIFS = 421 px CSS.
- Étiquette et filigrane : propres au héros de TeamChats.jsx (pas de MaTeamHeld.jsx, pas de filigrane dans .mx-hero) : déjà faits (09:56Z). Rien de doublon avec 1b.
- Sombre : non-lu vert 5,02:1 et compteurs 5,02:1 (jeton de la coque) ; pastille rose « 1 » 2,25:1 → texte --auf-akzent (règle de team-b1.css, 9:1) ; banc kontrast-dunkel étendu (non-lu vert / rose), EXIT 0 ; sur l'ancien CSS EXIT 1.
- Avatars d'initiales (item 5) : le style est déjà « lettre teintée sur fond teinté » (--c, 14 % de --flaeche). Ce qui diffère est la TEINTE, que la maison ne fournit pas : valeurs de l'image (fond / lettre, jeton à poser par A1, a --mx-team-abt-*) : Kraftstoff KR (250,231,224) / (183,60,16), mesuré (242,227,226) / (162,51,47) = --st-gefahr ; Qualität QU (239,226,243) / (77,30,102), mesuré --lila (91,62,122) ; Einsatzleitung EI (226,236,248) / (32,91,159), mesuré --st-info (60,101,152) ; Materialwirtschaft MA (236,234,235) / (118,93,86), mesuré --mx-nacht3 (27,50,78) : brun-gris attendu, marine mesuré ; Verwaltung VE (241,230,236) / (129,27,66), mesuré --lila : rose-magenta attendu, violet mesuré. Table JETON dans gesendetGruppen.js (mon fichier) : je la rebranche dès que les jetons existent (aucune couleur en dur : banc team-jetons-kontrast).
- Bancs : maTeamB1 + ma-design + maDesign2 : 183/183 (+ ⑦, ⑥ étendu) ; ④ ⑥ ⑦ rouges sur l'ancien CSS (EXIT 1) ; règles 79 (< 80 intacte) ; ESLint 0.

## Suite 10:20Z — coque bb8e336ce4, bureau, réconciliation B2
- Coque bb8e336ce4 fusionnée (remplace 6e5c971faa ; conflit unique seed-prod-banc.mjs : marques B1 + pal-chat-014). Dégradé de la coque désormais a→b (ma-app.js L1264) : ma SURCHARGE EST RETIRÉE (le banc ⑤ vérifie qu'il n'y en a plus). Filigrane en pseudo-élément ::after (mes fichiers, blanc 12 %).
- Mesure (vor, app réelle, bandes 120, tol3) : 390 6,27 % ; bureau 1285×836 (DPR 1373/1285) 5,71 %.
- A) Bureau : seule la liste défile. La palette prévoyait déjà .mx-tl{overflow-y:auto} ; MES surcharges (hauteur auto, tl overflow visible, panneau sticky) en faisaient une page qui défile : retirées. La coque (colonne flex) est bornée à la fenêtre (.maapp:has(.mx-team-dk) 100vh), la zone de contenu prend le reste sans défiler. Banc werkzeug/scroll-bureau.cjs (vrai défilement, 1285×836) : la liste défile (scrollTop 671), page 0, tête et panneau identiques → EXIT 0 ; mutant « toute la page défile » (ancien CSS) : EXIT 1 (liste sans débordement, page à 671, tête à −671, document 1539 > 836). Banc statique ⑧ en plus.
- B) Réconciliation : claude/ma-design-b2 @ ad00a999b4 fusionnée dans claude/ma-design-b1 (16 conflits, tous dans maTeamB1 + vorschau.cjs). B2 portait une copie ANCIENNE de B1 (fb2ebef73f : « maTeamB1 remis à la tête de B1-r3 ») : sur ces 16 fichiers la version B1 prime, il n'y a aucune ligne B2 propre à y perdre (un seul commit B2 les touche, et c'est ce retour en arrière). MaTeamUnterSchirm.jsx (maTeamB2/) et tout maTeamB2 repris tels quels ; il reste monté par TeamMaB1.jsx L130. Bancs B1 + B2 + coque : 50 fichiers, 222 tests verts, ESLint 0 sur maTeamB1 + maTeamB2.

## Suite 10:45Z — M27, M28, M24, M13, M16 (inventaire MA d'A, sn0b)
- **M27** « Mitteilungen 20 » : sans cloche d'app (onMitteilungen absent : démo, palette) le segment ouvre SES lignes (cloches du MA, useNotifications ; seed palette : 3 cloches, le compteur 20 reste celui de team.png) ; l'état vide dit « Keine Mitteilungen ». Avec la cloche de l'app (prod), rien ne change.
- **M28** « Archiviert 2 » : une vraie liste filtrée (les 2 chats archivés, une ligne de retour, plus de héros).
- **Banc de clic** werkzeug/klick-team.cjs (vraie app, 390 px) : le DOM CHANGE au clic, segment actif, 3 lignes de Mitteilungen, exactement BS-003 Westkreuz + BS-007 Lindenhof, retours à la liste identique → EXIT 0 ; mutant (TeamChats + TeamMaB1 d'avant) → EXIT 1 (« le clic ne change pas le DOM », segment inactif, 0 ligne, 13 lignes au lieu de 2). Test statique team-mitteilungen-archiv (5).
- **M24** palette sans appel serveur : la garde sans session en comptait 4 (team_alle_lesen, team_fuer_dich_lesen ×2, team_tausch_lesen). teamLeser rend null en palette (via paletteLaden, DEV seulement : production inchangée) et chat/gruppen.js server.meine lit la ligne de palette AVANT tout RPC. Banc werkzeug/palette-kein-rpc.cjs (Team + 4 segments, lecture du compteur du MÊME module que l'app) : 0 appel → EXIT 0 ; mutant (anciens teamLeser + gruppen.js) : 4 appels → EXIT 1.
- **M13** Unterweisung dans Heute : le côté B1 est fait (gruppenServer.meine rend la ligne de palette sans RPC : frist 2026-11-10, offen, thème « Arbeiten im Gleisbereich »). Sur l'assemblage réel il manque UN JETON dans le fichier de 1b : maHeute/aufgabenQuellen.js L158 (useMemo de useHeuteAufgaben) n'a pas `gruppenQ.data` dans ses dépendances : la réponse arrive après le premier calcul et la ligne reste « Unterweisung lesen und bestätigen · Schwarzes Brett · offen ». Essai local (fichier remis à l'identique, non poussé) avec `, gruppenQ.data` ajouté : la ligne devient « Arbeiten im Gleisbereich · im Team · bis Di., 10.11. ». À poser par 1b (même défaut possible pour nurLesen, onTeamGruppe, onTab).
- **M16** sombre : kontrast-dunkel couvre maintenant TOUS les petits textes de Team : compteurs (5,02), non-lus vert 5,02 et rose 9, Einschalten 9,14, surtitre 5,97, lieu/titre/pied ≥ 5,4, onglets 6,18 / 8,27, bandeau titre 10,3 et texte 4,92, « Archiviert » 14,6 / 9,9, heures 6,99 / 9,88, überfällig 7,6 ; EXIT 0 ; sur l'ancien CSS EXIT 1. Les lignes de M16 hors Team (Heute « Zum Plan », Plan « 150 SA », B3 liens or) ne sont pas à moi.

## Suite 11:40Z — coque b5874232f3 (jetons d'Abteilung, colonne 421 px)
- Fusionnée (un conflit : App.jsx L20011, ligne Stunden de la coque + ligne chat B1, résolu ; **App.jsx 22520 / roles.js 1901 / styles.js 21440**). Colonne bureau à 421 px : la coque.
- Table JETON (gesendetGruppen.js) rebranchée : KR, QU, EI, MA, VE lisent --mx-team-abt-{kr,qu,ei,ma,ve}-fg ; le fond est le teinté 14 % de --c de la palette (.mx-cav.t), à ≤ 7 niveaux du -bg de l'image (une règle par Abteilung pour lire les -bg dépasserait la borne « < 80 règles » ; je ne la monte pas). Mesure : lettres KR (183,60,16), QU (77,30,102), EI (32,91,159), MA (118,93,86), VE (129,27,66) = l'image au niveau près. En sombre les initiales passent 8,7–9,0:1 (banc kontrast-dunkel, ligne « initiales », 7 avatars).
- Tests adaptés, rien supprimé ni assoupli : team-chats-stellen (Qualitätsstelle = --mx-team-abt-qu-fg, Brett = --lila) ; team-palette-quelle (A range aussi `abteilungChat` sous la clé de SON fil dans paletteVersen : seule autre clé qui change).
- Mesure finale (vor, app réelle, bandes 120, tol3) : **390 px 5,96 %** ; **bureau 1285×836 (DPR 1373/1285) 4,67 % → VERT (< 5 %)**. Gains de la fin : icônes pleines dans les lignes (maison, haut-parleur, groupe, Archiviert), pilule « Chat » translucide, titres de ligne à 600, lignes de 13,8 px de padding.
- Reste au téléphone (A1/1b) : tête de coque (titre « Team » un peu haut, bouton Anträge), X du bandeau fin et gris, filigrane de la maison 13 px plus bas/plus grand sur l'image, séparateur sous « Archiviert ».

## Suite 12:00Z — coque 8f4f3740cb + base 789859abbb ; RECYCLE (REPRENDRE ICI)
Fait : fusions (sans conflit) ; avatars sur --mx-team-abt-*, LN et Schwarzes Brett sur --mx-avatar-neu, Fuhrpark sur --mx-avatar-see (plus de --lila) ; pilules Team (tseg) : jamais coupées de 320 à 430 px (mesure : bord droit = bord du conteneur à 320, 390, 430) ; la coque ne pose plus que 32 px de fin de page → ma réserve = 96 px (blanc total ≈ 128 px comme l'image) ; colonne du bureau = jeton de la coque (421), rien de mon côté ne l'élargit. Porte BRUTE : 390 5,80 % ; bureau 4,58 % (VERT).
RESTE (dans cet ordre) :
1. B2 → palette (C.rel-k4 REJETTE le lot 1d0082a523) : src/modules/maTeamB2/*.jsx (MaTeamUnterSchirm, TeamBrett, TeamGruppe, TeamSakra) s'appuient sur la feuille team.html brute et le cadre mx-team-host : les convertir en composants mx- et jetons de la coque (comme TeamChats/TeamFuerDich) ; aucune feuille brute ne doit rester (le banc team-ma-null-hex de maTeamB2 + un banc « plus de .mx-team-host ni de feuille brute » avec mutant).
2. C.aud-droits : au montage de MaTeamUnterSchirm, team_gruppe_lesen (useMaGruppe.js) gardé par nurLesen ; en viewAs rien lu ni écrit, une action impossible est ABSENTE ; banc + mutant (garde ôtée) ROUGE.
3. C.rel-css : pilules .seg2 (Offen | Gesendet, TeamKopf/TeamGesendet) écrasées de 320 à 430 px et tap mal routé : banc tap (chaque pilule reçoit son tap) dans werkzeug/tap-team.cjs.
4. Typographie (B 10:52Z) : titre du héros −5 % déjà fait ; titres de ligne déjà à 600 ; au bureau les heures des lignes sont trop petites (à mesurer sur dk-team.png) ; si c'est l'échelle --mx-fs-*, donner la valeur à 1b.
5. M13 : un jeton chez 1b (aufgabenQuellen.js, `gruppenQ.data` dans les dépendances du useMemo) ; rien d'autre de mon côté.
6. L'état vide « Wähle einen Chat » doit être centré comme sur l'image (vérifier après la colonne à 421).
Outils : werkzeug/coque-team.cjs (vue=app), scripts/maquette/ecart-bandes.cjs --tolerance 3, tap-team.cjs (ne rien modifier pendant), scroll-bureau.cjs, klick-team.cjs, palette-kein-rpc.cjs, kontrast-dunkel.cjs, vite 5173 ; référence : coord/preuves-k4 ref-palette/ (team.png sha c1b28f29…, dk-team.png 83af2d39…) ; protocole bureau 1285×836 à DPR 1373/1285 ; règles de team-b1.css : 79 (< 80 : ne pas monter, fusionner les sélecteurs).
