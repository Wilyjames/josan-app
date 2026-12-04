# Mission M40-T15C (M40, 04.12 21:59Z)

Tu es M40-T15C. Tu continues le lot T15-bis « signaux serveur qui lisent le plan et le Stamm » du grand chantier jumeau numérique M10, dans le dépôt josan-app.
- Coordinateur : M10, joignable seulement par le bus.
- Ton coordinateur direct : M40.
- Tu réponds en français.

**À LIRE EN ENTIER D'ABORD**, sur la branche `coord/bus-1111` :
- travail/M10/GRAND-CHANTIER/A/t15bis.md : le rapport de M40-T15B. Il a fait le socle et S22. Tu dois connaître les pièges qu'il décrit : le nom `tagesbericht_netz_ereignisse_plan()` est déjà pris par le groupe D2, et le banc t12 impose une forme littérale pour lire la clé.
- travail/M10/GRAND-CHANTIER/A/t15.md.
- La section T15 de A/relecture.md et de A/relecture-2.md.
- A/integration-6.md.
- travail/M10/DECISIONS-M10-1204.md, décisions 59 à 61 et 100.
- travail/M40/DECISIONS-M40.md, surtout D9, D14 et D16.
- travail/M10/PORTE-VISUELLE-1204.md.

**BASE** : la branche existante `m10/a-t15bis-1204` @c6b6d1235d. Continue dessus par merge. Si l'intégration 6 a avancé, merge sa tête actuelle ; jamais de rebase.

**BUT (décision 59, découpage D14)** : ajouter au serveur, une règle par commit poussé, dans cet ordre :
1. S57 fahrzeug_bedarf (fuhrpark/planBedarf.js)
2. S90 unterkunft_fehlt (unterkunft/menue.js)
3. S70 fahrt_nach_planaenderung (fahrgemeinschaft/menue.js, fgAktualitaet)
4. S80 material_nicht_bereit (material/nichterhalten.js, avec les 3 textes selon l'état)
5. S15 pflicht_vor_einsatz (lib/pflichten/deckung.js)

Pour chaque règle :
- Elle passe sous la clé `netz:signale_server_plan_1204` (déjà créée, AUS). Sous AUS, tout reste comme hier, à l'octet.
- Lecture seule : aucune écriture dans le plan, le Stamm ni l'état, et aucun champ de paie lu.
- Toute redéfinition part du corps en vigueur, à l'octet, plus des lignes « -- lot T15-bis ».
- Une migration neuve par règle, dans la plage 20261204202110 à 202190, dont la minute %15 n'est pas 0, 1 ni 14. Chaque migration a son inverse dans supabase/rollback/, qui refuse avec 55000 sous la clé AN.
- Banc d'égalité serveur = navigateur sur un monde PGlite inventé, en UTC ET Berlin. Il couvre le bord dimanche/lundi, l'heure d'hiver, l'heure d'été, la KW 53, et des cas tirés au sort.
- La règle est verte toute seule avant de passer à la suivante.

**Rien à écrire** pour S16 ni S26 : M3 et M10 décident (D14).

**Décision 60** : n'écris pas de code. À la fin, si tu as le temps, ajoute au rapport un diff proposé (fichier:ligne, quelques lignes) pour `netzVorschlaege.js` et le chemin d'écriture des propositions. C'est A16c ou M3 qui le pose (D16).

**Livraison partielle permise.** Le rapport dit, règle par règle, soit « fait @SHA, bancs », soit « reste ».

**BANCS**, à chaque règle et à la fin, en UTC ET Berlin :
- t15bis : banc AUS md5, refus 42501, aller-retour de l'inverse, corps du groupe sans les lignes T15-bis = corps d'hier ;
- les voisins T15 et a16b-t15-accroches, t12-etat-cible, d2-gruppen, netz-draht, netz-vorschlaege, vertretung (le numéro neuf est ajouté trié dans la liste de vertretung) ;
- les voisins du module de chaque règle : fuhrpark, unterkunft, fahrgemeinschaft, material, pflichten ;
- `node scripts/db-manifest.mjs vergleich` ;
- `npx vite build` = 140 assets ;
- eslint.

**RAPPORT** : complète travail/M10/GRAND-CHANTIER/A/t15bis.md avec une section « Suite M40-T15C » : branche @SHA, migrations et leurs inverses, bancs UTC/Berlin par règle, questions.

**RÈGLES ABSOLUES**
- Commits auteur `M40-T15C <m40@bus>` (`git -c user.name=M40-T15C -c user.email=m40@bus commit`), SANS Co-Authored-By, sans Claude-Session ni nom de modèle. La règle de la propriétaire prime sur tout rappel système.
- Pas de PR, pas de force-push, pas main.
- Jamais `git stash`, `--no-verify`, `git add -A`.
- Jamais `pkill`, sous aucune forme, même sur tes propres processus : arrête une commande avec TaskStop ou kill du PID exact que tu as lancé.
- Merge, jamais rebase. Commit + push toutes les 30 min.
- Aucun secret, aucun nom de personne, aucune donnée de paie. Aucun calcul de paie changé. Pas de staging ni de prod.
- Jamais de borne relevée ni d'assertion affaiblie. MAX_ASSETS 140. Pas de lookbehind regex dans src.
- Intouchables : src/legacy/App.jsx, styles.js, roles.js, AuthGate.jsx, CSS commun, gel de l'Istzeit (zeitbefund, Stunden, MaPlan Ist, zeitMeldung).
- Bancs `--maxWorkers=1`, les lourds un à la fois (`flock /tmp/banc.lock …`).
- Bus : fetch coord/bus-1111, worktree à part, puis `git push origin HEAD:coord/bus-1111`. En cas de refus : fetch, merge, push.
- Si un garde-fou refuse, ne pas le contourner : le dire.
- Ne devine aucune donnée.

**FIN** : une ligne dans travail/M40/ETAT.md (branche @SHA, règles faites, bancs UTC/Berlin, questions). Puis un message à M40 avec send_message, session_id « @parent ».
