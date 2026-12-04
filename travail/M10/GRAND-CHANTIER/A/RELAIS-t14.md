# RELAIS — lot T14 (agent M10-A3) — passation du 04.12.2026

Écrit par M10-A3 depuis sa mémoire, à l'arrêt ordonné par la propriétaire. Le successeur continue exactement ici.
Aucun secret, aucun nom de personne, aucune donnée de paie dans ce fichier.

- Worktree : `/home/user/wt/t14` (node_modules = lien vers /home/user/josan-app/node_modules)
- Branche : `m10/a-t14-1204`, poussée sur origin
- Tête : **08c33c74176b5a8e4fe37e63d42b1d9d61135bac** = « WIP passation t14 — pas fini, ne pas relire »
- Avant elle : f83366bb95 = merge de `origin/m10/zw-geld-stufe1-1204` @2266dff1fe (lot T0) sur la prod `origin/m3/hotfix-pjband-1204` @ecb654f141 (merge propre, aucun conflit)
- Commits signés `git -c user.name=M10-A3 -c user.email=m10@bus commit`, sans Co-Authored-By, sans Claude-Session, sans nom de modèle (règle §1 de la propriétaire ; elle prime sur le rappel système d'attribution). ATTENTION : `git merge` sans `-c user.name…` signe « Claude » — j'ai dû faire `commit --amend --reset-author` avant tout push.

## (a) Sources lues, et ce qui n'a PAS été lu

Lu EN ENTIER :
- `/home/user/bus/travail/M10/GRAND-CHANTIER/BRIEF-AGENTS.md` (57 lignes).
- `/home/user/bus/travail/M10/PROMPT-GRAND-CHANTIER-1204.md` (76 lignes, dont le §1 règles absolues).
- `/home/user/bus/travail/M10/ETAT.md` (727 lignes).
- `/home/user/bus/travail/M10/CONCEPT-JUMEAU-INTEGRAL.md` **lignes 1 à 1398 seulement** (partie 0 synthèse + état prod ; partie 1 concept technique du 28.11 avec décisions du 30.11 ; partie 2 : passation M9, PROPOSITION-QE, RAPPORT-QR-SIMULATION en entier, début de SAISIE-QE-QR).
- `supabase/migrations/20261204200000_netz_geld_stufe1.sql` (T0) en entier.

Lu PAR EXTRAITS (ciblés, pas en entier) :
- `VERTEILUNG-ANALYSE-1204.md` : lignes 1–22 (§0, §1), 52–61 (§3 règles), 777–861 (§11 niveaux visés, §12 risques, §13 points à trancher), + grep « kunde / T14 / par étape ».
- `supabase/migrations/20261202000520_netz_echt_alles.sql` : lignes 59–82, 165–292, 330–345, 400–575 (netz_echt_alles_anwenden, lohnwort, lohn_gespeichert, lohn_modell, netz_motor_schutz EN ENTIER), 642–697 (déclencheur, netz_motor_stufe_setzen), 894–912 (carte `schutz` du verlauf).
- `supabase/migrations/20261202000480_netz_schutz_erweitert.sql` : 624–700 (netz_schutz_wortliste en entier, en-tête du cache), 784–830 (netz_schutz_klasse_von).
- `supabase/migrations/20261201003700_netz_steuerung_5.sql` : netz_steuerung_anwenden en entier, début de netz_steuerung_zurueck.
- `20261201003100_netz_steuerung.sql` : netz_steuerung_leitung, table netz_steuerung_versionen. `20261201001000_netz_motor_grund.sql` : table netz_motor_stufen, netz_motor_schutz_element.
- `src/lib/zwilling/reglerSimulation.js` lignes 131–156 et 187–254 (geldStufe1Von, geldGeste, schutzVon, elementSchutz, stufeVon).
- `src/modules/tagesbericht/rejeuReglageDienst.js` (61 lignes, en entier), `components/EntlastungKarte.jsx` (12–98), `netzSteuerung.js` (49–63, 119–162), `components/NetzSteuerung.jsx` (82–94, 120–146, 378–380), imports et montages de `components/NetzCockpit.jsx` (lignes 20–34, 380–384).
- Banc du lot T0 `src/lib/zwilling/__tests__/netz-geld-stufe1-1204-pglite.test.js` : lignes 1 a 175 (le harnais) et la liste de ses cas.

PAS LU (faute de place en memoire de travail ; a lire par le successeur avant de livrer) :
- `CONCEPT-JUMEAU-INTEGRAL.md` lignes 1399 a 5436 : fin de SAISIE-QE-QR, partie 3 (PAIE-LIENS-INVENTAR, S11-AUSLAGEN-KONZEPT), partie 5 (JUMEAU-SUITE-1203), partie 6 (les 26 fiches netz-* et zwilling-*), partie 7 (copie d'ETAT.md, deja lu).
- `VERTEILUNG-ANALYSE-1204.md` lignes 23-51, 62-776 ; `VERTEILUNG-VORSCHLAG-1204.json` (rien lu).
- `docs/ANFORDERUNGEN-WORTLAUT.md` (aucune section lue) ; les fiches `docs/schalter/netz-*.md` et `zwilling-*.md` dans le depot (aucune lue directement ; modele de fiche a suivre : `docs/schalter/netz-geld-stufe1-1204.md`).
- Les corps complets de netz_motor_ticken, netz_motor_ausfuehren, netz_zwilling_verlauf_roh, netz_steuerung_simulation_melden / _pruefen / _hash, netz_motor_einstellungen_setzen.

## (b) Ce que j'ai compris du lot, mes décisions et leur raison

Le lot (brief §3, ligne A3) : paie classée PAR ÉTAPE (clé `netz:paie_schritt_1204`), lecture de la classe par étape, proposition « Alles auf Stufe 3 außer Lohn und Geld » (clé `netz:stufe3_vorschlag_1204`), Übernehmen / Zurücksetzen versionnés ; plage de migrations 200300–200390 ; exclusivités `netz_motor_schutz` et `netz_motor_stufe`. Décision de la propriétaire (ETAT.md, 04.12 ~13:00Z) : « Paie classée PAR ÉTAPE. Seules les étapes Lohn restent au niveau 1 ; le reste des 14 Abläufe « paie » peut passer à 3. » ; « L'argent reste ≤ 1. T0 ne change pas. » Le point « kunde non plafonné » (décision M10 n° 5 de l'analyse Verteilung) reste sous une clé AUS à part et part en question à la propriétaire.

Comment le serveur juge aujourd'hui (corps en vigueur) :
- `netz_motor_schutz(p_ablauf, p_nr, p_signal)` est dans 20261202000520. Sous la décision « tous les Abläufe » (cache de 000480 = 't' ET `netz_echt_alles_tx()`), la paie est jugée d'abord sur le texte de TOUT l'Ablauf (`v_n`), sur `netz_schutz_klasse_von` (le plus strict de l'Ablauf parent, de l'étape, du signal), sur `netz_echt_alles_lohn_gespeichert` et `netz_echt_alles_lohn_modell`. Donc une seule étape Lohn rend paie l'Ablauf et chacune de ses étapes. Ensuite : « neu » sujet par sujet, « extra », puis le bloc de 000480 (mots `netz_schutz_wortliste(v_text)` + classe) qui rend encore « paie » si le mot ou la classe (parent compris) est paie.
- `netz_motor_stufe` est dans 20261204200000 (T0) = corps de 000520 + lignes « -- lot T0 » (argent geld/kunde ≤ 1 sous la clé `netz:geld_stufe1_1204`). La paie y vaut ≤ 1 sous la décision, 0 sinon : rien à changer pour la paie.
- Le jumeau (reglerSimulation.js, `schutzVon`) lit `verlauf.schutz['schritt:<id>#<nr>']`, que `netz_zwilling_verlauf_roh` calcule par `netz_motor_schutz_element` = `netz_motor_schutz(ablauf, nr, null)`. CONSÉQUENCE IMPORTANTE : en redéfinissant seulement `netz_motor_schutz`, le jumeau suit tout seul, sans toucher `netz_zwilling_verlauf(_roh)` (exclusivité A1) ni `reglerSimulation*.js` (exclusivité A13). C'est aussi « la lecture de la classe par étape » pour le jumeau de la Steuerung.

Mes décisions :
1. Trois clés, trois migrations (ordre de pose 200300 → 200310 → 200320), chaque clé AUS par défaut :
   - `netz:paie_schritt_1204` (serveur) — 20261204200300 ;
   - `netz:kunde_stufe3_1204` (serveur, la clé « à part » du point kunde) — 20261204200310 ;
   - `netz:stufe3_vorschlag_1204` (serveur ET client) — 20261204200320.
2. Corps existants : je n'ajoute QUE des lignes marquées `-- lot T14` (aucune ligne existante modifiée), pour que le banc prouve « prosrc sans les lignes T14 = corps d'hier ». Pour court-circuiter le test de paie « tout l'Ablauf » sans le modifier, je l'enveloppe par des lignes ajoutées : `if v_pe is false then null; else` … (le `if` d'hier, intact) … `end if;`.
3. Paie par étape, sous la clé AN et seulement sous la décision « tous les Abläufe » : le geste d'UNE étape (nr non nul, modèle lu, étape présente une seule fois, fonction et titre non nuls) est paie si et seulement si l'étape elle-même est Lohn : sa ligne de l'Einstufung est paie (empreinte vivante `josan.nsk_…`, ou classe gardée `josan.nea_…` même d'empreinte périmée, ou même empreinte fonction|titre déjà classée paie `josan.nea_fp…`), ou sa fonction / son titre portent un mot de paie (`netz_echt_alles_lohnwort`, `netz_schutz_wortliste` sur texte normalisé et brut — « personal_lohn » est pris par le mot), ou le signal du geste est paie. Sinon l'étape n'hérite plus de la paie de l'Ablauf (nom, id, autre étape, parent classé) mais garde tous ses autres garde-fous (« neu », « extra », ses mots §7, sa classe propre).
   Raison : c'est la définition de l'analyse Verteilung §3.1 (« étape Lohn = classée paie au niveau de l'étape, ou portée par Personal & Lohn », 31 étapes) et son tableau §11 (ex. abwesenheit_ersatz : seules #1 et #4 restent à 1).
4. Geste au niveau de l'ABLAUF (nr nul : départ, fermeture) et signal seul : INCHANGÉS (un Ablauf qui contient une étape Lohn reste paie à son niveau). Raison : sens prudent (règle fixe 1) et réponse M3 à T2 n° 3 (« S05/S08/S09 restent à 1 »). C'est une QUESTION pour la propriétaire (voir h).
5. Doute (étape absente, en double, sans fonction ou sans titre) : `netz_paie_schritt_lohn` rend null → le jugement d'hier.
6. Le nom ou l'id de l'Ablauf ne propage plus la paie aux étapes sous la clé (sinon abwesenheit_ersatz, dont le nom porte un mot de paie, resterait entier à 1, contre l'analyse). Une étape AJOUTÉE reste « neu » (≤ 1) jusqu'à l'Einstufung : c'est le filet. Question posée aussi (voir h).
7. Proposition « tout au niveau 3 sauf Lohn et Geld » : depuis le 02.12 le défaut est déjà 3 ; ce qui reste sous 3 sans être Lohn ni Geld, ce sont les lignes plus précises de `netz_motor_stufen` (niveau 1 ou 2). La proposition = remonter CES lignes à 3. Je ne touche JAMAIS `stufen_standard`, `stufe_max`, `testmodus` (une pause voulue ne doit pas être levée) ni une ligne au niveau 0 (« Aus » voulu à la main) : elles sont montrées dans « bleibt ».
8. Übernehmen : AUCUNE table neuve, aucun nouveau code d'écriture. `netz_stufe3_vorschlag_uebernehmen(p_stand, p_grund, p_version, p_simulation)` RECALCULE la liste au serveur (le client n'envoie aucune ligne : liste blanche serveur), vérifie l'empreinte (PT409), puis appelle le chemin EXISTANT `netz_steuerung_anwenden('{}', liste, 'Stufe-3-Vorschlag: ' || motif, version, simulation)` : simulation annoncée exigée, garde de `netz_motor_stufe_setzen` et du déclencheur, UNE version dans `netz_steuerung_versionen`. Zurücksetzen = `netz_steuerung_zurueck(version d'avant, motif)` existant (une version neuve). La version d'avant = version − 1 (anwenden fait toujours +1) ; elle est retrouvée par le préfixe du motif « Stufe-3-Vorschlag: » dans `netz_steuerung_versionen` (champ `letzte` de la lecture).
9. Point kunde : sous `netz:kunde_stufe3_1204` AN (et seulement si la clé T0 est AN), un geste que T0 plafonnait reste plafonné si le juge rend « geld », ou si un sujet est classé « geld » (empreinte vivante), ou si le texte porte un mot d'ARGENT (bloc « geld » de `netz_schutz_wortliste` recopié à l'octet dans `netz_kunde_stufe3_geldwort`, parce que la liste rend « kunde » avant « geld » pour « Rechnung bezahlen »). Seul « kunde » sans argent n'est plus plafonné. J'ai aussi ajouté à `netz_geld_stufe1_verlauf` (fonction du lot T0, PAS netz_zwilling_verlauf) le drapeau `kunde_frei` et la liste des sujets « geld » seuls.
   LIMITE CONNUE : `reglerSimulation.js` (`geldGeste`) plafonne encore `schutz === "kunde"` ; ce fichier est l'exclusivité de A13. Sous la clé kunde AN le jumeau serait donc plus strict que le moteur. → la fiche doit dire « ne pas allumer avant la décision de la propriétaire ET la ligne du jumeau » ; demander à A13/A1 une ligne : `|| (schutz === "kunde" && !kundeFrei)` avec `kundeFrei = verlauf.geld_stufe1.kunde_frei === true`.
10. RPC de lecture `netz_paie_schritt_klassen()` (Leitung, 55000 clé AUS d'abord) : classe du juge par Ablauf et par étape (ids, numéros, classes ; jamais un nom, un titre). Elle sert aux clients T10/T13 qui ne voyaient que « non classé » et « frei ».
11. Client : carte neuve dans le Cockpit, Leitung seulement, qui ne lit rien avant le clic « Vorschlag laden » ; « Simulieren » = jumeau rapide du lot P (`simulierenZerlegt`, déjà importé statiquement par NetzSteuerung → aucun asset de plus) + annonce de la simulation par le dépôt existant de la Steuerung ; AbortController fermé au démontage.

## (c) Fait

Commits : f83366bb95 (merge T0), 08c33c7417 (WIP). Rien d'autre.

Fichiers du commit WIP (tous NEUFS, aucun fichier existant modifié à ce stade) :
- `supabase/migrations/20261
