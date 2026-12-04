# RELAIS — lot C5 « fiche-integration » (équipe C, Offenbach) — écrit par M10-C5 à l'arrêt, 04.12 ~13:10Z

Branche : `m10/c-integration-1204` — worktree `/home/user/wt/c-integration` (lien `node_modules` posé).
Tête à l'arrêt : **ecb654f1413cbe8c9975233f12b3ac7292c65509** = la base prod, **aucun commit de moi dessus**.
Il n'y a PAS de commit WIP : le worktree est propre (`git status --short` vide), je n'ai modifié aucun fichier du dépôt. La branche a quand même été poussée (`git push -u origin m10/c-integration-1204`, 1er essai réussi) : elle existe sur le distant à ecb654f141.
Tout ce que j'ai produit est hors dépôt : `/home/user/rapports/C/FICHE-PROPRIETAIRE.md` (finie, voir (c)) et ce fichier.
`/home/user/rapports/C/integration.md` (mon rapport final) n'existe PAS encore. `/home/user/rapports/C/DEFAUTS.md` n'existait pas encore à 13:09Z.

---

## (a) Sources lues, avec les lignes, et ce que je n'ai PAS lu

Lues EN ENTIER :
- `/home/user/bus/travail/M10/GRAND-CHANTIER/BRIEF-AGENTS.md` (57 lignes).
- `/home/user/bus/travail/M10/PROMPT-GRAND-CHANTIER-1204.md` (76 lignes ; §1 = règles absolues).
- `/home/user/bus/travail/M10/ETAT.md` (lignes 1 à 727, en deux tranches 1–353 et 354–727).
- `/home/user/bus/travail/M3/OFFENBACH-LN-MAIL-1203.md` (137 lignes, compléments 1 à 12 de la propriétaire compris).
- `/home/user/bus/travail/M3/NACHTRAG-MODELL-1203.md` (541 lignes, dont §7 décisions D1–D17).
- `/home/user/bus/travail/M11/PRUEFUNG-nachtrag-modell-1203.md` (11 lignes).
- `/home/user/bus/travail/M3/DESIGN-PROJEKTE-LN-1204.md` (58 lignes).
- `docs/NACHTRAG-TRACKER-SPEC.md` (869 lignes, tranches 1–535 et 536–869). ATTENTION : ce fichier n'existe PAS dans `/home/user/josan-app` (autre branche) ; il est dans le worktree, sur la base prod.
- Fiches `docs/schalter/` (dans le worktree) : `ln-projekt-buero-1203.md` (120), `ln-mail-ms-1203.md` (84), `ln-mail-einrichtung-1204.md` (36), `einladung-ms-1203.md` (36), `projekte-nachtrag-modell-1203.md` (18), `projekte-nachtrag-motiv-server-1203.md` (31), `plan-sakra-gsmr-auto-1203.md` (54), `projekte-nachtrag-tracker.md` (162).

Lues EN PARTIE :
- `/home/user/bus/travail/M6/NUIT-1121/CMP-PAIE-1122.md` (1327 lignes) : lignes 1164 à 1327 seulement (du 03.12 19:29Z à la fin = état prod). Rien avant la ligne 1164.
- `docs/ANFORDERUNGEN-WORTLAUT.md` (9639 lignes, 882 Ko) : grep `offenbach|infrago|of-[123]|ln-versand|nachtrag-modell|bestell|ansprechpartner|standardnachricht|testmail|F/K/L/M|mühlberg|kaiserlei`, puis lecture des passages : 70–74 (Ansprechpartner : nom + téléphone + mail pour le LN-Bearbeiter), 1539–1550 (clause 107 : A-Nummer et Projekt-Nr. dans le Kasten), 5451–5460 (233 GSM-R), 5520–5530 (238, coupé à ⑤), 5801–5810 (257 type de LN selon le Kunde), 5878–5900 (263 LN digital), 6818–6860 (313, 314), 7224–7292 (337 suite, 338, 339), 9089–9092 (511, début seulement), 9140–9150 (milieu de la clause sur « Bauüberwacher unterschreiben lassen », nom prérempli depuis l'Ansprechpartner).
  NON lus parmi les lignes trouvées par le grep : 128–145 (hors sujet : Bestellung PSA, appels), 5100, 5217–5235, 5393–5425, 5557, 7804, 7901–7906, 8494, 9204, 9243, 9249, 9617–9625. Le reste du fichier : pas lu.

PAS lus du tout :
- `docs/schalter/ln-struktur-1203.md` (78 lignes) et les autres fiches `projekte-nachtrag-*` (glocken-1121, g24-1122, autor-glocke-1130), `nummern-server.md`.
- `travail/M10/CONCEPT-JUMEAU-INTEGRAL.md` (équipe A, pas mon lot).
- Code lu en entier : `src/modules/projekte/lnVersand/LnVersandSchirm.jsx`, `lnVersandEinstieg.js`, `lnVersandDaten.js` ; `src/modules/projekte/components/ProjektLnModus.jsx`, `TrackerParameter.jsx` ; `src/modules/ln/projektBuero.js` (jusqu'à `lnSchichtAus`). Lus par extraits : `NachtragModellPanel.jsx` (l. 40–70, 186–200, 284–294), `LvLosePanel.jsx` (l. 225–266), `lnMailRegeln.js` (exports + `planNormal` l. 108–128), `projekte/logic.js` (l. 60–100 : `gehoertZuProjekt`), `ln/management.js` (l. 60–100 : `parseAnsprechpartner`), `ln/lnNummerBruecke.js` (l. 28–46), `SchichtDetail.jsx` (l. 138–146, 338–352), `pjBereiche.js`.
- Code NON lu (seulement des grep) : `supabase/functions/ln-mail/kern.js` et `index.ts`, toutes les migrations (`20261203000700`, `001200`, `001300`, `004200`, `004300`, `20261204000100`, `001200`, `300000`), `nachtragModell.js`, `nachtragModellSchirm.js`, `lib/lnwInfragoBuero.js`, `lib/dokument/planFolger.js`, `lib/dokument/ablage.js`, `ln/components/LnwTab.jsx`, `ln/lnNummer*.js`, `src/legacy/App.jsx` (interdit ; 3 grep de libellés seulement).
- Le script `scripts/daten/offenbach-projekte-anlegen.mjs` (branche `m3/offenbach-daten-1204` @0b7089bbd9) : lu par grep + lignes 100–120 (forme de l'entrée d'un projet).

## (b) Ce que j'ai compris du lot, mes décisions et leur raison

Le lot C5 a trois parties (ligne C5 du brief §4 + message de lancement) :
1. La fiche française pour la propriétaire « ce que tu dois saisir » avant le 14.12, écran par écran, champ par champ, avec les libellés du code ; valeur inconnue = vide + question.
2. Je suis le SEUL de l'équipe C à corriger du code applicatif : je prends les défauts que C1–C4 ajoutent en fin de `/home/user/rapports/C/DEFAUTS.md` (à relire à intervalles) et leurs branches `m10/c-*` sur le distant ; un défaut par commit, banc rouge avant et vert après, sous clé AUS (clé neuve dans un FICHIER NEUF + fiche `docs/schalter/<clé>.md`) si le comportement est neuf ; aucune retouche de présentation dans les fichiers de M9/M11/M12/M13 ; une correction de fond chez eux est minimale, nommée dans le rapport avec le poste, et vérifiée par `git merge-tree` contre leurs branches.
3. Livrer la branche d'intégration de l'équipe sur la prod (`m10/c-integration-1204` = base + merges des 4 branches de bancs + mes correctifs), et la liste consolidée « manque / casse / corrigé / reste pour M3 ». Rapport final dans `/home/user/rapports/C/integration.md` ET en réponse finale.

État prod compris (CMP-PAIE l. 1196–1327) : base prod = `m3/hotfix-pjband-1204` @ecb654f141. Clés AN en prod : `ln:projekt_buero_1203`, `projekte:nachtrag_modell_1203`, `plan:sakra_gsmr_auto_1203`, `projekte:nachtrag_motiv_server_1203` (05:32–05:38Z), `ln:mail_ms_1203` et `auth:einladung_ms_1203` (06:15Z, edges ln-mail et admin-accounts déployées, redéploiement ln-mail 07:10Z). Les 4 projets Offenbach créés en prod 11:35:51Z par le script de M3, avec : titre sans UPVA, Kunde « Infrago », pnr, `ln_modus: "infrago_buero"`, zeitraum 2026-12-01 → 2027-12-31, `vertrag` (en-tête du contrat) rempli, 1 Los (`id los_<pnr>`, `kurz` « Los 010 »…« Los 013 », 17 positions, `bestellNr` vide sauf Marktplatz). Laissés vides par M3 : budget DB par Los, Bestell-Nr 010–012, lettre LN, case nachtragModell, A-Nummern (`anrs: []`), SAP, Ansprechpartner. Aucun Absender n'est encore enregistré (CMP-PAIE l. 1240 : « tant qu'aucun einladung_absender n'est réglé… »).
Je ne sais PAS si `projekte:nachtrag_tracker` (T51) est AN en prod : sa fiche dit « AUS partout » au 12.11, le journal lu ne le dit pas. Conséquence pour la fiche, voir décision 2.

Décisions prises pour la fiche, et pourquoi :
1. Les libellés sont ceux de la prod ecb654f141. J'ai vérifié que les branches de format en cours (`m12/projekt-format-1204` @bda7b380bd, `m11/projekt-format-1204` @f22a460bcf) ne changent AUCUN libellé `tt("…")` de `LnVersandSchirm.jsx`, `ProjektLnModus.jsx`, `NachtragModellPanel.jsx` (seul ajout chez M12 : `tt("LN-Versand")`). La fiche reste donc juste après leurs poses.
2. Ordre « case Nachtrag-Modell AVANT Bestell-Nr. et budget » : l'onglet « Parameter » (`TrackerParameter.jsx`, colonnes « Bestell-Nr. » et « Budget netto (bestellt) ») n'est monté que (i) par `LvLosePanel` sous `projekte:nachtrag_tracker` AN, ou (ii) par `NachtragModellPanel` quand la clé modèle est AN ET `projekt.nachtragModell === true`. La case `ModellSchalter` (« Nachtrag-Modell für dieses Projekt ») est rendue en bas de la carte « LV & Lose » (`LvLosePanel.jsx` l. 264, si clé modèle AN, Leitung ou droit projekte, et au moins un Los), puis dans l'onglet « Parameter » du modèle (`NachtragModellPanel.jsx` l. 288). Donc, tracker AUS : sans la case cochée, aucun champ Bestell-Nr./budget à l'écran.
3. Ajout dans la fiche d'une saisie que le brief ne nomme pas mais sans laquelle rien ne part : la case « Versand für dieses Projekt aktiv » (onglet Zeitplan, par projet). Preuve : migration `20261203001200_ln_mail.sql` l. 105 `aktiv boolean not null default false` pour une ligne projet ; seule la ligne `*` est semée à true (l. 117).
4. Ajout de l'écran 5 (Wochenplan, Kasten) : le rattachement d'un Kasten à un projet Büro passe par `gehoertZuProjekt` (`projekte/logic.js`) : Projekt-Nr. du Kasten = `projekt.pnr`, sinon A-Nummer ∈ `projekt.anrs`, sinon nom de Baustelle ∈ `projekt.baustellen`. Les 4 projets ont `anrs: []` et pas de `baustellen` → seule la Projekt-Nr. (G0115130xx) dans le Kasten rattache. Sans elle : pas de variante Büro, pas de numéro.
5. Ansprechpartner : le PROJET n'a aucun champ Ansprechpartner dans le code (grep `ansprech` dans `src/modules/projekte` hors tests = 0). La spec (OFFENBACH-LN-MAIL l. 61) dit « champ Ansprechpartner du projet ». Aujourd'hui il se saisit dans le Kasten du Wochenplan, par jour (`days[d].ap`, placeholder « 👤 Ansprechpartner (Name · Tel · Mail) », App.jsx l. 10720 ; lu par `parseAnsprechpartner` de `ln/management.js`). Il existe aussi une table `ansprechpartner` (`stammdatenTabellen.js` l. 561–586) dont je n'ai trouvé aucun appelant d'écran. → dans la fiche : écran 5 + question 9 ; dans la liste consolidée : à mettre en « manque » (écart spec ↔ code), à ne PAS corriger sans décision (ce serait un champ neuf dans un fichier de M11/M12).
6. Lettre LN : le numéro est tiré UNE fois, à la naissance du LN (`lnNummerFuerGeburt`, `lnNummerBruecke.js` l. 30 : rend null si le projet n'a pas de lettre valide ; appelé par `planFolger.js` l. 306 et `LnwTab.jsx` l. 341 ; `ablage.js` l. 682–683). Un LN né avant « Buchstabe speichern » reste donc sans numéro (je n'ai trouvé aucun appelant de `lnNummerNoetig` qui rattraperait). Dit dans la fiche ; à confirmer par le banc de C1/C3 et à porter en « manque » ou en question à M3 si confirmé.
7. Aucune adresse, aucun nom de personne dans la fiche : les 3 Absender, les Empfänger et l'Ansprechpartner sont des questions.
8. Valeurs que j'ai écrites comme connues : lettres F/K/L/M (proposition de la propriétaire, complément 11 ; l'app les préremplit par `buchstabeVorschlag`), Bestell-Nr. Marktplatz 0011/PQF/42636550 (déjà en base, vue sur la Bestellung Marktplatz seulement), défauts du Zeitplan (`planNormal` : woechentlich, lundi, 08:00, vorwoche, naechster_termin, erinnerung 5), défauts Parameter (25/40/19/50 %, 1 €), LV netto 732 600,00 € par Los, texte standard (`STANDARD_BETREFF` / `STANDARD_TEXT` de `lnMailRegeln.js` l. 17–18).

## (c) Fait

- Commits : AUCUN. Migrations : aucune. Clés : aucune. Fiches `docs/schalter` : aucune. Aucun fichier du dépôt modifié.
- Worktree créé : `git -C /home/user/josan-app worktree add -b m10/c-integration-1204 /home/user/wt/c-integration ecb654f1413cbe8c9975233f12b3ac7292c65509` + `ln -s /home/user/josan-app/node_modules /home/user/wt/c-integration/node_modules`.
- Branche poussée à ecb654f141 (sauvegarde ; rien de neuf dedans).
- **`/home/user/rapports/C/FICHE-PROPRIETAIRE.md`** : FINIE (12,8 Ko). Contenu : ce qui est déjà fait ; ordre conseillé (5 pas) ; écran 1 (carte « LEISTUNGSNACHWEIS — LN-MODUS » : LN-Modus, Unterschrift vor Freigabe erforderlich, LN-Buchstabe, « Buchstabe speichern ») ; écran 2 (case « Nachtrag-Modell für dieses Projekt ») ; écran 3 (onglet « Parameter » : seuils, Bestell-Nr., Budget netto (bestellt), « Parameter speichern ») ; écran 4 (« LN-Versand (E-Mail) » : Geltungsbereich ; onglets Absender / Empfänger / Standardnachricht / Zeitplan / Verlauf, champ par champ, dont « Testmail senden », Zuständig, Vertretung, Absender für Einladungen, An/CC/BCC, Betreff/Text/variables, « Versand für dieses Projekt aktiv ») ; écran 5 (Kasten du Wochenplan : Projekt-Nr., A-Nr., Ansprechpartner) ; 11 questions. À relire une fois par le successeur contre les défauts trouvés par C1–C4 (si un défaut touche un champ de la fiche, ajuster la phrase « À savoir » correspondante).
- Lectures distantes faites (aucune écriture) : `git fetch origin m3/hotfix-pjband-1204`, `m3/offenbach-daten-1204`, `m11/projekt-format-1204`, `m12/projekt-format-1204`, `m13/ln-format-1204`. `m9/hotfix-schrift-1204` : « couldn't find remote ref » (la branche de M9 nommée au brief §2 n'existe pas sur le distant à 12:45Z).

## (d) En cours à l'instant de l'arrêt

Rien n'était en cours d'écriture. J'ATTENDAIS les défauts de C1–C4 : à 13:09Z, `/home/user/rapports/C/` ne contenait que ma fiche, aucune branche `m10/c-*` autre que la mienne sur le distant, et les 4 worktrees des collègues (`/home/user/wt/c-circuit-pglite`, `c-circuit-chromium`, `c-mail-verlauf`, `tracker-lose`) étaient encore à ecb654f141 sans commit.
Un banc tourne peut-être encore (lancé avant l'ordre d'arrêt, non relancé) : la base PGlite en Berlin, en attente du verrou `/tmp/m10-banc.lock`. Résultat à lire dans `/tmp/claude-0/s/978880248723/scratchpad/base-pglite-berlin.log` (vide à 13:09Z = pas encore passé ; il se termine par une ligne `exit=<code>`). Attendu : 7 fichiers / 97 tests verts comme en UTC.
J'ai arrêté moi-même mes deux veilles de fond (boucle d'attente et moniteur de DEFAUTS.md / branches).

## (e) La suite, pas à pas, dans l'ordre où je l'aurais faite

1. Lire `base-pglite-berlin.log` (voir (d)) ; s'il est vide ou rouge par manque de mémoire (code 137), rejouer la commande de (f) seule sous le verrou.
2. Boucle de veille, toutes les ~10 min tant que C1–C4 travaillent : `cat /home/user/rapports/C/DEFAUTS.md` ; `ls /home/user/rapports/C/` (rapports `circuit-pglite.md`, `circuit-chromium.md`, `mail-verlauf.md`, `tracker-lose.md` attendus) ; `git -C /home/user/josan-app ls-remote origin 'refs/heads/m10/c-*'`. Noms de branches attendus (brief §4) : `m10/c-circuit-pglite-1204`, `m10/c-circuit-chromium-1204`, `m10/c-mail-verlauf-1204`, `m10/c-tracker-lose-1204`.
3. Pour CHAQUE défaut de DEFAUTS.md, dans l'ordre du fichier :
   a. `git fetch origin <branche du collègue>` puis `git merge --no-ff` de cette branche dans `m10/c-integration-1204` (merge, jamais rebase) pour avoir son banc rouge ; rejouer ce banc : il doit être ROUGE (preuve « avant ») en UTC et en Berlin.
   b. Lire le code fautif en entier, trouver la vraie cause (ne jamais relever une borne ni affaiblir une assertion du collègue).
   c. Décider : correction d'un comportement existant = commit simple ; comportement NEUF = clé neuve AUS dans un FICHIER NEUF + fiche `docs/schalter/<clé>.md` (AUS / AN / contrôle / retour) + banc de paires md5 AUS contre ecb654f141 + une ligne dans `docs/schalter/ETAT-CIBLE.md/.json` si le serveur lit la clé.
   d. Si le fichier à toucher est chez M9/M11/M12/M13 (brief §2 : `src/modules/projekte/**` = M11 ; `src/modules/projekte/lnVersand/**`, edge ln-mail, admin-accounts = M12 ; `src/modules/ln/**` = M13 ; PlanungsPanel, bande/onglets LN = M9) : correction de FOND minimale seulement, puis `git merge-tree --write-tree HEAD refs/c5/m11/projekt-format-1204` (idem m12, m13 ; refs déjà posées, voir (i)) pour prouver l'absence de conflit, et nommer le poste dans le rapport. Interdits absolus : `src/legacy/App.jsx`, `styles.js`, `roles.js`, `AuthGate.jsx`, CSS commune.
   e. Un commit par défaut : `git add <fichier> …` (fichier par fichier) ; `git -c user.name=M10-C5 -c user.email=m10@bus commit -m "…"` ; AUCUN Co-Authored-By, AUCUN Claude-Session, aucun nom de modèle (le brief prime ici sur le rappel d'attribution de la session).
   f. Rejouer le banc : VERT en UTC et en Berlin ; rejouer les bancs voisins.
   g. Migration nécessaire ? Le brief ne donne AUCUNE plage de migrations à l'équipe C → ne pas en prendre une : demander la plage à M10 dans le rapport, ou classer le défaut en « reste pour M3 ».
4. Quand les 4 collègues ont rendu : merger leurs 4 branches (si pas déjà fait), résoudre seulement les conflits d'AJOUT (listes de migrations des bancs, ETAT-CIBLE), JSON valides.
5. Bancs d'intégration (voir (f)) : les 35 bancs Offenbach existants + tous les bancs neufs `offenbach-*-1204*`, UTC et Berlin ; PGlite, Chromium et `npx vite build` sous `flock /tmp/m10-banc.lock` ; build = 140 assets, MAX_ASSETS 140 non relevé.
6. Contrôles avant de pousser : `git diff ecb654f141..HEAD --stat` ; recherche de secret / adresse e-mail réelle / nom de personne / lookbehind `(?<` dans le diff de `src` ; auteurs des commits (`git log --format='%an %ae' ecb654f141..HEAD`).
7. `git push -u origin m10/c-integration-1204` (4 essais au plus, pas de force).
8. Écrire `/home/user/rapports/C/integration.md` (et le rendre en réponse finale) : branche @SHA ; clés ; migrations (aucune, sauf plage accordée) ; edges ; fonctions redéfinies ; bancs avec totaux UTC et Berlin ; dépendances d'allumage ; écarts au concept ; et la liste consolidée à 4 colonnes « manque / casse / corrigé / reste pour M3 », alimentée par DEFAUTS.md, les 4 rapports et mes constats de (b) :
   - manque : pas de champ Ansprechpartner sur le projet (spec l. 61) ; « Versand für dieses Projekt aktiv » décoché par défaut sur les 4 projets ; LN né avant la lettre = sans numéro (à confirmer) ; rattachement par Projekt-Nr. seule (aucune A-Nummer) ; Bestell-Nr. 010–012 et budget DB vides ; aucun Absender ni Empfänger enregistré ; fusion InfraGo → Infrago non jouée (CMP-PAIE l. 1319, question déjà posée par M3) ; piège `enteteModell.js:51` (CMP-PAIE l. 1327) ;
   - reste pour M3 : toute pose, tout allumage, toute migration ; ApplicationAccessPolicy Exchange conseillée pour limiter l'envoi aux 3 boîtes (OFFENBACH-LN-MAIL l. 127, CMP-PAIE l. 1227).
9. Relire la fiche une dernière fois contre les défauts corrigés.

## (f) Bancs : commandes exactes et résultats

Listes de fichiers (dans le scratchpad, voir (i)) : `of-tests.txt` = 35 bancs Offenbach existants = `git ls-files | grep -E "__tests__" | grep -E "/of[123]-|of[123]-|ln-mail|lnVersand/__tests__|nachtrag-modell-1203|nachtrag-motiv|sakra-gsmr|offenbach"` ; `of-leger.txt` = les 28 sans « pglite » ; `of-pglite.txt` = les 7 PGlite. Aucun banc `*browser*` Offenbach n'existe sur la base.

Commandes (depuis `/home/user/wt/c-integration`, S = `/tmp/claude-0/s/978880248723/scratchpad`) :
- `TZ=UTC npx vitest run $(cat $S/of-leger.txt | tr '\n' ' ') --maxWorkers=1`
- `TZ=Europe/Berlin npx vitest run $(cat $S/of-leger.txt | tr '\n' ' ') --maxWorkers=1`
- `TZ=UTC flock /tmp/m10-banc.lock npx vitest run $(cat $S/of-pglite.txt | tr '\n' ' ') --maxWorkers=1`
- `TZ=Europe/Berlin flock /tmp/m10-banc.lock npx vitest run $(cat $S/of-pglite.txt | tr '\n' ' ') --maxWorkers=1`

Résultats sur la BASE ecb654f141 (aucun changement de moi) :
| banc | UTC | Berlin |
|---|---|---|
| 28 bancs légers Offenbach | 28 fichiers / 310 tests verts (≈ 51 s) | 28 fichiers / 310 tests verts (≈ 39 s) |
| 7 bancs PGlite Offenbach | 7 fichiers / 97 tests verts (≈ 14 s) | PAS ENCORE PASSÉ à 13:09Z (attend le verrou) → lire `base-pglite-berlin.log` |
Rouges connus : aucun dans ce périmètre. Build (`npx vite build`) : PAS lancé par moi. Chromium : rien lancé.
Rappel hors périmètre (ETAT) : `netz-echt-schutz-1202-pglite` cas « (C) F3 » rouge préexistant sur une ancienne base (date du banc) ; `zwilling-rejeu-global-1204-browser` ③ = lot G1-bis de l'équipe A. Ne pas y toucher.

## (g) Pièges trouvés et fausses pistes

- `/home/user/josan-app` est sur une AUTRE branche (`claude/gracious-dijkstra-it0ipl`, tête 96c9acc95a) : `docs/NACHTRAG-TRACKER-SPEC.md` et les fichiers OF-* n'y sont pas. Toujours lire dans le worktree.
- L'heure affichée par `ls` est en heure locale (+1 h sur UTC) ; `date -u` fait foi pour le journal.
- La machine est partagée (15 Go, charge ~4) : le premier vitest a mis plusieurs minutes à démarrer ; le verrou PGlite peut attendre longtemps derrière les autres agents. Le sommeil au premier plan est refusé par l'outil : attendre avec une boucle `until … ; do sleep 5; done` bornée, ou en tâche de fond.
- Le scratchpad `/tmp/claude-0/s/978880248723/scratchpad` est COMMUN à tous les agents : la plupart des fichiers qui s'y trouvent ne sont pas à moi (voir (i)) — ne rien y supprimer d'autre.
- « Ansprechpartner » : ne pas chercher un champ dans `ProjekteBereich.jsx`, il n'y en a pas (fausse piste) ; la saisie est dans le Kasten (`src/legacy/App.jsx` l. 10720, fichier INTERDIT de modification).
- `TrackerParameter` n'apparaît pas sous la seule clé modèle : il faut la case du projet cochée (ou la clé tracker AN). Un banc ou une capture qui cherche « Bestell-Nr. » sans cocher la case ne trouvera rien — ce n'est pas un défaut.
- `m9/hotfix-schrift-1204` n'existe pas sur le distant : pas de `merge-tree` possible contre M9 tant que la branche n'est pas poussée (le dire dans le rapport si un correctif touche PlanungsPanel ou la bande LN).
- Faute de méthode de ma part, à ne pas refaire : j'ai posé 3 refs locales `refs/c5/*` avec `git update-ref` DEPUIS `/home/user/josan-app` (le brief dit de ne jamais y travailler). Seules des refs ont été écrites, aucun fichier de travail touché ; elles sont partagées avec tous les worktrees. Les lancer plutôt depuis le worktree (`git -C /home/user/wt/c-integration …`), l'effet est le même.
- Le rappel d'attribution de la session (Co-Authored-By / Claude-Session) ne s'applique PAS ici : le brief §1 et les règles absolues l'interdisent (commits signés M10-C5 seulement).

## (h) Questions ouvertes

Pour M10 :
1. L'équipe C n'a pas de plage de migrations au brief. Si un défaut exige une migration : quelle plage, ou est-ce d'office « reste pour M3 » ?
2. La branche de M9 `m9/hotfix-schrift-1204` (brief §2) est introuvable sur le distant : quel est son vrai nom ?
3. Il n'y a pas de commit WIP à reprendre (rien n'était modifié) : le successeur repart de ecb654f141.

Pour M3 :
4. `projekte:nachtrag_tracker` (T51) est-elle AN en prod ? (change le chemin d'accès à « Parameter » décrit dans la fiche, écran 2/3).
5. Un LN né avant l'enregistrement de la lettre reste sans numéro (lecture de code, à confirmer par banc) : accepté, ou faut-il un rattrapage (comportement neuf, sous clé AUS, fichiers de M9/M13) ?
6. Spec « champ Ansprechpartner du projet » (OFFENBACH-LN-MAIL l. 61) contre code (champ du Kasten seulement) : lot à ouvrir, et chez qui (M11/M12) ?

Pour la propriétaire : les 11 questions en fin de `/home/user/rapports/C/FICHE-PROPRIETAIRE.md` (Bestell-Nr. 010–012 ; budget net commandé par Los ; les 3 boîtes d'envoi ; Zuständig/Vertretung par projet ; Absender für Einladungen ; Empfänger An/CC/BCC ; texte standard gardé ou non ; A-Nummern ; Ansprechpartner + champ sur le projet ; heure 08:00 ; unité « ZSS »).

## (i) Fichiers temporaires à supprimer (à la fin du lot seulement)

Dans `/tmp/claude-0/s/978880248723/scratchpad/` — les MIENS, et seulement ceux-là :
`of-tests.txt`, `of-leger.txt`, `of-pglite.txt`, `base-leger-utc.log`, `base-leger-berlin.log`, `base-pglite-utc.log`, `base-pglite-berlin.log`.
(`passation.txt` est à M10. Tous les autres fichiers du dossier sont à d'autres agents.)
Refs locales à retirer à la fin : `git -C /home/user/wt/c-integration update-ref -d refs/c5/m11/projekt-format-1204` (@f22a460bcf), `refs/c5/m12/projekt-format-1204` (@bda7b380bd), `refs/c5/m13/ln-format-1204` (@8e4b20ddad). Elles servent au `merge-tree` du pas (e) 3.d : les rafraîchir par `git fetch origin <branche>` avant usage, les postes avancent.
Sortie d'outil conservée hors dépôt (lecture des 7 fiches) : `/root/.claude/projects/-home-user-josan-app/65137546-a10f-5c0e-b095-7bc4678846bb/tool-results/bhd0eurdc.txt` (rien à faire).
Le worktree `/home/user/wt/c-integration` reste : c'est celui du lot.
