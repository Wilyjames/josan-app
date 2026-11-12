# Les agents : état, branches, et comment les réveiller depuis un autre compte

Règles de tous les agents (missions dans `missions/`) : Opus 5 (`model: 'claude-opus-5'`), arbre séparé (`isolation: 'worktree'`), jamais `git push`, commits fréquents en français, WIP nommé si une limite approche, jamais `src/legacy/App.jsx` sauf les intégrateurs (I1, I2) ou la fenêtre 1 qui pose les lignes que l'agent écrit dans son rapport (avant / après, mesurées), aucune donnée personnelle (noms inventés « … Muster », « … Beispiel », chantier « Musterstadt »), gardes jamais affaiblies, `x || {}` interdit, `null` ≠ `[]`, S38, six langues, Gate Sweep zéro rouge, bancs ciblés seulement (RAM 7,2 Go : deux agents à la fois, rien sous 500 Mo libres). Le plafond de dépense mensuel a coupé trois agents le 01.10 vers 00h05 ; il se remet à zéro à 3h30 (Europe/Berlin).

## Réveiller un agent coupé
1. `git fetch origin` ; la branche de l'agent est sur origin (tableau ci-dessous).
2. Ouvrir un arbre : `git worktree add C:\Users\wilfr\AppData\Local\Temp\<nom> <branche>` (ou réutiliser `.claude/worktrees/<id>` s'il existe encore : ces dossiers sont dans le dépôt principal, hors git, et peuvent avoir disparu sur une autre machine).
3. Lancer un agent avec la mission d'origine PLUS cette consigne de reprise : « Tu reprends l'agent <X> exactement où il s'est arrêté : lis `git log -5` et `git show --stat HEAD` de ta branche (le dernier commit est un WIP posé par l'intégrateur, non vérifié), relis ta mission en entier, vérifie l'état des bancs ciblés de ta région, puis continue. Fusionne d'abord `origin/v2-socle` dans ta branche (union sur i18n.auto.js et styles.js, dédoublonner, postcss). Jamais de push. » Le script de workflow correspondant est dans `workflows/` (constante `S` = dossier des missions dans le dépôt).
4. À la livraison : rapport structuré (branche, sha, fichiers, bancs, api, offen, resume) ; la fenêtre 1 fusionne (merge-tree d'abord), rejoue bancs et instruments, régénère les JSON, pousse.

## État au 01.10, 00h20

| Agent | Mission | Branche (origin) | Sha | État et reste |
|---|---|---|---|---|
| L2 | `mission-l2-ln-digital.md`, `mission-l2-reprise.md` | `worktree-wf_d87d08a6-cf5-1` | 18d4b99d | LIVRÉ, fusionné (814bf4b1). Rapport `docs/AUTOPILOT/PHASE-L/RAPPORT-L2.md`, cinq décisions pour le propriétaire. |
| W5 | `mission-w5-reprise-2.md`, `mission-w5-reprise-3.md` | `worktree-wf_10be9656-cf4-1` | 3371a662 | LIVRÉ, fusionné (808cf5a3). Ouvert : registre `abbildung-seiten.json` (décision le propriétaire) ; banc de source qui parse chaque écran ajouté. |
| M1 | `mission-m1-sakra-mappe-unterschrift.md` (+ nachtrag : fil `onZurueckAnManager`) | `worktree-wf_10be9656-cf4-2` | 48577cb0 | LIVRÉ, fusionné (80b16ddf), ses quatre gestes posés dans App.jsx (953fa6d6). Ouvert : preuve d'écran sur staging (pad, Mappe qui se retire, LNW à 375 px, retour au manager) ; Postfach du Mitarbeiter (263 ③, mission à part) ; partage WhatsApp tracé ou non (le propriétaire) ; `sakra-mappe.js` derrière `faul`. |
| L3 | `mission-l3-ln-postfach.md` (paliers 1 et 2 du concept Postfach enrichi) | `worktree-wf_ec874c74-53e-1` | 51a21547 (WIP) | COUPÉ. Commits : 08f87376 (palier 1, source unique), b7b166e1 (paliers 1 et 2 : portes du rangement et du contrôle), bdf5e3e7 (banc de chaîne contre le vrai storage.js), c9ee436a (écran du Postfach et même lecture dans le Baustellen-Postfach), 51a21547 WIP (section LN du Baustellen-Postfach, banc de rendu `wortlaut-266-postfach-rendu`, registre des écrans, WORTLAUT-ABDECKUNG). Reste : finir l'écran et le banc de rendu, les quatre tris (Tag/Woche/Monat/Jahr), la lecture « Deckung », l'inscription au registre des écrans, le rapport ; la convergence avec `dokumentLeser` (K0) à la fusion. |
| I1 | `mission-i1-lohn-e2-e4.md` | `worktree-wf_10be9656-cf4-3` | 892d0e47 (WIP) | COUPÉ. E4 câblé dans App.jsx (8d1a2a52, update 16, Wortlaut 222) ; WIP : `Zeiterfassung.jsx`, `styles.js`. Reste : E2 (ce que la mission nomme), vérification, rapport. Base ancienne (e21fc26c) : fusionner v2-socle d'abord. |
| I2 | `mission-i2-ln-material-verwaltung-e3-f1-w7.md` | `worktree-wf_10be9656-cf4-4` | fc104f0f (WIP) | COUPÉ. E3 câblé (d60514a0, update 11 : le LN-Dossier entre dans l'écran) ; WIP : F1 (Material) dans App.jsx et `material/index.js`, i18n. Reste : F1, W7, vérification, rapport. Base c641de80 : fusionner v2-socle d'abord. |
| L4 | `mission-l4-ln-vertrauensdossier.md` (+ nachtrag : six optimisations), `workflows/workflow-l4.js` | aucune | aucun | JAMAIS LANCÉ (RAM). Palier 2 du concept LN digital : libération explicite « Bereit zur Unterschrift », version distribuée conservée, contrat de complétude par modèle, preuves serveur et idempotence, demandes de correction, responsable de collecte, événements de circulation, `dokumentDimensionen`. |
| S1 | `mission-s1-pflichten-und-deckung.md` | aucune | aucun | JAMAIS LANCÉ. Registre des obligations et couverture (concept « entreprise vivante » v1, §4, §5, §14 étape 2, §15). |
| S2 | `mission-s2-vorschau-ablauf.md` | aucune | aucun | JAMAIS LANCÉ. Vorschau : pièce à échéance → vacations affectées, Bedarfsprognose (concept concret v1 §2, entreprise vivante §8). |
| S3 | `mission-s3-kette-abwesenheit.md` | aucune | aucun | JAMAIS LANCÉ. Handlungskette « Ersatz vorbereiten » (concret v1 §6, entreprise vivante §10). |
| S4 | `mission-s4-kompass-nicht-erhalten.md` | aucune | aucun | JAMAIS LANCÉ. Kompass par rôle et « Nicht erhalten » depuis la Mappe (concret v1 §5, entreprise vivante §9). |
| S5 | `mission-s5-audit-probe-nachweis-paket.md` | aucune | aucun | ÉCRIT (01.10, 04h30), jamais lancé. Audit-Probe et Nachweis-Paket (concret v1 §7, entreprise vivante §7 et §12, DB R13/R16), sur K0. |
| S6 | `mission-s6-erfahrungsgedaechtnis.md` | aucune | aucun | ÉCRIT, jamais lancé. Leçons et statistiques avec périmètre (concret v1 §4, entreprise vivante §11). |
| S7 | `mission-s7-machbarkeit-pruefen.md` | aucune | aucun | ÉCRIT, jamais lancé. « Machbarkeit prüfen » pur, options A/B/C, variante tracée (concret v1 §1, entreprise vivante §8). |
| S8 | `mission-s8-faktenraum-assistent.md` | aucune | aucun | ÉCRIT, jamais lancé. Faktenraum et formulation déterministe en six langues, sans modèle (concret v1 §3, entreprise vivante §11). |
| L3, I1, I2 (reprise) | `mission-l3-reprise.md`, `mission-i1-reprise.md`, `mission-i2-reprise.md` | leurs branches | leurs WIP | Missions de REPRISE écrites : reset sur la branche, lecture du WIP, fusion de v2-socle d'abord, puis la mission d'origine. |
| L5 | `mission-l5-kundenmodus.md` | aucune | aucun | ÉCRIT (01.10, 05h). Le mode client dans MaDokument (LN digital v1 §3.5, Wortlaut 260, 263 ④). |
| L3b | `mission-l3b-postfach-folgepaliers.md` | aucune | aucun | ÉCRIT. Postfach v1 §7 à §13 (radar des LN attendus, file commune, raisons, gestes, vues et droits, passerelle, scène). |
| K1 | `mission-k1-datencenter.md` | aucune | aucun | ÉCRIT. Datencenter v3 phase K1 (modèle, migration en fichier, portes, semis, passerelle). |
| G1 | `mission-g1-db-erklaerung.md` | aucune | aucun | ÉCRIT. Texte de la déclaration DB du 13.10 pour le propriétaire, matrice preuve ↔ exigence, missions de la phase G. |
| L6 | `mission-l6-offline-ln.md` | aucune | aucun | ÉCRIT. LN digital palier 4, hors ligne (stockage local conçu d'abord). |
| S9 | `mission-s9-echtzeit-resilienz.md` | aucune | aucun | ÉCRIT. Smart dimensions 8 (temps réel, « Ich bin da », Notfall) et 14 (résilience). |
| S10 | `mission-s10-wissen-sprache-fuersorge.md` | aucune | aucun | ÉCRIT. Smart dimensions 9, 10, 12. |
| S11 | `mission-s11-kunden-finanz.md` | aucune | aucun | ÉCRIT. Smart dimensions 11 et 13. |
| S12 | `mission-s12-hygiene-vernetzung-nachhaltigkeit.md` | aucune | aucun | ÉCRIT. Smart dimensions 15, 16, 17. |

**Script prêt** : `workflows/workflow-reprise-01-10.js` (onze vagues : A = L3 reprise + L4 ; B = I1 + I2 reprise ; C = S1 + S2 ; D = S3 + S4 ; E = S5 + S6 ; F = S7 + S8 ; G = L5 + L3b ; H = K1 + G1 ; I = L6 + S9 ; J = S10 + S11 ; K = S12). Wortlaut 276 : tous les concepts s'exécutent. Le lancer d'une traite est possible mais chaque vague mérite une fusion et une chaîne avant la suivante : lancer vague par vague (copier le script et garder une seule `phase`) si l'on veut déployer entre deux.
| L5 | à écrire | | | Mode client protégé dans `MaDokument` (le client signe sur l'appareil du Sakra), après M1 vérifié sur staging. |

## Ordre de lancement recommandé (deux à la fois)
L3 réveillé + L4 ; puis I1 + I2 réveillés ; puis S1 + S2 ; puis S3 + S4 ; puis S5 + S6 ; puis S7 + S8 ; L5 quand M1 est prouvé à l'écran. Après chaque vague : fusion, bancs ciblés + instruments (`gate-sweep.mjs --rot`, `register-schirme-p5.mjs`, i18n.coverage/doublons/logik, postcss), push, et la chaîne complète dès qu'une tête est verte (clause 265).

## Anciens agents (branches poussées, pour mémoire)
`worktree-wf_44923df2-0af-1` (L2 avant panne réseau, bfa7097a), `worktree-wf_44923df2-0af-2` (W5 reprise 3, 4911c968), `worktree-wf_d87d08a6-cf5-2` (W5 reprise, a60b60b7), `worktree-wf_e8c88ec3-897-1` (W5 coupé par plafond, cff22542), `hotfix-229-nachweis` (70b997d6, prêt, jamais déployé : à juger), `hotfix-249-abgerechnet` (15754822).

## Ajouts du 01.10 (fenêtre 1 rouverte, clauses 278 à 281)

| Agent | Mission | État |
|---|---|---|
| L3, I1 | leurs missions de reprise | RELANCÉS le 01.10 à 05h45 depuis leurs branches et leurs WIP (Opus 5, deux à la fois) |
| I2 | `mission-i2-reprise.md` | attend le créneau suivant (deux agents à la fois, rien sous 500 Mo libres) |
| QM1 | `mission-qm1-profil-qualitaetsmanager.md` | ÉCRITE et complétée par la mesure de la fenêtre 5 (sections 17 à 21 du concept). **Hors vagues** : elle commence par « À NE LANCER QU'APRÈS LE OUI DE LE PROPRIÉTAIRE » (sept questions au §21 du concept), donc elle n'entre dans aucune vague du workflow et se lance seule, le jour de ce oui. Ordre contraint dans la mission : la matrice avant les cloches, parce qu'une cloche adressée à un profil que `DISPO_ALLOW` ne connaît pas n'atterrit chez personne |
| F3 | `mission-f3-stammdaten-zeilenweise.md` | ÉCRITE le 01.10 (update 14, la dernière part entière des dix-huit) : l'écriture ligne par ligne, le message de collision qui nomme la ligne, le drapeau par domaine, le déversement rejoué deux fois, la preuve à l'écran. À placer après la vague B (I1 et I2 sont dans App.jsx) |
| K1 | `mission-k1-datencenter.md` | PRISE PAR LA FENÊTRE 3 le 01.10 : elle livre d'abord la couche sans écran du Nachweis-Paket, puis K1. La vague H ne porte donc plus que G1, sans quoi le registre de K1 s'écrirait deux fois |
| S5 | `mission-s5-audit-probe-nachweis-paket.md` | garde le bouton d'écran (« Audit-Probe » et « Nachweis-Paket vorbereiten ») : un seul bouton, et c'est le sien. Au lancement, lui donner l'API de la couche livrée par la fenêtre 3 |

## La répartition du 01.10 à 06h15 (clause 285 : les agents repartent sans attendre)

Les quatre fenêtres rouvertes sont de la capacité, pas seulement des fenêtres à fusionner : elles portent des missions, et elles ne lancent pas de suite complète de bancs. L'échéance du 13.10 (déclaration DB) commande l'ordre.

| Qui | Travail | Pourquoi lui |
|---|---|---|
| Agent L3 | sa mission de reprise (Postfach) | son WIP, son arbre |
| Agent I1 | sa mission de reprise (Lohn E2/E4, région Lohn d'App.jsx) | son WIP, son arbre |
| Agent I2 | sa mission de reprise (LN, Material, Verwaltung, régions disjointes du même App.jsx) | son WIP, son arbre |
| Fenêtre 3 | la couche du Nachweis-Paket (LIVRÉE, fusionnée), puis K1 | le Datencenter est son sujet depuis le 30.09 |
| Fenêtre 4 | **mission S5** (Audit-Probe, registre des non-conformités R13, Nachweis-Paket R16, et le seul bouton d'écran) | elle sait mesurer un écran, et elle a trouvé deux défauts que les bancs ne disaient pas |
| Fenêtre 5 | **mission G1** (texte de la déclaration DB du 13.10, matrice preuve contre exigence, missions de la phase G) | elle a refusé d'appeler « prouvé » ce qu'elle n'avait pas mesuré, et le lecteur de ce texte est la DB |
| Fenêtre 2 | la preuve au navigateur sur staging (269 à 273 faits, M1 et L2 en cours), puis la suite de son concept | elle tient la session du navigateur ; deux navigateurs tueraient le jeton |
| Fenêtre 1 | le Wortlaut, les fusions, les rouges, la chaîne, le déploiement, et la pose des lignes d'App.jsx que les agents écrivent | elle seule fusionne, pousse et déploie |

Reste sans titulaire, dans l'ordre du dossier : L4, S1 à S4, S6 à S8, L5, L3b, L6, S9 à S12, F3, et QM1 qui attend le oui de le propriétaire.

## L'état à 07h30 le 01.10 (après vingt-deux fusions)

| Mission | État |
|---|---|
| L3, I1, I2 | LIVRÉS et fusionnés (Postfach et ses quatre tris ; la file des écarts de paie qui trouve son appelant ; W7 câblé et F1 vérifié) |
| K1 | LIVRÉ et fusionné, avec ses deux portes de retour trouvées en se balayant lui-même |
| S5 | LIVRÉE et fusionnée : R13 et R16 existent. DEUX portes rouges au balayage (double appui, chemin de retour) en correction chez la fenêtre 4 |
| G1, G2, G5 | LIVRÉES et fusionnées (le projet de déclaration, la mesure de l'ArbZG sans rien qui refuse, la prévision qui compte avant de fermer) |
| L4, S1, S2, S3 | EN VOL (agents) |
| G3, G4 | à la fenêtre 5 : G3 maintenant, G4 avec les durées en paramètre dont le défaut est « non choisie » |
| K2, K3 | ÉCRITES par la fenêtre 3. K2 attend la décision de le propriétaire sur la bascule de lecture vers les tables |
| QM1 | ÉCRITE, hors vagues, attend le oui de le propriétaire sur le profil (sept questions au §21 du concept) |
| F3 | ÉCRITE (update 14, la dernière part entière des dix-huit) |
| B1 | ÉCRITE : les 49 portes de dokumentAblage hors du corpus du balayage. Précédent mesuré par K1 : la façade peut rester, c'est l'export qui doit être canonique |
| B2 | ÉCRITE : la loi du pouce ne compte pas les dépliants. À ne pas lancer pendant une bascule |
| B3 | ÉCRITE : `qualis` n'a pas de marque de non-lu, et la marque ne se pose pas sur un seul écran |
| S4, S6, S7, S8, L5, L3b, L6, S9 à S12 | écrites, jamais lancées |

Règle apprise aujourd'hui et à garder : toute porte neuve s'exporte dans la forme canonique que le balayage VOIT, et se vérifie porte par porte avec `--tor`. Un total vert ne prouve rien sur une porte invisible, et les deux rouges de S5 ne sont apparus qu'au moment où ses portes sont devenues visibles.
