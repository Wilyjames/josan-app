# Grand chantier 04.12 — brief commun des 20 agents de M10 (15 jumeau = équipe A, 5 Offenbach = équipe C)
Ordre de la propriétaire (04.12) : finir le concept du jumeau numérique (d'abord les points jamais touchés) et finir Offenbach proprement.

## 0. À LIRE EN ENTIER avant d'écrire une ligne (texte intégral, jamais un résumé — règle de la propriétaire)
Bus = /home/user/bus (lecture ; branche coord/bus-1111). Code = dépôt /home/user/josan-app.
- TOUS : `/home/user/bus/travail/M10/PROMPT-GRAND-CHANTIER-1204.md` (les RÈGLES ABSOLUES sont son §1 : elles s'appliquent mot pour mot), ce brief, `/home/user/bus/travail/M10/ETAT.md` (720 lignes : décisions de la propriétaire, réponses et revues de M3).
- Équipe A : `/home/user/bus/travail/M10/CONCEPT-JUMEAU-INTEGRAL.md` EN ENTIER (5 436 lignes, par tranches), les fiches `docs/schalter/netz-*.md` et `zwilling-*.md` de ton lot, les sections de `docs/ANFORDERUNGEN-WORTLAUT.md` qui parlent de ton sujet (grep puis lecture intégrale de chaque section trouvée). Verteilung/T14 : aussi `travail/M10/VERTEILUNG-ANALYSE-1204.md` et `VERTEILUNG-VORSCHLAG-1204.json`.
- Équipe C : `travail/M3/OFFENBACH-LN-MAIL-1203.md`, `travail/M3/NACHTRAG-MODELL-1203.md`, `travail/M11/PRUEFUNG-nachtrag-modell-1203.md`, `travail/M3/DESIGN-PROJEKTE-LN-1204.md` (bus) ; `docs/NACHTRAG-TRACKER-SPEC.md`, les fiches `docs/schalter/*` OF-1/OF-2/OF-3/ln-mail/nachtrag, les sections Offenbach/LN/InfraGO de `docs/ANFORDERUNGEN-WORTLAUT.md` ; les dernières entrées de `travail/M6/NUIT-1121/CMP-PAIE-1122.md` (état prod).
Si une source manque ou se contredit : ne devine pas, écris la question dans ton rapport.

## 1. Méthode (identique pour tous)
- Base : `origin/m3/hotfix-pjband-1204` @ecb654f141 (prod). `git fetch origin <branche>` par nom.
- Un worktree par agent : `git -C /home/user/josan-app worktree add -b <ta-branche> /home/user/wt/<lot> <base>` puis `ln -s /home/user/josan-app/node_modules /home/user/wt/<lot>/node_modules`. Ne travaille JAMAIS dans /home/user/josan-app ni dans /home/user/bus.
- Commits : `git -c user.name=M10-<Ax|Cx> -c user.email=m10@bus commit` ; aucun Co-Authored-By, aucun Claude-Session, aucun nom de modèle. Jamais `git stash`, `--no-verify`, `git add -A`, `pkill`, force-push, PR, main.
- Bancs : `npx vitest run <fichiers> --maxWorkers=1` sous `TZ=UTC` ET `TZ=Europe/Berlin`. 20 agents partagent UNE machine : tout banc lourd (pglite, Chromium, `npx vite build`) passe sous le verrou `flock /tmp/m10-banc.lock <commande>` (sinon mémoire tuée, code 137). Rouge prouvé avant, vert après. Build = 140 assets, MAX_ASSETS reste 140, aucune borne relevée.
- Toute nouveauté sous un interrupteur AUS (clé neuve dans un FICHIER NEUF ; fiche `docs/schalter/<clé>.md` : AUS / AN / contrôle / retour). AUS = rendu et comportement d'avant À L'OCTET (banc de paires md5 contre la base).
- Migrations : fichiers neufs dans TA plage, `create or replace` à signature égale, SECURITY DEFINER, `search_path ''`, 0 DELETE/DROP de données, inverse dans `supabase/rollback/` (jamais joué d'office, refuse 55000 tant que la clé est AN). Chaque ligne ajoutée à un corps existant est marquée `-- lot <id>` et le rapport nomme la migration dont le corps est parti.
- Le jumeau n'écrit JAMAIS ; seule « Übernehmen » de la Leitung écrit (versionné, annulable, liste blanche serveur). Paie : aucune donnée lue, aucun calcul changé, Lohn ≤ niveau 1, argent ≤ niveau 1, « tout ce qui va au Lohn reste au Lohn ». KW49 et Plansperre : rien. Pas de lookbehind regex dans src. Aucun secret, nom de personne, donnée de paie. AUCUNE écriture ni lecture staging/prod : M3 pose.
- Fichiers partagés autorisés en AJOUT d'une ligne seulement : `NetzCockpit.jsx` (1 import + 1 montage), `docs/schalter/ETAT-CIBLE.md/.json`, `manifest-abweichungen.json`, listes de migrations des bancs (ajout trié, aucune assertion retirée). Tout autre fichier existant hors de ton périmètre : tu ne le modifies pas, tu le demandes dans ton rapport.
- Livraison : `git push -u origin <ta-branche>` (4 essais), puis écris ton rapport dans `/home/user/rapports/<A|C>/<lot>.md` (M10 le porte sur le bus) : branche @SHA, clé(s), migrations dans l'ordre, edges, fonctions redéfinies (corps de départ), bancs avec totaux UTC et Berlin, dépendances d'allumage, écarts au concept, questions à la propriétaire/M3. Ta réponse finale = ce rapport.
- Un garde-fou refuse une action : ne le contourne pas, dis-le.

## 2. Autres postes actifs sur le bus (ne pas marcher dessus)
M3 pose et allume (seul). M9 : m9/hotfix-schrift-1204 (PlanungsPanel, bande/onglets LN, PlanVeraltetLeiste). M11 : m11/projekt-format-1204 (`src/modules/projekte/**`, moteur Nachtrag). M12 : OF-2/OF-3 (`src/modules/projekte/lnVersand/**`, edge ln-mail, admin-accounts). M13 : m13/ln-format-1204 (`src/modules/ln/**`, RE setzen/Rechnungen/Tankbelege). M14 : garde netz_reglage_schutz (100020–100040). Interdits pour tous : `src/legacy/App.jsx`, `styles.js`, `roles.js`, `AuthGate.jsx`, CSS commune.

## 3. Équipe A — jumeau (branche `m10/a-<lot>-1204`)
Matrice concept → état : FAIT/allumé : noyau, registre, liens, catalogue, moteur 0–3, garde-fous, cockpit, Steuerung, Leitstand, Was wäre (base), Messung, L, R, QV-2, S, P, S-2, P-2, F1…F1-quater, G3. LIVRÉ non posé : G2 `m10/zw-eskalation-1204`, T2 `m10/zw-starter-server-1204`, T4+T5 `m10/zw-waechter-signale-1204`, T9 `m10/zw-was-waere-komplett-1204`, T10 `m10/zw-lernen-komplett-1204`, T0 `m10/zw-geld-stufe1-1204`, T13 `m10/zw-katalog-qe-1204` (toutes sauf T0 contiennent l'ANCIEN G1 via train13, non posé en prod). PERDU (jamais poussé) : T14, G1-bis, T1, T16. ABSENT : T3, T6, T7, T8, T11, T12, T15, T17.
| agent | lot | contenu | plage migrations | exclusivités |
|---|---|---|---|---|
| A1 | integration-4 | prod + G2, T2, T4+T5, T9, T10, T0 + 20261204200010 (verlauf = corps G2 + ligne T0, banc md5) + T13 ; ancien G1 : le retirer proprement (revert) sauf si A2 livre vert ; listes ordonnées migrations/edges/clés (ETAT, M3 ~11:00Z) ; G2 pire cas ≤ 700 ms ; puis intègre les lots A livrés | 200010, 201900–201990 | seul à redéfinir `netz_zwilling_verlauf(_roh)` |
| A2 | g1bis | tâches longues de `zwilling-rejeu-global-1204-browser` ③ AN (77–86 ms > 50) : vraie cause, borne intacte ; 3 remarques de la relecture M3 ; base `origin/m3/train13-g1-attente` + merge prod | aucune | `rejeuGlobal*.js`, `NetzRegelTest.jsx` |
| A3 | t14 | paie classée PAR ÉTAPE (clé netz:paie_schritt_1204), lecture de la classe par étape, proposition « Alles auf Stufe 3 außer Lohn und Geld » (clé netz:stufe3_vorschlag_1204), Übernehmen/Zurücksetzen versionnés ; base prod + merge T0 | 200300–200390 | `netz_motor_schutz`, `netz_motor_stufe` |
| A4 | t16-verteilung | décharge EL : RPC `netz_verteilung_uebernehmen`/`_zurueck` (liste fermée = VORSCHLAG json, Leitung, simulation, PT409, refus de toute étape Lohn, trace versionnée, retour à l'octet), carte client ; clés netz:verteilung_1204 + zwilling:verteilung_1204 | 200500–200590 | fichiers neufs `*verteilung*` |
| A5 | t1 | fil : fin observée d'un Ablauf démarré par le Netz → suivant (schritt_ende, « melden » qui ferme vraiment) ; clé netz:schritt_ende_1204 ; gleichlauf obligatoire | 200400–200490 | `netz_motor_ticken` (corps de départ = G2 100050 : base prod + merge G2) |
| A6 | t3 | un fait = UNE sonnerie par personne (Glocke, file, TodoEcke, Postfach, Tagesbericht = canaux du même signal) | 200600–200690 | fichiers neufs ; lecture seule des modules de canaux, 1 ligne d'accroche déclarée |
| A7 | t6a | réglages de signal : seuils en jours (TÜV 60/30/7, Beleg 3/7/14, retour matériel 7…), priorité ; simulés, versionnés, annulables | 200700–200790 | `SignalSchwelleTeil.jsx` et neufs |
| A8 | t7 | réglages de fonction : charge max/jour, titulaire/remplaçants SIMULÉS (le jumeau lit D1), UI `kapazitaet` de Was wäre | 200900–200990 | `wasWaere.js` |
| A9 | t8 | Steuerung d'étape : ordre, condition de fin, action automatique, Einstufung simulée/annulable | 201000–201090 | `NetzSteuerung.jsx`, `netzSteuerung.js` |
| A10 | t11 | cockpit pour tous (EL/Abteilung en lecture) + vraie pause « fragt vorher » (pas Testbetrieb) | 201100–201190 | `MeineAblaufSchritte.jsx`, fichiers cockpit neufs |
| A11 | t12 | Q-F exécutée : chaque modèle « Ergänzung zur Kette » fusionné avec sa chaîne du code (une ligne au catalogue, deux faces) | 201200–201290 | `src/lib/zwilling/katalog.js` + neufs |
| A12 | t15 | règles non portées au serveur (S14–S16, S22, S26/27, S54 D2, S57, S70, S80, S90 ; miroir adac_bis) — voir fiche T4+T5 ; Kraftstoff/LN/argent exclus | 201300–201390 | neufs ; base prod + merge T4+T5 |
| A13 | t17-eskalation | fonction responsable PAR ABLAUF (palier Leitung), « Eskalationskette » dans « Was ändern? », carte = liste blanche serveur (pas de mots) ; base prod + merge G2 | 201400–201490 | `reglerSimulation*.js` |
| A14 | t6b | réglages de signal : canal (Glocke / Digest / silencieux), heures calmes | 200800–200890 | `netz_motor_ausfuehren` |
| A15 | relecteur | relecture INDÉPENDANTE, lecture seule, de chaque branche `m10/zw-*` livrée puis de chaque `m10/a-*` dès qu'elle paraît (`git ls-remote`) : fuite sous AUS, écriture réelle par le jumeau, paie, lookbehind, timers non fermés, DELETE, bornes relevées ; un verdict par lot dans `/home/user/rapports/A/relecture.md` | — | n'écrit aucun code |

## 4. Équipe C — Offenbach (branche `m10/c-<lot>-1204`), données inventées seulement
État prod : 4 projets (BS FFM Mühlberg G011513010, BS OFF Kaiserlei …011, Ledermuseum …012, Marktplatz …013), Kunde « Infrago », ln_modus infrago_buero, 1 Los de 17 positions ; OF-1/2/3 posés, clés AN. Premier chantier : 14.12.
Circuit à prouver : plan → LN préparé au modèle InfraGO Büro → correction → signature bureau sur le pad → Freigabe → numéro F/K/L/M-AAAA-NNNN → e-mail Graph (message standard) → Verlauf → Nachtrag-Tracker et LV & Lose.
| agent | lot | périmètre exclusif |
|---|---|---|
| C1 | circuit-pglite | banc PGlite du circuit serveur complet (fichiers de test neufs `…/offenbach-circuit-1204-pglite*`) |
| C2 | circuit-chromium | banc Chromium de bout en bout à l'écran, 390 et 1280 (fichiers neufs `…/offenbach-circuit-1204-browser*`), captures dans `/home/user/rapports/C/captures/` |
| C3 | mail-verlauf | e-mail Graph simulé (jamais d'envoi réel), message standard, Verlauf, numérotation F/K/L/M (bancs neufs `…/offenbach-mail-1204*`) |
| C4 | tracker-lose | Nachtrag-Tracker, LV & Lose, 17 positions, budget par Los, case « Nachtrag-Modell » (bancs neufs `…/offenbach-tracker-1204*`) |
| C5 | fiche-integration | fiche propriétaire « ce que tu dois saisir » (LN-Versand : Absender, Empfänger, Standardnachricht, Testmail ; lettre LN F/K/L/M ; case Nachtrag-Modell ; budget par Los ; Bestell-Nr ; Ansprechpartner) dans `/home/user/rapports/C/FICHE-PROPRIETAIRE.md` ; liste consolidée « manque / casse » ; SEUL à corriger du code applicatif Offenbach (un défaut par commit, banc rouge avant, vert après, sous clé AUS si comportement neuf) et intégrateur de l'équipe |
C1–C4 : un défaut trouvé = banc rouge + description dans le rapport et dans `/home/user/rapports/C/DEFAUTS.md` (ajout en fin de fichier) ; la correction est faite par C5. Fichiers de M9/M11/M12/M13 (§2) : aucune retouche de présentation ; une correction de fond y est minimale, nommée dans le rapport avec le poste concerné, et vérifiée par `git merge-tree` contre leurs branches.

## 5. Équipe B — erreurs de circuit de l'app (ajoutée par la propriétaire le 04.12 après le lancement ; branche `m10/b-<lot>-1204`)
Ordre : « ajoute 5 agents pour corriger toutes les erreurs de circuit dans l'app ». Lis aussi le bloc « Équipe B » du §2 de PROMPT-GRAND-CHANTIER-1204.md (il redevient valable pour ces 5 agents).
But : suivre chaque circuit de bout en bout (écran → dépôt → RPC/edge → table → déclencheurs → cron → notifications → retour à l'écran), trouver les défauts RÉELS et les CORRIGER. Famille type : état périmé (le onWahl périmé corrigé par ecb654f141), abonnement mal fermé, `null` ignoré, cache de même clé sous deux formes (`["projekte"]`), chunk disparu après déploiement, erreur avalée, écriture sans relecture.
| agent | lot | circuits |
|---|---|---|
| B1 | plan-dispo | Plan et Disposition |
| B2 | ln-rechnung | LN, Rechnungen, Tankbelege, Lexoffice |
| B3 | projekte-nachtrag | Projekte et Nachträge (le circuit Offenbach reste à l'équipe C : un défaut Offenbach va dans `/home/user/rapports/C/DEFAUTS.md`) |
| B4 | personal-rechte | Personal, Rechte, Plansperre — lecture seule côté paie, AUCUNE donnée de paie lue, Plansperre et KW49 : rien ne change |
| B5 | echtzeit-nav | temps réel, service worker, navigation, bande du Ressort, mises à jour de version |
Règles propres : un défaut = une preuve (banc rouge ou repro Chromium) AVANT toute correction ; un défaut par commit, banc rouge avant et vert après ; pas de défaut « possible » corrigé sans preuve ; aucun calcul de paie, aucun droit, aucun texte métier ne change ; une correction qui change un comportement visible au-delà du défaut passe sous une clé AUS, sinon elle va nue comme un hotfix. Deux agents B ne modifient jamais le même fichier : avant de modifier un fichier, inscris-le dans `/home/user/rapports/B/FICHIERS-PRIS.md` (ajout d'une ligne `chemin | agent`), et s'il y est déjà, envoie le défaut à son preneur par une ligne dans `/home/user/rapports/B/A-TRANSMETTRE.md`. Fichiers des postes du §2 (M9, M11, M12, M13) et fichiers interdits : pas de retouche ; le défaut est décrit avec sa preuve pour le poste concerné, sauf correction de fond minimale vérifiée par `git merge-tree` contre leur branche. Questions de fond : à la propriétaire, dans le rapport.
Livrable de chaque agent : `/home/user/rapports/B/<lot>.md` avec une ligne par défaut (circuit, fichier:ligne, scénario concret, gravité, preuve, corrigé @commit ou transmis à qui). M10 assemble `travail/M10/GRAND-CHANTIER/AUDIT-1204.md`.

## 6. REPRISE d'un lot interrompu (04.12 : la limite du modèle a coupé des agents en plein travail)
Si ton prompt dit « REPRISE », un agent précédent a déjà travaillé sur TON lot et a été coupé net. Tu continues EXACTEMENT où il s'est arrêté, tu ne recommences rien :
1. Son worktree existe : `/home/user/wt/<lot>` (ne le recrée pas, ne le supprime pas). Regarde d'abord `git -C /home/user/wt/<lot> status`, `git log --oneline <base>..HEAD`, `git diff`, les fichiers non suivis, et son rapport partiel éventuel dans `/home/user/rapports/<A|C>/`.
2. Reconstitue où il en était (dernier fichier écrit, banc rouge déjà prouvé, étape suivante) à partir de ces traces ; garde ses choix (noms de clé, numéros de migration, noms de fichiers) sauf erreur prouvée.
3. Tu lis quand même en entier les sources du §0 de ton lot avant d'écrire : tu n'as pas sa mémoire.
4. Si le worktree n'existe pas ou est vide, pars normalement du §1. Dis dans ton rapport ce que tu as repris et à partir d'où.
