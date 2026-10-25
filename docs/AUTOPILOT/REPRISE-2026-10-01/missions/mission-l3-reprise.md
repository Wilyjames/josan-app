# Mission L3 — REPRISE (01.10.2026) : le Leistungsnachweis-Postfach (Wortlaut 266), là où l'agent s'est arrêté

## D'abord
1. Dans ton arbre : `git fetch origin` puis `git reset --hard origin/worktree-wf_ec874c74-53e-1` (dernier commit : 51a21547, un WIP posé par l'intégrateur quand l'agent est tombé sur le plafond de dépense le 01.10 vers 00h05 ; il contient `BaustellenPostfach.jsx`, le banc `wortlaut-266-postfach-rendu.test.js`, le registre des écrans et WORTLAUT-ABDECKUNG en cours, NON vérifiés).
2. Lis `git log -6` et `git show --stat HEAD`, puis la mission d'origine EN ENTIER : `mission-l3-ln-postfach.md` (même dossier), puis le concept qui fait foi : docs/KONZEPT-LEISTUNGSNACHWEIS-POSTFACH-2026-09-30.md (version 1, Wortlaut 274), puis docs/ANFORDERUNGEN-WORTLAUT.md clause 266 et ses deux compléments (tri Tag / Woche / Monat / Jahr ; osmose de la Zuordnung avec le Baustellen-Postfach).
3. Fusionne `origin/v2-socle` dans ta branche AVANT de continuer (union sur `src/i18n.auto.js` et `src/styles.js`, dédoublonner, postcss sur styles.js) : la tête porte M1 (la Sakra signe depuis sa Mappe), K0 du Datencenter (`src/lib/dokument/leser.js`, `dokumentLeser`, le lecteur pur ; `nachweisPaket.js`), les clauses 269 à 275 et le Wortlaut 270.

## Ce qui est déjà fait sur ta branche
08f87376 palier 1 (la source unique du Postfach) ; b7b166e1 paliers 1 et 2 (portes du rangement et du contrôle : `zuordnen`, `papierLnAnlegen`, `akzeptieren`, `korrekturAnfordern`, `kwSchliessen`…) ; bdf5e3e7 banc de chaîne contre le vrai storage.js en mémoire ; c9ee436a l'écran du Postfach et la même lecture dans le Baustellen-Postfach ; 51a21547 WIP.

## Ce qui reste
L'écran du Postfach fini (les trois lectures : À traiter, Par période avec les quatre tris, Couverture), le banc de rendu, la section LN du Baustellen-Postfach (osmose : une Zuordnung faite dans l'un se voit dans l'autre), l'inscription au registre des écrans (`scripts/v10/register-schirme-p5.mjs`, derrière une mesure de l'hôte), les gestes du concept passant par les portes, la convergence avec `dokumentLeser` de K0 (lis-le ; si ta source unique et son contrat se recouvrent, dis dans le rapport comment les faire converger ; ne réécris pas K0), le rapport. Les lignes d'App.jsx à poser vont au rapport (avant / après, mesurées) : tu ne touches PAS App.jsx.

## Règles
Celles de la mission d'origine : arbre séparé, jamais `git push`, commits fréquents en français, WIP nommé ; aucune donnée personnelle ; gardes jamais affaiblies ; `x || {}` interdit ; `null` ≠ `[]` ; S38 ; six langues ; Gate Sweep zéro rouge sur tes portes ; bancs ciblés seulement (RAM courte). Rapport structuré en français : branche, sha, fichiers, bancs, api, offen, resume.
