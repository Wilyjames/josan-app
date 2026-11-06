# PREUVE — relecture adverse de coord/dispoteam-alle @ 0a6c8ebd2

## VERDICT : REJETÉ

Raison : un critère explicite n'est pas tenu. `dispoVorname` doit rendre un prénom entier, jamais un rôle. Or une adresse de boîte fonctionnelle donne exactement un libellé de rôle : `dispoVorname("verwaltung@…") = "Verwaltung"` (= `DROLE_LABEL.verwaltung`). Il reste aussi des endroits où une adresse e-mail s'affiche comme nom.

Objet : base c8c924263 (prod) → 0a6c8ebd2, 2 commits (602f8829c, 0a6c8ebd2).
`git diff c8c924263 0a6c8ebd2 | git patch-id --stable` → `96112e087e3d4218b299bca7e72c2c33cb774b42` : conforme à l'annonce.
Note : la branche distante a bougé pendant la relecture. Elle est à 7ab2d1bc9, qui ajoute une seule capture png (`desktop-1440-ohne-name.png`). Ce commit est hors objet et n'a pas été relu.

## Constats

### BLOQUANT

**B1 — dispoVorname rend un libellé de rôle.** `src/lib/roles.js:112-113`
Avec `nameAusEmail(email).split(" ")[0]`, seule l'initiale est filtrée (`endsWith(".")`). Rien n'exclut un mot qui est un rôle.
Résultats mesurés :
- `verwaltung@x.test` → « Verwaltung » (identique à DROLE_LABEL.verwaltung) ;
- `teamleiter@` → « Teamleiter » ;
- `lohn@` → « Lohn » ;
- `dispo@` → « Dispo » ;
- `master@josan.local` (adresse de démo) → « Master ».

Le dépôt utilise bien ce genre d'adresse : `dispo@josan` 50×, `lohn@josan.de` 20×, `verwaltung@josan.de` 10×, `qm@josan.de`, `chef@josan.de`.

Scénario : l'accès `verwaltung@firma` n'a pas de nom de profil. L'accueil affiche « Guten Morgen Verwaltung » (App.jsx:1406). L'acteur du Verlauf devient « Verwaltung » (App.jsx:1350, `dispoVorname(...)||account?.email`). `akteur` (App.jsx:5955) et `benutzerVorname` (App.jsx:6103) sont aussi touchés. C'est contraire au Wortlaut 19.07 (« JAMAIS le libellé de rôle ») et au brief. Aucun banc ne le couvre.

### MAJEUR

**M1 — Empfehlung → Aufgabe retombe encore sur l'e-mail.** `src/modules/dispoteam/logic.js:411` et `:416`
Les lignes `"Empfehlung von " + (clean(m.fromName) || em(m.from))` et `gesetztVon: clean(m.fromName) || em(m.from)` n'ont pas été touchées. De plus, avant ce lot, `fromName` valait l'adresse pour tout accès sans nom (ancien `ichName = dispoIch().name || email`, et `dispoIch` rendait `name || e`). Le cas « fromName contient un @ » n'est donc pas filtré non plus.
Scénario : une Empfehlung envoyée le 04.11 par `anna.meier@…` (sans nom de profil) est reprise aujourd'hui. La tâche porte « Empfehlung von anna.meier@… » et `gesetztVon = "anna.meier@…"`.

**M2 — Le chat Dispo affiche le vonName historique tel quel.** `src/modules/chat/components/DispoChatFaeden.jsx:422` (`{m.vonName}`)
Depuis S61 (05.09), `dispoIch` rendait l'e-mail quand le profil n'avait pas de nom. Ces messages sont stockés avec `vonName = e-mail`. Le lot ne corrige que l'écriture, pas l'affichage.
Scénario : un fil ouvert le 10.10 par un accès sans nom affiche encore la bulle « nina.brandt@… ». Même chose côté cloche, pour une édition ou une suppression d'un vieux message : `akteur: alt.vonName` dans `src/modules/chat/repository.js:497` et `:535`.

**M3 — Le groupe « Team » montre aussi les accès supprimés ou désactivés.** `src/modules/dispoteam/logic.js:142-145`, `teamGruppen`
`teamListe` lit tout `state:dispoprofiles`. Ni `admin-accounts` (`deleteAcc`, `toggleActive`, App.jsx:17856-17876) ni aucune fonction serveur ne retire l'entrée du registre.
Avant le lot, un hors-ligne n'apparaissait que s'il avait un non-lu. Maintenant, tout ancien collègue est listé, cliquable, et on peut lui écrire.
Scénario : on supprime l'accès d'un ex-collègue. Il reste dans « Team · Einsatzleitung », on lui écrit, et le message n'est jamais lu.

**M4 — La cloche affiche une initiale.** `src/modules/dispoteam/logic.js:63` et `:442`
Avec ce lot, le `fromName` d'un accès sans nom vaut « P. Nom ». `vorname("P. Nom")` passe par la branche « nom sans @ » et rend le premier mot, sans filtrer l'initiale.
Mesuré : `dmGlocke({from:"p.nom@example.test", fromName:"P. Nom"}).titel` → « Neue Nachricht von P. ». C'est contraire à la règle que `vorname` applique lui-même un peu plus bas (`!v.endsWith(".")`).

**M5 — La garde « @ » de dispoIch n'est pas protégée.** `src/modules/chat/logic.js:464`
Mutant : `name: name || …`, ce qui supprime `&& !name.includes("@")`. Résultat : 344/344 verts dans dispoteam + chat, le mutant **SURVIT**. Un profil dont le nom est une adresse s'afficherait donc sans qu'un banc rougisse.
Même trou dans `dispoName` et `dispoVorname` (roles.js:105 et :111) : `p.name` y est rendu brut. Mesuré : `dispoName("a@x", {"a@x":{name:"a@x"}})` → « a@x ».

### MINEUR

- **m1 — Le libellé de rôle de la chaîne n'est jamais atteint dans le panneau.** `logic.js:153`. `teamListe` fixe déjà `name = anzeigeName({name,email})` sans `profilName`, donc la valeur est « Kollege ». Ensuite, `wer()` (DispoTeamPanel.jsx:25) ne descend jamais jusqu'au rôle. Scénario : `7@x` en `verwaltung` s'affiche « Kollege » et non « Verwaltung ». Plusieurs « Kollege » ne se distinguent pas.
- **m2 — Recherche sans ß.** `namensForm` ne fait pas ß→ss : « strauss » ne trouve pas « Strauß » (mesuré : false). Les accents et la casse sont bien gérés : « ZOE ZUR » trouve « Zoë Zürn », « josé » (NFD) trouve aussi.
- **m3 — Cas limites de nameAusEmail.** Mesurés :
  - « o'brien » → « Obrien » ;
  - « anna+test » → « Annatest » (le +tag est collé au nom) ;
  - « ß@ » → « SS. » ;
  - `josé` en NFD → « Jose » (accent perdu, `\p{M}` est retiré) ;
  - `{}` → « Object Object ».

  Conformes :
  - « ANNA.MEIER » → « Anna Meier » ;
  - « jean-luc.dupont » → « Jean-Luc Dupont » ;
  - « j.dupont » → « J. Dupont » ;
  - « 123 » → « » ;
  - « .x » → « X. » ;
  - « a..b » → « A. B. » ;
  - « zoë.zürn » → « Zoë Zürn » ;
  - « prenom_nom » → « Prenom Nom » ;
  - sans @ → « Sansarobase » ;
  - « » → « » ;
  - null → « ».
- **m4 — dispoName a un effet hors du module.** App.jsx:15397/15415 (Lager `werName`) et 18138 (Showroom `meName`). Le nom passe de l'adresse (unique) au nom dérivé. Deux adresses `anna.meier@a` et `anna.meier@b` donnent alors le même acteur.
- **m5 — Non-lu d'un expéditeur retiré du registre.** Il est compté dans la pastille de la barre (DispoTeamKopf.jsx:34, `summe`) mais n'apparaît dans aucun groupe. Ce défaut existait déjà avant, ce n'est pas une régression.
- **m6 — Recalcul complet à chaque frappe.** Pendant une recherche, chaque frappe relance tout `teamGruppen`, y compris `letzteNachrichten` sur tous les messages (DispoTeamPanel.jsx:248), alors qu'il suffirait de filtrer `alle`. Les comparateurs recalculent aussi `anzeigeName` à chaque comparaison (logic.js:159, 175). Mesure : 40 profils et 500 messages, `teamListe + teamGruppen` en ≈1,1 ms par passe. `letzteNachrichten` fait bien une seule passe. Impact négligeable.
- **m7 — Le tableau dit « 3 lignes remplacées ».** DISPOTEAM-ALLE.md:9 annonce 3 lignes, mais le numstat de roles.js est 4/4.
- **m8 — Adresse non fictive réécrite.** La ligne modifiée garde `medard@josan.app` (dispoteam-logic.test.js:171). Ce n'est pas `@example.test`, et le prénom figure dans les données de démo. Le nouveau banc, lui, est entièrement en `@example.test`.
- **m9 — Captures.** Rien ne déborde et aucun texte n'est coupé, à part les ellipses voulues des aperçus. Défauts vus :
  - sur desktop-1440-offline, la ligne choisie « Tina Probe » est à moitié coupée en bas de la liste (pas de scrollIntoView) ;
  - les heures (« vor 4 Min. », « noch nie online ») et l'en-tête de profil « Einsatzleitung » sont en `--fs-3xs` gris sur beige, très petits et peu contrastés ;
  - sur mobile-390-offline, le point gris de la mention hors ligne est centré sur deux lignes et non aligné sur la première.

## Les 3 anciens bancs modifiés

| banc | avant → après | jugement |
|---|---|---|
| chat s61 (l.98-105) | `name === NINA` (e-mail) → `"Nina Brandt"` + `not.toMatch(/einsatzleit\|@/)` | **Vraie conséquence.** L'ancien repli sur l'e-mail est justement ce que le propriétaire interdit. L'assertion est exacte et plus stricte : elle ajoute « pas de @ ». La part S61 « jamais le rôle » est conservée. |
| phasec wortlaut-260 (l.35-37) | `dispoName("", null) === "—"` → `"Kollege"` | **Vraie conséquence** : c'est la fin annoncée de la chaîne. La valeur est exacte. Les assertions de `unterzeichnerName`, qui sont l'objet du banc, ne changent pas, et `unterzeichnerName` n'est pas modifié (roles.js:115, la ligne est identique). |
| dispoteam-logic (l.171) | `vorname("", "medard@…") === "medard"` → `"Medard"` | **Vraie conséquence** : nameAusEmail met une majuscule. La valeur est exacte, la borne n'est pas relâchée. Seul défaut : l'adresse n'est pas fictive (m8). |

Aucune borne relâchée : les trois remplacent une valeur exacte par une autre valeur exacte.

## Exécutions (worktree jetable à 0a6c8ebd2, node_modules lié)

- `TZ=Europe/Berlin npx vitest run src/modules/dispoteam src/modules/chat src/lib` → **code 0**, 573 fichiers, **7061 passés + 1 expected fail** (7062).
- Les 3 anciens bancs ensemble → **code 0**, 3 fichiers, **32/32**. Avec `dispoteam-alle.test.jsx` : 4 fichiers, 46/46.
- **Rouges sur c8c924263** : sources dispoteam, chat/logic, roles et styles remises à c8c924263, nouveau banc conservé.
  - Résultat : **13/14 rouges**. Le seul vert est « ohne Adresse … nicht anklickbar », qui décrit un comportement déjà présent.
  - Les rouges de rendu sont significatifs. « drei Gruppen » : l'ancien panneau rend « Jetzt online · 2 » et « Ungelesene Nachrichten ». « leer rechts » : il rend « Gerade ist es still im Team ». « Offline-Hinweis » : la mention est absente.
  - Les rouges des fonctions logiques viennent seulement d'exports absents.
  - Sources remises ensuite, `git status` propre.
- **Mutants à moi** (dispoteam + s61, 60 tests) :
  - M-repli e-mail, `anzeigeName` → `clean(k.email)` : **tué** (1, « kein @ im sichtbaren Text »).
  - M-repli e-mail, `dispoName` → `return email||…` : **tué** (1).
  - M-offline masqué, `else if (k.ungelesen > 0) rest.push(k)` : **tué** (4).
  - M-Mitarbeiter admis (tout expéditeur hors registre ajouté à `alle`) : **tué** (5, dont « nie ein Mitarbeiter »).
  - Bonus M-garde « @ » de `dispoIch` : **SURVIT** (voir M5).
- Groupes vérifiés par script :
  - un online avec un fil à moi va dans Gespräche ✔ ;
  - un fil olaf→tina ne compte pas comme le mien : olaf reste dans Online, tina dans Team ✔ ;
  - le non-lu d'un collègue hors ligne, présent au registre, reste visible dans Gespräche avec son compteur ✔ ;
  - le non-lu d'un expéditeur retiré du registre est invisible (m5).
- **Invariants** :
  - `wc -l` : src/legacy/App.jsx **22520**, src/styles.js **21440**, src/lib/roles.js **1901** ✔.
  - numstat roles.js **4/4** ✔.
  - Aucun artefact interdit dans le diff ✔.
  - Adresses ajoutées : toutes en `@example.test`, sauf `medard@josan.app` (ligne réécrite) et `anna.meier@x` (dans un commentaire).
- Portes :
  - `liens.mjs --plan --controle` → **0** (« 7487 gestes, 4681 liens ouverts. Rien à relancer ») ;
  - `refus-motif-leer.mjs` → **0** (« 0 violation sur 7487 gestes »).
- `npm run build` → **0** (« built in 6.25s »).

## App.jsx (hors lot) : endroits où un e-mail peut encore servir de nom

Relevé seulement :
- **l.1350** : `dispoVorname(...)||account?.email`. C'est l'acteur du Verlauf : pour `j.dupont@`, il vaut encore l'e-mail.
- **l.17783** : `pName||account?.email`. C'est le texte de confirmation sur son propre compte.
- **l.17864 et 17874** : `p.name||p.email`, dans meldeZugangEntzug.
- **l.18180, 18191 et 18254** : `fromName||from` dans Showroom et les messages directs, pour les messages historiques.
- **l.18856-18880** : `m.name||m.email` dans les invitations.
- **l.2962** : `wer: account?.email||"Administration"`.
