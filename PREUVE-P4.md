# PREUVE-P4 — relecture adverse de `2cf3a1ca2` (coord/dispoteam-modern, partie 4 « messagerie moderne »)

Relue le 06.11.2026 dans un worktree jetable, détaché sur `2cf3a1ca2`, avec `node_modules` lié depuis le dépôt principal. Tout s'est fait en local : vitest, Chromium headless avec Vite en local, pglite non requis. Aucune connexion à la prod ni au staging. Aucune branche de lot n'a été modifiée.

## VERDICT : REJETÉ (tête 2cf3a1ca2)

Je n'ai trouvé aucun bloquant de sécurité ou de perte de données. Trois critères demandés échouent toutefois, chacun prouvé par une sonde ou une mesure (M1, M2, M3 ci-dessous) :
- le « bleu » apparaît sans lecture réelle ;
- tout le fil est repeint à chaque tic de présence ;
- ESLint compte 14 nouvelles erreurs.

Un quatrième point est déclaré, mais il compte : le statut 4.3 n'est pas branché, et le droit d'écriture choisi pour lui n'est pas le bon (M4).

## 0. Identité du lot

| annoncé | mesuré |
|---|---|
| patch-id `c17e8c96e6ad85f8f40c6a970f395e8b304931c5` | **exact** pour `git diff 6e4e87ca9 2cf3a1ca2` |
| « un commit au-dessus de 6e4e87ca9 » | **faux** : le parent de `2cf3a1ca2` est `073e02c4c` (la passation, +31 dans DISPOTEAM-ALLE.md), et c'est lui qui est au-dessus de `6e4e87ca9`. Le commit seul compte 28 fichiers, +1400/−66, avec le patch-id `37e1125a1b07945f003f988dc18674ee68de3b2f`. |
| 29 fichiers, +1431/−66 | exact pour la plage `6e4e87ca9..2cf3a1ca2` |
| 0 dépendance, 0 migration | exact : package*.json et supabase/ ne sont pas touchés |
| App.jsx non touché | exact : `src/legacy/App.jsx` fait 22520 lignes et n'apparaît pas dans le diff |
| roles.js 1901, styles.js 21440 | exact (`src/lib/roles.js` 1901, `src/styles.js` 21440) |
| aucun artefact fabriqué | exact : aucun LIENS-*.json, gate-sweep.json, *.kontrolle.json ni ANKER-* dans le diff |
| table de 455 emojis en 8 groupes | 455 et 8 groupes (smileys 93, gesten 60, herzen 64, arbeit 80, verkehr 29, natur 47, essen 45, symbole 37). L'en-tête du fichier et DISPOTEAM-MODERN.md disent pourtant « ~300 » / « 300+ ». 💧 est en double (voir m2). |

## 1. Bancs

| banc | 6e4e87ca9 + nouveaux bancs (sources reculées) | 2cf3a1ca2 |
|---|---|---|
| dispoteam-modern.test.jsx (22) | ROUGE : la suite ne charge pas (`Cannot find module '../components/Moderne.jsx'`) | 22/22 verts |
| dispoteam-modern-browser.test.js (4, plus « Aufnahmen » sauté hors DT_FOTOS) | ROUGE 3/4 (timeout, `praesenzSpeicher.js` n'exporte pas `schreibtEmpfangen`). « kein Netz » passe trivialement. | 4/4 verts |
| `npx vitest run src/modules/dispoteam` | — | 10 fichiers, 101 tests passés, 1 sauté |

Banc navigateur rejoué (n=1000, p=40) : 0 rendu du fil par frappe, et chaque commit par frappe reste sous 16 ms. **L'annonce tient pour la frappe.** Voir M2 pour la présence.

**Banc praesenz-kanal ajusté (mock de useState)** : ce n'est pas un affaiblissement. L'ancien fichier, rejoué sur 2cf3a1ca2, tombe 4/4 sur `TypeError: Cannot read properties of null (reading 'useState')`, parce que le hook appelle maintenant `useAktivitaet`. Le mock rend la valeur initiale. Toutes les assertions restent identiques, y compris les clés exactes `["ansicht","name","seit"]` et l'absence de « @ ». Une lacune demeure : aucun banc ne vérifie le `track` à chaque changement de `zustand` (mutant M9 survivant).

## 2. Mutants (les miens, 18)

Chaque mutant a été joué sur dispoteam-modern.test.jsx et praesenz-kanal, et en plus sur le banc navigateur pour M17 et M18. Résultat : **14 tués, 4 survivants.**

| # | mutant | résultat |
|---|---|---|
| M1 | l'expéditeur se marque lui-même `zugestellt` (`!istVon` retiré) | tué |
| M2 | un tiers marque `zugestellt` (test du destinataire retiré) | tué |
| M3 | la fusion de `zugestellt` écrase au lieu d'unir | tué |
| **M4** | **la fusion des réactions ignore le serveur (`l = ln`)** | **SURVIT** |
| M5 | le statut est écrit dans toutes les entrées | tué |
| M6 | un statut expiré reste visible | tué |
| M7 | « schreibt » sans throttle | tué |
| M8 | `zustand` toujours présent dans la charge | tué |
| **M9** | **`track` sans dépendance `nutzlast.zustand` (aktiv/abwesend jamais diffusé)** | **SURVIT** |
| M10 | `gelesenAm` non posé | tué |
| M11 | bleu dès `zugestellt` | tué |
| M12 | statut sans longueur max à l'écriture | tué |
| M13 | la citation garde un e-mail comme nom | tué |
| **M14** | **Kopf `zustellen` sans garde en vol** | **SURVIT** |
| M15 | réaction forgée au nom d'un tiers dans `reaktionUmschalten` | tué |
| **M16** | **statut lu sans troncature (80)** | **SURVIT** |
| M17 | `FadenListe` sans `memo` | tué (banc navigateur) |
| M18 | poignées `h` instables (deps `[text]`) | tué (banc navigateur) |

M4 survit pour une raison de construction. Les deux tests « gleichzeitig » passent par `seriellesRepository`, donc par la même file d'onglet : chaque geste relit le serveur à neuf, et `reaktionenZusammenfuehren` ne voit jamais d'`alt` périmé. La protection entre appareils, celle qui compte, n'est couverte par aucun banc. Ma sonde U1 montre que le code est juste aujourd'hui : serveur `{👍:[k-c]}`, alt `{}`, neu `{👍:[k-b]}` donnent `["k-c","k-b"]`.

## 3. Constats

### Bloquant
Aucun.

### Majeur

**M1 — « 2 bleues = lu » apparaît sans lecture, onglet caché** (`src/modules/dispoteam/components/DispoTeamPanel.jsx:280-286`)

L'effet « gelesen » marque lu toute arrivée dans un fil ouvert. Il ne consulte ni `document.visibilityState` ni l'état `useAktivitaet`.

Sonde P2 (Chromium) :
1. Ida a ouvert le fil avec Ben.
2. L'onglet passe en `hidden`, et `useAktivitaet` vaut alors `abwesend`.
3. Ben envoie « Bist du da? ».
4. Le magasin contient ensuite `readBy:[k-0, ida@…, k-ida]`, `gelesenAm:{k-ida:…}` et `zugestellt:{k-ida:…}`.

Ben voit donc les deux coches bleues et « Gelesen hh:mm », alors que la même application annonce Ida « abwesend ». Le marquage existait déjà pour `readBy`. La partie 4 en fait pourtant une promesse explicite, horodatée et bleue.

Correctif attendu : ne marquer `gelesen` que si l'onglet est visible et le fil en vue, et rejouer le marquage au retour sur `visibilitychange`.

**M2 — tout le fil est repeint à chaque tic de présence** (`DispoTeamPanel.jsx:559` → `224` / `146`)

`kollege` est recalculé par `teamListe(... praesenz ...)`, ce qui donne un nouvel objet à chaque synchronisation de présence. Il entre ensuite comme prop dans `FadenListe` et dans chaque `Blase`, qui sont mémoïsés. Le `memo` ne sert donc à rien dès qu'un collègue rejoint, part, ou bascule aktiv/abwesend.

Sonde P1 (n=1000, p=40) : on change cinq fois le `zustand` d'un TIERS (Clara). On obtient 5 rendus du fil sur 5, avec des commits de **293 / 168 / 127 / 212 / 105 ms**, en headless sans bridage CPU.

La partie 4.2 multiplie justement ces tics : chaque passage aktiv/abwesend d'un des 40 profils en provoque un. Le banc ne mesure que la frappe.

Correctif attendu : passer un `kollege` stable, mémoïsé sur email, id, zustand, online et ehemalig, ou ne transmettre au fil que les champs dont il a besoin.

**M3 — ESLint sur les fichiers touchés : 14 nouvelles erreurs** (10 → 24)

Nouvelles :
- `no-unused-vars` : `_g`, `_x`, `_z` dans logic.js:556, `_alt`/`_r`/`_w` dans modern.js:157/181/183, `_w` dans praesenzSpeicher.js:63 ;
- `react-hooks` « Cannot access refs during render » : 3 de plus dans DispoTeamPanel.jsx (412 ×2 et 414, les poignées `griffe`) ; 277 et 290 existaient déjà au parent (l. 226 et 238) ;
- « Cannot call impure function during render » : DispoTeamPanel.jsx:88 est nouveau (`jetzt = Date.now()` en paramètre par défaut de `TeamListe`) ; 236 existait déjà au parent (l. 196) ;
- `react-refresh/only-export-components` : Moderne.jsx:14 et bank.jsx:68 ;
- `no-undef process` : dispoteam-modern-browser.test.js:92.

Le critère « 0 nouvelle erreur » n'est pas rempli. Les erreurs `_x` reprennent un motif déjà en faute au parent (`_r` dans logic.js).

**M4 — 4.3 statut : l'écriture n'est pas branchée, et le droit choisi est celui du registre entier** (`src/legacy/App.jsx:5577`, et `DispoTeamPanel.jsx` `MeinStatus`)

App.jsx ne passe pas `setDispoProfiles` au Kopf (le jeton est en attente, c'est déclaré). `MeinStatus` n'apparaît donc jamais dans l'application.

Une fois branché, il écrirait `state:dispoprofiles` en entier par `spiegelSchreiben`. Côté serveur, cette clé est « schreiben: ganz », avec la matrice `config.write|rechte.write|schreiben.buero|schreiben.verwaltung` (migrations 20261103180000:185 et 20261027040770:376). Deux conséquences :
- un Dispo sans ces droits ne peut pas poser son propre statut ;
- un Dispo qui les a peut écrire le statut, et le reste, de n'importe quelle entrée.

« `statusSetzen` n'écrit que l'entrée de l'utilisateur » est vrai **côté client seulement** (sonde U6 : les autres entrées restent les mêmes objets). Le CAS évite toute perte silencieuse : en cas de collision, l'écriture est refusée avec un toast. Il faut une écriture « mon entrée seulement » côté serveur avant de livrer 4.3.

### Mineur

- **m1** — Annonce de base inexacte : le lot est à deux commits de `6e4e87ca9`, pas un. Le patch-id et les chiffres annoncés valent pour la plage qui inclut la passation `073e02c4c`. Voir §0.
- **m2** — `src/modules/dispoteam/emojiTabelle.js:14-15` : 💧 figure deux fois (natur « tropfen wasser », essen « wasser »). La recherche « wasser » rend deux boutons avec la même `key` React (`Moderne.jsx:86`). L'en-tête dit « ~300 » alors qu'il y en a 455.
- **m3** — `Moderne.jsx:134` : `ZitatKarte` affiche `z.name` tel quel. Seul `zitatNorm`, à l'écriture, retire un nom qui contient « @ ». Rien ne nettoie à la lecture, et le nom ne passe pas par `nameSauber`/`anzeigeName`. Sonde U7 : une citation `{name:"max.muster@firma.example"}` affiche l'adresse. Autres détails :
  - `modern.js:266` : la citation stocke `von` = l'e-mail de l'expéditeur quand `fromId` manque ;
  - `DispoTeamPanel.jsx:487` : `zitat.name || name` affiche le nom du COLLÈGUE quand je cite mon propre message sans `fromName`.
- **m4** — `DispoTeamPanel.jsx:236` : `jetzt` est figé sur `dispoMsgs`. Un statut expiré du collègue reste affiché dans l'en-tête (`kStatus`, l. 428) jusqu'au prochain mouvement de la liste. Une Erinnerung échue n'apparaît pas non plus avant ce mouvement, alors qu'avant le lot une frappe suffisait. Enfin, « zuletzt … » ne se met pas à jour.
- **m5** — `logic.js:574` : quand `neu` porte un message absent d'`alt`, la base du diff des réactions devient le serveur. Les réactions des autres présentes au serveur sont alors retirées (sonde U2 : `{👍:[k-c]}` donne `null`). C'est un chemin marginal, que `zustellen` et `reagieren` n'empruntent pas.
- **m6** — « schreibt… » (`praesenzSpeicher.js:56-57`, `hooks.js`) :
  - la charge `{von, an}` part à tout le canal Dispo, si bien que chacun sait qui écrit à qui ;
  - `von` n'est pas vérifié à la réception, donc n'importe quel membre peut simuler « X schreibt » ;
  - le throttle est global à l'onglet et non par destinataire.

  Coût mesuré (sonde P3) : 100 frappes en 8,7 s donnent **3 broadcasts**, soit au plus 1 toutes les 3 s. C'est conforme. `useAktivitaet` ne provoque aucun re-rendu par frappe (0 rendu sur 100).
- **m7** — Pas de garde serveur sur `state:dispomsgs`, ce que `repository.js` dit (« keine Garde »). Un client modifié peut écrire le `zugestellt`, le `gelesenAm` ou une réaction au nom d'un autre, car la fusion accepte toute clé (sonde U3). C'est hérité, comme pour `readBy` et le texte. Les chemins honnêtes, eux, n'écrivent que leur propre clé : M1, M2 et M15 sont tués, et la sonde U4 rend `[]` pour l'expéditeur comme pour un tiers. À noter : `zugestelltSetzen` n'a pas de garde propre, il dépend de l'appelant.
- **m8** — Statut : l'`emoji` accepte n'importe quelle chaîne de 16 caractères. La sonde U5 accepte `<b>ZZZ…`, échappé par React, donc sans XSS. Le texte est tronqué à 80 à l'écriture et à la lecture (U5 : 10 000 caractères donnent 80). Aucun banc ne couvre la troncature à la lecture (M16).
- **m9** — Les captures sont toutes en clair. Ma capture locale en sombre à 390 px (annexe `sondes/dark-390-haken.png`) est lisible et ne déborde pas horizontalement. Sur `desktop-1440-status.png`, le bandeau PushEinladung chevauche son titre (« Be… au… ») ; ce composant est antérieur au lot. Dans la Schnellwahl (`DispoTeamPanel.jsx:584`), le point d'avatar ne reçoit pas `zustand`, si bien que Clara (abwesend) y apparaît en vert.
- **m10** — `DispoTeamKopf.jsx:38-46` (lecture du code) : une arrivée pendant une écriture en vol est sautée par la garde. Si cette écriture rend `gesetzt:false`, la clé ne change pas et la coche grise attend le prochain mouvement de la liste. Ce n'est pas une boucle : sans rien de neu, rien n'est écrit, comme le confirme le banc. M14 survit.

## 4. Les questions posées, réponse courte

**Coches**
- Un expéditeur peut-il marquer « zugestellt » ou « gelesen » ? Non par l'UI (M1 tué, U4). Oui par un client forgé (m7, hérité).
- Un tiers peut-il écrire celui d'un autre ? Même réponse.
- L'écriture groupée peut-elle écraser un message arrivé entre-temps ? Non. `zustellen` est sérialisé (`seriellesRepository`), relit à neuf, fusionne le diff et écrit avec CAS (`sSet`, version, rejeu sur collision).
- Le bleu sans lecture réelle ? **Oui (M1).**

**Présence et statut**
- Peut-on écrire la présence d'un autre ? Non : c'est la clé de présence de son propre canal.
- Peut-on écrire le statut d'un autre ? Côté client non. Côté serveur, oui pour qui a le droit du registre (M4).
- HTML ou texte énorme ? Échappé, tronqué à 80.
- Écritures en boucle ? Aucune : `track` seulement au changement, `zustellen` rien si rien, statut expiré masqué sans écriture.

**Réactions**
- Perte concurrente entre deux personnes ? Non aujourd'hui (U1, CAS). Le diff n'est cependant pas banqué (M4 survit).
- Réaction forgée au nom d'un autre ? Pas par l'UI (M15 tué). Possible par un client forgé (m7).

**« schreibt… »** : throttle de 3 s confirmé (3 broadcasts pour 100 frappes). Les métadonnées partent à tout le canal (m6).

**Confidentialité**
- Aucun e-mail n'est affiché dans les chemins normaux. La seule exception est la citation à la lecture (m3).
- Les fixtures et captures n'utilisent que des noms inventés en `@example.test`.

**Performance**
- Frappe : correct.
- Présence : **fil entier repeint, 105 à 293 ms (M2).**

## 5. Portes, build, lint

| commande | résultat |
|---|---|
| `node scripts/v10/lauf4/liens.mjs --plan --controle; echo $?` | 0 (« 7487 gestes, 4681 liens ouverts. Rien à relancer. ») |
| `node scripts/v10/lauf4/refus-motif-leer.mjs; echo $?` | 0 (« 0 violation sur 7487 gestes ») |
| `npm run build` | 0 (built, OCR posé, SW étampé) |
| `npx eslint <22 .js/.jsx touchés>` | 24 erreurs, contre 10 au parent pour les mêmes fichiers existants : **+14 (M3)** |

## 6. Annexes (`sondes/`)
- `rv-probe-browser.test.js`, `rvprobe.jsx`, `rvprobe.html` : P1 (présence → fil), P2 (onglet caché → bleu), P3 (coût de « schreibt »). Ce sont des copies de `bank.*` avec un setter de présence, un `Aktiv` et un sender de comptage.
- `rv-probe-unit.test.jsx` : U1 à U7.
- `mut.py` : les 18 mutants (application exacte, une occurrence, restauration).
- `dark-390-haken.png` : capture locale en sombre, données inventées.

Pour rejouer : copier les fichiers sous `src/modules/dispoteam/__tests__/` (et `browser/`) d'un checkout de 2cf3a1ca2, puis lancer `npx vitest run <fichier> --reporter=verbose --silent=false`.
