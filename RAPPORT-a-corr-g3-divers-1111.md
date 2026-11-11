# RAPPORT a/corr-g3-divers-1111 — passation (arrêt ordonné, 11.11.2026 ~01:26Z)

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
