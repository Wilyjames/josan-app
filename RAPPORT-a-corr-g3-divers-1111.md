# RAPPORT a/corr-g3-divers-1111 — poste M1.r25 (SAUVEGARDE §8, 11.11.2026 09:02Z)

## POINT D'ARRÊT (M1.r25, 09:02Z) — arrêt ordonné par M1.chef-revues (relève §8)
Tout ce qui est commité est vert. Rien en cours dans l'arbre de travail.
- FAIT dans cette session : bancs des 5 commits WIP rejoués (verts, voir BANCS) ; **P034-02 corrigée** (ce commit).
- RESTE, dans cet ordre :
  1. **Migration 20261111307100 (P004-02)** : NON ÉCRITE, rien de commencé. Fonction serveur material_uebergabe_beantworten derrière
     interrupteur AUS ; la porte refait elle-même le calcul de material/repository.js uebergabeBeantworten (~l.1228-1380 : Teilannahme,
     retour « strittig », audit) sous verrou de ligne ; ne pas accepter de mouvements calculés par le client ; repli client 42883/PGRST202.
     Fichier NEUF supabase/migrations/20261111307100_….sql + ligne « ausstehend » au manifeste + runbook docs/schalter/.
  2. **Décision n° 15 (anforderungen D2)** : NON ÉCRITE. Spécification : origin/a/rev-anforderungen-1111:src/modules/anforderungen/ENTSCHEIDUNGEN-1111.md §3.
     Proposition envoyée à M1.c-kraft (bus 20261111T034909Z-M1_r25-M1_c-kraft-f2mi, copie chef) : l'écrire dans kraftstoff/hooks.js l.66-70
     (geste belegEinreichen du hook, par où passent MeineAnfragen et maB3/TankMa) + une fonction pure en fin de kraftstoff/logic.js —
     deux fichiers déjà modifiés par cette branche, repository.js intouché. AUCUNE réponse reçue ; rien écrit dans kraftstoff.
     Après un dépôt réussi (pas « schon »), best-effort : team_fuer_dich_lesen().offen, typ « tankbeleg_anfordern », Frist la plus ancienne,
     anforderungenRepository.antworten(id, { beleg: transaktionId }) ; interrupteur app_config read_from AUS + runbook. Part LN → M1.r26.
  3. Banc P034-01 à reprendre (origin/a/parcours-034-1111 p034-01-teamleiter-gesten-browser.rouge.test.js) : la fiche est couverte depuis 8b4641766c.
- TRANSFÉRÉES (ne pas les prendre ici) : **P035-2** → A.u-styles (RENDU « FAUTE » envoyé, bus 20261111T034917Z-M1_r25-A_u-styles-8jhb :
  src/styles/ a un propriétaire, AGENTS §4 ; banc rouge rejoué sur cette branche : 2 rouges + 1 témoin) ; P033-F3..F6 → M1.c-kraft (transfert de M1.r15b).
- FAUTES / SIGNAUX REÇUS sur le bus, non soldés : M2 (v01) P004-01 part serveur d0d5d7d277 hors du hash vert 17aab2113b, P004-02 ouverte ;
  M2.v13 : P064-01..08 seulement dans la tête WIP 9c11f1a1a, hors wagon. Réponse aux deux : ces commits sont rejoués verts ici (BANCS), la
  tête de ce commit est fondable ; 307000 reste « ausstehend », posée nulle part.
- HORS P034-02, vu et non fait : verlustBuchen (repository.js ~l.2482) et defektErledigenRoh (~l.3006) acceptent encore une demi-pièce ;
  Transfer et Ausgabe artikelweise (MaterialVerfolgung, MaterialBaustellen) ne préviennent pas avant le clic (la porte refuse avec le mot) ;
  recommandation P034-02 pour App.jsx:11030 (Menge du Kasten) à envoyer à A (non envoyée).

## P034-02 (MAJEUR, stock faux) — CORRIGÉE dans ce commit
- Avant : Ausgabe « 5,5 » Stk, Rückgabe directe « 0,5 », Transfer « 1,5 » acceptés et écrits (banc repris : 3 rouges + 1 témoin ; 6 rouges avec mes 3 cas).
- Après : juge pur `mengeGanzFehler(einheit, menge)` (material/logic.js l.148 ; Stück, Paar, Satz, Set ; phrase de P004-01 « Stückzahl muss eine
  ganze Zahl sein ») ; appelé par bewegungBuchen (Ausgabe), rueckgabeFehler (le juge commun écran + porte, n394) et transferBuchen ;
  MaterialAktionSheet le dit avant le clic. Aucune ligne ajoutée (lignes citées par les registres inchangées).
- Tranché : (a) un article SANS unité n'est pas jugé — le banc existant n394 ③ l'exige et tout article créé par l'app porte une unité ;
  aucun banc existant réécrit. (b) le RESTE d'une demi-pièce sortie avant la règle se rend / se transfère encore, en une fois et en entier
  (sinon 0,5 resterait « offen » pour toujours et ne se corrigerait que par SQL — interdit).
- Banc : src/__tests__/corr-g3-divers-1111/p034-02-stueck-ganz.test.js (7 tests) : rouge avant (6), 0 après.

## BANCS JOUÉS DANS CETTE SESSION (codes nus)
- src/__tests__/corr-g3-divers-1111 à ab3622c046 (39 fichiers, 132 tests, dont pglite p004-01 et les bancs navigateur p064/p094) : 0.
- src/modules/material à ab3622c046 (132 fichiers, 1482 tests) : 0.
- Après P034-02 : src/modules/material + 146 lecteurs hors module + src/__tests__/corr-g3-divers-1111 (301 fichiers, 4192 tests) : 0.
- eslint sur les 4 fichiers touchés : 0 erreur. npm run build : NON rejoué. kraftstoff : NON rejoué (rien touché).
- Commits déjà poussés portant une ligne Co-Authored-By : 27 (tous d'avant cette session, origin/coord/train-ecrans-5..ab3622c046) ; laissés (ni réécriture ni force-push). Les commits de cette session n'en portent pas.
- WAGON à 74df546614 : 4 derrière / 28 devant origin/coord/train-ecrans-5 @ac82d59cc9 ; git merge-tree --write-tree : UN conflit, supabase/baseline/manifest-abweichungen.json (ligne « ausstehend » de 307000) ; le reste propre.

---
# (rapport de passation précédent, 01:26Z — inchangé ci-dessous)

## OÙ JE M'ARRÊTE
Tout ce qui est commité est vert. Rien en cours dans l'arbre de travail. Dernière chose finie : parcours 064 (P064-01..08).

## PROCHAINE ÉTAPE (dans cet ordre)
1. P034-02 MAJEUR (non commencé) : étendre la règle « une pièce est entière » de 513d498907 à l'Ausgabe et au Transfer —
   material/repository.js:930 (bewegungBuchen), :1624 (transferBuchen), logic.js:1328 (rueckgabeFehler), MaterialAktionSheet.jsx:67.
   Bancs : origin/a/parcours-034-1111:src/__tests__/parcours-034-1111/.
2. P034-01 : vérifier que la fiche MaterialAktionSheet est couverte — elle l'est depuis 8b4641766c (prop darfSchreiben : sortie et retour
   inertes avec le motif « Kein Schreibrecht „Material“ ») ; reprendre seulement le banc.
3. Migration 20261111307100 (P004-02) : fonction serveur material_uebergabe_beantworten derrière interrupteur AUS. NON ÉCRITE.
   Voie juste : la porte refait elle-même le calcul de repository.js:1228-1380 (Teilannahme, retour « strittig », audit) sous verrou de
   ligne, ou valide chaque écriture venue de l'appareil ; ne pas accepter de mouvements calculés par le client. Client : repli 42883/PGRST202.
4. Restent non commencés : P035-2 (src/styles/refonte/kommunikation.js:220-221), P053-1/2/4, P033-F3..F6, F22b, décision n° 15
   (fermeture auto de l'Anforderung après Tankbeleg, interrupteur AUS, kraftstoff/repository.js belegEinreichen ~l.702).
5. Sans banc, non faites : P094-06 (BaustellenQr.jsx:145, MaterialMaBereich.jsx:259 → ZahlFeld), P063-F5.

## FINI (hash par faute)
- Mission : 1 `065b8dee1a` · 2 `43c485e9bf` · 5+6 `faebad0f6e` (générateur scripts/maquette/palette-zu-modul.cjs + coque régénérée) · 7 `c668a9f37f` · 8 `0a708b8559`.
- P014-1..4 `b40b304cdf` · P013-F1 `835175f05f` · F2+F5 `ed856919e9` · F3 `6a9fb2cac8` · F4 `289727e3c6` · P003-F1+F4 `eba11a8fd1`.
- P004-01 client `513d498907` + `0a708b8559`, serveur `d0d5d7d277` · P004-03/06 (ma part) `0a708b8559`.
- P073-F2 `bbe6d46ee8` · P073-F1+F3 `105160ba19` (F4 déjà couverte par ed856919e9) · P074-F1+F2 `8b4641766c`.
- P083-F3 `7b7b05a9cf` · P093-F3..F5 `d6eca8d63f` · P084-02+03 `4d4244fece` · P084-04 `f6548e101f`.
- P063-F1 `c27a8186c5` · F2 `a9d35c9139` · F4 (+ banc F3) `17aab2113b` · P094-03+05 `db65b1d470` · P094-04 `b4ce052e16`.
- P064-01..08 : commit WIP `9c11f1a1a0` (un seul commit, faute de temps).

## MIGRATIONS (aucune posée nulle part)
- 20261111307000_material_rueckgabe_stueck_ganz.sql : la porte material_rueckgabe_einreichen refuse une demi-pièce (Stück).
  Copie mot pour mot de 20261031151300 + une garde. Interrupteur app_config.read_from["material_stueck_ganz"] = "an" (AUS par défaut).
  Bascule : update public.app_config set value = coalesce(value,'{}'::jsonb) || '{"material_stueck_ganz":"an"}'::jsonb where key='read_from';
  Retour : update public.app_config set value = value - 'material_stueck_ganz' where key='read_from';
  Runbook docs/schalter/material-stueck-ganz.md. Inscrite « ausstehend » au manifeste (vergleich : 0 écart).
- 20261111307100 : libre, non écrite (voir prochaine étape 3).

## REFUSÉES / HORS PÉRIMÈTRE
- 3 et 4 (clés i18n) : src/i18n.js n'a plus de dictionnaires (tt = identité, commit bbff0284e4). Singulier ln à corriger chez la fenêtre ln :
  LnKopf.jsx l.28 `tt((boxBilanz.ohneLn || ohneLn) === 1 ? "Baustelle ohne LN bearbeiten" : "Baustellen ohne LN bearbeiten")`, l.37 `tt(ohneLn === 1 ? "Schicht ohne LN" : "Schichten ohne LN")`.
- 9 : le libellé passe déjà par tt("NOCH BEI MIR").
- Tout src/styles.js (n° 10, n° 11, P005-06, P092-4, P065-G4) : repris par a/fix-styles-1111 ; RIEN de commité chez moi dans ce fichier.
- F22b (fichier seulement sur a/rev-audit-1111), P084-05 (src/lib/verlauf.js), P004-02 côté src/lib/storage.js.
- Décisions du propriétaire, décrites seulement : X3 (antraege/logic.js:925 checkinTagFehler), H1 (styles/tokens.js:27 avatars du Plan).
- P073-F1 : le masquage des montants dérivés au QM (interrupteur AUS) n'est pas fait.

## BANCS EXISTANTS RÉÉCRITS AUSSI STRICTS (à valider)
material/__tests__/agenten-material-stille-entscheidungen.test.js:171 (A13) · __tests__/bugs947/l07/L07-RELAIS-du-droit.test.js · banc repris p073-4.

## BANCS JOUÉS (--maxWorkers=4, codes nus)
- src/__tests__/corr-g3-divers-1111 (avant 064 : 35 fichiers, 119 tests) : 0 ; p064-* (13 tests) : 0.
- material/__tests__ + 121 lecteurs, état final (246 fichiers, 3583 tests) : 0.
- kraftstoff/__tests__ + lecteurs, après P063 (208 fichiers, 2573 tests) : 0.
- pglite : m02-manifest-rekonstruktion + 4 bancs k1 de la fonction (63 tests) : 0 ; db-manifest vergleich : 0 écart.
- lecteurs de ma-app.js (49 fichiers) : 0 ; ma-design + maDesign2 + design.* (122 fichiers) : 0.
- npm run build : joué une seule fois, tôt (133 fichiers, limite 140) ; pas rejoué depuis.
- eslint : 2 erreurs déjà là avant moi, laissées (LeitstandBelege.jsx:239 react-hooks/refs ; MaterialLageVerbrauch.jsx:485 react-refresh).

## INVARIANTS
src/legacy/App.jsx 22520 · src/styles.js 21440 · src/lib/roles.js 1901 — intouchés (git diff --numstat vide).
Écart : un git stash parti par erreur, suivi aussitôt d'un pop ; rien perdu.
