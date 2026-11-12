# Concepts de wagons VITESSE (M3.chef-perf, 12.11 ~09:55Z) — consigne M3 09:46Z
Source : base34-vitedev-ed6b4c7ad0/TABLEAU.md, prod @ed6b4c7ad0. Chiffres RELATIFS (vite dev). Code lu sur la prod @41e9dfc9f7.
Hors champ, déjà couverts par un wagon : requêtes Team (perf-team, team_buendel), Stammdaten (perf-stamm), monatsabschluss/assistent du Wochenplan (perf-plan), lecture double app_state (perf-double), bande centrale (perf-rendu).

## W1 — Wochenplan Dispo : `POST rpc/verlauf_seite` part DEUX fois (3082 ms, le plus lent)
- Mesure : à l'ouverture de Wochenplan (Dispo), 12 requêtes, dont `rpc/verlauf_seite ×2` (doublons). C'est le seul doublon de toute la ligne de base.
- Cause lue : src/lib/verlaufTabelle.js:157-170, `tabelleLesen`. Il partage une lecture EN VOL (clé = domaine, période, ref, max). Il en reste deux : soit deux lecteurs montés avec des PARAMÈTRES différents (période ou domaine), soit le second part APRÈS la réponse du premier, quand la lecture en vol est déjà oubliée (`weg`). Lecteurs possibles sur cet écran : notifications/lesemarkierungOffen.js:35 (`verlaufListe("notifications")`), notifications/repository.js:248/581/1495, RichtigstellungMarke.jsx:50.
- À FAIRE D'ABORD (banc rouge) : capturer les CORPS des 2 appels (p_domaene, p_von, p_bis, p_ref) avec bank.mjs --vite-dev --pfad view:plan, puis la pile de chaque appelant (console.trace temporaire hors commit).
- Correctif proposé : (a) paramètres égaux → garder la réponse quelques secondes (fenêtre courte, invalidée par `tabelleAnhaengen`) ; (b) paramètres différents → que l'appelant le plus étroit filtre la réponse du plus large. src/lib = A.chef-lib : FAUTE, ou JETON.
- Gain attendu : 1 aller-retour (RTT 250 ms au banc) et un `verlauf_seite` paginé de moins. Banc : « Wochenplan Dispo : verlauf_seite ×1 » (compte).

## W2 — Lohn GF : tâche longue de 648 ms (méd.) à l'ouverture (1985 ms)
- Mesure : 9 requêtes, sans doublon ; 6 tâches longues, max 648 ms, Σ 1220 ms. Au banc build du 11.11, la pile pointait src/modules/lohn/nachweis.js:245 (`nachweisMonat`, 137 ms à CPU×4) : il est rappelé pour CHAQUE homme du mois au premier rendu.
- Cause lue : nachweis.js:245 `nachweisMonat({...})`. Chaque appel refait `maByName`, `lohnStamm`, `maVertragAm`, `vertragMitVolumen` et `azkEinstellungAm` sur `sd` entier (lignes 252-253), donc du O(hommes × fiches).
- Correctif proposé : un index par nom calculé une fois par rendu (Map nom → fiche), passé à `nachweisMonat`. Le montant ne change pas (même fonction, même entrée). Ou bien calculer après le premier peint, comme `requestIdleCallback`.
- ATTENTION : la paie est sensible, et le fichier est touché en ce moment par m1/ba-03-paie-1111, m1/lohn-algo-okt-1111 et m2/fautes-app-1112. Demander « pris » à M1 et M2 AVANT. Banc : même sortie octet pour octet sur le monde de banc, et nombre d'appels à `maByName` borné.
- Gain attendu : la tâche longue de Lohn passe de ~650 à < 300 ms (CPU×4). À mesurer.

## W3 — Team (Dispo 2856 ms, GF 2317 ms) : 0 requête, mais 17–18 tâches longues, Σ ≈ 2000 ms — LANCÉ par M3.chef-perf
- Mesure : écran sans requête à l'ouverture (avec la prod d'aujourd'hui). Le temps vient du RENDU. Au banc du 11.11, la pile pointait src/modules/dispoteam/komm/KommVollbild.jsx:78 (95 ms) et KommTeam.jsx:367 (32 ms).
- Cause lue : KommVollbild.jsx:78-87. Ce `useLayoutEffect([an])` tourne AUSSI au MONTAGE, quand le plein écran n'est pas actif. Il lit `scrollLeft` sur 5 sélecteurs, ce qui force un recalcul de mise en page, puis envoie `window.dispatchEvent(new Event("resize"))`. Tous les écouteurs resize se remesurent alors (dont useResthoehe de KommTeam.jsx:367, qui fait getComputedStyle et des écritures de style), le tout dans le commit de l'ouverture de Team.
- Correctif : ne faire la remise à zéro et le resize qu'à une BASCULE (an change après le montage), jamais au premier montage. Le comportement à la bascule est identique (HOTFIX Team CSS 11.11 et KOMM-12 préservés).
- Banc rouge : au montage avec an=false, aucun événement resize émis et aucune lecture de scrollLeft. Après bascule, le resize part une fois. Gain mesuré en vite dev (relatif) : tâches longues n / max / Σ de Team, Dispo et GF.
- KommTeam.jsx est touché par m2/antraege-eigene-1112, donc je n'y touche PAS. KommVollbild.jsx : aucune branche ne le touche (vérifié à 09:55Z).

## POINT D'ARRÊT (pour M2)
- W1 et W2 : concepts seulement, rien de commencé.
- W3 : FAIT sur m3/perf-team-rendu-1112 @438012487e (prod @41e9dfc9f7, merge-tree propre). Banc rouge sans / vert avec ; lecteurs 0 rouge (78 fichiers + 9 bancs navigateur sous piège, N=0). GAIN NON DÉMONTRÉ en vite dev (bruit, courses bimodales). À mesurer en build après le OUI d'A à …itcr, sans annoncer de gain avant.
- Correction du concept W3 : `voll` vaut `true` au montage (Team s'ouvre en plein écran), donc le travail est REPOUSSÉ à l'image suivante, pas supprimé.
- Règles : navigateur seulement par vitest, garde, env -u, piège N=0, vite dev ; aucun build avant le OUI d'A à …itcr.
