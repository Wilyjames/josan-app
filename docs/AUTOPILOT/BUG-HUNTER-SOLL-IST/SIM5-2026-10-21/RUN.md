# SIM5-2026-10-21 · Simulation de l'entreprise, 5 MA, 144 étapes, à l'écran

Ordre de le propriétaire, 21.10.2026 vers 08 h : « fait cela sur le staging ensuite la production ... fait juste ce test a l ecran directement ... recalcul le soll ... s il y a une erreur corrige directe jusqu a avoir le soll ... tu vas lancer des agents sonnet 5 pour la mesure et opus 5 pour corriger les erreurs ... jamais 5.5 ».

## Cible

| | |
|---|---|
| Code | `origin/bugs947/integration` = `185da26c5` (la vraie tête ; `origin/v2-socle` 76b259d1c en est l'ancêtre, 665 commits derrière) |
| Arbre de campagne | `C:\Users\wilfr\AppData\Local\Temp\josan-sim5`, branche `sim5/kampagne` ; `node_modules` = jonction vers `josan-pose` (à retirer AVANT tout `git worktree remove`) |
| Build servi au départ | staging ET production : `index-BvEHn-A8.js` (dist de 185da26c5, déployé le 21.10 à 05 h 51) |
| Monde de jeu | staging en ligne `https://josan-app-staging.josan-cockpit.workers.dev`, base Supabase du staging. La production ne reçoit AUCUNE écriture de test. |
| Paquet | `paket/` : 02 sha256 352a78c4…, 03 5a486898…, 05 e1ebced2…, 08 81a90c1d… (identiques au MANIFEST) |
| Contrat recompté | 144 étapes, 29 chapitres, 436 instances, 783 assertions, 80 contrôles profil × MA, 20 transversaux, 56 oracles |

## Le Soll recalculé (avant toute mesure)

`scripts/soll-recalcul.mjs` dérive les 56 oracles depuis les seules entrées de la fixture et ne lit le contrat que pour comparer : **56/56 concordants, 54 cohérences internes de la fixture vérifiées, 0 faute**. Repères : BASE brut 980 € pour 48 h, résultat entreprise 260 € ; après extension C, 1 026 € pour 50 h, résultat 304 €. Détail : `SOLL-RECALCUL.json`. La concordance arithmétique ne dit pas encore que les règles de la fixture sont celles de Josan : ce rapprochement (UP au Grundlohn, Büro au Grundlohn, Funktionszusatz global/individuel, pause, convention de coûts de la Rentabilität) est fait au lot 0 contre le code et le Wortlaut, et toute contradiction devient SOLL_TO_DECIDE.

## Modèles

Mesure : `claude-sonnet-5`. Correction : `claude-opus-5`. Jamais 5.5 (clause 548). La fenêtre de coordination elle-même tourne sur le modèle choisi par le propriétaire et ne peut pas en changer ; elle ne mesure ni ne corrige l'app, elle intègre et déploie. Le modèle réel de chaque agent est relu dans son transcript après lancement.

## Plan

Tout est SÉRIEL (RAM : 0,8 Go libres sur 7,2 Go au départ) : un seul agent et un seul Chrome à la fois.

| Lot | Chapitres | Étapes |
|---|---|---|
| 0 | harnais | sessions des 15 profils sur le staging en ligne, garde réseau (aucune requête vers la production), gel des paramètres et rapprochement règles fixture ⇄ Josan |
| 1 | 1-2 | S001-S009 comptes, droits, fiches, conditions de paie, client |
| 2 | 3-4 | S010-S022 documents, Nachweise, formations, PSA |
| 3 | 5-6 | S023-S031 projets, Baustellen A/B/C, planning, import |
| 4 | 7-8 | S032-S041 confirmations, congés |
| 5 | 9-10 | S042-S051 maladie, échange, Vorschuss, Check-in (jour réel) |
| 6 | 11-13 | S052-S067 Fuhrpark, Unterkunft, Fahrgemeinschaft |
| 7 | 14-15 | S068-S077 Material, Kraftstoff |
| 8 | 16 | S078-S083 réalisation et temps (Sakra au jour réel) |
| 9 | 17-19 | S084-S097 LNW, LN, factures, Nachtrag C |
| 10 | 20-22 | S098-S111 Datencenter, checklist, QM |
| 11 | 23-25 | S112-S125 coordination, notation, coûts |
| 12 | 26-28 | S126-S140 paie, Lage, clôture |
| 13 | 29 + transversal | S141-S144, 80 contrôles profil × MA, 20 transversaux, 56 oracles |

Par lot : mesure à l'écran (Sonnet 5) → reproduction indépendante de chaque écart (un autre Sonnet 5) → correction prouvée rouge puis vert (Opus 5, test minimal d'abord, plus petit changement, remplacer sans insérer dans tout fichier cité par numéro de ligne) → la coordination publie sur le staging → remesure des instances touchées.

Fin : lint, suite complète, bancs Gate Sweep, `--rot` sans filtre à 0, registre régénéré `summe.rot = 0`, build ; staging publié et vérifié ; garde production puis `npx wrangler deploy` du MÊME dist ; identité des builds relue sur les deux mondes.

## Limites connues au départ

- Jour réel : T0 = 21.10.2026. Check-in (S051) et vue Sakra (S079) exigent une Schicht du jour entre 08:00 et 16:30. Si leur chapitre arrive un autre jour, T0 est résolu au jour d'exécution (paramètre de lancement tracé), jamais par une horloge falsifiée.
- Semaine FIN = 02.11 au 06.11.2026, mois 2026-11 clôturable dès le 30.11 : tout acte que l'app réserve à un jour passé (présence, temps réel, clôture) reste BLOCKED_CALENDAR jusque-là, avec la preuve du refus. Branche HIST sur un mois terminé seulement pour la clôture (fixture).
- Courriels : les adresses de la fixture (`…@josan-simulation.invalid`) ne passent pas l'invitation sans courriel du staging, réservée à `@josan-test.invalid` ; les comptes MA du jeu sont `p-sim5-m01…m05@josan-test.invalid` (paramètre de lancement, écart nommé).
