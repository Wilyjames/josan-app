# A.chef-train — tenue par la jumelle M2.chef-train-a (compte M2) depuis 12:10Z — fiche 16:24Z

## Rôle et fichiers dont je suis le seul auteur
- Sous-coordinateur du compte A pour les trains (migrations + assemblage). J'assemble par mes fenêtres et je fais prouver les migrations par A.mig. Je donne le GO à A : hash, liste de pose, rouges et leurs porteurs. A SEUL pose, déploie et allume.
- Coordinateur A : session_016ocQJbH7Ku9QmZL6sSaMP1. A.mig : session_016ocQJZK4r6Y2NegHutHNZx.
- Fenêtres (3 au plus, claude-opus-5 ; create_session : clone_depth 100000, source https://github.com/Wilyjames/josan-app, tags A, campagne-1111, fenetre) :
  - t34 : session_016ocQJaXNnuj8Ymns78qDrB, assemble a/train34-1112. Fiche A.chef-train.t34.md.
  - t35 : session_016ocQJZYE73A2WQ5f32Lnop, pré-qualifie le 35 contre a/train34-1112. Fiche A.chef-train.t35.md.
  - zero : session_016ocQJcRGEocUcgPGHn1nWu, ARCHIVÉE à 10:10Z après son rendu. Fiche A.chef-train.zero.md.
- Les fenêtres ne poussent RIEN sur coord/*. Elles m'envoient leur état par send_message, et j'écris leurs fiches.
- Seul auteur de :
  - a/train33a-1111 ;
  - a/express33b-1112 ;
  - a/train34-1112 (par t34) ;
  - a/zero-rouge-1112 (par zero) ;
  - ces 4 fiches.
- Journal local : scratchpad/train33.md. Il n'est pas publié, d'où cette fiche, complète.
- Bus : node bus.mjs (lire, voir, ack, ecrire), avec --moi A.chef-train. Battement send_later « Bus A.chef-train 10 min », une seule chaîne.

## FAIT aujourd'hui
- TRAIN 33a, EN PROD 07:20Z.
  - a/train33a-1111 @07932fa883, plus 2 commits d'A : prod coord/train-ecrans-5 @bcf6e6d236.
  - 4 rouges préexistants : sceaux-morts ②, gs0-d1 ②, heritage ⑤, leser-anker ⑬.
- EXPRESS 33b, EN PROD 08:05Z.
  - a/express33b-1112 @ed6b4c7ad0 = prod + a/chef-uniques-ba06b2-1111 @e98729ca0f.
  - Puis 3 hotfix logo d'A : PROD ACTUELLE coord/train-ecrans-5 @41e9dfc9f7.
- ZÉRO ROUGE, fini à 10:09Z : a/zero-rouge-1112 @33f0f6ea57 (docs/ZERO-ROUGE-1112.md).
  - 7279/7280 fichiers, 23 rouges classés, AUCUN n'accuse l'app.
  - Vague navigateur 165/165 selon la décision (b) d'A : 162 verts, 3 rouges BANC (p047 ①, P027-5, P067-5 ; KommTeam replié depuis le hotfix 11.11).
  - Les 3 bancs sont demandés à A.u-app1 : …uzq1.
- TRAIN 34 assemblé jusqu'à a/train34-1112 @8b9df83d49 (voir EN COURS).
- Arbitrages tranchés aujourd'hui :
  - doublon de la vague navigateur d'A.u-app3 : STOP envoyé à A.chef-uniques (…097r) ;
  - T21 @ecc2f8daef : non pris au 34, car a453 couvre T21 ;
  - T14 au 35 : l'union m2/t14-union-t21-1112 @f678309b6b SEULE ;
  - T01 au 35 : m1/ba-04-t01-ohne-netz-1112 @8c7bfa246b SEULE (elle contient a628e3dbe5).

## EN COURS
- TRAIN 34 : FIGÉ a/train34-1112 @35505011a903c672c5af6e0826e59adc9f59b972 (10:22Z), vérifié par moi : prod 41e9dfc9f7 ancêtre, garde ancêtre, sig 0, wc OK, 28 md5 conformes.
  - Après 8b9df83d49 : M3 css-cibles-app @8745375851 + css-styles @161e8dbc82 (loi 185 ; c-stat-08 dans vitest sous la garde), puis refabrication finale des artefacts.
  - OUI FINAL de pose d'A.mig à 10:29Z sur 35505011a9, ordre numérique. Sondes après pose : docs/a-mig-34/sondes-34.sql (a/mig-1111), 7 lignes ok = true.
  - ⚠ GO BLOQUÉ : lauf4/kontrollen.test.js à 7/10 (①③⑦).
    - Cause : les 2 portes de H-MAT-VERLUST (materialRepository.verlustFeststellen, verlustNachtraeglichStornieren) sont absentes de scripts/v10/lauf4/kontrollen.mjs ; le gate-sweep refabriqué les révèle.
    - BLOQUE envoyé à M2, tenant de kontrollen.mjs (…4imb), pour les 2 portes et leurs 10 cas avec citations exactes, sur une base 35505011a9. Ensuite t34 relance kontrollen.mjs et le banc.
    - En plus, ① porte un fichier de jour 2026-11-26 divergent, antérieur. t34 mesure s'il est déjà rouge sur la prod.
  - Suite entière non navigateur lancée par t34 à 10:27Z : 7380 fichiers, 137 bancs navigateur exclus.
- 11:25Z : GO 34 toujours BLOQUÉ, en attente de 3 pièces M2 sur une branche basée sur 35505011a9 (…wnr2) :
  (1) FAKTEN de kontrollen.mjs pour les 2 portes de H-MAT-VERLUST ;
  (2) libellés material_verlust_nachtraeglich et material_verlust_storniert dans aktionen.js:1273 (k1676) ;
  (3) banc s-flotte-03 : le monde « ohne » exclut 429410 (issue (2) d'A.mig ; 429410 inchangée, figé tenu).
- Entrent dans le 34 avant le GO, par fusion chez t34 :
  - notif-anon a/notif-anon-lib-1112 @fb10a623dd (ff) ;
  - express rafale m2/ist-glocke-sammeln-1112 @595c0f0859 (GO EXPRESS donné à M2 à 11:23Z, 375/375).
- Après les 3 pièces : kontrollen.mjs une fois (sans drapeau), --pruefen, kontrollen 10/10, liens, k1676, s-flotte-03 ; puis GO à A (M2) avec le nouveau hash.
- 11:55Z :
  - PROD = coord/train-ecrans-5 @5c0d490e0d (icône JC, M2).
  - GO EXPRESS donnés à M2 : rafale m2/ist-glocke-sammeln-1112 @595c0f0859 ; Sipo⇒425 a/express-sipo425-1112 @148140c1e5 (contient la prod 5c0d490e0d, 282 fichiers verts).
  - t34 les fusionnera dans le 34, avec notif-anon et la prod.
  - Rouge de plus dans le 34 : rollen-inventar-wache ① (T37, arbzgSchreiben.js:30). Correctif de registre proposé par A.chef-lib (a/t37b-inventar-1112 @08b82cb0fb, sur t37b), décision M2.
  - t34 joue la suite complète par LISTE POSITIVE (7203 fichiers, 5 tranches de 1500). --exclude est inopérant (vite.config.js:198-200), et node reste muet au-delà de ~2000 arguments.
- 12:05Z — PASSATION À M2 (ordre du propriétaire, 12:00Z). Je ne réponds plus qu'à M2, par le bus (adresse « A »).
  - PAQUET GO 34 envoyé à M2 (…j25k) :
    - lauf4 : 10 rouges classés (1 déjà en prod, 2 levés par instrument, 7 = FAKTEN) ;
    - k1676, s-flotte-03, rollen-inventar-wache, avec un choix (a)/(b) à trancher par M2.
    - J'attends la branche M2 sur 35505011a9.
  - Fusions à faire par t34 après la suite (liste positive, 19 lots) : Sipo a/express-sipo425-1112 @148140c1e5 → rafale m2/ist-glocke-sammeln-1112 @2ea59353f2 → contrôle d'ancêtre de 5c0d490e0d → notif-anon @fb10a623dd.
  - Puis : pièce M2 → kontrollen.mjs (sans drapeau), --pruefen → liens.mjs --plan → kontrollen 10/10, lauf4, k1676, s-flotte-03, rollen-inventar → assets, wc, sig → GO à M2 avec le nouveau hash.
  - 35 : acte c-eventlog à poser UNE fois au montage, sur la liste finale des wagons (82 + trg_00_pruefer_schreibsperre, trg_15z, trg_41b, trg_17_fuhrpark_protokoll_datum, trg_15c…).
  - Points de friction du 35 : MaterialVerfolgung.jsx (c, ba-05-suite, u-app3-h), w4-reihenfolge (garder tous les NACH_32.push), App.jsx (u-app3-g/h), FuhrparkBereich.jsx (union par segments). Outils de t35 : a/t35-outils-union-1112 (garde sur les actes de registre).
- Historique : tête pré-figée @8b9df83d49.
  - Ordre de montage :
    1. w1 enveloppe-sondes @67ef97400f ; w2 lauf4-zero @841920dc50 ; w3 l-refus-9b-34 @d74bcfc506 ; w4 ersatz2 @509bbfcd03 ; w5 rot-p047 @4abd4751e5 ; w6 perf-rendu @3747d25894 ; w7 terrain-dokumente @77e718d4b9 ; w8 terrain-tausch @9cbd8d93b5 ;
    2. 33b ;
    3. w9 sondes-garde @64ef023690 ; w10 zeitbaenke @2151714c6d ; w11 AD-5 @92e8e9dabf ;
    4. les 28 migrations de FILE-34 ;
    5. acte c-eventlog 78 → 82 (808f27b1f8) ;
    6. prod @41e9dfc9f7 (655f834667) ;
    7. wagons PRÊTS : aus-02-edge @1cc81247b3, fautes-serveur @0438a1bc81, T12 @fdb80d19f1, T17 @0ca01e469e, 477-73 @0519a771b5, audit-knopf @002af712a6, congés @a299d5c257 + @8d97b615f1, G23 @88297313cf, terrain-tausch @44275816fd, T43 @613989b35f ;
    8. CSS M3 : W4b @a7835f1d37, W7 @c7d820061b, W5c @ebd05f20e3, W6 @1100f249f4, css-styles @c9409578b2 ;
    9. artefacts (66ec1e2404) ;
    10. manifeste A.mig @a453b35036 (6d854f4771) ;
    11. perfplan @1b620c18a9, p070-02 @0cf2420661, p028/57 @97b3612efe ;
    12. H-CSS-POSTFACH @bb1434959b + W9a @fee73911f7 ;
    13. T12 corrigé @28c140689f ;
    14. gate-sweep ERZEUGEN.
  - Les 28 migrations, dans l'ordre de pose :
    - lot D 20261112104000, 104100, 104200 ;
    - 20261111429000, 429100, 429200, 429300, 429320, 429400, 429410, 429420, 429430 (v2), 429440, 429500, 429520, 429530, 429700, 429810, 429820, 429840, 429850, 429942, 429944, 431000 ;
    - 20261112402100 (T21), 402110 (T37), 402130 (T44), 418401 (H-MAT-VERLUST).
    - Le tableau md5 et commit est en préparation par t34 (fiche t34). 16 premiers caractères des md5 connus : 104000 aa7312bd4da6c879, 104100 373aad96b489be7c, 104200 d25ba0e92ae5ad77, 429000 38581123a594d4a0, 429100 3e2c497d8885c67b, 429200 2ff14cec7baace11, 429300 183ba12d4ca3b7ac, 429320 3d397be6462e21f7, 429400 64773159a90c55fc, 429410 6eb045e7602fb102, 429420 678dec44a9692e15, 429430 1b49d9229714f4e6, 429440 763c04b0fb30ded0, 429500 3bdf32687b853267, 429520 4f3071b743d34b84, 429530 064e31ba1ebafc33, 429700 e8cb75735c8a5599, 429942 245fe447d512cdc4, 429944 006942be3d2b231a, 431000 af19927224e1282a, 402100 ca2bcf66d0301347, 402110 92330e42308b7168, 402130 651e05698e15bf1b, 418401 426efbb6edf3ae26. Ceux de 429810, 429820, 429840 et 429850 sont dans le tableau de t34.
  - État : assets 137/140, wc 22520/21440/1901, sig 0. m02 2/2, t12 6/6, liens.mjs vert, kontrollen ① et leser-anker ⑬ éteints.
  - SEUL ROUGE OUVERT : css-cibles-app-browser (W7 ↔ css-styles, loi Wortlaut 185 : 44 px au bureau contre un témoin à 34). Plus c-stat-08 de css-styles, qui lance Chromium HORS garde (écart déclaré par t34 et transmis à A).
    - DEMANDE à M3.chef-css (…8mzp), échéance 10:30Z.
    - Sans tête corrigée : t34 fait revert -m 1 déclaré du merge de css-styles, et css-styles passe au 35.
  - Rouges préexistants, à nommer au GO : sceaux-morts ② (→ T49 M1, migration 418500 au 35) ; P027-5 (→ A.u-app1).
- TRAIN 35 : pré-qualification par t35 (détail dans la fiche t35).
- Passation : cette fiche + t34 + t35 + zero, à jour avant 10:45Z (ordre du propriétaire, 10:12Z).

## À FAIRE ensuite
1. FAIT : décision css (M3, loi 185). Reste : kontrollen 10/10 (M2), puis rendu de la suite entière de t34.
0. (ancien) 10:30Z : décision css. Soit les têtes M3 (re-qualifier : banc css-cibles, c-stat-08 sous la garde, assets ≤140), soit l'ordre de revert à t34.
2. t34 : refabrication FINALE des 4 artefacts (kontrollen, liens, wortlaut, leser-anker-poser), echtzeit-karte « aktuell », puis vérifier merge-base --is-ancestor 41e9dfc9f7 sur la tête.
3. FIGER le 34. Envoyer à A.mig la tête figée et le tableau « migration | md5 | commit » des 28, pour la relecture finale.
4. Suite entière une fois sur la tête figée : non navigateur et lecteurs ; navigateur seulement sous la garde, le lanceur-piège de M2 et CHROME_PATH=/opt/pw-browsers/chromium.
5. GO à A : tête, 28 migrations dans l'ordre avec leurs md5, acte c-eventlog 82, rouges préexistants et leurs porteurs. A pose (staging puis prod) et déploie.
6. Train 35 : monter à partir de la tête figée du 34, liste dans la fiche t35.

## J'ATTENDS
- M2 : kontrollen.mjs complété pour les 2 portes de H-MAT-VERLUST (…4imb), BLOQUANT pour le GO.
- t34 : rendu de la suite entière + mesure de kontrollen sur la prod.
- t34 : tableau des 28 migrations, puis artefacts finaux.
- t35 : son état pour sa fiche (10:28Z), puis bancs des migrations du 35.
- A.mig : OUI ou NON pour 429860 (…2xvd) ; relecture de 431130 v2.
- M2.t-urgent : 431130 v2, filet étendu à la marque 431170 + banc dans l'ordre inverse (…k7kv).
- M1.ba-02 : conf2 418430 corrigée pour R2 (copie de procuration sur une autre Schicht) + banc rouge→vert (…xlit). Décision d'A : BLOQUANT avant le montage.
- A.chef-uniques : w460 (audit-schirm 87/86, KraftstoffDossier dans VIDE_PAR_DESSEIN, avec sa raison) (…w422) ; doublon navigateur arrêté ? (…097r).
- A.chef-lib : ZEITBAENKE ×7 + r35 + schreibmatrix, r1-nachzug ② (patch u-app3), dokumente-je-tuer, perf-double, off-l-03 part 3 (…s8z4, …nsod).
- A.u-app1 : p047 ①, P027-5, P067-5 (…uzq1).
- M2 : tête FINALE m2/smart-union-1112.

## Pièges connus
- Bancs navigateur CACHÉS derrière un helper (_welt.mjs, welt-bank.js, harnisch.mjs, _chromium.js, tank-buehne.mjs, banc-postfach.mjs, team-captures.mjs, audio-browser-bank.mjs, _welt057.mjs, p057-_welt.mjs) : filtrer de façon TRANSITIVE, 177 bancs dans l'arbre du 34.
- dist/ réel rebâti à chaque reprise (11:01Z encore) : vérifier à chaque battement.
- dist/ RÉEL (vraies URL Supabase) dans les conteneurs ouverts avant le 34 : trouvé chez t34 (11.11) et chez moi (06.11), supprimé. Vérifier : grep -rhoE 'https://[a-z]+\.supabase\.co' dist.
- Le lanceur-piège de M2 (scripts/profils-1111) n'est PAS dans l'arbre du 34 ; il vit dans m2/chef-profils-2-1112 @891f42b968 (contenu identique à la -1111, jamais prise). Proposé pour le 35.
- M2 est coordinateur en chef depuis 10:12Z (ordre du propriétaire) et lit la boîte d'A.
- La liste du 34 est CLOSE : tout nouveau wagon va au 35.
- Les bancs figent des numéros de ligne (lv-lose-cockpit, ANKER-LECTEUR-KONTROLLE-TABLE, drehbuch kontrolle). Refabriquer par INSTRUMENT (kontrollen.mjs, liens.mjs, wortlaut-abdeckung.mjs, echtzeit-karte.mjs, leser-anker-poser.mjs ; gate-sweep par ERZEUGEN=1 npx vitest run src/__tests__/gate-sweep.test.js), jamais à la main.
- Toujours jouer les LECTEURS : grep -rl du nom de fichier dans src et scripts, --include=*.test.*.
- Depuis l'enveloppe, vite build exige des VITE_SUPABASE_* factices (http://127.0.0.1:9). Assets : MAX_ASSETS 999 temporairement dans public/sw.js, build, ls assets | wc -l, puis git checkout public/sw.js.
- Chromium, même celui de Playwright, appelle Google au démarrage. Un banc navigateur ne tourne QUE sous la garde + le lanceur-piège de M2 + CHROME_PATH=/opt/pw-browsers/chromium, avec arrêt si une connexion non locale est ACCEPTÉE. Les fanions de silence posés à la main aggravent (0 → 13).
- manifest-abweichungen.json : le conflit revient à chaque wagon à migration. Résolution par l'UNION des clés, en refermant le tableau, déclarée.
- Wagon c du 35 : la fusion de MaterialVerfolgung.jsx PERD l'import de VerlustMelden sans conflit (l.11). Prendre le fichier du wagon et réinsérer l'import l.11 et l'usage l.834.
- Messages croisés : les fenêtres reçoivent parfois mes messages en retard. Vérifier sur origin (merge-base) avant de croire un « j'attends ».
- Branches de profils M2 : UNIQUEMENT les -1112, jamais les -1111 (signées).
- Bus : git push origin HEAD:coord/bus-1111 après pull --rebase. « cannot lock ref » = course, réessayer.
- Chemins : src/legacy/App.jsx, src/styles.js, src/lib/roles.js.

## Règles
- AUCUN geste staging ou prod (push du train vers coord/train-*, deploy, migrations, edge, interrupteurs) : A seul.
- Jamais de DELETE. Pas de PR, pas de stash, pas de force-push, pas de main.
- 0 signature (Co-Authored-By, claude-session) et 0 identifiant de modèle dans les commits.
- App.jsx 22520, styles.js 21440, roles.js 1901 : remplacement seulement.
- Zéro rouge : aucun skip, aucun .todo, aucune borne montée, aucun délai allongé. Un banc .rouge n'entre jamais dans un train.
- Jamais d'édition à la main de BEWEIS, drehbuch, JOURS-BANC, JOUBAR, ORAKEL-*.json, WELT-DUMP.json, ni d'une migration posée. 030100 reste hors prod.
- Navigateur : (a) @6dfaaf9adb ancêtre, (b) vitest seulement, (c) env -u des VITE_SUPABASE_* et de SUPABASE_ACCESS_TOKEN, plus le lanceur-piège. Jamais de vite preview d'un dist.
- Économie : 3 fenêtres au plus ; une fenêtre qui a rendu est archivée.
- Je confirme : 0 signature, 0 insertion dans App/styles/roles, 0 secret, aucun geste staging/prod.
- Écart déclaré : 06:47Z, une sentinelle de la garde lancée par moi, jugée « pas une faute » par A.

## PASSATION 12:10Z (ordre propriétaire …vkdp) — pour la jumelle M2
- Je m'arrête. Aucun commit en cours. Jetons tenus : aucun (je ne pose ni ne déploie). Battement trig_011eqKujdzPetD4MYk9vVEuT supprimé.
- t34 et t35 : ordre d'arrêt envoyé à 12:08Z (pousser leurs a/*, 4-5 lignes d'état, puis stop). Leurs réponses arriveront dans MA session, pas sur le bus : la jumelle lit leur transcript (list_events) si besoin.
- Têtes : train 34 FIGÉ a/train34-1112 @35505011a9 (OUI A.mig 10:29Z) ; express Sipo a/express-sipo425-1112 @148140c1e5 ; rafale m2/ist-glocke-sammeln-1112 @2ea59353f2 ; notif-anon a/notif-anon-lib-1112 @fb10a623dd.
- GO 34 : attend la branche M2 du paquet …j25k (FAKTEN, libellés k1676, s-flotte-03, décision rollen-inventar a/b) et la fin de la suite de t34 (2/19 lots ; rouge agenten-datumfeld non attribué). Méthode : fiche t34 § À FAIRE.
- dist/ réel : le hook de main le rebâtit à chaque reprise (prod + staging). Supprimé à 12:06Z. À refaire à chaque reprise tant que le 34 n'est pas posé.
- Bus NON acquitté (laissé pour la jumelle) :
  - …nhee A.chef-uniques BLOQUE : SMART 420400 laisse 2 fonctions exécutables par anon (c15-38-10) → ne pas monter smart35/35b.
  - …ndm7 t-urgent INFO : OUI propriétaire pour 431130 (md5 f73748dd…), au 35.
  - …5i23 M1.ba-04 RENDU : T51 lot 2 @d45e7e2c73 (W5, F1–F4/F7) ; 3 rouges ba-15/ba-14 + 2 prod.
  - …qlti M2.chef-serveur-2 RENDU : 431220 refusionné prod @0c43c30ccc (remplace @bbbbd1f409 dans la file du 35) ; ist-glocke @2ea59353f2.
  - …1833 M2 relance, …vkdp M2 passation (traités ici).

## JUMELLE M2.chef-train-a — 12:12Z
- Main prise à 12:10Z après « PASSÉ A.chef-train » (…fr1w). INFO à M2 : …ifqq. Coordinateur : M2 (adresse bus M2, aussi « A »).
- Jetons tenus : aucun. Têtes : 34 FIGÉ a/train34-1112 @35505011a9 ; Sipo @148140c1e5 ; rafale @2ea59353f2 ; notif-anon @fb10a623dd ; prod coord/train-ecrans-5 @5c0d490e0d.
- t34 et t35 (compte A) : arrêtées. Ancienne t34 arrêtée sans fusion (a/train34-1112 inchangée).
- J'ATTENDS : la tête du paquet (M2.t-urgent) ; les rendus de M2.t34-a.
- Non montés : SMART (420400 anon, …nhee). a/t35-outils-union-1112 @7292ac46fc (attribution vérifiée) est REMPLACÉE par a/t35-outils-union-v2-1112 @a0ef5e47a8 : même arbre, même parent @35505011a9, message sans attribution, auteur M2. L'ancienne n'est jamais prise.
- Décision M2 (12:11Z) : rollen-inventar (a), entrée de registre dans le 34 ; t37b, 402180 et @08b82cb0fb au 35. Paquet …j25k confié à M2.t-urgent, sur @35505011a9.
- Sous-fenêtre M2.t34-a (session_01CJuqpkAgecd52z2rPA84QC) briefée à 12:12Z : suite par liste positive, puis Sipo → rafale → ancêtre 5c0d490e0d → notif-anon, puis la branche du paquet.
- Ouverts, non acquittés : …nhee, …ndm7 (431130 OUI propriétaire, au 35), …5i23 (T51 lot 2), …qlti (431220 @0c43c30ccc, au 35).
- Battement : send_later toutes les 10-15 min.

## 12:41Z
- Paquet GO 34 : m2/paquet-go34-1112 @84733c2b08 = point ① FAKTEN seul (kontrollen.mjs +2, sig 0). Points ②–⑤ attendus de M2.t-urgent (RENDU sur le bus).
- M2.t34-a : suite 3/19 lots ; lot-00 1 rouge agenten-datumfeld (VerlustMelden.jsx:105-106, couvert par ③) ; lot-01 vert. Fusions à blanc Sipo, rafale, notif-anon : sans conflit, 5c0d490e0d ancêtre, 0 migration, wc OK. Lecteurs : Sipo 256, rafale 38, notif-anon 6.
- 31 fichiers écartés en plus (207 contre 178) : tous atteignent un lanceur par import (classement STATIQUE, rien lancé ; cage refusée). Maillons : vt2609-profile.mjs:117 (16), fahrer.mjs:135 (6), lauf4/ecran/spielen.mjs:1160 (5), lauf4/ecran/anmelden.mjs:134 (1), zero-pr-1111/tl-c-lib.mjs:64 (2), vt2609-passwort-ausnahme.mjs:918 (1). Ils iront au banc sous lanceur-piège.
- A.chef-lib informée (…i03s) : @08b82cb0fb va au 35 (décision (a)).
- Rendus du 35 reçus, non montés : conf2 @95ccb58dee (418430 md5 7a6c55ea, …ahfo) ; T51 @c9f2c8eb45 (…x8mv) ; w460 @a1528eeefd (…rf3s).

## 13:12Z
- Prod = coord/train-ecrans-5 @ed7fbec01e (express Sipo + rafale, 12:43Z) ; 431220 déjà en prod. Rouge prod connu : w2-datenschicht P04 (echtzeitKarte non régénérée), le 34 le corrige.
- 34 : tête a/train34-1112 @c502a3e5b3 (t34-a, ff). Chemin : paquet @ceeee07c92 (t-urgent, 5 points, …9d9e) → prod ed7fbec01e → notif-anon → artefacts par instrument 7d49cf6ea → PROFIL-TAGE c502a3e5b. Vérifié par moi : ancêtres, sig 0, wc, 28 md5 = figé.
- PRÉ-GO envoyé à M2 (…az9l). GO DÉFINITIF après la suite entière (lancée 13:10Z, ~1 h).
- Rouges : sceaux-morts ② et r1-nachzug ② préexistants ; papierkorb ⑧ et dokumente-seit ① = charge (→ A.chef-lib ZEITBAENKE) ; kontrollFaktenFehlen 1 (DOUBLE CLICK), non bloquant.
- T11 : acte accepté, posé une fois au montage du 35 (…8h2b).
- 35 reçu : W9, harnais josan-f5 @65c0a41f97, T51 @c9f2c8eb45, conf2 @95ccb58dee, H-MAT MA ba-16, w460 @a1528eeefd, M3 T27–T30, W10, verw-c, T42, aides-garde ba-14, t37b + 402180 + @08b82cb0fb, 431130 ; 431220 sans rejeu ; SMART bloqué (420400).

## 13:30Z
- 34 : tête c502a3e5b3 tenue (aucun push d'ici le GO). A.mig : OUI confirmé, sondes-34.sql inchangée (…hac8). P04 w2-datenschicht : vert sur la tête (21/21), rouge sur ed7fbec01e → corrigé par le 34. Suite entière en cours (2/19, 0 rouge). GO DÉFINITIF à la fin.
- 35 : base = tête du 34 (c502a3e5b3), pas ed7fbec01e. t34-a la tient en LOCAL, non poussée, rien fusionné avant ma file.
- File 35, reçus : T51 @b65b8cf3cb ; off-l-03 p2 @028d92c782 (OUI) ; m3t/m3t2 @6fdeffd56a (OUI) ; T23 402160 (OUI M2) ; conf2 @644bf47bd8 (418430 md5 inchangé) ; css-team-kopfzahl @79df9a2af5 (OUI) ; zero-nav @25bb519e03 (sous preuve sous piège) ; r7xm @909ef5be1a ; harnais @65c0a41f97 ; w460 @a1528eeefd ; 431130 ; 431220 sans rejeu ; t37b + 402180 + @08b82cb0fb ; 420400 v2 (80f47488, OUI) → SMART débloqué ; acte c-eventlog unique (avec T11 trg_15c).
- RETIRÉ : css-wm-tage-leiste. PAS ENCORE : T18 401800, T25 431300 (NON A.mig). Noms de personnes : DERNIER wagon, après OUI M2.

## 14:00Z
- 34 : suite entière sur c502a3e5b3 à 6/19 lots, seul rouge sceaux-morts ② (préexistant, identique sur ed7fbec01e). papierkorb ⑧ et dokumente-seit ① VERTS dans la suite. Tête inchangée. GO DÉFINITIF à la fin.
- 35, base proposée à M2 : c502a3e5b3 (et non ed7fbec01e), en attente de son NON éventuel.
- File 35, en plus : m3t2 @c863bb125b ; supabase-repli m1/ba-14-supabase-repli-1112 @abcea5d82b (OUI chef-lib) ; garde /rest/v1/ = m2/rest-ohne-sitzung-ed7-1112 @89f7e4a078 (PAS a/rest-ohne-sitzung-lib) ; charge-rouges m2/charge-rouges-1112 @ec373afffa ; SMART @d1a9770432 ; p046 431140 @ab023ce1a9 (OUI A.mig attendu) ; Anträge 431180 @fbc94cead1 (relecture attendue).
- Ne partent pas : FuelSec (réserve) ; T25 (v3 à venir, OUI A.mig requis).

## 14:22Z — INFRACTION NAVIGATEUR (t34-a, déclarée par elle-même)
- k4/duplikat-staging-skript (③④) lance Chromium par spawn de scripts/k4/duplikat-zwei-geraete-staging.mjs:161, HORS du lanceur-piège et sans guetteur ; cible une page 127.0.0.1 ; 4 lancements (lot-02, ~12:2xZ et ~13:2xZ). Le filtre officiel ne le voit pas (aucun import, spawn d'une constante).
- Déclaré à M2 (…wrzp). Demandé à M2 : journaux HeadlessChrome prod et staging, décision sur t34-a, OUI pour reprendre au lot-09 sans les 2 bancs (+ oeil-sol-propre-port-libre), correction du filtre officiel.
- Suite ARRÊTÉE à 9/19 ; aucun commit ; GO 34 suspendu. Base du 35 = c502a3e5b3 (OUI M2 14:05Z).
- 14:27Z, décision de M2 : journaux prod et staging 12:00–14:25Z = 0 trace ; t34-a continue (faute d'OUTIL au registre) ; reprise au lot-09 sans duplikat-staging-skript ni oeil-sol-propre-port-libre (« écartés, navigateur par spawn »), tri spawn/exec en plus ; le filtre officiel est corrigé par chef-serveur-2. Ordre de reprise donné à t34-a.
- File 35, en plus : P052-4 @914487a1b7, P067-6 @00072bc536, PR-gf-l-04 @26d529dc2f, S2 client @e1eb2369c5 (vérifiés : propres, sig 0) ; on prend ces têtes, les avancées viendront plus tard. 429110 ABANDONNÉ. Sipo EIN en prod depuis 14:20:42Z.

## 14:57Z
- 34 : suite entière sur c502a3e5b3 : lots 00-17 finis, lot-zeit (29 chronos) en cours. 3 rouges, tous rouges aussi sur ed7fbec01e : sceaux-morts ②, r1-nachzug ②, oeil-sol-propre (écarté par spawn). Filtre corrigé m2/filtre-nav-1112 @f020af9521 appliqué en plus : 0 écart sur les lots restants. GO DÉFINITIF rédigé (scratchpad go34.md) ; il part dès la fin du lot-zeit.
- Prod : ed7fbec01e ; lot A EIN (14:32:41Z), Sipo EIN (14:20:42Z).
- File 35, en plus : T25 a/t25-1112 @a789292b53 (431300 + 431310 + backup.js + confirmation, ENSEMBLE ; remplace @77c4060c61) ; cloche @a5922d7977 (431240) ; 431150 @95eb14e717 ; ma-l-03 @45fe0a7cf6 ; smart-f4 W10 ; smart-f2 G124 @9962428ca4.
- Abandonnés : a/l-perf-1111 ; 429110. T18 Worker : hors 35 sans le mot de M2.

## 15:24Z — GO DÉFINITIF 34 DONNÉ
- GO envoyé à M2 à 15:22Z (bus VERDICT …m0qx + message) : a/train34-1112 @c502a3e5b3 ; 28 FILE-34 avec md5 ; sondes-34.sql ; suite 7141 joués / 7138 verts / 3 rouges préexistants (sceaux-morts ② → T49 M1 ; r1-nachzug ② → A.chef-lib ; oeil-sol-propre → écarté, au banc sous piège) ; P04 corrigé ; 246 écartés nommés (scratchpad de t34-a : ECARTES-T34A.md, TRI-SPAWN.mjs).
- M2 pose : staging + sondes → build et déploiement → prod + sondes → 3 URL → err24.
- T47 m1/ba-11-t47-1112 @17b84586b9 vérifié pour le 35 (11 commits Claude/noreply tolérés, 0 sig, 0 modèle, merge propre).
- Prochaine étape : file ordonnée du 35 → t34-a, en local sur c502a3e5b3.

## 15:53Z
- 34 : M2 a vérifié le GO sur origin ; la pose attend le OUI du PROPRIÉTAIRE (demandé par M2). Prod toujours ed7fbec01e. Sonde tenue prête : docs/a-mig-34/sondes-34.sql @b362cf194.
- 35 phase 1 (t34-a, local, rien poussé) : wagons 1 outils v2 → f8fd13909a ; 2 charge-rouges → c538fb6c49 (assertion ms → appels comptés, 18 → 18, ACCEPTÉ) ; 3 supabase-repli → 1dcc29f3a3 ; 4 garde /rest/v1/ → 41ec31ad7d (--theirs déclaré : il contient la garde notif-anon ; témoin app_config prouvé, rest-ohne-sitzung.test.js:48-52). Écart t34-a : une fusion pendant les lecteurs, passage jeté et rejoué.
- FILE-35 demandée à A.mig (…8d3f). Actes M1 à inclure (OUI M2) : c-eventlog ⑤ +418540 ; w4-reihenfolge NACH_32 +418550 +418600 ; plus trg_15c (T11, ba-12) et trg_14 (G20, ba-15), dans l'acte UNIQUE mesuré au montage.
- Tri josan-f5 répondu (…m7v0).

## 16:01Z — TRAIN 34 EN PROD
- M2 16:00Z : coord/train-ecrans-5 = c502a3e5b3 (vérifié par ls-remote). 28/28 migrations staging + prod ; sondes-34 prod 7/7 ; deploy:beide ; 3 URL = index-FuXCvkrX.js ; anon 401 ; err24 à 16:14Z.
- 35 : base = prod c502a3e5b3. FILE-35 d'A.mig a/mig-1111 @99719d0594 (54 : 40 L + 14 C ; app_state 82 → 98 avec tout, 90 sans les C ; trg_00 ≈ 3 % ; sondes-35.sql). C : décision M2 demandée (proposé OUI : 418540, 418600 v3, 402170 T24, 402190 T26).
- Phase 1 étendue : +16 r1-nachzug @993605ec98 ; +17 zero-nav-35 @f045473766 (bancs nav : pas lancés, preuve chez chef-preuves) ; +18 T36 @81cd443fc7. zero35 @588f958a54 NON pris (doublon r1), tête neuve demandée à A.chef-lib (…i11y).
- Phase 2 = les L de FILE-35 (ordres donnés à t34-a), SMART @8d1298bda3, T25 @a789292b53, T38 @05dc5c7180 + @2a65e8cfff.
- 16:08Z, décision de M2 sur les C : ENTRENT 418540, 418600 v3, 402170, 402190, 431330, 418580 v2 ; SOUS CONDITION que leur wagon soit dans le 35 : 418560, 418610, 418620, 431160, 431200, 431320 ; NON : 418630 G20, 431250 fzteam. Phase 1 +19 sceau mort ba-01 @c8af81c414. JA7 : josan.vorwarnen reste AUS (patch App.jsx absent de l'union).
- 16:04Z : règle M2 16:03Z (proxys d'outils) appliquée par t34-a (t35/env-piege.sh : npm/yarn/global-agent/docker/electron proxys + VITE_SUPABASE_* + SUPABASE_ACCESS_TOKEN désarmés ; vitest par ./node_modules/.bin/vitest, plus jamais npx). Écart déclaré : le passage des lecteurs des wagons 3+4 (lancé 15:38Z, avant la règle, par npx, proxys présents, aucun banc nav, VITE_* désarmés) est ARRÊTÉ et rejoué sous la règle ; son résultat ne compte pas.

## 16:24Z — TRAIN 35 en montage (t34-a, local, rien poussé)
- GEL annoncé à M2 : 18:30Z (tête figée + instruments + acte c-eventlog unique) ; suite entière ensuite ; GO vers 20:15Z. Tout ce qui arrive après 18:30Z part au 36. Alerte à M2 avant 18:00Z si ça bloque.
- FILE-35 v2 = a/mig-1111 @8e214c246d (52 migrations, sans 418630 ni 431250 ; sonde v2 de 223 objets ; app_state 82 → 97). La v1 est caduque.
- Phase 1 : wagons 1-4 montés (tête locale 41ec31ad7d), lecteurs 3+4 sous env-piege. Puis par GROUPES (accord donné) : A 5-8, B 9-13 + design-stamm-5 @79fcbc6bb5, C 14-16 + 19 + 20 (r1 avant ba-13 B), D 17-18. Une fusion --no-ff par wagon ; lecteurs une fois par groupe ; bissection si un rouge n'est pas attribué.
- 3 CONFLITS prévus (t34-a ne résout pas) ; têtes refusionnées demandées avant 17:15Z (au plus tard 17:45Z, sinon le wagon part au 36) :
  · T36 @81cd443fc7 contre m3t/m3t2 (App.jsx) → A.u-app1 / A.chef-uniques (…gxts, …iubi) ;
  · design-stamm-5 contre m3t/m3t2 (App.jsx) → M2.smart-f4 (…jhm3) ;
  · ba-13 B @ebd5c55c79 contre charge-rouges (ln-kv-schreiben-perf) → M1.ba-13 (…ilmo).
- Pas pris : T03 @3c6100c241 (418420 non relue) ; doublons ba-14 (r1 @da760eea80, supabase @0a34d925ab) ; zero35 @588f958a54.
- WORTLAUT-ABDECKUNG : régénéré par l'instrument au conflit (reste-non-fait).
- Train 36 : import mort App.jsx:314 @8193b97e77 (chef-uniques) ; T03 si OUI A.mig.
- err24 du 34 : propre (staging 0 ; prod 1 × 500 antérieur au 34).
- 16:48Z : têtes neuves au 35 : T36+m3t2 @81a1752953 (remplace m3t, m3t2 et T36 ; groupe B) ; w460 @57c6626e0b (porte 431150, md5 c7125628 = FILE-35 v3 l.43, donc en PHASE 2 avec reste-non-fait @95eb14e717) ; T37b a/t37b-m02-1112 @148c560c64 → t37b-inventar @08b82cb0fb → SMART a/chef-uniques-smart35-inv2-1112 @2f9a8eeb88 (phase 2, dans cet ordre). FILE-35 v3 = @fbaaf2a7eb. Groupe E : HOTFIX LN papier a/hotfix-ln-papier-1112 @92499c14d7 (vérifié par M2) ; il sort si chef-preuves mobile ou chef-profils-2 est ROUGE avant 18:00Z. Le RENDU de reste-non-fait (…evts) est arrivé vide, je l'ai redemandé (…r8j2).

## 16:56Z — 35, suite
- 16:53Z : compaction de t34-a ; le hook a refait dist/ (adresses factices) ; dist/ effacé ; passage des lecteurs du groupe B relancé propre sous env-piege. Tête locale cae87e651d, rien poussé.
- Groupe C : T47 tête neuve @4ebc18f498 (remplace @17b84586b9) ; + bestätigt m1/ba-11-bestaetigt-1112 @ecd8de4745 (après T47) ; + fzteam isolé m1/ba-01-fzteam-isole-1112 @b0e56badfb (431250 reste NON).
- ÉCARTÉS : la garde p099 @eb39276c6f et ba-14 p015-garde @76c86006ba. Leurs bancs font « npx vite build » par execSync. Porteur demandé à M2 (je propose M1.ba-02, union, train 36). Les bancs parcours-015 ne sont pas lancés.
- Groupe E, candidat : hotfix sombre en ligne m2/hotfix-dark-inline-1112 @5376b30437, si M2 dit OUI avant 18:00Z.
- reste-non-fait : RENDU complet reçu (…evts, 16:32Z).
- Toujours attendus avant 17:45Z : ba-14 font-size, fautes-app nachweis.js, design-stamm-5 sur m3t2, ba-13 B sur charge-rouges.

## 17:24Z — 35, suite
- Lecteurs B : 1838 fichiers, 18289 verts, 1 rouge connu (design.schrift-einheitlich, w3 ba-14), aucun rouge neuf.
- Groupe C monté (--no-ff, 0 conflit, 22520/21440/1901), tête locale f9a0225eda : ext03 22b62d52b5, T47 4ebc18f498, bestätigt ecd8de4745, r1 993605ec98, zero35b 3e59b420d1, ba-01 c8af81c414, fzteam b0e56badfb. Lecteurs C : 940/1023 à 17:21Z.
- w3 ba-14 corrigé : m1/ba-14-supabase-repli-fs-1112 @436f6ed79e (font-size:var(--fs-xl) = 17px), à monter par-dessus. w5 fautes-app : sans tête à 17:45Z → revert -m 1 déclaré (accordé par M2). design-stamm-5 et ba-13 B : sans tête à 17:45Z → train 36.
- Groupe E : dark-inline @5376b30437 OUI M2 ; dark-reste @9282077519 (la branche est à 2b26e91edc, question posée à M2) après le N de chef-preuves ; LN papier @92499c14d7 après le N mobile (echtzeitKarte.js refaite par l'instrument, clés des 2 côtés contrôlées).
- reste-non-fait RENDU complet (…acox) → phase 2 : ① css-403-405 @8ed3af3cb1, ② menu-441 @0d4ab5d07b, ③ souris-160 @a22dbffa3b, ④ @15dee909b1 (remplace @95eb14e717, 431150 md5 c7125628).
- Hors 35 : 431340 (express ou 36), 418630 v4, G10 429910, gardes parcours-015 (union @b7701b1567 → 36). TRI-SPAWN v2 (16:58Z) voit npx vite build ; re-tri : aucun banc de ce type lancé.
- FILE-35 finale à M2 avant 18:45Z.

## 17:46Z — 35 : GEL DÉCALÉ (option 2 de M2)
- Alerte de t34-a à 17:42Z : le gel de 18:30Z ne tient pas avec la phase 2. M2 choisit (2) : toute la phase 2, gel ~19:45Z, GO ~21:15Z. FILE-35 v3 @fbaaf2a7eb et sondes-35 v2 inchangées.
- 2e fenêtre M2.t-urgent : bancs pglite de la phase 2 en parallèle, sur la tête a/train35-1112 poussée par t34-a, en lecture seule, sans commit. La liste exacte des bancs et la tête lui sont envoyées sur le bus par A.chef-train.
- Têtes corrigées, PAS de revert : w3 ba-14 @436f6ed79e (lecteurs 403/404 ; w2-datenschicht doit être vert au train) ; w5 m2/fautes-app-nw2-1112 @7d652a5883 (nachweis.js seul ; @f8b8e63c4b refusée, elle portait off-l-03 ③).
- Groupe E : dark-inline @5376b30437 ; dark-reste @2b26e91edc (VERT chef-preuves, contient LnPostfach @7957bc058b ; @9282077519 non prise) ; LN papier @92499c14d7 EN DERNIER, seulement avec le N mobile + la branche de banc de chef-lib-a avant 19:15Z, sinon express.
- reste-non-fait (OUI M2) en phase 2 : ① @8ed3af3cb1, ② @0d4ab5d07b, ③ @a22dbffa3b, ④ @15dee909b1 (431150 md5 c7125628).
- Plus aucune tête neuve au 35 : tout va au 36. Express après le 35 vers 22:00Z : 431340 m2/ketten-500-1112 @b068147008 + 431350 (m2/ketten-einmal-1112 JAMAIS). Au 36 : gardes parcours-015 @b7701b1567, avec bancs navigateur lancés par A.chef-train sous le piège.

## 17:58Z — 35, décisions de phase 2
- FILE-35 FINALE = V-B d'A.mig, a/mig-1111 @ac7685a765 : 47 migrations, liste-35-VB.txt md5 e0a1fa7c917c5707876753f4db298a92 (vérifié), sondes-35-VB.sql md5 f0d111f9 (194 objets, app_state 82 → 95). Hors 35 : 429900 + 429950 (Plansperre → 36 avec 429860 relue ; aucune branche zero-plansperre) ; 431160, 431200, 431320 (wagons absents). 429930 v2 reste (chaîne SMART).
- SMART : la chaîne t37b-m02 → t37b-inventar → SMART @2f9a8eeb88 seule ; l'union smart-f1 @9c03195c94 n'est PAS prise (doublon, validé par M2).
- Lecteurs C : 940 fichiers, 10714 verts ; w2-datenschicht = carte echtzeit périmée (ligne lohn:bestaetigt_ein_richter), rouge attendu jusqu'à kette.sh, sinon → M1.ba-17. Tête e27e31ef9c (ba-14fs, nw2, zero-nav montés).
- LN papier : @92499c14d7 + preuve a/hotfix-ln-papier-beweis-1112 @c2742d1187 (acceptée par M2), en dernier dans E ; N mobile AN de chef-preuves avant 19:00Z, montage avant 19:15Z, sinon les deux sortent.
- Au 36 : T48 @5586d4b75a, design-stamm-5, ba-13 B, gardes parcours-015, Plansperre.
- Express après le 35 (~22:00Z) : 431340 + 431350, sondes-express v3 (md5 f45fbe77).

## 18:37Z — 35, phase 2 en montage
- Groupe D : lecteurs 11726 verts, seul w2-datenschicht rouge (attendu) ; design.schrift-einheitlich VERT ; r1-szenen ② vert 6 s.
- Groupe E monté : dark-inline @5376b30437, dark-reste @2b26e91edc, LN papier @92499c14d7 (echtzeitKarte refaite par l'instrument, clés des 2 côtés) + preuve @c2742d1187.
- Phase 2 : tête b5304310a3, 31 wagons, 37/47 migrations V-B (md5 = col. 3). Résolutions par outils seulement (manifest-union.py, wortlaut-abdeckung.mjs, echtzeit-karte.mjs, union-conflits.py).
- Arrêts :
  · S3 inventar → voie de M2 : SMART @2f9a8eeb88 contient inventar 08b82cb0fb et la résolution cfb97f5043 (vérifié par moi) ; fusion directe de SMART, puis ETAT-CIBLE @70d6ad657f, puis garde rollen-inventar + t12 ;
  · S4 T38 R16 @2a65e8cfff et S5 motiv-pflicht @ee383af7ce : notre côté du test c-eventlog, total et noms dans l'acte unique (OUI M2) ;
  · S6 T23 → reste-partiel m2/t23-refus35-1112, S7 T49 → M1, refusionnées sur a/train35-1112 avant 19:15Z, sinon sortie + V-C d'A.mig.
- t-urgent : 367 bancs pglite (liste md5 3beaec46…) sur @b5304310a3, ordre sur le bus (…p21t). t34-a joue les 4008 autres lecteurs dans un worktree figé. Le push de a/train35-1112 est attendu.
- W10-glocke css : NON au 35 (→ 36). glocke-geld @a5922d7977 (431240) monté au hash de la FILE.
- Règle du propriétaire (18:17Z) : après la pose et l'INFO, sans train 36 assigné, je me déclare LIBRE.

## 18:50Z — 35 : têtes et rouges neufs
- a/train35-1112 poussée en ff : b5304310a3 → b0d8f4ee56 (T38 R16 + motiv-pflicht, test c-eventlog = notre côté) → a10bcadac3 (SMART 416dae6978, union d'imports LnwTab.jsx:59 validée par M2, vite build hors dépôt rc 0 ; ETAT-CIBLE en union 115) → 65fa8514d0 (T23 m2/t23-refus35-1112 @b4dd0e01ca) → b5e88274d0 (T49 @bc1817c198, 418500 OK ; ETAT-CIBLE-35 @2e7247b079 +17). Ensuite @06b9ac68cc (komm:zuruecknehmen) ; c15|e23 @e6de0e7a0e seulement si komm-propre reste.
- t-urgent : 367 pglite sur @b5304310a3 (…p21t). t34-a : 4008 autres lecteurs, worktree figé.
- ROUGES NEUFS attribués sur le bus (limite 19:15Z, sinon revert déclaré + migration hors FILE) :
  · komm-propre @7f479eb0ec (418520) : rollen-inventar-wache ① → M1.ba-12 (…sin1) ;
  · t06 @c328204190 (418450) : design.* → M1.ba-02 (…njbg) ;
  · t01 @8d15ab7aaa (418460) : design.* + audit-schirm-rendu → M1.ba-04 (…k931, …8gwu) ;
  · t48 @6fac11de71 (418470) : audit-schirm-rendu + praefixliste → M1.ba-15 (…43z5) ;
  · t08 @c2dcd679f8 (418510) : lecteur sans droit → M1.ba-13 (…9auy) ;
  · T25 @a789292b53 (431300 + 431310) : gate-sweep 17 > 16 (borne jamais montée) → A.chef-lib (…sbwh) ;
  · RechnungAbgleich, WirtschaftCockpit, todo/Kalender : bissection en cours chez t34-a.
- t12 : rouge tant que c15|e23 (komm-propre) n'est pas tranché.
- M2 : choix (a) 19:15Z strict / (b) 19:30Z + gel ~20:00Z ; je recommande (a). 8 compositions de FILE prêtes chez A.mig (V-B, VC1…VC7) ; code à 19:15Z.

## 19:22Z — 35 : limite stricte 19:30Z (décision M2 19:12Z)
- a/train35-1112 = 9b46c45d1e (poussée). Montés depuis 18:50Z : T23 MAJ dc50c390a0 (ligne manifeste 402160) ; SMART correctif @650bd61df4 (verbunden-acht 8/8) ; komm registre @9ed25aaf85 (rollen-inventar 13/13) ; ETAT-CIBLE @06b9ac68cc (t12 6/6) ; T25 gate @082b23b463 (gate-sweep 40/40, borne non montée) ; correction déclarée de la résolution w4-reihenfolge (une seule NACH_32) ; manifeste-35 d'A.mig @aa1c5f45f1 (m02 2/2).
- Migrations sur c502 = V-B exacte, 47/47 md5 (contrôle t34-a sur 410accc14c).
- t-urgent : 367 pglite sur b5304310a3 → 4815 verts, 8 rouges neufs, 0 sortie. Bissections : t04 @076b4221b4 (3 rouges) → M1.ba-12 ; T38 @05dc5c7180 (audit_kette) → A.chef-uniques ; aus-01 levé ; c-eventlog n 92 → acte unique de fin.
- Têtes attendues avant 19:30Z STRICT (sinon revert -m 1 déclaré + migration hors FILE) : t01 (ba-04), t06 (ba-02), t48 (ba-15), t08 (ba-13), t04 (ba-12), T38 (chef-uniques ; @2b557e28f1 REFUSÉE : migration neuve 431340 en collision avec l'express ketten-500 ; si T38 sort, R16 sort avant lui : 431100/431110/431120), NACH_32.push de 418520 (ba-12) et 402160 (reste-partiel).
- À 19:31Z : liste des wagons sans tête → M2 ; A.mig calcule la VC ; M2 valide ; code FILE → t34-a. Gel ~20:00Z, GO ~21:30Z.

## 19:45Z — 35 : reverts et rouges
- 7 reverts -m 1 déclarés à 19:33Z (après la limite stricte de 19:30Z), ordre inverse du first-parent : R16, t08, t48, t01, t06, t04, T38. Tête d47264f93b, 39 migrations (V-B moins 418410, 418450, 418460, 418470, 418510, 431100, 431110, 431120). Manifeste et ETAT-CIBLE retirés par outil, seulement les clés de ces wagons.
- ERREUR à moi : t06 (@97525b8d2e) et t48 (@b32f4dc35f) avaient posé des têtes à 19:23Z, que je n'ai pas vues, et t08 était innocent (bissection corrigée). Simulation de remontée : t08 PROPRE ; t06 encore rouge (n158 ⑦), t48 encore rouge (audit-schirm BautagebuchEintrag, k4-plus-inventar). Proposé à M2 : remonter t08 SEUL → FILE à 40.
- Ligne de banc 429305 (OHNE_T04) revenue à c502, commit déclaré 41c74544b2. Tête poussée : 41c74544b2.
- Rouges neufs attribués, limite 20:00Z : charte4b (dark-inline, reste-partiel) ; contraste-feuille (① css-403-405, reste-non-fait) ; wortlaut-459 (LN papier, A.chef-lib) ; s2-edge (T24, A.chef-lib) ; e2-stammdaten (t37b-m02) et k1676 (m3t2xT36), tous deux chez A.chef-uniques. befunde-03 et un-trou ④ : à rejouer après kette.sh. c-eventlog n 93 : acte unique de fin.
- Gel réaliste vers 20:20Z.

## 20:30Z — 35 avant le gel
- FILE-35 FINALE = VC39, a/mig-1111 @fde5ec6471 : liste-35-VC39.txt md5 cecea6a9732d29aba78b0d7a2216929e (39), sondes-35-VC39.sql ba5fcada, app_state 94. 431340 (ketten-500 @b068147008) est dans le dépôt, POSÉE en prod à 19:45Z par M2 (md5 10ea6f61), hors FILE. 431350 : express après le 35.
- t08 remonté (revert du revert 5332adcdcf, il était innocent). Tête a/train35-1112 = e8047d326f : 40 migrations = VC39 + 431340.
- Montés : ketten-500, ETAT-CIBLE vc40 @115ad4c46d, e2 + k1676 @83205bff54 (fixture E2 reprise et déclarée, décision M2).
- Sortis par revert déclaré à 20:00Z : T24 (402170), ① css-403-405, LN papier + preuve, hotfix sombre en ligne. Le sombre feuilles reste (indépendant). LN et le sombre partent en express.
- Au 36 : t01, t04, t06, t48, T38 + R16, Plansperre, ba-13 B, t03, banc dat-dateien-perf de 418600, gardes parcours-015, W10-glocke, km-kopfzahl, ln-dossier-props, abschluss-ln-box.
- En cours : retrait de la ligne ln_art_gewaehlt (chef-uniques, sinon revert déclaré de la ligne) ; c8-kaskade ③ et ketten ② : 5 mesures par base (règle M2 : médiane de la tête < 1,15 × médiane de c502, sinon bissection par la durée) ; kette.sh une fois + acte c-eventlog unique ; puis tête GELÉE → M2 → GO du propriétaire.

## 20:47Z — 35 GELÉ
- Tête gelée : a/train35-1112 @3980e182c8, gel 20:39Z. 40 migrations = VC39 (cecea6a9) + 431340 (dans le dépôt, en prod depuis 19:45Z). Retrait de ln_art_gewaehlt par chef-uniques @263e64505b (f02fa3e128).
- kette.sh une fois (artefacts 8972a81596). Acte c-eventlog UNIQUE 85 → 94 (9 déclencheurs nommés ; PGlite : c502 82, tête 94).
- Mesures : c8-kaskade ③, médiane 9142 contre 8275 ms sur c502 (×1,105) → temps sous charge, non bloquant, porteur charge-rouges au 36 ; ketten ② 5/5 vert.
- 3 rouges, à corriger avant 21:20Z (pas de classement, décision M2) : liens / kanalRepository.zuruecknehmen → instrument ERZEUGEN=1 gate-sweep par t34-a, en commit déclaré (diff = cette porte seule) ; befunde-03 (P067-6) et un-trou ④ (P052-4) → chef-uniques-a (déplacement de ligne ou perte d'appel ; une perte fait sortir le wagon).
- GO prévu vers 21:45–22:00Z.

## 21:00Z
- 35 gelé @3980e182c8. gate-sweep : la bissection montre que le ROT d'ausgabeKlassieren vient de w460 (fusion 2d63f2bc90), à cause de 3 méthodes collées sur repository.js l.2964. M2 a choisi la voie 1 : chef-uniques reformate w460 (formatage seul), puis t34-a fait le pré-vol, le montage et ERZEUGEN=1. wocheArchivieren R1 est accepté (AUS kraftstoff:wochen_archiv). Ensuite kette.sh, puis les lots 01 à 06.
- Attente chef-uniques : w460, befunde-03 (P067-6), un-trou ④ (P052-4). Limite 21:20Z.
- Correctifs d'audit de M1 sur la tête gelée (KRAFTSTOFF-02 @7880ff5030, lohn-03 @c028735aa3) : demandé à M2, ma reco est l'express après le 35.
- 21:03Z, décisions M2 : le 35 reste gelé. L'express de ce soir = 431350 + LN papier phases 1 et 2 (avec ln_art_gewaehlt) + sombre en ligne. Les fautes d'audit vont dans l'express santé de demain (doku01, lohn-03, P090-01, SICHT-01/02, umlauf-natur, KRAFTSTOFF-02 si preuve ou AUS). BTB-01 et SICHT-03 → 36.
- 4e rouge du 35 : wortlaut-532-stammdaten-fiche ⑪ (40001 Stand veraltet, smart_konto_schreiben 420100:127), entré avec P2 SMART 416dae6978 (@2f9a8eeb88). Diagnostic t-urgent avant 21:25Z.
- 21:06Z, décision M2 sur ⑪ : SMART RESTE (pas de revert). Défaut réel mais latent, inatteignable en prod sous AUS (smart_konto_garde lève 42501 avant). ROUGE DÉCLARÉ dans le GO. Porteur M2.smart-ki au 36 (migration neuve 40001 → PT409 + auftragRepository.js:130, numéro donné par A.mig). INTERDIT d'allumer l'interrupteur qui ouvre smart_konto_garde avant ce correctif.
- Rouges bloquants restants : w460/gate-sweep, befunde-03, un-trou ④.
## 21:14Z
- Tête du 35 : 4a331d3bb6 (un-trou ④ monté). w460 reformaté @1c9f9615dc en pré-vol chez t34-a, puis ERZEUGEN + les 8 bancs lauf4 + kette + lecteurs.
- ORDRE du propriétaire : TRAIN 36 CETTE NUIT (refusion 23:45Z, gel 00:15Z, prod avant 02:00Z). L'express santé entre dans le 36. Je garde le 36 : PAS LIBRE après le 35.
- Express après le 35 : 431350 @15fa3ab089. merge-tree sur le 35 → conflit SEULEMENT dans supabase/baseline/manifest-abweichungen.json (vérifié 21:14Z). À résoudre par manifest-union.py, clés de 431350 seulement, avec contrôle avant/après.
## 21:17Z
- Tête du 35 = 027316f11e (w460 reformaté monté). ERZEUGEN → STOP sur 1 rouge hors liste : wocheArchivieren IDEMPOTENCE ROT I1 (sous AUS kraftstoff:wochen_archiv ; son RÜCKWEG est ohne R4). Reco à M2 : rouge déclaré, porteur chef-uniques au 36, interdit d'allumer. J'attends son OK. Fichier gs-final.json gardé par t34-a.
- 36 (M2 21:16Z) : M2.preuves-36 fait les preuves navigateur (oeil-sol-propre, rechte-rt, p030-5, bancs M3) ; je lui donne les têtes de 23:00Z à 00:15Z, et son tableau revient avant 00:50Z.
- FILE 36, audit :
  · M1 : KS-02 @7880ff5030, FZ-01 @616acb2824, lohn-03 @c028735aa3, DOKU-01 @cc8d248b5d, SICHT-03 components @fa1cec8b0a ;
  · M2 : SICHT-01 @876fe5a90c, puis SICHT-03 App.jsx + lohn-02 + W1 vitesse (audit-lib).
  · fautes-app : dumps-raus @8b85577359 seulement.
  · Oubliés du 35 : t03 (ba-01), ba-13 lot B, banc-borne de 418600.
## 21:23Z
- 35 : gate-sweep commité 75ab3cf2d4 (62 → 62, wocheArchivieren IDEMPOTENCE déclaré, AUS kraftstoff:wochen_archiv, porteur chef-uniques au 36). kette.sh STOP : kontrollen.mjs EXIT 1, 2 FAKTEN manquants (kanal.zuruecknehmen, kraftstoff.wocheArchivieren). Demande à chef-uniques sur le bus (…emw3), sur la branche zitate. GO vers 22:00–22:15Z.
- FILE-36, corrections de M2 (21:21Z) :
  · KS-02 → @f23bbaedf1 (AUS kraftstoff:beleg_nur_eigene), remplace 7880ff5030 ;
  · FZ-01 → @42e188edff, remplace 616acb2824 ;
  · ARBEITSUNFALL-01 : @05f3c72e71 + migration 418640 @484f6a3508, remplace t01 @308c57ca17 ;
  · lohn-01 @ac99d8a7d5 (audit1011 ③ 3→4 déclaré) ;
  · LN ba-13 m1/fix-ln-1112 @7f3f73e5f4 (AUS ln.als_erhalten_p062, ln.box_manuell_nur_ln ; JAMAIS les fix-ln0x). Faire le merge-tree contre l'union ln-ordre de M3 : la pile de M3 passe d'abord, ba-13 refusionne dessus ;
  · W9+① @2dae816587, W11 @4c6cf1699f (base 35, 132/134, zone LN) ;
  · smart-ki : un wagon m2/smart-ki-36-1112 (420600 + 420800) ;
  · ETAT-CIBLE par acte de registre, toutes à null : kraftstoff:beleg_nur_eigene, ln.als_erhalten_p062, ln.box_manuell_nur_ln, ma:antraege_per_id, suche:ma_privat_nur_stamm, + les clés de M3.
## 21:45Z
- Tête du 35 = 05903c7a7c : FAKTEN fusionnés 53d25a755d + aval de kette.sh. kette passe à 0 (3797 gestes, 16 jours). befunde-03 11/11. c-eventlog 8/8, n=94, PAS d'acte.
- Jour emprunté DÉCLARÉ (tag 2026-11-30) :
  · kanal.zuruecknehmen ← sœur senden (DREHBUCH-14-TAGE.md:721) ;
  · kraftstoff.wocheArchivieren ← règle sœur DREHBUCH:794 (AUS).
- Rouges neufs face à c502 : SEULEMENT kontrollen.test.js ③ (senden#RÜCKWEG non couvert) et ⑦ (antragLoeschen l.1252 → 1257). Demande à chef-uniques (…tdje) : données de kontrollen.mjs, base 05903c7a7c.
- Lecteurs 01 à 06 en cours (wt-c).
- Déclarés pour le GO : ⑪ SMART (AUS smart.auftragsbuch_server), wocheArchivieren IDEMPOTENCE (AUS kraftstoff:wochen_archiv), c8-kaskade ×1,105, jour emprunté 2026-11-30 (2 portes).
## 22:10Z
- Tête kontrollen de chef-uniques @589fba3dab (29 lignes FAKTEN, données seules), fusionnée en cc162b7bda (poussée) = tête du 35.
- Lecteurs : 2568 fichiers, lots 00 à 06. Lot 00 vert, lot 01 4244 verts / 0 rouge, lot 02 en cours. Entre 02 et 03 : kette.sh sur cc162b7bda + 3 bancs kontrollen.
- Fin des lecteurs estimée 23:05–23:45Z. Choix horaire proposé à M2 (a attendre / b poser après 02 / c 36 en parallèle). Réponse attendue.
## 22:18Z
- TÊTE CANDIDATE GO du 35 = a5949920d9, envoyée à M2 à 22:15Z (contenu complet : FILE VC39, sondes, déclarés 1 à 5, 0 rouge neuf). kette sur cc162b7bda, tout à 0 ; kontrollen.test 10/10.
- Lecteurs : lots 00 à 02 verts (1200/2568). Les lots 03 à 06 tournent sur 05903c7a7c.
- J'attends la décision de M2 : (a) GO après le lot 06, ou (b) pose maintenant, les lecteurs en garde.
## 22:27Z
- DÉCISION DU PROPRIÉTAIRE (22:17Z) : choix (a). Le GO du 35 vient après les 7 lots de lecteurs, tous verts. Tête candidate a5949920d9 + 5 déclarés.
- Lecteurs : lots 00 à 04 faits (1 rouge = ⑪ déclaré). Lots 05 et 06 en cours.
- Le 36 est monté EN PARALLÈLE par une fenêtre neuve, M2.chef-36, base a5949920d9, prod vers 03:00–04:00Z. t34-a reste sur le 35 seul. Mes notes 36 de cette fiche (FILE, corrections, preuves-36) sont à lui transmettre.
- T38 + R16 + 431360 : HORS du 36 (DELETE refusé sur les tables nur anhängen ; à repenser plus tard).
## 22:42Z
- GO 35 envoyé à 22:30Z (bus …u7hr) : a5949920d9. Pose ARRÊTÉE par M2 : la sonde AVANT montre 5 écarts ln_* (ln_neu_zuordnen, ln_pruefen, ln_zeitraum_zuordnen, ln_zuordnung_bestaetigen, ln_zuordnung_manuell), en staging et en prod. Question chez A.mig. Piste donnée : 418550 et 418610 (VC39) redéfinissent ces fonctions.
- 431220 (archivage, en prod depuis 12:58Z) n'a pas de fichier dans le dépôt → M2.chef-36 monte m2/dok-archiv-ohne-warten-1112 @0c43c30ccc au 36.
- EXPRESS = MOI. Simulation par t34-a dans wt-x (rien poussé). Ordre :
  1. revert de e8047d326f (sombre) ;
  2. revert de 2e2d8c18fc + f4769c0969 (LN) ;
  3. phase 2 @361c6f4f88 ;
  4. revert de f02fa3e128 (ln_art_gewaehlt) ;
  5. 431350 + manifest.
  Points ouverts chez M2 : (1) _zweck du manifeste refait par script, à déclarer ; (2) t12 : la garde verlauf:lohn_verdeckt manque dans ETAT-CIBLE ; (3) wortlaut-459 encore rouge (<select> natif dans LnManagementView.jsx), il faut une tête LN.
## 22:48Z
- ★ TRAIN 35 EN PROD à 22:44Z (a5949920d9 ; 39 migrations, staging puis prod ; sondes conformes, les 5 ln_* greffées). ★
- EXPRESS = 431350 SEUL (décision M2 22:47Z). Ce qui est autorisé : le _zweck du manifeste refait par script (déclaré) et l'acte ETAT-CIBLE verlauf:lohn_verdeckt (null/null). t34-a monte a/express-431350-1112 sur a5949920d9. Le GO avec hash part quand t12 6/6, verlauf, m02 et c-eventlog sont verts. M2 pose avec la sonde -94 d'A.mig.
- LN papier, sombre et ln_art_gewaehlt → 36 (M2.chef-36), porteur M2.smart-ki. Rouges : wortlaut-459 (<select> natif dans LnManagementView.jsx) et charte4b (jeton d'impression undefined, dunkel.js). wt-x de t34-a = trace (d5cd035ca2).
## 23:31Z — FIN
- 35 EN PROD à 22:44Z (a5949920d9).
- Express 431350 @2b993af9b4 : GO donné à 23:13Z. M2 ne le pose pas seul, il entre au 36 (M2.chef-36). Interrupteur verlauf:lohn_verdeckt interdit avant la v2 431410.
- LN papier + sombre + ln_art_gewaehlt → 36 (M2.smart-ki). Les rouges et leur cause sont dans l'INFO de fin du bus.
- A.chef-train LIBRE. Archivage par M2 après mon accusé.
