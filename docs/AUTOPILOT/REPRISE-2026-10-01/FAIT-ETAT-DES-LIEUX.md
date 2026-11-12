# Ce qui est déjà fait — l'état des lieux de l'app au 01.10.2026 (04h50)

Ordre de le propriétaire (01.10, vers 04h45) : « le dossier de reprise doit aussi prendre en compte ce qui a déjà été fait ». Ce document rassemble, avec leurs sources dans le dépôt, tout ce qui est construit, prouvé et en ligne. Les chiffres sont lus dans les registres du dépôt à la tête c855d4a6 ; rien n'est estimé.

## 1. Ce qui est en ligne

| Fait | Valeur | Source |
|---|---|---|
| Tête en ligne (production josan-cockpit.de, www, staging workers.dev) | 98efbcb1, bundle `index-BNljQriY.js`, bascule du 01.10 à 04h13 | `REPRISE-2026-10-01.md` §1 |
| Dépôt | 3 510 commits depuis le 12.07.2026 (379 en juillet, 1 828 en août, 1 287 en septembre) | `git rev-list --count` |
| Bancs | 1 777 fichiers, 25 067 cas, tous verts à la chaîne du 01.10 | journal de la chaîne |
| Gate Sweep (les portes d'écriture et leurs gardes) | 542 portes, 3 304 contrôles verts, 0 rouge, 2 658 sans objet | `src/diagnose/gate-sweep.json` |
| Registre des écrans (Abbildung) | 22 écrans enregistrés, 418 ancres, 104 recettes | `src/diagnose/schirme-nach-abbildung.json` |
| Couverture des fonctions du Wortlaut | 573 fonctions (469 lues dans le Wortlaut, 104 d'une seconde source), 191 pages ; 427 PASS, 42 FAIL, 104 non jouées sur staging ; 74,5 % de quote | `src/diagnose/seiten-abdeckung.json` |
| Wortlaut | 260 clauses numérotées du 23.07 au 01.10 (le plus haut : 275) ; 7 sans preuve au calcul du 30.09 22h48 (241, 242, 261, 265, 266, 267, 268 ; 241 et 242 ont depuis les bancs de W5, à recalculer) | `FAIT-WORTLAUT-TABLEAU.md`, `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md` |
| Profils | 14 : Administrator, Geschäftsführung, Teamleiter, Einsatzleitung, Statistiker, Kraftstoff, Fuhrpark, Verwaltung, Lohnbuchhaltung, Materialwirtschaft, LN-Management, Projektmanager, Unterkunft, Fahrgemeinschaft ; plus le Mitarbeiter | `src/lib/roles.js` |
| Langues | six (de, fr, en, tr, pl, ro), 9 007 clés par langue, aucun doublon | `src/i18n.auto.js` |

## 2. Les modules de l'app (ce qui existe dans `src/modules/`)

abschluss (clôture des mois), abwesenheit (absences, disponibilités), anschlaege (Aushänge), antraege (Anträge, Vorschuss), bestaetigung (confirmation des Schichten), chat, dateien (documents, Datencenter des pièces, Baustellen-Postfach, Bericht-Leser, DokumentAnsicht), datencenter (quinze catégories, lecteur K0), demo, diagnose (System-Health), dokumentation (livres de bord), durchfuehrung, einsatzsteuerung (planification, Kasten, Schicht-Detail), fahrgemeinschaft, fuhrpark (véhicules, TÜV, Übergabe), koordination (file unique de décision, radar, Morgen-Digest), kraftstoff (Tankgeld, Belege, pertes), ln (Leistungsnachweise, LN-Dossier, Postfach en cours), lohn (paie, Büro-Kalender, réajustement), material (une seule source, QR), notation (Bewertungen), notifications (cloche), phasec (documents sortants : Checkliste, Kontrolle, LNW, signatures), projekte (Aufträge, prix par fonction), pwa, schale (barre mobile, menu), statistik (Wirtschaft, Zahlen-Cockpit), todo (Aufgaben), unterkunft (logements, Entscheidung, Tankgeld contre Unterkunft, mémoire des logements), verlauf (le journal universel, codes d'action en six langues), verwaltung (Stammdaten, pièces obligatoires, Unterweisungen), zeitbefund (saisie unique des heures). Le monde des documents sortants vit dans `src/lib/dokument/` (objet à versions, portes sérielles, signatures, PDF mesuré, gabarits, correction, lecteur, empreinte, Nachweis-Paket).

Les 22 écrans du registre : zeiterfassung, buero-kalender, akte, dokument-ansicht, baustellen-checkliste, kontrolle-vorbereiten, lnw-vorbereitung, kunden, import-vorschau, schicht-detail, nachweis-panel, wochenplan-zelle-zusatz, wochenplan-material, stammdaten-kombinationen, menue, mobbar, sakra-mappe, bericht-leser, wirtschaft, unterkunft-entscheidung, lnw-bearbeiten, ma-dokument.

## 3. Le concept de professionnalisation (28.09, accepté) et ses phases

`docs/KONZEPT-PROFESSIONALISIERUNG-2026-09-28.md` (14 585 mots) : sept fondations (identité stable, trois couches de vérité, magasin par ligne, objet Dokument, une seule file de décisions, la tâche comme colonne vertébrale, le registre comme définition du fini), puis les phases. Ce qui est livré, phase par phase, avec le rapport de l'agent :

| Phase | Livré (rapport) |
|---|---|
| A, le socle ; B, la vérité de la planification | P1, P2, P3, P5 (`PHASE-P/RAPPORT-P1…P5`), S1 (`PHASE-P/RAPPORT-S1-29-09.md`) |
| C, les documents ; S, le Schicht-Detail source des documents | L1 (`PHASE-S/RAPPORT-L1-29-09.md`), W1 à W4, W6, W7 (`PHASE-W/`), L2 le LN digital (`PHASE-L/RAPPORT-L2.md`) |
| C bis, la saisie des heures centralisée | Z2, Z3, Z4 (`PHASE-CBIS/`), Z5 (`PHASE-P/RAPPORT-Z5-29-09.md`) |
| D, le poste de décision | D2, D3, D4, D5 (`PHASE-D/`) |
| E, l'argent | E1 Wirtschaft, E2 Lohn une seule vérité, E3 LN unifié et LN-Dossier, E4 réajustement des heures (`PHASE-E/`, écart mesuré dans `ECART-updates-9-13.md`) |
| F, les ressources | F1 Material et Material-QR, F2 Unterkunft-Entscheidung (`PHASE-F/`) ; F3 (Stammdaten côté base derrière un drapeau) reste entier |
| W5 (planification 241 à 262), M1 (la Sakra signe depuis sa Mappe) | livrés le 30.09, fusionnés et en ligne le 01.10 (rapports dans `AGENTS.md`) |

Les dix-huit updates du concept et leur état : `UPDATES-18-ETAT.md`.

## 4. Les campagnes de preuve, dans l'ordre

| Date | Campagne | Résultat | Source |
|---|---|---|---|
| 09.08 au 13.08 | Test final orienté usages réels : 150 scénarios du quotidien, 21 chaînes d'usage | 127 défauts trouvés et corrigés | `memoire/test-final-termine.md`, `docs/AUTOPILOT/SZENARIEN-100-*` |
| 04.09 au 05.09 | Les cent scénarios | bilan final du 05.09 | `docs/AUTOPILOT/SZENARIEN-100-BILANZ-FINAL-2026-09-05.md` |
| jusqu'au 11.09 | Vollunternehmenstest V10 sur 21 jours | 970 PASS sur 1 008 | `docs/AUTOPILOT/VT2609/CAHIER-V10-14-TAGE.md`, `memoire/vollunternehmenstest-v10-21-tage.md` |
| 12.09 | Audit de sécurité | cinq trous fermés | `memoire/sicherheitsaudit-12-09.md` |
| 13.09 au 24.09 | VT2609 : la campagne réelle sur staging, 14 jours, profil par profil ; le 07.10 complet (77 sur 77) ; le bloc BE (399 sur 469 au 24.09) ; les gestes libres (80 → 0) | recettes, Drehbuch, monde exécutable | `docs/AUTOPILOT/VT2609/`, `memoire/vt2609-*.md`, `memoire/bloc-be-point-de-reprise.md` |
| 24.09 | Lint à zéro ; Gate Sweep à zéro rouge ; les deux mondes réalignés (bascule 16h14) | | `memoire/lint-a-zero-24-09.md`, `memoire/gate-sweep-tout-vert.md`, `memoire/bascule-24-09-16h14-*.md` |
| 30.09 | Revue premium des écrans : 110 clichés, neuf défauts corrigés | | `docs/AUTOPILOT/REVUE-PREMIUM-30-09/index.html` |
| 01.10 | Chaîne complète verte et bascule des deux mondes | 1 777 fichiers, 25 067 cas | ce dossier |

Le cadre de ces campagnes : `docs/TEST-ULTIME/` (couverture, lignée des données, événements et effets, bancs instables, questions à le propriétaire), `docs/AUTOPILOT/PROMPT-TEST-ULTIME.md`, `KONZEPT-V10.md`, `LOOP-V4.1.md`, `MARATHON-V6.md`.

## 5. Les livrables hors code

| Livrable | État | Source |
|---|---|---|
| Les quatorze Unterweisungen | livrées le 10.09 | `memoire/unterweisungen-quatorze.md` |
| Les quatorze manuels de la JOSAN Academy (FR, HTML et PDF) | livrés | `docs/handbuch/`, `memoire/notices-academy.md` |
| L'Einführung Mitarbeiter en trois langues (de, en, tr), téléphone et ordinateur, PDF d'envoi | générée le 24.09, lancement prévu le 05.10, commitée le 01.10 | `docs/handbuch/einfuehrung/`, `scripts/handbuch/einfuehrung*.mjs` |
| Le paquet Google Play (TWA, API 36), l'icône PWA, la page /download | livrés ; TWA à recompiler après changement d'icône | `memoire/google-play-*.md`, `memoire/pwa-icone-et-distribution-17-09.md` |
| Les pages légales (Impressum, Datenschutz, propriété) | en ligne | `memoire/pages-legales-et-propriete.md` |
| Le dossier d'Anhörung DB (Vergabesperre), en allemand, dix-neuf captures | remis | `memoire/anhoerung-db-vergabesperre.md` |
| Les intégrations : Lexware (Zuordnung par API), CAYA (courrier scanné), DATEV (export), WhatsApp (partage), Supabase (KV, RLS, fonctions) | en service ; sauvegarde Supabase en pause depuis le 01.10 (annulation du plan) | `memoire/lexware-*.md`, `memoire/caya-document-cockpit.md`, `memoire/supabase-annulation-01-10.md` |
| Les concepts du 30.09 | écrits, versions 1 figées | `REPRISE-2026-10-01.md` §1 |

## 6. Les règles de la maison apprises à force de défauts

Les 168 fichiers de `memoire/` (index `MEMORY.md`) : chacun est une leçon datée (un faux vert, un piège de banc, une règle de fusion, une décision de le propriétaire). Les plus structurantes : le Wortlaut fait foi mot pour mot ; un banc n'est pas un navigateur ; un refus exige son motif ; `x || {}` cache un manque ; `null` n'est pas `[]` ; une file par clé pour tous les écrivains ; un rouge se corrige sans demander, le droit et la conception se demandent ; déployer depuis un arbre propre, puis vérifier l'empreinte servie, puis attendre plus de quatre minutes ; les deux mondes ne divergent plus ; tout en fonction de la RAM.

## 7. Ce qui n'est PAS fait (pour ne pas le confondre avec le reste)

Voir `REPRISE-2026-10-01.md` §5 : la preuve d'écran sur staging de ce qui est monté le 01.10 ; les WIP des fenêtres 2 et 4 ; le réveil de L3, I1, I2 ; L4 ; S1 à S8 ; L5 ; la déclaration DB du 13.10 (phases G et H) ; F3 ; les 104 fonctions non rejouées et les 42 FAIL du registre ; les migrations SQL de production ; la sauvegarde Supabase ; les décisions ouvertes (`docs/AUTOPILOT/ENTSCHEIDUNGEN-OFFEN-30-09.md`).

## 8. Ce que la matinée du 01.10 a ajouté (de 05h15 à 07h15, fenêtre 1 rouverte, clauses 278 à 285)

Tout ce qui suit est fusionné dans `v2-socle` et poussé. **Rien n'est en ligne** : la tête servie est encore 98efbcb1 de 04h13, et la mise en ligne attend l'autorisation de le propriétaire (décision 1 de la liste ouverte). Un travail fusionné n'est pas un travail en service.

| Quoi | Qui | Preuve |
|---|---|---|
| Les quatre points du Wortlaut 270 et la QM-Freigabe du modèle de Kontrolle (magasin, porte sérielle, libération d'une version, retrait avec motif, Verlauf en six langues, deux cloches) | fenêtre 4 (son travail retrouvé non commité dans son arbre, puis vérifié) | bancs avec témoins, puis preuve au navigateur aux trois largeurs |
| Les six exigences nouvelles de la revue 269 (le coût d'un jour de route, la distance déjà connue, le repère du Wochenplan qui prévient sans bloquer) | fenêtre 2 | 111 fichiers Unterkunft et Kraftstoff, 1 415 cas |
| Le Leistungsnachweis-Postfach complet : quatre tris (jour, semaine, mois, année), lecture de la couverture, deux hôtes, inscription au registre derrière une mesure | agent L3 | 126 cas, registre à 23 écrans et 470 ancres, clause 266 à 19 preuves |
| La file unique des écarts de paie (update 16) trouve enfin son appelant ; l'agrégat du mois n'est plus recalculé dans l'écran (update 10) ; la dernière addition d'argent du DATEV tombée | agent I1 | 2 678 cas dans ses trois modules |
| La couche sans écran du Nachweis-Paket (périmètre à plusieurs objets, lacunes déclarées, somme, remplacement, chaîne) et K1 du Datencenter (modèle, portes, semis, passerelle, migration en fichier) | fenêtre 3 | 109 cas pour la couche, 43 pour K1 |
| Le concept Qualitätsmanager mené à son terme (matrice, vues, atterrissage, cloches, menus) et la mission QM1 | fenêtre 1 puis fenêtre 5, qui a corrigé deux propositions en les mesurant dans le code | sections 10 à 21 du concept |
| Le projet de déclaration DB du 13.10, en allemand, et la matrice preuve contre exigence | fenêtre 5 | 26 cas, un témoin par garde ; aucune signature, aucune date, aucun tiret long |
| Trois sondes de staging (269 à 273 prouvés ; M1 et L2 mesurés jusqu'au mur) | fenêtre 2 | 36 assertions vertes, et six gestes déclarés SANS MESURE faute de Leistungsnachweis sur ce sol |
| Quatre défauts corrigés sans demander : le Verlauf en JSON brut, le profil nommé à la place de la personne sur une décision d'argent, la milliseconde partagée qui tuait un réexamen, le garde-fou qui transformait « pas lu » en « lu et vide » | fenêtres 4 et 1, agent L3 | chacun avec son banc et son témoin |
| Deux instruments réparés : ils visaient le dépôt principal en dur et rendaient un vert qui parlait d'un autre fichier | fenêtre 1, sur la mesure de l'agent I1 | les deux annoncent désormais ce qu'ils mesurent |
| Missions écrites : QM1, F3, B1, G2 à G5 | fenêtres 1 et 5 | `REPRISE-2026-10-01/missions/` |

Ce que la matinée n'a PAS obtenu, et qui ne doit pas se confondre avec le reste : aucune mise en ligne ; les six gestes de M1 et L2 sans preuve d'écran (il n'existe aucun Leistungsnachweis préparé sur staging, et personne ne sèmera sans le propriétaire) ; les cinq recettes du Postfach pour la même raison ; dix décisions qui attendent sa réponse.
