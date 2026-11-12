# Jouer le bloc BE depuis un conteneur Linux

État du 24.09.2026, écrit sur la tête `399b852`. Ce document dit **ce qu'il faut poser
une fois** et **dans quel ordre jouer** quand la campagne ne tourne pas sur le poste
Windows de le propriétaire mais dans un conteneur de session (Claude Code sur le web). Il ne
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

Ces trois-là suffisent pour **jouer**, pas pour **déployer**. Vite scelle les `VITE_*`
au build, et `npm run deploy:staging` exige en plus `VITE_SUPABASE_KEY_STAGING` : sans
elle le `dist/` produit porte une clé vide et l'app lève « Adresse oder Schlüssel fehlen
im Build » dès qu'elle reconnaît l'hôte du staging. Vérifié le 25.09 sur un conteneur qui
portait les trois variables et pas celle-là : le build passe, le paquet n'est pas
déployable. C'est la raison exacte pour laquelle l'étape 2 dit « depuis un poste qui a
les clés » — et pourquoi un poste sans cette clé ne peut pas, seul, faire monter le
chiffre de l'écran (étape 6).

Le conteneur doit aussi pouvoir joindre `josan-app-staging.josan-cockpit.workers.dev`,
`josan-cockpit.de` et `*.supabase.co` : c'est le réglage d'accès réseau de
l'environnement, et un refus s'y lit en 403 au proxy, jamais comme un défaut de l'app.

**Joindre ne suffit pas : le navigateur doit pouvoir valider la chaîne TLS lui-même.**
Les recettes sont pilotées par navigateur de bout en bout. Sur un conteneur dont la
sortie HTTPS est ré-terminée par un proxy d'interception, le navigateur ne reconnaît pas
l'autorité qui signe le certificat servi : chaque compte rend
`net::ERR_CERT_AUTHORITY_INVALID`, `vt2609-profile.mjs` rend 0/N avant le premier geste,
et rien n'est écrit dans le monde VT2609. Cela ne se confond avec rien d'autre : les
hôtes répondent 200 en ligne de commande, et le navigateur seul, lancé en direct sur
l'URL du staging, affiche « Privacy error ». Ce n'est donc ni un défaut de l'app, ni un
refus de la politique réseau (qui, lui, se lit en 403), ni un manque de cette passation —
le reste a été vérifié fonctionnel le 25.09 sur un tel conteneur : chemins Chrome,
`--no-sandbox` sous Linux-root, racine du dépôt, coffre par variable, jeton SQL
paresseux, `npm ci`, `dist/`, les bancs. C'est un réglage du poste, qui appartient à qui
administre l'environnement. Tant qu'il n'est pas fait, ce conteneur peut tout faire du
bloc BE SAUF jouer : lire, bâtir, mesurer les registres déjà écrits, tenir les bancs.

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

**Au 25.09 cet écart est fermé** : le staging sert la tête de `v2-socle`, et l'écran en
ligne dit 405/469 (86,4 %), comme le registre du dépôt. Le paquet servi
(`index-CEsr82_1.js`) l'a prouvé sans qu'il faille croire son condensat : son registre
embarqué porte `erzeugtAm 2026-09-24T22:07:39.290Z`, il déclare `josan:push:inhaber` dans
`lib/geraete-schluessel.js` (son domicile d'après `399b8523`), la queue de son
`ERLAUBTE_PREFIXE` compte quatre clés au lieu de trois, et surtout un build local de la
tête émet un fragment `App` au sha256 identique au servi une fois les condensats de
fragments neutralisés. `BE-BUILD.txt` a été fixé en conséquence.

**Et le 25.09 au matin l'écran est monté à 408/469 (87,0 %)**, paquet `index-BKm7GcEu.js`,
après le tour des 13 décrit plus bas (`138a100a`). Retenir la méthode plus que les
chiffres : un condensat ne dit pas l'âge d'un paquet, il faut le LIRE — le registre qu'il
embarque, le domicile d'un symbole, la longueur d'une liste, et au besoin un build local
comparé au servi condensats neutralisés.

Deux conséquences : les six rouges `fuhrpark` / `material` réparées le 24.09 à 21 h 46
avaient été mesurées contre l'ancien paquet et doivent verdir au simple rejeu ; et un
condensat qui diffère ne dit pas qu'une source diffère — il faut lire le paquet, parce
que les `VITE_*` scellées au build changent le condensat sans changer une ligne d'app.

## Ce qui, ce jour-là, n'était pas encore vert

64 fonctions sur 469, et aucune n'attendait du code neuf :

- **~20** attendent la fenêtre destructrice (étape 5) ;
- **~30** attendent une semence que la recette refuse de prendre dans le monde VT2609 —
  elles le disent ancre par ancre, dans le `grund` de leur ligne de registre ;
- **7** (`lohn-*`) ont été sautées par le coureur le 24.09 à 13 h, écran resté indécis
  311 s : elles n'ont jamais été jouées, elles attendent un rejeu ;
- **6** (fuhrpark, material) ont été diagnostiquées et réparées le 24.09 à 21 h 46,
  après le tour : le staging servait encore l'ancien paquet au moment de la mesure.

### Les 13 du prochain rejeu, et sous quel compte

Ces 13 (les 7 `lohn-*` et les 6 réparées) sont le gain le plus sûr : aucune n'attend de
code neuf. Mais **elles ne se tirent pas à la main, une par une.** Trois sont laissées au
rejeu sous un autre compte (UMSPIELER), et la table `UMSPIELER` de `be-lauf.mjs` n'est
pas une correspondance, c'est une **liste ordonnée avec des semences** :

- `fuhrpark` joue m15, puis le semoir `fp-pruefwagen-uebergabe` qui remet « BE-FP1 A » à
  m02 par un procès-verbal signé au pupitre, PUIS les deux ancres sous m02, PUIS
  `fp-pruefwagen-rueckgabe` qui reprend la voiture. Sans la première semence, m02 n'a ni
  véhicule attribué ni plancher de compteur : les deux ancres rougissent exactement comme
  au tour précédent. Sans la dernière, m02 reste avec une voiture qu'aucun autre profil
  du tour ne devrait lui voir.
- `material` joue m01 **avant** le profil (`vorher: true`) : `material-annahme-korrigieren`
  relit la remise « BE-MAT4-UEB » que seul `material-ma-uebergabe-bestaetigen` peut
  poser. Jouée après, la pièce arrive trop tard pour le tour.

C'est donc le conducteur qui ouvre les portes dans l'ordre, jamais un `be-lauf --anker`
choisi à la main : `be-treiben --profile lohn,fuhrpark,material`. Il ne rejoue que ce qui
n'est pas déjà PASS, et il relit `BE-BUILD.txt` **après chaque profil** — un déploiement
qui traverse un lauf le coupe, au lieu de lui laisser rendre moitié d'une vérité. Les
comptes à poser sont donc **sept**, pas trois : `lohn,fuhrpark,material,m01,m02,m15,master`.

| Compte | Ancres |
|---|---|
| `lohn` | `lohn-buero-konditionen`, `lohn-abzuege-vorschuss-storno`, `lohn-abzuege-kraftstoff-decide`, `lohn-abzuege-kraftstoff-storno`, `lohn-abschluss-schliessen`, `lohn-abschluss-erzwungen`, `lohn-abschluss-oeffnen` |
| `fuhrpark` | `fuhrpark-unnoetige-kosten`, `fuhrpark-anfrage-beantworten` |
| **`m02`** | `fuhrpark-panne-melden-ma`, `fuhrpark-qr-selfservice-ma` |
| `material` | `material-annahme-korrigieren` |
| **`master`** | `material-etiketten-qr-einzel` |

### Ce que ce tour a réellement rendu, le 25.09 — et pourquoi « le gain le plus sûr » était faux

Le tour a été joué (`be-treiben --profile lohn,fuhrpark,material`, `138a100a`) : **405 → 408
sur 469**. Cinq ont verdi — `lohn-buero-konditionen`, `material-annahme-korrigieren`,
`material-etiketten-qr-einzel`, `fuhrpark-anfrage-beantworten`, `fuhrpark-qr-selfservice-ma`
— huit sont restées rouges. L'écran affiche +3 et non +5 : deux PASS tombent dans le même
commit, mais ils ne viennent pas de ce tour (voir plus bas — ce sont des lignes de la veille
entrées par un `git add` en bloc). **Le tour lui-même : +5, aucune régression.**

**LA LEÇON : UN TOUR ÉTROIT CASSE LES CHAÎNES DE SEMENCE.** Six des huit rouges ne sont pas
des défauts, ce sont des préconditions, et elles nomment des profils qui n'étaient PAS du
tour. `lohn-abzuege-kraftstoff-decide` : « les 6 retenues sont déjà tranchées — à jouer
d'abord : `kraftstoff-lohnabzug-vorschlagen` ». `-storno` en dépend à son tour.
`lohn-abzuege-vorschuss-storno` exige `lohn-abzuege-vorschuss` dans le MÊME lancement, lui-même
semé par `gf:chefin-vorschuss`. `lohn-abschluss-schliessen` : 2026-10 porte quatre points
ouverts, et « les points ouverts se traitent hors du Lohn — le pupitre fabrique la précondition ».

**DEUX DE CES « ROUGES » N'ÉTAIENT JAMAIS DES CANDIDATES.** `lohn-abschluss-erzwungen` et
`lohn-abschluss-oeffnen` rendent BLOCKED **par conception**, et leur motif le dit :
fermer archive « endgueltig » le livre de chaque Abteilung
(`dokumentationRepository.monatArchivieren`), et aucune réouverture ne le défait ; la seconde
ajoute « 2026-10 est OUVERT — rien à rouvrir, c'est l'état sain ». Elles ne verdiront que dans
la fenêtre destructrice (étape 5). Les compter dans un lot de rejeu était une erreur de
lecture : **un BLOCKED qui protège le monde n'est pas un rouge à reprendre.**

**LES DEUX PASS PERDUS NE VIENNENT PAS DE CE TOUR — ET C'EST UN PIÈGE DE CONSIGNATION.**
`mitarbeiter-kraftstoff-beleg` (BLOCKED) et `mitarbeiter-fahrzeug` (FAIL) ont l'air d'être
tombés le 25.09. Ils n'y sont pour rien : le tour n'a joué que `lohn`, `fuhrpark` et
`material`, et aucune liste `UMSPIELER` de ces trois-là ne nomme ces ancres. Leurs lignes
portent `zeit: 2026-09-24T20:03:14Z` — le **tour 13** de la veille, celui que `a26e7f8c`
(24.09, 22 h 05) décrit. Elles dormaient **non consignées** dans l'arbre de travail depuis
deux heures, et un `git add docs/AUTOPILOT/VT2609/PROBE/` en bloc les a fait entrer dans le
même commit que les nouvelles (cinq lignes au total : ces deux-là plus `mitarbeiter-push`,
`mitarbeiter-erstlogin`, `mitarbeiter-sans-fiche`, déjà rouges).

Donc `a26e7f8c` n'a pas failli : il a corrigé le CODE deux minutes après ces lignes, et un
correctif de code ne répare pas une ligne déjà écrite sur le disque. **Le tour du 25.09 a rendu
+5 sans aucune régression** ; le −2 est comptable.

Deux règles en sortent. D'abord : avant de consigner un tour, **regarder les `zeit` des lignes
qu'on indexe** — un registre non consigné garde les verdicts de tous les tours précédents, et
`git add` d'un dossier entier les publie sans le dire. Ensuite : ces deux ancres ne se réparent
pas en retirant leurs lignes — le dernier verdict vaut, et personne ne corrige un taux en
éditant un fichier. Elles attendent un vrai rejeu de `mitarbeiter`, que le garde de `a26e7f8c`
protégera cette fois, ou le tour de confirmation qui rejoue les 469 sans `--nur-offen`.

**ET UNE RECETTE SE TROMPE DE REMÈDE.** `fuhrpark-panne-melden-ma` (FAIL) conclut : « le paquet
servi bat encore son titre sur `fz.modell` — déployer le correctif `fz.name` avant de rejouer ».
C'est faux, et vérifié aux deux paquets : celui qui a joué (`index-CEsr82_1.js`) comme celui
servi (`index-BKm7GcEu.js`) portent tous deux `n.name`, jamais `.modell`. Le correctif est en
ligne depuis le 24.09. La moitié de nom qui manque à la boîte vient donc d'ailleurs — le même
objet `meins` nourrit la carte ET la boîte, et la carte affichait bien « BE-FP1 A · BE-FP1
Prüfwagen ». **Ne pas déployer ce correctif-là en croyant régler l'ancre : il y est déjà.**

Deux rouges de `material` ne sont **pas** de ce lot et ne verdiront pas au rejeu :
`material-vorschlaege-radar` et `material-mitarbeiter-entfernt` attendent autre chose.
Le registre en compte quatre pour `material` et quatre pour `fuhrpark` ; les six réparées
en couvrent les quatre de `fuhrpark` et seulement deux de `material`.

C'est donc l'étape 2 qui décide du reste : un tour joué sur un build en retard refait
rougir ce qui est déjà réparé.

## Le chemin des 100 %, compté le 25.09 — et l'étape 5 en prend 46

Ce document a longtemps dit « ~20 attendent la fenêtre destructrice ». **C'est faux, et le
chiffre est bien meilleur : 46.** Il ne se devine pas, il se compte — `be-schluss.mjs --liste`
imprime le plan, et son croisement avec les non-PASS du registre le dit.

Le plan ne porte plus vingt étapes mais **soixante-dix-sept** : les fragments des autres agents
sont arrivés dans `BE-SCHLUSS.d/`, et ils prennent des ancres qu'aucun tour ordinaire ne peut
jouer. Trois exemples qui renversent des conclusions écrites plus haut :

- `mitarbeiter-erstlogin` et `mitarbeiter-sans-fiche` ne demandent PAS « un compte d'un autre
  type ». Le fragment `BE-SCHLUSS.d/mitarbeiter.json` les joue sous m14, en détruisant puis
  restaurant sa fiche (étapes 74 et 75, `JOSAN_BE_SCHLUSS_SPIELER=m14`).
- `master-mitarbeiter-crud`, que j'avais classé « vrai défaut de code », a son second temps au
  plan (étape 73) : son journal se relit APRÈS la restauration de A.
- `material-mitarbeiter-entfernt` a un troisième temps (étape 72).

Le compte exact, sur le registre à 411 : **le plan prend 46 des 58 rouges.** Douze restent
dehors, et chacun a une cause nommée :

| Ancres | Cause | Ce qu'il faut |
|---|---|---|
| `mitarbeiter-kraftstoff-beleg`, `kraftstoff-tankbeleg-pruefen`, `kraftstoff-pruefung-wieder-oeffnen` | la chaîne A se libère au tour SUIVANT | relancer le conducteur |
| `master-einladen` (hors plan : `-rollen-editer`, `-passwort-reset`, `-aktivieren-deaktivieren`, `-compte-supprimer`, `-ma-konto-einladen`) | « Error sending invite email » | le SMTP du projet staging |
| `mitarbeiter-push` | « kein_schluessel » | les clés VAPID du serveur |
| `master-schreibrecht-case`, `-standard` | aucune ligne de la matrice ne porte la signature exigée | une précondition à fabriquer |
| `master-personalakte-trennen` | la migration n'a rien eu à déplacer (`{verschoben:0}`) | un cas à semer |

Soit, en additionnant : 411 → **457** par l'étape 5, → **460** par un second tour, → **465**
par le SMTP, → **466** par les clés push, → **469** par les quatre derniers. **Les 100 % sont
atteignables, et la fenêtre destructrice en est les trois quarts.**

Deux choses vérifiées le 25.09 sur ce plan, depuis un conteneur : il **valide**
(`--liste` sort 0, empreinte `e0099e584699`) et son banc est vert
(`v10.be-schluss.test.js`, 105 bancs). Ce qui manque n'est pas le plan, ce sont ses trois
gestes préparatoires — et ils demandent un **vrai jeton `sbp_`** : la porte SQL a répondu
« JWT could not be decoded » avec le `SUPABASE_ACCESS_TOKEN` posé dans l'environnement de ce
conteneur, qui n'est ni un PAT `sbp_` ni un JWT. Les trois gestes sont donc au pupitre, sur un
poste où `supabase login` a été joué.

### L'ordre qui économise une fenêtre : le SMTP AVANT la séquence

Vérifié sur le registre vivant du 25.09 (411 PASS, lu dans le paquet servi) : le plan prend
bien **46** des 58, et **12** restent dehors. Mais `--liste` imprime, à l'étape 57 :

```
57  geste·hors  master  master-einladen  JOSAN_BE_EINLADEN=1
    pupitre JOSAN_BE_EINLADEN_EMAIL : ABSENT, l etape sera sautee
```

`master-einladen` est donc **dans** la fenêtre, mais sautée faute d'adresse — et elle
appartient à la même famille que les cinq ancres restées dehors (`master-rollen-editer`,
`-passwort-reset`, `-aktivieren-deaktivieren`, `-compte-supprimer`, `-ma-konto-einladen`),
toutes arrêtées par le même message : « Error sending invite email ». **Six ancres pour un
seul réglage**, et l'une des six est à l'intérieur de la séquence.

D'où l'ordre : **régler le SMTP du projet staging, poser `JOSAN_BE_EINLADEN_EMAIL`, PUIS
jouer la séquence.** Dans l'autre sens, la fenêtre saute `master-einladen`, l'ancre reste
rouge, et il faut rouvrir une fenêtre destructrice pour elle seule — le geste le plus coûteux
de toute la campagne, pour une ligne de configuration.

Et ne pas se contenter de poser l'adresse sans régler le SMTP : l'étape jouerait alors pour
échouer, et **un FAIL arrête la fenêtre** (règle B). Sautée, elle ne coûte rien ; jouée sans
SMTP, elle coûte la séquence.

## L'ALARME du 25.09 à 10:38 était FAUSSE : la maison était rendue

La séquence a rendu **5** — `AUCUNE restauration de la photo A n a rendu PASS : la maison
n est peut-etre PAS rendue`. Le « peut-être » se lève, et il se lève par les chiffres que
la séquence a elle-même écrits. **Ne pas rejouer la restauration à la main sur cette
preuve-là** : elle est déjà faite.

`master-backup-restaurer` a été joué trois fois (passage 1, passage 2, réparation). Le
compte des lignes `backup_wiederhergestellt` au Verlauf, relu après chaque geste :

| geste | avant | après | attendu par la recette |
|---|---|---|---|
| passage 1 | 0 | **2** | 1 |
| passage 2 | 2 | **2** | 1 |
| réparation | 2 | **2** | 1 |

**C'est un point fixe, et c'est la preuve.** La photo A porte 0 ligne. Si la restauration
ne remettait pas le journal à celui de A, le compte grimperait à chaque passage — 2, puis
4, puis 6. Il ne bouge pas. Le journal est donc bien écrasé par celui de A à chaque fois,
puis le geste écrit ses lignes. Trois passages concordants disent ce qu'un seul compte ne
pouvait pas dire.

S'y ajoutent : `arbeit.ok = true` aux trois passages (le travail de restauration est allé
au bout — sinon BLOCKED, pas FAIL), **aucun bandeau d'arrêt** (`abbruchband` vide, alors
que S94 en a fait exprès un témoin persistant), et le rechargement de l'écran réussi. Et
les tables, elles, sont rendues à la photo A des tables : 205 tables, empreinte
`48f9534aacf0…` **redite par une relecture séparée**, `abweichungen: []`.

### Pourquoi la recette ne pouvait pas le dire : deux clauses, deux défauts

`master-2.mjs:1822-1831` rend FAIL avant d'atteindre sa propre preuve principale. Les deux
clauses qui barrent la route sont indépendantes de la restauration.

**① Le point de retour `↩` n'apparaît jamais.** `anzahlRueckwege = 0` aux trois passages.
Ce n'est pas la restauration qui l'effacerait : `VOR_WIEDERHERSTELLUNG_KEY`
(`src/lib/backup.js:235`) est une clé `backup:*`, donc **hors de `BACKUP_KEYS`** (`:223`,
qui n'est que du `state:*`), et le plan de restauration ne parcourt que les clés de la
photo (`:1304-1315`) : l'instantané écrit juste avant survit au geste. Et l'écran ne le
désarme pas — `DiagnoseView.jsx:620` appelle `backupWiederherstellen(obj, { wer })` en
laissant `schnappschuss` à son défaut `true`.

Il reste une seule explication, et elle est dans le code :

```js
// src/lib/backup.js:1286-1289
if (schnappschuss) {
  try { await sSet(VOR_WIEDERHERSTELLUNG_KEY, await sammleBackup()); }
  catch (e) { console.warn("[backup] Schnappschuss vor der Wiederherstellung", e); }
}
```

L'écriture dépose une photo **entière** de la maison. Si elle tombe — un magasin plein est
le candidat évident — la restauration continue **sans chemin de retour**, et rien ne le
dit : pas de toast, pas de bandeau, une ligne de console. La décision S94 juste au-dessus
(`:236-245`) a justement créé un bandeau persistant pour qu'une restauration coupée ne
laisse pas « l'écran muet » ; la même rigueur n'a pas été appliquée au point de retour
perdu. Tant que ce défaut tient, `master-backup-rueckgaengig` est **impossible par
construction**, et `master-backup-restaurer` tombe sur `if (!rueckweg)` avant toute autre
lecture.

**② Une restauration fait compter deux lignes là où la recette en attend une.** Mesuré aux
trois passages. Ce qui est écarté : il n'existe qu'**un seul** `logEreignis` avec
`aktion: "backup_wiederhergestellt"` (`backup.js:1417`), le second étage des tables n'en
écrit aucun, et la cloche `wiederherstellungGlocke` (`:497-507`) est une **notification**
envoyée à `dispo:chefin` — or `verlaufListe` (`src/lib/verlauf.js:336-339`) ne lit que le
journal d'événements et n'y mélange aucune notification. La cause n'est donc pas trouvée,
et elle n'est pas devinée ici. Elle se lit sur l'écran : Verlauf, archive dépliée,
recherche `backup_wiederhergestellt`, et on regarde les deux lignes. `sicherungsZaehler`
(`master-2.mjs:1068-1075`) ne garde que `{ roh, exakt, grund }` — les lignes sont perdues,
il faut donc les relire.

Tant que ② n'est pas tranché, on ne sait pas qui a tort : l'app qui écrirait deux fois, ou
l'attente `wh_in_a + 1` de la recette. C'est la première chose à faire avant de rouvrir
une fenêtre destructrice pour ces deux ancres.

### Ce que l'ALARME n'a pas coûté

Le registre reste à **411 / 469**. Chaque étape de la séquence tourne avec
`--register-nur PASS,FAIL` : la cascade de BLOCKED qui a suivi la fenêtre n'a rien pu
abaisser, et les FAIL écrits l'ont été sur des ancres déjà rouges.

### Les deux défauts, tranchés — et ce qu'il reste à savoir

**② est résolu, et c'était la recette.** Un geste de restauration écrit **une** ligne
d'événement (`domaene: "system"`, `aktion: "backup_wiederhergestellt"`,
`src/lib/backup.js:1417`) et **une** trace de cloche (`domaene: "notifications"`,
`aktion: "notification_gesendet"`, dont les `details` NOMMENT le type,
`src/modules/notifications/repository.js:860-865`). Or la recherche du Verlauf ratisse les
`details` :

```js
// src/lib/konsequenzen.js:192-194
const heu = [e.aktion, e.akteur, e.rolle, e.text, e.grund, e.konsequenzen,
  e.details ? JSON.stringify(e.details) : ""].map(n).join(" ");
```

Les deux lignes portent donc la même chaîne, et `codeZaehlen` — qui est une **recherche
plein texte**, pas un compte d'actes — les prend toutes les deux. L'app a raison : c'est
l'attente « une entrée par geste » qui a vieilli, le jour où le banc SPUR a donné un procès
verbal aux cloches.

**Le correctif est un filtre, pas une arithmétique.** Compter 2 au lieu de 1 graverait
l'accident dans la recette : une cloche de plus, ou de moins, et le compte redevient faux
sans que personne ne sache pourquoi. `codeZaehlen` prend désormais un `bereich` optionnel,
pose le premier `<select>` de `.vlf-filter` — l'écran écrit ce contrat à l'intention des
recettes (`VerlaufView.jsx:430-437`) — et **le relit à chaque tour** : un filtre qui ne
prend pas ne rend pas un compte trop grand, il rend `ok: false`. `sicherungsZaehler` passe
`{ bereich: "system" }`.

Et `gelesen` **garde les lignes**, désormais. Le 25.09 il ne retenait que
`{ roh, exakt, grund }` : quand le compte a surpris, la preuve qui l'aurait expliqué en un
regard n'existait plus, et il a fallu relire le code de l'app pour retrouver la seconde
ligne. Six lignes de journal pèsent moins qu'une fenêtre destructrice rouverte pour
comprendre un chiffre.

**Le même piège dort ailleurs, et il n'a pas été touché.** `backup_erstellt` a aussi sa
cloche (`backup.js:406`), donc `verlaufZaehlen(page, o, CODE.erstellt)` compte double lui
aussi. Les ancres qui l'emploient sont PASS aujourd'hui — leurs contrôles ne sont donc pas
des « +1 » sur ce compte. **Ne pas leur appliquer le filtre sans l'avoir vérifié** : ici,
un correctif à l'aveugle ferait rougir du vert. `backup_wiederherstellung_rueckgaengig` et
`backup_wiederherstellung_abgelehnt`, eux, n'ont pas de cloche — leurs comptes étaient
justes, et le `rg = 0` mesuré le confirme.

**① n'est pas résolu, et sa cause ne se trouvera pas d'ici.** L'écriture du filet dépose une
photo ENTIÈRE de la maison ; elle tombe sur le staging, et le banc prouve qu'elle passe en
mémoire. Le magasin plein reste le candidat — S94 avait déjà son cas « la platte est
pleine » — mais ce n'est pas établi, et ce n'est pas écrit ici comme si ça l'était.

Ce qui **est** fait : la perte ne se tait plus. Elle se dépose sous
`RUECKWEG_VERLOREN_KEY = "backup:rueckweg_verloren"` — une clé `backup:*`, hors de
`BACKUP_KEYS`, sinon une restauration ressusciterait un marqueur périmé —, elle voyage dans
le résultat (`rueckwegVerloren`), elle laisse **sa** ligne de Verlauf, et la Diagnose la
rend **sur la carte de la Datensicherung, à la place qu'aurait prise la ligne ↩**. Ce
dernier point est ce qui compte pour la campagne : `sicherungKarteLesen` lit déjà le texte
entier de la carte, donc **le prochain passage nommera la cause dans son propre fichier de
sortie, sans un mot de recette en plus.**

Deux choses apprises en l'écrivant, et gardées :

- **La ligne de Verlauf doit s'écrire APRÈS le plan.** Écrite dans le `catch`, au moment de
  la perte, elle était effacée quelques instants plus tard par le journal de la photo. Le
  banc l'a montré au premier essai. C'est la doctrine de S94, et c'est pourquoi la ligne de
  la restauration elle-même s'écrit après les clés. La mémoire, elle, vit hors de la photo
  et n'a pas ce souci.
- **`schnappschuss: false` reste une porte légitime** (le banc du 04.09 la tient) : la perte
  ne se signale que quand le filet était demandé et n'a pas pu être posé.

### Ce que ça change pour les 46 de la fenêtre

`master-backup-restaurer` tombe sur `if (!rueckweg)` **avant** le compte
(`master-2.mjs:1822-1826`). Donc ② seul ne le fait pas passer : il faut ① aussi, et ① a
besoin d'un passage sur le staging pour livrer sa cause. L'ordre est donc :

1. **Déployer** (le correctif vit dans le paquet servi — sans déploiement, la carte ne dira
   rien de neuf).
2. Rejouer **`master-backup-restaurer` seul**, hors fenêtre destructrice : il ne détruit
   rien que la photo A ne rende, et il rapportera le motif sur la carte.
3. Alors seulement décider — et rouvrir la fenêtre une fois, pour les 46.

Rejouer la séquence entière avant d'avoir ce motif, ce serait payer la fenêtre la plus
coûteuse de la campagne pour relire un chiffre qu'un seul geste suffit à obtenir.

### Le rejeu a nommé la cause : la collision du n°428 coupait une restauration saine

Le rejeu de l'ancre seule — la chose exacte que la section ci-dessus recommandait — a rendu
un FAIL **différent**, et bien plus utile :

```
⛔ Wiederherstellung abgebrochen — „state:notifv2" 10:04
   171 von 265 Schlüsseln geschrieben, 94 ausstehend
```

Plus de silence : un bandeau persistant, une clé nommée, un rang dans le plan. C'est le
chemin S94, et il a fait son travail.

**Le mécanisme, lu dans le magasin.** Le n°428 (`src/lib/storage.js:446`) refuse
**localement** toute écriture d'une clé que le serveur a déjà refusée et que **rien n'a relue
depuis** : écrire alors, c'est écrire un état périmé sans condition. Seule une lecture lève
la garde (`:313`). Et `mitWiederholung` (`:1262-1272`) — les dix reprises que le magasin
s'accorde sur une collision — **ne relit pas** : il efface la version, ce qui rend la garde
`nachKollision.has(key) && !versionen.has(key)` **vraie**. Ses dix reprises sont donc toutes
refusées d'avance, sans même atteindre le serveur.

Ce n'est pas un défaut du n°428 : c'est son intention, pour une **saisie**. Une frappe
refusée attend un geste (`ausstandBestaetigen`) plutôt que de passer par-dessus l'écriture
de l'autre onglet. Le fichier le dit mot pour mot.

**Mais une restauration n'est pas une saisie.** Elle ne fusionne pas, elle **remplace**. La
valeur qu'elle écrit n'est pas un état périmé, c'est la photo — elle allait écraser ce que
l'autre écrivain a mis, quoi qu'il ait mis, et c'est exactement ce que l'humain a demandé en
tapant `WIEDERHERSTELLEN`. Relire avant de réécrire ne perd donc **rien** de ce que la garde
protège.

D'où le correctif, et ses bornes : dans la boucle du plan
(`src/lib/backup.js:1430-1474`), une collision déclenche **une** relecture de cette clé et
**une** reprise de cette écriture. Rien d'autre ne change :

- la garde reste entière pour **toutes** les autres écritures de la maison — seule la
  restauration, inconditionnelle par définition, la lève, et seulement pour ses propres clés ;
- **une seconde collision coupe comme avant.** Le bandeau de S94 garde son travail : une clé
  que le serveur refuse deux fois n'est pas une course, c'est un fait qu'il faut lire ;
- trois mesures au banc (partie C du fichier S94) : un refus et la restauration va au bout
  **en écrivant autant de clés qu'un passage sans collision** (la mesure est une comparaison,
  pas un chiffre absolu — le plan n'est pas exactement les clés de la photo) ; deux refus et
  elle coupe en nommant la clé ; aucun refus et rien ne change.

**Ce que ça n'explique pas encore.** Le `↩` manquant des trois passages de la séquence
restait sans bandeau : aucune clé n'avait été refusée ce jour-là. Les deux causes sont donc
distinctes, et celle du filet perdu se lira sur la carte au prochain passage — mais seulement
**après un déploiement**, puisqu'elle vit dans le paquet servi. Le rejeu qui a trouvé la
collision tournait avec la recette neuve contre l'app ancienne : c'est pourquoi il n'a rien
dit du filet.

**L'ordre est donc, et cette fois sans ambiguïté :** `npm run deploy:staging`, puis le rejeu
de l'ancre seule. Le déploiement porte les deux correctifs ; le rejeu dira si la collision
revient, et si le filet nomme enfin sa cause.

#### Précision : c'est la collision du SERVEUR, pas seulement la garde locale

Le motif complet du bandeau, lu dans le fichier de sortie du rejeu, dit
`Kollision: state:notifv2` — **sans** « (veraltet) ». Or les deux messages ne viennent pas
du même endroit :

- `Kollision (veraltet): <clé>` — la garde locale du n°428 (`src/lib/storage.js:459`) ;
- `Kollision: <clé>` — le **refus du serveur** (`src/supabase.js:229-234`), un
  compare-and-swap sur `app_state` dont la `version` attendue ne correspondait plus.

C'est donc le second : un **autre écrivain a modifié `state:notifv2` entre la lecture de la
page et l'écriture de la restauration**. Sur ce staging, la clé des cloches est chaude — 29
comptes, des sentinelles qui émettent au chargement.

Le correctif ne change pas de forme pour autant : la relecture rafraîchit précisément la
`version` que le compare-and-swap exige, et la reprise gagne la course. Et l'argument tient
même mieux ainsi — une restauration dont le travail est d'écraser ce que l'autre a écrit
**doit** gagner cette course, c'est ce que le mot `WIEDERHERSTELLEN` a demandé.

**Le budget reste à UNE reprise, délibérément.** Les trois passages de la séquence n'avaient
pas coupé du tout ; seul ce rejeu-ci l'a fait. La course est donc occasionnelle, pas
continue. Si un second rejeu coupe encore sur la même clé, le budget se relèvera **sur cette
mesure-là**, pas sur une intuition.

#### Ce que « Speicherplatz freigeben » ne dit pas

La phrase « → Speicherplatz freigeben und dieselbe Datei erneut einlesen » que le bandeau
affiche sous le motif est une **ligne fixe de l'écran** (`DiagnoseView.jsx:1275`), montrée
pour toute coupure quelle qu'en soit la cause. Ce n'est pas un diagnostic, et elle ne dit
rien d'un magasin plein. À ne pas lire comme une cause : sur ce rejeu-là, la cause est
nommée juste avant, et c'est la collision.

### Le mur du 25.09 n'est plus l'app : c'est les sept gigaoctets

Trois fois dans la journée, le blocage a été la **machine** et non le code : la cascade
d'« écran INDÉCIS » de la séquence, puis deux rejeux de `master-backup-restaurer` — le second
à **311,6 s** sans mesure, verdict **BLOCKED**, recette jamais jouée (K-1713).

Le conducteur le dit depuis le 11.09 (`scripts/v10/kampagne/be-treiben.mjs:8`) :

> la machine n'a que sept gigaoctets : sous un demi-gigaoctet de libre, la page se fige puis
> repart, et **un geste figé se lit comme un défaut de l'application alors que c'est un
> défaut de la machine**.

**K-1713 fait exactement son travail** en refusant de conclure : jeton vivant devant un écran
indécis ⇒ SANS MESURE, jamais un rouge. Et comme chaque étape tourne avec
`--register-nur PASS,FAIL`, un BLOCKED **n'écrit rien** : le registre ne bouge pas d'un pouce.
Un rejeu qui bloque ne coûte que son temps.

**Le geste sanctionné, et il n'est pas `taskkill`.** Sur Windows le lanceur emploie le Chrome
du poste (`gemeinsam.mjs:87` — `C:/Program Files/Google/Chrome/…`), donc tuer `chrome.exe`
emporterait aussi les fenêtres de l'homme. Le dépôt a son outil
(`scripts/v10/schirm/chrome-pool.mjs`, 11.09) :

```
node scripts/v10/schirm/chrome-pool.mjs --liste              qui est ouvert
node scripts/v10/schirm/chrome-pool.mjs --schliessen alle    tout refermer
```

Le pool garde UN Chrome par profil, ouvert entre les recettes, pour éviter quinze secondes de
lancement par geste. À la fin d'une campagne il en reste autant que de profils joués — c'est
là que partent les gigaoctets.

**Et fermer le pool ne coûte AUCUNE session.** C'est la leçon du 14.09, écrite au même
endroit : le lanceur crée lui-même sa session dans la fenêtre où il mesure
(`oeil/vt2609-anmeldung.mjs`), justement parce qu'un navigateur ouvert « pour vérifier la
session » dépensait le refresh token et laissait le formulaire de connexion au suivant — le
lauf `gf` y a perdu trente-trois fonctions. Il n'y a donc rien à préserver en gardant le pool
ouvert, et tout à gagner à le refermer.

**La règle pratique avant tout rejeu :** refermer le pool, vérifier qu'il reste **plus de
1,5 Go** de libre (trois fois le seuil de figement, pour que la marge tienne pendant la
recette), et seulement alors lancer. Sous ce chiffre, ce n'est pas la peine : la mesure
coûtera cinq minutes pour rendre un BLOCKED.

### Les trois ancres du Vorschuss : ce qu'il NE faut pas faire, et la vraie voie

**Ce qu'il ne faut pas faire : basculer le semoir en « prouvé ».** J'ai d'abord cru que les
trois ancres étaient bloquées par un `statut: "à confirmer"` que `semoirAktiv`
(`be-lauf.mjs:210-211`) rejette, et qu'il suffirait de le passer à `prouvé`. **Non.** La
table dit ce que ce statut signifie, et ce n'est pas « en attente » :

> « à confirmer » **documente une paire que le code ne prouve pas**

Et la paire `mitarbeiter:mitarbeiter-vorschuss → gf:chefin-vorschuss` porte son propre motif :

> `chefin-vorschuss` attend « un Vorschuss déposé sous un compte Mitarbeiter
> (rz-ma-vorschuss) » : il **nomme la recette de campagne, pas l'ancre BE**, et prend
> n'importe quelle carte décidable.

Changer ce statut serait écrire dans la table une preuve que personne n'a faite — le « PASS de
complaisance » que ce dépôt refuse partout ailleurs. La table resterait verte et le monde
faux.

**La vraie cause, et elle est nommée par la recette elle-même.** `gf-2.mjs:2035` :

> « aucune carte Vorschuss n'est décidable au 07.10 (aucune au statut beantragt / in Prüfung /
> Rückfrage). La recette NE ROUVRE PAS une décision déjà prise : rouvrir puis accorder
> retournerait le refus prononcé sur un homme réel — une `abzugFaelligkeit` naîtrait et la
> Lohnbuchhaltung verrait au 15 une coupe que l'oracle ne prévoit pas. **Précondition à
> fabriquer par le pupitre** : un Vorschuss déposé sous un compte Mitarbeiter
> (rz-ma-vorschuss) »

Ce refus est **juste**, et il ne faut pas le contourner : une recette qui rouvrirait une
décision pour se donner du travail falsifierait la paie d'un homme dans l'oracle.

**Ce qui manque donc est un semoir, et il n'existe nulle part.** Vérifié : aucune des 26
entrées `saat` de `BE-SEMOIRE.json` ne parle de Vorschuss. Rien dans le tour ne dépose de
carte décidable, et le Vorspiel de `be-treiben` ne joue qu'une ancre
(`chefin-monat-oeffnen`), pas un script de gestes.

La recette pour le faire, elle, **existe** : `scripts/v10/schirm/proben/rz-ma-vorschuss.schirm.mjs`,
jouée sous un compte `mNN` par le joueur officiel (`spielen.mjs`, dont la phrase
« M01 demande un Vorschuss de 300 € » mène à `rz-ma-vorschuss`, `spielen.mjs:229-230`).

**Reste à trancher, et ça ne se tranche pas sans la machine :** faut-il une entrée `saat`
(un semoir du lot mitarbeiter, à écrire) ou un appel de `rz-ma-vorschuss` avant le tour de la
GF ? Les deux sont défendables ; la seconde est ce que `gf-2.mjs` demande littéralement. À
mesurer d'abord sur un seul geste, pas à automatiser d'emblée.

#### Au passage : un en-tête qui décrivait un défaut réparé

`rz-direkt.mjs` existe pour contourner une garde que son en-tête déclarait cassée —
`schirmDeutung` ne reconnaissant « connecté » que par `nav.side-nav`, jamais par la coquille
mobile du Mitarbeiter, ce qui faisait **sauter toute recette `mNN`** (mesure du 11.09). Or la
garde est réparée : `gemeinsam.mjs:340` lit `maApp: .maapp || nav.tabbar`, et `:386` le dit en
clair. La mesure du 11.09 reste écrite — une mesure ne s'efface pas —, mais l'en-tête porte
désormais la date de sa réparation. Un contournement inutile cache les défauts que la garde
attrape.

#### Correction du même jour : le pool n'y était pour rien

Mesuré une heure après avoir écrit la section ci-dessus, avant le rejeu suivant :

```
AVANT  libre 1.61 Go / 7.21 Go, chrome 0 processus
{ "fehler": "TypeError: fetch failed" }        ← --liste
{ "fehler": "TypeError: fetch failed" }        ← --schliessen alle
APRES  libre 1.61 Go, chrome 0 processus
```

**Le serveur du pool ne tournait pas** (`fetch failed` sur la carte
`~/JosanV10/chrome-pool.json`), et **aucun Chrome ne traînait**. Il n'y avait donc rien à
refermer, et le BLOCKED de 311,6 s n'avait aucun coupable à fermer : la machine est
simplement serrée à 1,61 Go sur 7,21, pris par le système et le reste.

Ce qui reste vrai de la section ci-dessus : le seuil du conducteur, le fait qu'un geste figé
se lise comme un défaut de l'app, le refus honnête de K-1713, et le fait qu'un BLOCKED
n'écrit rien. Ce qui était trop rapide : faire du pool **la** cause. Quand il tourne il garde
un Chrome par profil et pèse ; quand il ne tourne pas — et ce jour-là il ne tournait pas — il
n'explique rien.

**La vérification garde donc son ordre, mais pas sa conclusion :** mesurer d'abord
(`chrome N processus` et `libre`), fermer le pool **s'il y a quelque chose à fermer**, et
n'attribuer la famine à des navigateurs résiduels **que si le compte en montre**. Sinon, la
seule marge à gagner est ailleurs : fermer ce que la personne a ouvert, ou accepter que sept
gigaoctets laissent peu de place à un Chrome et à une campagne.

### RETRACTATION, une heure plus tard : il n'y a pas de semoir à écrire, et pas de défaut structurel

La section ci-dessus conclut qu'il manque un semoir Vorschuss « et qu'il n'existe nulle
part ». **C'est faux.** J'avais lu le monde d'un tour ordinaire et pris son BLOCKED pour un
manque du dispositif. Le plan de la séquence dit le contraire, dans ses propres `warum`
(`BE-SCHLUSS.d/gf.json` et `lohn.json`) — la chaîne d'argent y est complète et numérotée :

| rang | ancre | ce qu'elle fait |
|---|---|---|
| 29 | `mitarbeiter:mitarbeiter-vorschuss` | dépose un Vorschuss **NEUF** de 137 € sous une marque neuve, dès qu'aucun dépôt du lot n'attend une décision |
| 30 | `gf:chefin-vorschuss` | l'accorde |
| 31 | `lohn:lohn-abzuege-vorschuss` | le coupe au 15 |
| 32 | `lohn:lohn-abzuege-vorschuss-storno` | reprend la coupe |

Le dépôt du rang 29 est **exactement** le semoir que je croyais absent, et il ne s'arme que
sous la variable de la fenêtre. Hors fenêtre, `chefin-vorschuss` n'a jamais de carte
décidable — d'où le BLOCKED du tour, qui est la santé du dispositif et non son trou.

**Et il n'y a pas non plus de défaut structurel de « lancement ».** J'avais trouvé dans
`lohn-4.mjs:1104` un `const zustand = { vorschuss: null, ksAbzug: null }` en mémoire, avec le
commentaire « cet état ne survit pas au lauf, et c'est voulu », et j'en ai conclu que les deux
`-storno` étaient BLOCKED par construction puisque le conducteur lance un processus par
étape. **Non.** Ce `zustand` est celui du **Kern**. Chaque étape de la fenêtre porte
`env: { "JOSAN_V10_SCHLUSSSEQUENZ": "spielen" }`, qui allume l'**enveloppe**
(`_schluss-fenster.mjs`) : elle écrit un **carnet** — `carnetPfad(anker)`,
`scripts/v10/tmp/schluss-<ancre>.json` (`be-schluss.mjs:942-943`) — qui traverse les
processus, et dont une note « appartenant à une autre photo » est refusée. La mémoire courte
du Kern et la mémoire longue du carnet font deux, et la seconde est précisément ce qui relie
le rang 20 au 21, le 31 au 32.

J'étais à quatre modifications du conducteur — champ `mitAnker`, validateur, lecteur de
verdict, plan — pour réparer quelque chose qui n'est pas cassé. Ce qui m'a arrêté est d'avoir
lu **les données du plan** avant d'écrire le code : ses `warum` nommaient le carnet.

**Ce qui change dans l'arithmétique, et dans le bon sens.** Trois lignes de mon compte du
25.09 étaient comptées deux fois : les trois du Vorschuss, le « vrai défaut d'app »
`lohn-abzuege-kraftstoff-storno` (qui n'en est pas un — sa chaîne est ordonnée 29→30→31) et
`statistiker-alle-zuruecksetzen` (qui n'est pas « à instruire » : c'est l'étape **14** de la
fenêtre, parce que le geste est GLOBAL — 28 décisions dont 27 du monde VT2609, sans variante
sur une sélection). **Les trois sont DANS les 46.**

Il ne reste donc, hors fenêtre, que ce que le compte du plan disait déjà : **46 dedans, 12
dehors**, les 12 dominées par un seul réglage (le SMTP, six ancres) et par les clés VAPID
(une). Le chemin des 100 % ne demande pas plus de code de ma part : il demande **une fenêtre
qui tourne** et **deux réglages**.

### LA CAUSE DU FILET PERDU, nommée par l'écran : `statement timeout`

Le rejeu d'après le déploiement a rendu la ligne que ce mode d'emploi espérait :

```
carte : 💾 Letztes Vollbackup heruntergeladen: Noch keines — …
        ⚠ Kein Rückweg zur letzten Wiederherstellung: 10:02
          — canceling statement due to statement timeout
```

Deux choses d'un coup. **Le paquet servi porte bien les correctifs** : cette ligne n'existe que
depuis ce jour, et elle est vivante. Et **la cause est nommée** : ni collision, ni magasin
plein — le **délai de Postgres**.

**Pourquoi.** `sammleBackup()` rend la maison ENTIÈRE — l'état, les semaines, et **les blobs
des pièces** — et le filet la déposait en **UNE** ligne de `app_state`. Sur une maison de
campagne, cette écriture-là dépasse le délai, et elle tombe **toujours**. Ce n'était donc
jamais une malchance : c'était structurel.

**Et ça explique `retours : 0` en entier** — pas seulement le `↩` manquant, mais l'absence des
deux `↶` aussi. Les quatre filets de la maison écrivent le même bloc :

| filet | ligne |
|---|---|
| avant un reset des tableaux | `backup.js:798` |
| avant un Werksreset | `backup.js:1048` |
| avant la réouverture d'un mois clos | `backup.js:969` |
| avant une restauration | `backup.js:1313` |

**Les trois gestes les plus destructeurs de l'application avaient perdu leur filet**, et
jusqu'à ce jour en silence. C'est un défaut de produit, bien plus grand que les deux ancres
qui l'ont révélé.

#### Le bouton existe, il n'est simplement pas rendu

À dire clairement, parce que la question se pose : **rien à construire dans l'écran.** Le
bouton est écrit et il est conditionnel (`DiagnoseView.jsx:1178-1179`,
`{vorWh && <button …>↩ …</button>}`). Il ne se rend pas parce que `vorWh` est vide. La recette
l'a mesuré : `rueckweg_knopf: null`, `anzahlRueckwege: 0`.

#### Le correctif : une ligne par clé, et l'index EN DERNIER

La restauration écrit les mêmes données en ~265 écritures d'une clé chacune, **et elle
passe**. Le filet fait donc désormais pareil : une ligne par clé sous
`backup:vor_wiederherstellung:t:<clé>`, puis l'index sous la clé d'origine.

**L'ordre n'est pas un détail.** C'est la règle que la maison applique déjà aux blobs et à leur
index — « jamais une référence morte ». Un filet coupé au milieu n'a **pas** d'index, donc il
se lit comme **absent**, et non comme un retour qui mentirait. Le banc le mesure en refusant
un morceau : la perte est nommée, l'index n'existe pas, et la restauration, elle, a bien eu
lieu.

Deux lecteurs, et c'est voulu : la carte prend l'**index** seul
(`vorWiederherstellungBackup`) — elle n'a besoin que de la date, et assembler la maison à
chaque ouverture de la Diagnose serait payer cher un horodatage. Le retour prend le **tout**
(`vorWiederherstellungVoll`), et c'est là, et là seulement, qu'on paie. L'**ancienne forme**
(une ligne portant `keys`) se lit encore : une maison en service ne perd pas son chemin de
retour parce que la forme a changé.

#### Ce qui reste à faire, et qui n'est pas fait

Les **trois autres filets** écrivent toujours en un bloc, par `sicherungAblegen`. Ils tombent
donc encore, et pour la même raison. Je ne les ai pas touchés : leur règle est différente
(« une photo plus pauvre n'écrase jamais une photo plus pleine », R26 ⒜⒝⒞), et la porter aux
morceaux demande de décider ce que « plus pleine » veut dire quand la photo est éparpillée.
C'est un geste à faire les yeux ouverts, pas dans la foulée.

### Deux fichiers d'état : le piège de `--nur-restauration` lancé à nu

Le pupitre a refusé sur *« la séquence a écrit après sa photo A … D'abord :
`be-schluss.mjs --ja-ich-will <empreinte> --nur-restauration` »*. La commande recopiée à la
lettre a répondu *« SEQUENZ-STAND.json ne dit pas qu'une fenêtre a écrit (`schluss.beruehrt`)
: rien à restaurer »*. **Les deux disaient vrai, chacun sur son fichier.**

| qui | dossier d'état | ce qu'il y trouve |
|---|---|---|
| le pupitre | `%USERPROFILE%\JosanV10\be-backup` — il pose `JOSAN_BE_BACKUP_ORDNER` lui-même (`pupitre-schluss.mjs:355-356`) et le transmet à ses enfants | la fenêtre, `beruehrt: true`, l'alarme |
| la commande à nu | `%TEMP%\josan-be-backup` — le défaut de `_master-gemeinsam.mjs:67-68` | un état vide |

**La règle :** toute commande du conducteur lancée hors du pupitre doit porter
`JOSAN_BE_BACKUP_ORDNER` — sinon elle lit un autre fichier, et ce qu'elle en dit est vrai
mais ne parle pas de la séquence. Depuis `4287a275`, le conseil imprimé par `offeneSequenz`
porte la variable, et le refus de `--nur-restauration` va regarder dans `JosanV10\be-backup`
et nomme la fenêtre qu'il y trouve.

Une ligne qui lit d'abord l'état qu'elle va utiliser — pour ne plus jamais lancer sur le
mauvais fichier :

```
$env:JOSAN_BE_BACKUP_ORDNER = "$env:USERPROFILE\JosanV10\be-backup"
$st = Get-Content "$env:JOSAN_BE_BACKUP_ORDNER\SEQUENZ-STAND.json" -Raw | ConvertFrom-Json
"beruehrt=$($st.schluss.beruehrt) restauriert=$($st.schluss.restauriert) tables_rendues=$($st.schluss.tabellen_zurueck)"
```

### Rectification : le mur des 311 s n'était pas la mémoire

Plus haut, ce mode d'emploi attribue les « écran INDÉCIS après 311 s » aux sept gigaoctets.
Deux mesures le contredisent : **311,6 s puis 311,9 s**, deux valeurs quasi identiques, la
seconde avec **1,61 Go de libre** — trois fois le plancher documenté. Une famine ne rend pas
deux fois le même chiffre à trois dixièmes près ; **un plafond, si.** C'est le budget du garde
K-1713 qui est atteint parce que la page ne décide jamais — et le motif le disait : *« jeton
périmé, mais son refresh… »*. La session du profil master était morte.

Ce que la mémoire explique toujours : la cascade de ce matin à **0,81 Go et 9 Chrome**, sous le
plancher. Ce qu'elle n'explique pas : un 311 s reproductible à la marge près. Devant ce motif,
la première chose à regarder est la session (`vt2609-profile.mjs --nur master`), pas les
gigaoctets. Le reposage a rendu `OK master · session déjà ouverte · 6,2 s`, et le §3 du
pupitre est passé aussitôt.

### 25.09, fin d'après-midi : le `↩` existe, et `master-backup-restaurer` rend PASS

`--nur-restauration`, lancé avec le bon dossier d'état, a rendu :

```
FAIL   67. master-backup-restaurer (passage 1)   … le bouton ↩ n est pas sur la carte
PASS   68. master-backup-restaurer (passage 2, reprise du premier)
SAUTE  69. master-backup-rueckgaengig   le premier passage n a pas rendu PASS : le retour
                                        ramenerait a la maison d apres ce passage incertain
```

**Premier PASS de cette ancre dans toute la campagne : 412 / 469.** La séquence ouverte depuis
le matin est fermée, la maison est rendue à A.

**Ce que les deux passages ont prouvé ensemble.** Au passage 1, le toast disait
`✓ Wiederhergestellt (264 Einträge, 7 Wochen)`, **aucun** toast de filet perdu, et le marqueur
⚠ de 10:02 avait disparu de la carte — donc le filet en morceaux **était écrit**. Et pourtant
la carte relue après rechargement ne portait ni ↩ ni ⚠. Au passage 2, qui navigue à neuf
**avant** de cliquer, la carte d'AVANT portait `↩ Stand vor letzter Wiederherstellung: 10:01`
— **l'index était en base depuis le passage 1**. Le passage 1 avait lu la carte avant que ses
lignes asynchrones (↩ / ↶ / ⚠, un aller-retour réseau chacune, `DiagnoseView.jsx:253-254`)
soient rendues ; la ligne 💾, synchrone, l'était.

D'où `101de3e4` : `sicherungKarteLesen` relit jusqu'à ce que deux lectures à 500 ms se
répètent, après 1,5 s, 8 s au plus. Onze lectures passent par elle. Avec ce réglage le passage
1 aurait rendu PASS, et le conducteur aurait joué le **retour** au lieu de le sauter — c'est
pourquoi il faut la fusionner **avant** la fenêtre : dans la fenêtre, la restauration se joue
en fin de séquence, et `master-backup-rueckgaengig` ne se prouve que si le premier passage
passe.

**La chaîne qui a mené là**, pour mémoire, parce qu'elle a duré une journée :

1. le compte du Verlauf comptait la cloche (② — la recette) ;
2. le filet perdu ne disait rien (① — l'app, rendu parlant) ;
3. la collision du serveur coupait une restauration saine (relecture, une reprise) ;
4. le filet dépassait le délai de Postgres en un bloc (morceaux, index en dernier) ;
5. la carte se lisait avant d'avoir fini de se lire (la lecture qui attend).

Cinq causes empilées derrière **un seul** motif de FAIL — « le bouton ↩ n'est pas sur la
carte ». Aucune n'était visible depuis le motif ; chacune n'est apparue qu'une fois la
précédente levée.

### 26.09, la fenêtre est partie — et s'est arrêtée à l'étape 1, la photo A

```
FAIL  1. master-backup-herunterladen  la porte annonce la photo (carte et Verlauf) mais
      aucun fichier josan-backup_*.json n est tombe dans « …\JosanV10\be-backup » en 300 s
ABBRUCH · PAS DE PHOTO A, PAS DE SEQUENCE   (rien n avait ete touche)   CODE 4
```

**Rien de destructeur n'a joué** : la photo A est la première étape, et sans elle le conducteur
refuse tout. Le même geste, dans le même dossier, avait réussi le matin. Le code du
téléchargement (`backupHerunterladen` : `sammleBackup` → Blob → `<a download>`) n'a pas
changé entre `43a15f53` et la tête — le déploiement n'y est pour rien.

**La signature.** La ligne de Verlauf `backup_erstellt` s'écrit **avant** le `JSON.stringify`
de la maison entière — blobs compris. Une page que Chrome tue faute de mémoire **entre les
deux** laisse exactement « carte et Verlauf annoncent la photo, aucun fichier » : neuf Chrome
sur sept gigaoctets, et la recette attendait cinq minutes devant une page qui n'existait plus.

Deux correctifs, tous deux sur ce qui se **dit** :

- **la recette sonde la page à chaque tour d'attente** (`master-2.mjs`, boucle des 300 s) : une
  page fermée ou qui ne répond plus arrête l'attente et nomme la cause — « Chrome a très
  probablement tué la page faute de mémoire ». À l'échéance, elle regarde aussi si le fichier
  est tombé **ailleurs** (`%TEMP%\josan-be-backup`, `Downloads`) ou s'il est encore en
  `.crdownload`, et le nomme. Un fichier égaré ne se prend pas ; il se montre ;
- **le pupitre exige sa marge avant la photo A** : `os.freemem()` sous le plancher (1,5 Go par
  défaut, trois fois le demi-gigaoctet du conducteur, `JOSAN_BE_SPEICHER_MIN_GO` pour le
  changer en connaissance de cause) → ARRÊT au §1, avant de dépenser cinq minutes et une
  ancre.

**Le coût, honnêtement** : ce FAIL est dans `BEWEIS-BE-master.jsonl`, et le dernier verdict
vaut — `master-backup-herunterladen`, verte jusque-là, sera rouge à la prochaine régénération,
jusqu'à la prochaine photo A réussie. C'est le prix d'une fenêtre lancée sans marge.

### La cause de la photo A qui ne tombe plus : Chrome avait mémorisé « bloqué »

Lu dans le profil Chrome master (`%USERPROFILE%\JosanV10\profil-vt2609-master\Default\Preferences`) :

```
profile.content_settings.exceptions.automatic_downloads
  https://josan-app-staging.josan-cockpit.workers.dev:443,*  =>  setting 2      (2 = BLOQUÉ)
```

Chrome mémorise ce refus après un premier téléchargement « automatique » (un `<a download>`
cliqué par script) : le premier passe, **les suivants sont jetés sans un mot** — pas d'erreur
JS, pas de toast, page vivante, dossier accepté, ligne de Verlauf écrite. C'est exactement la
signature des deux fenêtres mortes à l'étape 1. Le matin, un seul téléchargement : PASS. Puis
trois photos A dans la journée dans le même profil : plus rien ne tombe. `Page.setDownloadBehavior`
n'y change rien — il règle **où** déposer, pas **si** Chrome accepte.

**Ce que la recette fait désormais** (`master-2.mjs`, `master-backup-herunterladen`) : elle se
met **entre la porte et Chrome**. Avant le clic, elle retient le Blob que la porte fabrique
(`URL.createObjectURL`) et le nom que le lien porte (`a.download`), sans empêcher le clic. Puis,
pendant l'attente : si Chrome dépose le fichier, il est pris tel quel (préféré, 20 s de grâce) ;
sinon, la recette écrit **les mêmes octets** sous **le même nom** dans le même dossier.
L'empreinte est celle de la porte dans les deux cas, `photoPruefen` relit le fichier hors ligne
comme avant, et `lu.ablage.herkunft` dit lequel des deux chemins a servi. Le FAIL, s'il
revient, dit si les crochets étaient posés et si un Blob a été vu.

**Réparer Chrome, si on veut retrouver le chemin natif** (facultatif, la recette n'en dépend
plus) : profil master **fermé** (aucun Chrome dessus), dans `Preferences`, passer le
`setting` de cette entrée de `2` à `1`, ou supprimer l'entrée. Chrome réécrit ce fichier à sa
fermeture : l'éditer pendant qu'il tourne, c'est perdre l'édition.

Ce qu'il fallait pour arriver là : réfuter la mémoire (page sondée, marge mesurée), écarter le
code (diff vide, aucune erreur JS), et **lire le réglage** plutôt que rejouer une quatrième
fois. Trois cinq-minutes perdues avant ; aucune après.
