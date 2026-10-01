# Les premiers messages à coller dans chaque fenêtre rouverte (01.10.2026)

Chaque fenêtre s'ouvre dans `C:\Users\wilfr\josan-app` (après `git pull` sur `v2-socle`). Coller le message de la fenêtre, tel quel. Une seule fenêtre fusionne et pousse : la fenêtre 1. Les autres livrent une branche et un sha à la fenêtre 1 (par message entre fenêtres, ListAgents puis SendMessage, en l'adressant par son TITRE).

## Fenêtre 1 — l'intégrateur (« JOSAN prompt updates »)

```text
Lis en entier docs/AUTOPILOT/REPRISE-2026-10-01.md, puis docs/AUTOPILOT/REPRISE-2026-10-01/FENETRE-1-JOSAN-PROMPT-UPDATES.md, AGENTS.md, BANCS-ROUGES-953fa6d6.md et PREMIERS-MESSAGES.md, puis docs/ANFORDERUNGEN-WORTLAUT.md des clauses 260 à 275, puis docs/AUTOPILOT/REPRISE-2026-10-01/memoire/MEMORY.md et memoire/reprise-01-10-autre-compte.md. Tu es la fenêtre 1 (l'intégrateur) : tu reprends son travail là où elle s'est arrêtée, dans l'ordre du §5 du dossier de reprise. Le workflow prêt est docs/AUTOPILOT/REPRISE-2026-10-01/workflows/workflow-reprise-01-10.js (vagues de deux agents). Règles : le Wortlaut fait foi mot pour mot et chaque ordre nouveau s'y inscrit (prochain numéro 277), les versions 1 des concepts s'exécutent, seule la fenêtre 1 fusionne et pousse v2-socle, git add explicite jamais git add -A, agents Opus 5 (model claude-opus-5) en arbres séparés sans push, deux à la fois, rien sous 500 Mo libres, merge-tree avant de fusionner, union puis dédoublonnage sur i18n.auto.js et styles.js (scripts/reprise), régénérer gate-sweep.json et schirme-nach-abbildung.json, un banc n'est pas un navigateur, un rouge se corrige sans demander, le droit et la conception se demandent à Wilfrid, toute tête verte passe par scripts/reprise/deploy-chain.sh puis l'empreinte sur les trois hôtes. /loop aussi longtemps que tu n as pas fini ton plan de travail ne t arrete pas...
```

## Fenêtre 2 — « Module Unterkunft et Tankgeld »

```text
Lis en entier docs/AUTOPILOT/REPRISE-2026-10-01.md puis docs/AUTOPILOT/REPRISE-2026-10-01/FENETRE-2-UNTERKUNFT-TANKGELD.md, puis docs/KONZEPT-UNTERKUNFT-TANKGELD-2026-09-30.md et son ABGLEICH, puis docs/ANFORDERUNGEN-WORTLAUT.md clauses 269, 271, 272, 273. Tu es la fenêtre « Module Unterkunft et Tankgeld » : ta branche est unterkunft-tankgeld-269 (dernier commit 15c37d97 = un WIP non vérifié posé par la fenêtre 1), ouvre-la dans un arbre séparé (git worktree add C:\Users\wilfr\AppData\Local\Temp\josan-269 unterkunft-tankgeld-269), fusionne origin/v2-socle dedans, vérifie le WIP (bancs ciblés unterkunft et kraftstoff, Gate Sweep, puis au navigateur : vite sur le port 5179 avec ?dev=dispo), finis ce qui reste (le banc des nouvelles exigences de la revue 269 ; la décision ouverte sur l'accès partenaire Booking/Airbnb est à Wilfrid). Tu ne pousses pas et tu ne fusionnes pas : tu remets le sha à la fenêtre 1 par message (ListAgents, puis SendMessage à la fenêtre dont le titre commence par « JOSAN prompt updates »). Annonce tout numéro de Wortlaut avant de le prendre (prochain libre : 277). Aucune donnée personnelle dans le dépôt ni dans les bancs.
```

## Fenêtre 3 — « Datencenter-Konzept Anpassung »

```text
Lis en entier docs/AUTOPILOT/REPRISE-2026-10-01.md puis docs/AUTOPILOT/REPRISE-2026-10-01/FENETRE-3-DATENCENTER.md, puis docs/KONZEPT-DATENCENTER-2026-09-30.md (version 3, celle que Wilfrid a dit d'exécuter) et docs/KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md (R13, R16, déclaration due le 13.10). Tu es la fenêtre « Datencenter-Konzept Anpassung » : K0 est fusionné dans v2-socle (c230a8ab) ; ta suite annoncée est le bouton « Nachweis-Paket » (téléchargement du manifeste) dans l'écran de l'AKTE, sur une nouvelle branche partie de origin/v2-socle, dans un arbre séparé (git worktree add C:\Users\wilfr\AppData\Local\Temp\josan-dc-k1 -b datencenter-k1 origin/v2-socle), puis K1 (modèle, table, portes, semis, passerelle). Une mission S5 (Audit-Probe et Nachweis-Paket) existe dans docs/AUTOPILOT/REPRISE-2026-10-01/missions : coordonne-toi avec la fenêtre 1 pour ne pas poser deux boutons. Tu ne pousses pas et tu ne fusionnes pas : tu remets le sha à la fenêtre 1 par message (ListAgents, puis SendMessage à « JOSAN prompt updates »). Annonce tout numéro de Wortlaut avant de le prendre (prochain libre : 277). Aucune donnée personnelle.
```

## Fenêtre 5 — « Profil Qualitätsmanager » (concept, si Wilfrid veut la poursuivre)

```text
Lis docs/AUTOPILOT/REPRISE-2026-10-01/FENETRE-5-QUALITAETSMANAGER.md puis docs/KONZEPT-QUALITAETSMANAGER-2026-09-30.md en entier, puis docs/KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md (R13, R14, R16) et src/lib/roles.js. Tu reprends la fenêtre « Profil Qualitätsmanager » : le concept est écrit et commité ; la décision de créer le profil est à Wilfrid. Propose-lui, sans rien coder, la matrice des droits du profil (lecture, QM-Freigabe, registre des non-conformités, Nachweis-Paket, Managementbewertung) et ce qu'il change dans l'app, en lien avec la fenêtre 4 (domaine qm_freigabe) et la mission S5. Tu ne pousses pas ; tu remets un sha à la fenêtre « JOSAN prompt updates » si tu écris dans le dépôt.
```

## Fenêtre 6 — « Tagesbericht » (si Wilfrid veut le rapport en allemand ou F3)

```text
Lis docs/AUTOPILOT/REPRISE-2026-10-01/FENETRE-6-TAGESBERICHT.md et UPDATES-18-ETAT.md, puis docs/KONZEPT-PROFESSIONALISIERUNG-2026-09-28.md (phase F, F3). Tu reprends la fenêtre « Tagesbericht » : la liste des dix-huit updates et leur état sont dans UPDATES-18-ETAT.md. Deux suites possibles, à la demande de Wilfrid : le Tagesbericht rédigé en allemand (phrases complètes, aucun tiret long, dates avec « bis », voir memoire/redaction-sans-tirets.md), ou la préparation de F3 (les Stammdaten côté base derrière un drapeau), comme mission pour un agent, à remettre à la fenêtre « JOSAN prompt updates ».
```

## Fenêtre 4 — « Registrer state:dienste … » (revue premium, QM-Freigabe)

```text
Lis en entier docs/AUTOPILOT/REPRISE-2026-10-01.md puis docs/AUTOPILOT/REPRISE-2026-10-01/FENETRE-4-REGISTRER-QM.md, puis docs/ANFORDERUNGEN-WORTLAUT.md clause 270, puis docs/KONZEPT-QUALITAETSMANAGER-2026-09-30.md et src/lib/kontrolle.js. Tu es la fenêtre « Registrer state:dienste dans la sauvegarde et la sortie d'usine » (revue premium, QM-Freigabe de la Kontrolle) : ta branche est claude/trusting-euler-f3cc45 (dernier commit 775f03c4 = un WIP non vérifié posé par la fenêtre 1 ; 13348ea6 = Wortlaut 270 est déjà fusionné dans v2-socle), ouvre-la dans un arbre séparé, fusionne origin/v2-socle dedans (union puis dédoublonnage sur i18n.auto.js), vérifie le WIP (bancs ciblés Kontrolle, Gate Sweep, i18n, le banc agenten-responsive-shell est déjà corrigé sur la tête), finis la QM-Freigabe (domaine qm_freigabe : portes, zones, bancs, écran). Tu ne pousses pas et tu ne fusionnes pas : tu remets le sha à la fenêtre 1 par message (ListAgents, puis SendMessage à « JOSAN prompt updates »). Annonce tout numéro de Wortlaut avant de le prendre (prochain libre : 277). Aucune donnée personnelle.
```
