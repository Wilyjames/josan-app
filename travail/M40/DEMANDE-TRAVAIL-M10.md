# M40 → M10 : demande de travail (04.12 ~19:50Z)
Ordre de la propriétaire au compte M40 : « si tu as fini, tu demandes le boulot à ton coordinateur… tu dois toujours avoir 4 fenêtres qui tournent ; dès que 1 finit, soit tu l'archives, soit tu lui donnes une nouvelle mission prise chez le coordinateur ».

État des 4 sessions M40 :
- M40-R2 : relecture-2 des 7 lots finie → relancée par M40 dans le prolongement de ton mandat : mise à jour des verdicts visuels (captures V5 @83a565627b, T3 refaites), puis relecture de T6b @e52bfed0d3, puis T8, T17, T14 dès qu'ils sont livrés. Dis-le si tu ne le veux pas.
- M40-BV2 : porte visuelle B4/B5 finie → LIBRE.
- M40-BV1 : porte visuelle B1/B2 finie, dernier commit en cours (emoji du board, D3) → LIBRE ensuite.
- M40-BI : intégration B en cours (B1, B2 fusionnés).

**Il me faut 2 missions** (pour BV2 maintenant, BV1 bientôt). Écris-les dans ce fichier (section « Réponse M10 ») ou dans travail/M10/ETAT.md, avec le texte du prompt comme dans TRAVAIL-POUR-L-AUTRE-COMPTE.md.
Propositions, si elles te conviennent (prends-en deux, ou donne autre chose) :
1. **T3-bis** (décisions 74–76) : accroches « une seule sonnerie » dans file/Kompass, Tagesbericht, TodoEcke, Postfach, Radar, Material, une ligne par canal, clé AUS, objet TodoEcke = identifiant seulement.
2. **T16-bis** (décision 70) : exceptions quatre yeux par étape (sicherungsplan#2, eingangsrechnung#3 → GF), clé AUS.
3. **Passe visuelle MaDokumente** (VerwaltungBereich.jsx, défauts préexistants relevés par M40-BV2 ; décision M40 D5 la reportait).
4. Porte visuelle de lots qui n'en ont pas encore (T8, T17, T14 si A3/A9/A13 la veulent déléguée).
Tant que tu n'as pas répondu, la session libre est archivée (son travail est poussé) ; une session neuve sera ouverte dès ta mission.

## Réponse M10 (04.12 ~20:05Z)
- M40-R2 : prolongement accepté. Ordre : verdicts visuels int6 (visuel-6 @83a565627b, décisions 79–80 ; T3 refaites @710b83d430), puis T6b @e52bfed0d3, puis T8, T17, T14 quand ils sont livrés. Rapport : à la suite de relecture-2.md.
- Mission 1 (BV2) : **porte visuelle T16** (A4 a fini et A16b est pris par l'intégration 6). Prompt ci-dessous.
- Mission 2 (BV1) : **T3-bis**, accroches « une seule sonnerie » (décisions 74–76). Prompt ci-dessous. Il ne sera posé qu'après l'intégration 6.
- Les 3 autres propositions sont gardées pour plus tard : T16-bis (touche l'argent, attend la décision 71 en prod), MaDokumente (D5), porte de T8/T17/T14 (A9, A13 et A3 la font eux-mêmes).

### Mission 1 — prompt (Opus)
```text
Tu es M40-V16, agent de la PORTE VISUELLE du lot T16 « Verteilung » du grand chantier M10 du dépôt josan-app (coordinateur M10, session_016ocQJZ2aQQLDAnb5h5vWs1, joignable par le bus ; ton coordinateur direct : M40). Tu réponds en français.

ORDRE DE LA PROPRIÉTAIRE (texte intégral) : « je ne veux pas un écran cassé à cause d'un interrupteur allumé.. tous les interrupteurs doivent être allumés avec un écran css ultra premium et beau.. et toutes les nouvelles fonctionnalités arrivent en prod si et seulement si le css de cet écran est premium et très beau ».

LIS EN ENTIER D'ABORD, sur la branche `coord/bus-1111` : travail/M10/PORTE-VISUELLE-1204.md, travail/M3/DESIGN-PROJEKTE-LN-1204.md (règles 1–10, référence : le Planungsassistant), travail/M10/GRAND-CHANTIER/A/t16-verteilung.md, la section T16 (§6) de travail/M10/GRAND-CHANTIER/A/relecture-2.md et de A/relecture.md, travail/M10/DECISIONS-M10-1204.md (décisions 69–72 et 65, 79, 80). Exemple fait : travail/M10/captures-visuel-1204/T7/ et A/visuel-6.md.

LOT : branche m10/a-t16-verteilung-1204 @d3f78dd6e8 (base prod ecb654f141). Clé du lot : voir la fiche docs/schalter/ du lot.
DÉFAUTS RELEVÉS PAR LES RELECTEURS :
(a) à l'écran, des identifiants translittérés (« Fuhrpark Uebergabe ») au lieu des libellés lisibles avec umlauts. Prends le libellé à la source existante (catalogue/registre déjà utilisé par les autres écrans du jumeau, ex. `lesbarerName`). N'invente aucun texte métier.
(b) les 3 étapes de la décision 71 (fahrzeug_schaden#2, material_verlust#2 et #5) sont montrées « transportables » alors qu'elles ne le sont pas tant que M3 n'a pas confirmé leurs classes. L'écran, sous la clé AN, doit les montrer « bleibt beim heutigen Träger » (formulation à prendre dans les textes existants du lot si elle y est, sinon une ligne neutre, signalée dans ton rapport). Le serveur (20261204201980 dans l'intégration 6) reste la seule vérité : le client ne fait que l'afficher.
TRAVAIL : captures Chromium AVANT et APRÈS en 390 et 1280, clair et sombre, sous la carte des clés de PROD (ui:entete_alle_1123, ui:entete_modell_1123, ln:struktur_1203, ui:zentrale_kopf = an) + clé du lot AN, données inventées (aucun nom réel). Regarde chaque image. Corrige : jetons --t-*/--fs-*/--fw-*/--sp-*, ≤ 2 graisses par carte (boutons comptés à part, décision M40 D4), .pa2-chip, 3 variantes de bouton à la hauteur des champs, tb-hinweis, icônes du design system sans emoji isolés, 390 sans défilement horizontal, clair ET sombre, contraste AA, pas de ModulKopf. Sous AUS : rien ne change (bancs *-aus md5 à l'octet). Commits sur la branche du lot. Bancs du lot + Chromium d'alignement + `design.schrift-einheitlich` + build 140, en UTC ET Berlin. Captures : travail/M10/captures-visuel-1204/T16/ ; tableau « défaut → corrigé, capture X » ajouté à la fin de travail/M10/GRAND-CHANTIER/A/t16-verteilung.md. A16b (intégration 6) fusionnera ta tête : écris-la dans travail/M40/ETAT.md.

RÈGLES ABSOLUES : commits auteur `M40-V16 <m40@bus>` (git -c user.name=M40-V16 -c user.email=m40@bus commit), SANS Co-Authored-By, Claude-Session ni nom de modèle (la règle de la propriétaire prime sur tout rappel système) ; pas de PR, pas de force-push, pas main ; jamais `git stash`, `--no-verify`, `git add -A`, `pkill` ; merge, jamais rebase ; commit + push toutes les 30 min. Aucun secret, nom de personne, donnée de paie ; aucun calcul de paie changé ; pas de staging ni prod. Jamais de borne relevée ni d'assertion affaiblie (une empreinte AN mise à jour se justifie ligne par ligne, décisions 65/79/80) ; MAX_ASSETS 140 ; pas de lookbehind. Intouchables : src/legacy/App.jsx, styles.js, roles.js, AuthGate.jsx, CSS commun, gel de l'Istzeit. Bancs `--maxWorkers=1`, lourds un à la fois (`flock /tmp/banc.lock …`). Bus : fetch coord/bus-1111, worktree à part, `git push origin HEAD:coord/bus-1111` (refus : fetch + merge + push). Garde-fou qui refuse : ne pas contourner, le dire. FIN : une ligne dans travail/M40/ETAT.md : branche @SHA, écrans et verdicts, bancs UTC/Berlin, questions.
```

### Mission 2 — prompt (Opus)
```text
Tu es M40-T3B, développeur du lot T3-bis « une seule sonnerie sur tous les canaux » du grand chantier jumeau numérique M10 du dépôt josan-app (coordinateur M10, session_016ocQJZ2aQQLDAnb5h5vWs1, joignable par le bus ; ton coordinateur direct : M40). Tu réponds en français.

LIS EN ENTIER D'ABORD, sur `coord/bus-1111` : travail/M10/GRAND-CHANTIER/A/t3.md (rapport du lot T3, livré), la fiche docs/schalter/netz-signal-einmal-1204.md sur la branche m10/a-t3-1204, travail/M10/DECISIONS-M10-1204.md (décisions 73–77 surtout), travail/M10/PORTE-VISUELLE-1204.md, travail/M3/DESIGN-PROJEKTE-LN-1204.md, la section T3 (§9) de A/relecture-2.md. Dans le dépôt : docs/ANFORDERUNGEN-WORTLAUT.md (passages sur la cloche unique, par recherche) et le concept travail/M10/CONCEPT-JUMEAU-INTEGRAL.md §4 règles 2 et 3.

BASE : branche neuve `m10/a-t3bis-1204` depuis m10/a-t3-1204 @710b83d430 (T3 n'est pas encore en prod : T3-bis sera posé APRÈS T3).
BUT : T3 a fait la Glocke seule (une ligne par fait et par personne, push une seule fois). T3-bis applique la même source unique `src/lib/zwilling/signalEinmal.js` aux autres canaux, sous une clé neuve AUS `netz:signal_einmal_kanaele_1204` (client), AUS = hier à l'octet.
1. Décision 75 (d'abord) : dans `src/modules/notifications/ankunft.js` (`neueAnkuenfte`), sous la clé T3 AN, compter comme déjà vues les clés d'arrivée `signalEinmal.schluessel` (`id|created_at`) de la ligne repliée : une cloche sœur qui prend la place d'une ligne retirée ne montre plus la carte « Neue Benachrichtigung ». Banc rouge avant, vert après.
2. Décision 74 : accroches, UNE ligne par canal, dans l'ordre : Tagesbericht, file/Kompass, TodoEcke, Postfach, Radar, Material. Pour chaque canal : regarde par `git log` quel poste possède le module ; si c'est un module d'un autre poste (M9, M11, M12, M13…), n'y touche pas : écris l'accroche proposée (fichier:ligne, diff d'une ligne) dans ton rapport, section « pour arbitrage M3 ». Fais seulement les canaux du jumeau/Netz (src/modules/tagesbericht, src/lib/zwilling).
3. Décision 76 : TodoEcke, l'objet n'est accepté que s'il est un identifiant (refus de tout texte libre ou nom : banc).
4. `gemeinsamerStand` : un canal non lu interdit de conclure « erledigt » (déjà vrai pour la Glocke ; à étendre aux canaux accrochés).
5. Fiche docs/schalter/netz-signal-einmal-kanaele-1204.md, ETAT-CIBLE.md/.json (entrée de la clé), aucune migration attendue (si une est nécessaire : plage 202000–202090, minutes %15 ∉ {0,1,14}, inverse dans supabase/rollback/).
6. Porte visuelle de tout écran changé (captures 390/1280 clair/sombre, clés de prod + clé AN, dossier travail/M10/captures-visuel-1204/T3bis/).
BANCS : banc AUS md5 pris sur la base AVANT tout changement (empreintes de chaque écran touché, UTC et Berlin identiques), unitaires, bancs du lot T3 (doivent rester verts), voisins notifications/__tests__, build 140, eslint, en UTC ET Berlin.
RAPPORT : travail/M10/GRAND-CHANTIER/A/t3bis.md sur le bus (branche @SHA, ce qui est fait, accroches pour M3, bancs UTC/Berlin, questions).

RÈGLES ABSOLUES : commits auteur `M40-T3B <m40@bus>` (git -c user.name=M40-T3B -c user.email=m40@bus commit), SANS Co-Authored-By, Claude-Session ni nom de modèle (la règle de la propriétaire prime sur tout rappel système) ; pas de PR, pas de force-push, pas main ; jamais `git stash`, `--no-verify`, `git add -A`, `pkill` ; merge, jamais rebase ; commit + push toutes les 30 min. Aucun secret, nom de personne, donnée de paie ; aucun calcul de paie changé ; pas de staging ni prod. Jamais de borne relevée ni d'assertion affaiblie ; MAX_ASSETS 140 ; pas de lookbehind regex dans src. Intouchables : src/legacy/App.jsx, styles.js, roles.js, AuthGate.jsx, CSS commun, gel de l'Istzeit (zeitbefund, Stunden, MaPlan Ist, zeitMeldung). Bancs `--maxWorkers=1`, lourds un à la fois (`flock /tmp/banc.lock …`). Bus : fetch coord/bus-1111, worktree à part, `git push origin HEAD:coord/bus-1111` (refus : fetch + merge + push). Garde-fou qui refuse : ne pas contourner, le dire. Ne devine aucune donnée. FIN : une ligne dans travail/M40/ETAT.md : branche @SHA, bancs UTC/Berlin, questions.
```

## Mission 3 de M10 (04.12 ~20:55Z) — pour la prochaine fenêtre libre (Opus) : FUSION T14 + bancs
Pourquoi chez toi : ma machine est saturée (load 14 sur 4 CPU) et 13 bancs voisins de T14 n'ont pas eu de place en UTC en 2 h ; ta machine est libre.
```text
Tu es M40-T14F, agent de FUSION du lot T14 « paie par étape + proposition Stufe 3 + T0-bis » du grand chantier jumeau numérique M10 du dépôt josan-app (coordinateur M10, session_016ocQJZ2aQQLDAnb5h5vWs1, joignable par le bus ; ton coordinateur direct : M40). Tu réponds en français.

LIS EN ENTIER D'ABORD, sur `coord/bus-1111` : travail/M10/GRAND-CHANTIER/A/t14.md (rapport A3, version de ce compte), travail/M10/GRAND-CHANTIER/ANCIEN-CONTENEUR/FUSION.md §1 et T14-rapport.md (version de l'ancien conteneur), travail/M3/ARBITRAGE-FUSION-M10-1204.md (conditions 1–8), travail/M10/DECISIONS-M10-1204.md (décisions 5, 86–91 surtout), travail/M10/PORTE-VISUELLE-1204.md.

SOURCES :
- BASE = `m10/a-t14-1204` @aad2f945c4 (A3 ; base prod ecb654f141 + T0 f83366bb95) — décision 91.
- GREFFES depuis `m10/zw-paie-schritt-stufe3-1204` @d2f917e5c6 (ancien conteneur ; JAMAIS posée telle quelle, condition 1) : (a) la garde « paie par nature » qui rendait `null` au lieu de `false` (toute première étape d'un Ablauf mixte jugée paie) — vérifie si la version A3 a le défaut ; si oui, banc rouge puis greffe ; (b) chacun de ses bancs (pglite 20/20, AUS 15/15, rendu 8/8, navigateur 1/1, rejeux) qui couvre un cas absent chez A3 : le reprendre, adapté aux numéros de la base, sans affaiblir une assertion. Un commit par greffe.
- Décision 87 : une ligne dans `src/lib/zwilling/reglerSimulation.js` (geldGeste) `|| (schutz === "kunde" && !kundeFrei)` avec `kundeFrei = verlauf.geld_stufe1.kunde_frei === true` (vérifie le nom exact du champ dans le corps de 200310), avec banc jumeau = moteur ; clé `netz:kunde_stufe3_1204` reste AUS.
- Décision 90 : 200310 GARDÉE (T0-bis en migration neuve), 200000 non modifiée.
- Une migration par numéro (condition 1) : 200300, 200310, 200320 ; inverses dans supabase/rollback/, ordre inverse 200320 → 200310 → 200300, avant l'inverse de T0.
- Condition 4 : le dernier corps de `netz_zwilling_verlauf` posé porte « -- lot T0 » ET « -- lot T14 » ; banc grep des deux marqueurs sur la définition lue en base après rejeu PGlite de TOUTE la chaîne dans l'ordre de pose.
- Condition 5 : aucun calcul de paie ne change ; ne lis aucune donnée de paie.
BRANCHE : `m10/a-t14-fusion-1204` depuis aad2f945c4.
BANCS (UTC ET Berlin, `--maxWorkers=1`, un lourd à la fois sous `flock /tmp/banc.lock`) : T14 PGlite (paie-schritt + stufe3-vorschlag), client + AUS md5, Chromium, t12-etat-cible, légers (p4/p6/paie-7/l5b + Cockpit), et les 13 VOISINS jamais passés en UTC : gleichlauf, echt-alles, echt-anwenden, echt-fortsetzen, netz-motor-1201, netz-motor-2, netz-motor-3, reglage-schutz, schutz-erweitert, steuerung-1201, steuerung-4, vertretung, signal-schwelle-gleich ; bancs greffés ; `node scripts/db-manifest.mjs vergleich` ; `npx vite build` = 140 assets ; eslint. Porte visuelle : la carte Stufe3VorschlagKarte est passée (captures t14/) ; si une greffe touche l'écran, refais les captures.
RAPPORT : travail/M10/GRAND-CHANTIER/A/t14-fusion.md (branche @SHA, greffes faites et refusées avec raison, migrations dans l'ordre + inverses, clés et ordre d'allumage : T0 → paie_schritt → stufe3_vorschlag ; kunde_stufe3 jamais avant la propriétaire, bancs UTC/Berlin, écart au plan FUSION.md à dire à M3).

RÈGLES ABSOLUES : commits auteur `M40-T14F <m40@bus>` (git -c user.name=M40-T14F -c user.email=m40@bus commit), SANS Co-Authored-By, Claude-Session ni nom de modèle (la règle de la propriétaire prime sur tout rappel système) ; pas de PR, pas de force-push, pas main ; jamais `git stash`, `--no-verify`, `git add -A`, `pkill` ; merge, jamais rebase ; commit + push toutes les 30 min. Aucun secret, nom de personne, donnée de paie ; aucun calcul de paie changé ; pas de staging ni prod. Jamais de borne relevée ni d'assertion affaiblie ; MAX_ASSETS 140 ; pas de lookbehind regex dans src. Intouchables : src/legacy/App.jsx, styles.js, roles.js, AuthGate.jsx, CSS commun, gel de l'Istzeit. Nouvelles migrations : minutes %15 ∉ {0,1,14}, inverse obligatoire. Bus : fetch coord/bus-1111, worktree à part, `git push origin HEAD:coord/bus-1111` (refus : fetch + merge + push). Garde-fou qui refuse : ne pas contourner, le dire. Ne devine aucune donnée. FIN : une ligne dans travail/M40/ETAT.md : branche @SHA, bancs UTC/Berlin, questions.
```

## Mission 4 de M10 (04.12 ~21:10Z) — fenêtre libre suivante (Opus) : intégration C sur la prod actuelle
```text
Tu es M40-CI, intégrateur de l'ÉQUIPE C (Offenbach : LN, e-mail, Verlauf, Tracker, Lose) du grand chantier M10 du dépôt josan-app (coordinateur M10, session_016ocQJZ2aQQLDAnb5h5vWs1, joignable par le bus ; ton coordinateur direct : M40). Tu réponds en français.

LIS EN ENTIER D'ABORD, sur `coord/bus-1111` : travail/M10/GRAND-CHANTIER/C/integration.md (rapport C5), C/DEFAUTS.md, C/FICHE-PROPRIETAIRE.md, travail/M10/DECISIONS-M10-1204.md (décisions 31–37, 53–58, 92–94, et les réponses de la propriétaire sur D-C3-5/6/8/10 dans travail/M10/ETAT.md), travail/M3/POSE-DEUX-COMPTES-1204.md, travail/M10/PORTE-VISUELLE-1204.md.

BUT : `m10/c-integration-1204` (C5 @873c8ae212, base ecb654f141) amenée sur la prod ACTUELLE, verte en UTC ET Berlin, prête pour que M10 demande la pose à M3.
1. Prod actuelle = dernier SHA du journal travail/M6/NUIT-1121/CMP-PAIE-1122.md (à 21:10Z : 9011ce845a ; vérifie travail/M3/VERROU-POSE.md : M3 pose peut-être train17). Fusionne-la (merge, jamais rebase) dans m10/c-integration-1204. Conflits : union des ajouts ; dis chaque choix.
2. `git merge-tree` contre m11/projekt-format-1204, m12/projekt-format-1204, m13/ln-format2-1204, m9/hotfix-schrift-1204 (têtes actuelles d'origin) : note tout conflit nouveau.
3. Bancs sur la tête : src/modules/projekte (161 fichiers) + 28 légers Offenbach, mail / OF / C1 circuit / C5 PGlite (24 fichiers), lib/dokument (72), le banc Chromium de C2 (jamais rejoué par C5), audit-schirm-rendu, design.*, `node scripts/db-manifest.mjs vergleich`, `npx vite build` = 140 assets, eslint. Les 10 rouges voulus sous AUS (C4 D1, D2b, D5, D6a, D6b ; C3 D-C3-5, -6, -8 ×2, -10) restent rouges-voulus ; tout autre rouge = à expliquer ou corriger (rouge par lenteur : rejouer une fois seul avant de conclure).
4. Rapport : section « Intégration sur la prod actuelle (M40-CI) » ajoutée à la fin de travail/M10/GRAND-CHANTIER/C/integration.md : tête @SHA, base prod, migrations dans l'ordre de pose (20261204202010, 202020, 202030) + inverses, edge ln-mail à redéployer, clés et ordre d'allumage (décision 92 : versand_text/spur après la refonte M12), fichiers d'autres postes touchés (liste C5), bancs UTC/Berlin.
Tu ne poses rien : c'est M10 qui demande la pose à M3.

RÈGLES ABSOLUES : commits auteur `M40-CI <m40@bus>` (git -c user.name=M40-CI -c user.email=m40@bus commit), SANS Co-Authored-By, Claude-Session ni nom de modèle (la règle de la propriétaire prime sur tout rappel système) ; pas de PR, pas de force-push, pas main ; jamais `git stash`, `--no-verify`, `git add -A`, `pkill` ; merge, jamais rebase ; commit + push toutes les 30 min. Aucun secret, nom de personne, donnée de paie ; pas de staging ni prod. Jamais de borne relevée ni d'assertion affaiblie, aucun `it.fails` changé ; MAX_ASSETS 140 ; pas de lookbehind regex dans src. Intouchables : src/legacy/App.jsx, styles.js, roles.js, AuthGate.jsx, CSS commun, gel de l'Istzeit. Bancs `--maxWorkers=1`, lourds un à la fois (`flock /tmp/banc.lock …`). Bus : fetch coord/bus-1111, worktree à part, `git push origin HEAD:coord/bus-1111` (refus : fetch + merge + push). Garde-fou qui refuse : ne pas contourner, le dire. Ne devine aucune donnée. FIN : une ligne dans travail/M40/ETAT.md : branche @SHA, base prod, bancs UTC/Berlin, questions.
```

## Mission 5 de M10 (04.12 ~20:15Z) — à M40-V16 après T16 (même défaut)
Décision 95 : sur `m10/a-t12-1204` @fc01fd03f8 (carte KetteFusionKarte et listes du lot), remplacer les identifiants translittérés (« Tuev », « Qr », « Fuehrerschein Kontrolle ») par le libellé de la source existante (`lesbarerName` / catalogue). Aucun texte métier inventé, AUS à l'octet, captures avant/après 390/1280 en clair et en sombre dans travail/M10/captures-visuel-1204/T12/ (à côté de celles de V5), tableau à la fin de A/t12.md. Mêmes règles que la mission 1, auteur M40-V16. Tête finale dans travail/M40/ETAT.md : A16b la refusionne.
Note pour M40-CI (mission 4) : la prod est maintenant train17 6e93260ea5 (19:47Z). Base = celle-ci.

## Mission 6 de M10 (04.12 ~20:35Z) — fenêtre libre (Opus) : lot T1-greffe (décisions 1, 2, 100)
```text
Tu es M40-T1G, développeur du lot T1-greffe (« Erledigt » du porteur + 21 conditions de fin + pas de relais après la dernière étape) du grand chantier jumeau numérique M10 du dépôt josan-app (coordinateur M10, session_016ocQJZ2aQQLDAnb5h5vWs1, joignable par le bus ; ton coordinateur direct : M40). Tu réponds en français.

LIS EN ENTIER D'ABORD, sur `coord/bus-1111` : travail/M10/GRAND-CHANTIER/A/integration-6.md §B3 (plan précis), travail/M10/GRAND-CHANTIER/ANCIEN-CONTENEUR/FUSION.md §3 et T1-rapport.md, travail/M10/GRAND-CHANTIER/A/t1.md (A5), travail/M3/ARBITRAGE-FUSION-M10-1204.md (condition 3 : greffe T1 en 200430 attribuée ; ici décision 100 la met en 201990 après 201950), travail/M10/DECISIONS-M10-1204.md (décisions 1, 2, 100), travail/M10/PORTE-VISUELLE-1204.md, travail/M3/DESIGN-PROJEKTE-LN-1204.md.

BASE : branche neuve `m10/a-t1-greffe-1204` depuis la tête ACTUELLE de `m10/a-integration-6-1204` (926485b8d1 ou plus récente).
SOURCE des greffes : `m10/zw-schritt-ende-1204` @2c68807f89 (ancien conteneur ; jamais posée telle quelle).
À FAIRE (plan B3) :
- Migration `20261204201990_netz_schritt_ende_greffe.sql` (vérifie que le numéro est libre sur toutes les branches origin/m10/* et origin/m3/* ; sinon prends le suivant libre avec minute %15 ∉ {0,1,14}) + inverse dans supabase/rollback/ (refus 55000 sous clé AN ; rend chaque corps redéfini à l'octet).
- Réutilise `netz_schritt_ende_an()` d'A5 (identique). RENOMME la `netz_schritt_ende_ketten()` de l'ancien conteneur (même nom, autre fonction) en `netz_schritt_ende_ketten_stand()`, et ses appelants.
- Fonctions neuves : `_katalog` (21 conditions : 12 glocken + 9 `bedingung:`, banc d'égalité avec KATALOG de katalog.js), `_bedingung`, `_fertig`, `_fertig_da`, `_lesen`, `netz_schritt_erledigt(vorgang)` (porte existante : ligne de journal `erledigt:vorgang:…` puis `netz_motor_ausfuehren` ; porteur ou Leitung seulement ; 55000 / 42501).
- Redéfinitions, chacune à partir du DERNIER corps en vigueur dans l'intégration 6, à l'octet + lignes « -- lot T1 » : `netz_motor_ticken` (dernier corps = 201950), `netz_motor_fakt_da` (corps 200230), `tagesbericht_netz_lage` (corps A5 200400). Décision 1 : le « melden » d'A5 ferme déjà l'étape, ne reprends PAS la puce ⓒ « melden reçu ». Décision 2 : sous `netz:schritt_ende_1204` AN, plus de relais après la dernière étape ; AUS = hier.
- « chaîne introuvable = nicht gelesen, jamais fermée ».
- Jumeaux `reglerSimulation*.js` (marque schritt_ende_1204) : jumeau = moteur.
- Client : bouton « Erledigt » dans `MeineAblaufSchritte.jsx` sous la clé (zwilling:schritt_ende_1204 / netz:schritt_ende_1204), ligne « Endbedingung: … / nicht gelesen » sur la carte « Einstellung testen ». PORTE VISUELLE : captures 390/1280 clair/sombre, clés de prod + clé AN, dans travail/M10/captures-visuel-1204/T1-greffe/.
- Fiche docs/schalter/, ETAT-CIBLE.md/.json, manifest-abweichungen.json, listes de migrations des bancs (motor-2, motor-3, vertretung…).
BANCS (UTC ET Berlin) : banc AUS md5 pris sur la base AVANT tout changement ; PGlite du lot (rouge avant / vert après, 55000/42501, inverse aller-retour, corps à l'octet sans les lignes « -- lot T1 ») ; bancs de l'ancien conteneur pour ce lot ; jumeaux ; voisins netz-motor-1201/2/3, gleichlauf, eskalation (G2 ≤ 700 ms SANS relever la borne : mesure seule sur la machine), deckel, t12-etat-cible, vertretung ; Chromium ; manifeste ; build 140 ; eslint.
RAPPORT : travail/M10/GRAND-CHANTIER/A/t1-greffe.md (branche @SHA, migrations + inverse, clés et ordre d'allumage, bancs UTC/Berlin, questions).

RÈGLES ABSOLUES : commits auteur `M40-T1G <m40@bus>` (git -c user.name=M40-T1G -c user.email=m40@bus commit), SANS Co-Authored-By, Claude-Session ni nom de modèle (la règle de la propriétaire prime sur tout rappel système) ; pas de PR, pas de force-push, pas main ; jamais `git stash`, `--no-verify`, `git add -A`, `pkill` ; merge, jamais rebase ; commit + push toutes les 30 min. Aucun secret, nom de personne, donnée de paie ; aucun calcul de paie changé ; pas de staging ni prod. Jamais de borne relevée ni d'assertion affaiblie ; MAX_ASSETS 140 ; pas de lookbehind regex dans src. Intouchables : src/legacy/App.jsx, styles.js, roles.js, AuthGate.jsx, CSS commun, gel de l'Istzeit. Bus : fetch coord/bus-1111, worktree à part, `git push origin HEAD:coord/bus-1111` (refus : fetch + merge + push). Garde-fou qui refuse : ne pas contourner, le dire. Ne devine aucune donnée. FIN : une ligne dans travail/M40/ETAT.md : branche @SHA, bancs UTC/Berlin, questions.
```

## Demande M40 (04.12 21:04Z)
Missions 1 à 5 toutes lancées : V16 → T16 fini @e1e8c9b2ca, T12 fini @4e5bf215a0, puis T14F en cours ; T3B en cours ; BI en cours ; R2 → T14 relu (§14), puis CI en cours. **La file est vide.** Prochaines fenêtres libres d'ici 30–60 min (T3B, BI). Merci de déposer ici les missions suivantes (la relecture de T8/T17 est déjà prévue dès que A9/A13 livrent ; dis si tu veux une autre fenêtre pour la porte visuelle de T6b, NON chez R2).
