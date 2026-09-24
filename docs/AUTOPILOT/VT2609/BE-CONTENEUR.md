# Jouer le bloc BE depuis un conteneur Linux

État du 24.09.2026, écrit sur la tête `399b852`. Ce document dit **ce qu'il faut poser
une fois** et **dans quel ordre jouer** quand la campagne ne tourne pas sur le poste
Windows de Wilfrid mais dans un conteneur de session (Claude Code sur le web). Il ne
remplace ni `REZEPTE.md` (les règles des recettes), ni `BE-SCHLUSS.md` (la séquence
finale) : il dit seulement ce que le DÉPLACEMENT change.

## Pourquoi il existe

L'ordre du 24.09 — « 100 % de Seitenabdeckung », c'est-à-dire 469 PASS sur 469 à
l'écran `Diagnose › SEITEN-ABDECKUNG` — se paie en gestes rejoués **à l'écran**. Le
registre que cet écran affiche (`src/diagnose/seiten-abdeckung.json`) ne se calcule pas :
il est produit au banc à partir des registres de la campagne (`BEWEIS-*.jsonl`), et une
fonction n'y devient verte que si un geste l'a nommée en rendant PASS. Personne ne peut
donc « réparer » le taux en éditant un fichier : il faut jouer.

Le lanceur, lui, était windowsien par habitude, pas par nécessité. Trois choses
l'arrêtaient ailleurs, réparées le 24.09 (`aaeb450`, `ced107d`) :

| Ce qui bloquait | Ce qui a été fait |
|---|---|
| `chromePfad()` ne connaissait que Chrome/Edge sous Windows | `JOSAN_V10_CHROME` d'abord, puis les chemins Windows (inchangés, toujours en tête), puis Linux/macOS et Chromium |
| Chrome refuse de démarrer sous root sans `--no-sandbox` (crbug 638180) | `chromeSandkastenArgs()` — **vide partout sauf sous Linux-root** ; les trois lanceurs la lisent |
| Sept outils portaient `const REPO = "C:/Users/wilfr/josan-app"` | `scripts/v10/repo-wurzel.mjs` — la racine se trouve en remontant jusqu'au `package.json` |
| Le coffre des comptes est DPAPI, donc Windows | `geheimnisLesen()` accepte `JOSAN_V10_KAMPAGNE_PASSWORT` |
| La porte SQL lisait son jeton **à l'import**, par PowerShell | `jeton()` est paresseuse : `SUPABASE_ACCESS_TOKEN`, puis `~/.supabase/access-token`, puis le pont Windows |

## Ce qu'il faut poser, une fois

Dans les réglages de l'environnement (jamais dans le dépôt, jamais sur une ligne de
commande, jamais dans une conversation) :

| Variable | Ce que c'est | Sans elle |
|---|---|---|
| `JOSAN_V10_KAMPAGNE_PASSWORT` | le mot de passe partagé des 29 comptes `p-rolle-*` / `p-vt2609-m*` | aucune session ne s'ouvre : tout rend BLOCKED en le disant |
| `SUPABASE_ACCESS_TOKEN` | le jeton `sbp_` (celui de `supabase login`) | la photo A des **tables** est impossible → pas de séquence finale (règle D) |
| `VITE_SUPABASE_URL_STAGING` | `https://sbiwnyrmfroabvnbjslj.supabase.co` — publiable, pas un secret | la porte SQL dit « monde staging inconnu » |

Une variable n'est lue **qu'au démarrage** d'une session : la poser ne suffit pas, il
faut ouvrir une session neuve.

Le conteneur doit aussi pouvoir joindre `josan-app-staging.josan-cockpit.workers.dev`,
`josan-cockpit.de` et `*.supabase.co` : c'est le réglage d'accès réseau de
l'environnement, et un refus s'y lit en 403 au proxy, jamais comme un défaut de l'app.

## L'ordre

Chaque étape suppose la précédente rendue.

**1. Le sol.** `npm ci` (le dépôt épingle `xlsx` sur `cdn.sheetjs.com` : si la politique
réseau refuse cet hôte, l'installation échoue en 403 — c'est un hôte à autoriser, pas un
défaut du dépôt). Puis `git config core.hooksPath scripts/githooks`, et `npm run build`
une fois : trois bancs de l'instrument (`v10.oeil-sol-propre-port-libre`,
`v10.supervision-instrument-ronde2`) exigent un `dist/`.

Le conteneur tourne en UTC ; la maison vit à Berlin. **La suite se lance
`TZ=Europe/Berlin npx vitest run`** — sinon une dizaine de bancs d'horloge rougissent
pour la seule raison du fuseau, et une poignée de fichiers dérivés
(`ORAKEL-*.json`, `WELT-*-DUMP.json`, `WORTLAUT-ABDECKUNG.md`) se réécrivent à une heure
qui n'est pas celle du poste : **ne jamais commiter ces réécritures-là**.

**2. Le build servi.** Les recettes lisent l'app DÉPLOYÉE, pas la copie de travail.
Comparer ce que sert le staging à `BE-BUILD.txt` :

```bash
curl -s https://josan-app-staging.josan-cockpit.workers.dev/ | grep -o 'index-[A-Za-z0-9_-]*\.js'
cat docs/AUTOPILOT/VT2609/BE-BUILD.txt
```

S'ils diffèrent, deux cas et un seul geste juste : si la tête porte des correctifs que le
staging n'a pas, **déployer d'abord** (`npm run deploy:staging`, depuis un poste qui a
les clés) ; si le build servi porte bien la source que les recettes lisent, l'accepter :
`node scripts/v10/kampagne/be-treiben.mjs --build-festlegen`. Mesurer sur un build en
retard, c'est lire des écarts de build comme des défauts de recette — `be-treiben` refuse
de le faire (code 3), et il a raison.

**3. Les profils.** `node scripts/v10/oeil/vt2609-profile.mjs` pose un dossier Chrome par
compte sous `~/JosanV10/profil-vt2609-<kurz>/` avec sa carte `JOSAN-VT2609.json`. Sans
carte, le lanceur ne sait pas quel compte connecter et saute la recette en le disant.
`--nur m03,lohn` en limite la pose.

**4. Le tour.** `node scripts/v10/kampagne/be-treiben.mjs` joue les profils dans l'ordre,
sème ce qui doit l'être (`BE-SEMOIRE.json`) et écrit dans `PROBE/BEWEIS-BE-<profil>.jsonl`.
Un profil seul : `be-lauf.mjs --profil fuhrpark` ; une ancre : `--anker <nom>` ; la
liste sans rien jouer : `--liste`.

**Un geste d'essai n'écrit pas au registre** : `--register-nur PASS` n'y laisse que les
verts, et `--ausgabe <fichier>` dépose la ligne entière ailleurs. C'est la seule façon
d'essayer l'outil sans dégrader une ancre déjà verte — un BLOCKED écrit après un PASS le
remplace, puisque c'est **le dernier verdict qui vaut**.

**5. La séquence finale.** Une vingtaine de fonctions ne se prouvent qu'en détruisant le
monde de la campagne, et seulement sur le staging : `BE-SCHLUSS.md` en porte le plan
entier (photo A, la fenêtre, la restauration, le retour des tables). Le conducteur est
`scripts/v10/kampagne/be-schluss.mjs` ; il se lit d'abord (`--liste`), et ne joue que le
plan qu'on vient de lire (`--ja-ich-will <empreinte>`).

**6. Le registre, puis l'écran.** `npx vitest run src/__tests__/seiten-abdeckung.test.js`
réécrit `src/diagnose/seiten-abdeckung.json` à partir des registres. L'écran ne montrera
le nouveau chiffre qu'après un **build et un déploiement** : au 24.09, le registre du
dépôt disait 405/469 quand l'écran en ligne en disait encore 402.

## Ce qui, ce jour-là, n'était pas encore vert

64 fonctions sur 469, et aucune n'attendait du code neuf :

- **~20** attendent la fenêtre destructrice (étape 5) ;
- **~30** attendent une semence que la recette refuse de prendre dans le monde VT2609 —
  elles le disent ancre par ancre, dans le `grund` de leur ligne de registre ;
- **7** (`lohn-*`) ont été sautées par le coureur le 24.09 à 13 h, écran resté indécis
  311 s : elles n'ont jamais été jouées, elles attendent un rejeu ;
- **6** (fuhrpark, material) ont été diagnostiquées et réparées le 24.09 à 21 h 46,
  après le tour : le staging servait encore l'ancien paquet au moment de la mesure.

C'est donc l'étape 2 qui décide du reste : un tour joué sur un build en retard refait
rougir ce qui est déjà réparé.
