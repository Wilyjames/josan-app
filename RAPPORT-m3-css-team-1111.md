# RAPPORT — M3.css-team · wagon W1-team (balayage CSS)

- **Branche** : `m3/css-team-1111`, née de `origin/coord/train-ecrans-5` @ `f2390e145f`.
- **Écran** : Team / Kommunikation (`view showroom`), profils dispo / gf / admin / buero, clair et sombre.
- **Source des défauts** : `origin/m3/css-balayage-1111:m3-css-balayage/defauts.json`, filtre `wagon = W1-team` → **16 défauts** (7 G2, 9 G3).
- **Fichier touché** : `src/modules/dispoteam/komm/kommRahmen.css` (§60 ajouté en fin de fichier). Rien d'autre.
- **Banc** : `src/modules/dispoteam/__tests__/css-team-1111-browser.test.js` (Chromium + vite local, réseau bloqué hors 127.0.0.1).

## 1. Ce qui a été corrigé — chiffres avant / après

Mesure faite sur l'écran peint, avec la règle de la sonde (`scripts/m3-css/messen.js` : WCAG 2.x, fond composé
des couches peintes, seuil 4,5 — 3 au-delà de 24 px ou 18,66 px en gras). Profils dispo (768 px) et admin (1280 px).

| # | défaut (n° DEFAUTS.md) | sélecteur | avant | après |
|---|---|---|---|---|
| ① | G2 2.3 contraste | `span.body > span.l > span.tm` (heure de la liste) | **2,76:1** clair · 4,44:1 sombre | **4,55:1** · 5,14:1 |
| ② | G2 2.6 contraste | `span[data-anker="team.zeile.dringend"].badge.urg` | **2,25:1** sombre | **6,19:1** |
| ③ | G2 2.20 contraste | `span[data-anker="team.zeile.geburtstag"].km-geb-pv` | **2,32:1** clair | **5,13:1** |
| ⑤ | G2 2.26 contraste | `button[data-anker="team.sender.profil"].km-sender-link` | **2,26:1** sombre · 4,17:1 clair | **7,09:1** · 5,65:1 |
| ⑥ | G2 2.37 texte-deborde | `button[data-anker="team.pin"].pinbar > span` | coupé net **+259 px** (768 / 820 px), `text-overflow:clip` | `text-overflow:**ellipsis**`, le texte s'arrête en « … » dans la colonne du fil |
| ⑦ | G3 3.8 contraste | `span.l > span.ics > span.badge` | **3,03:1** clair et sombre | **4,99:1** clair · **4,86:1** sombre |
| ⑧ | G3 3.9 contraste | `div[data-anker="team.online"] .km-online-t > span` | **3,59:1** clair | **4,87:1** |
| ⑨ | G3 3.15 contraste | `div.m.me > div.bub > span.meta` (heure de ma bulle) | **3,48:1** sombre · 4,04:1 clair | **4,95:1** · 4,88:1 |
| ⑩ | G3 3.16 contraste | `span.body > span.l > span.pv` (aperçu de la ligne) | **4,23:1** clair | **5,10:1** |

**Comment.** Aucune couleur neuve, aucune règle d'un genre nouveau : la même teinte mûrie vers la nuit en clair et
éclaircie vers l'encre claire en sombre — le geste que KOMM-10 fait déjà dans ce fichier aux l. 257-272 pour la liste,
le rail et le fil. Les jetons `--wa-*` (l. 1167-1172) ne bougent pas : le banc `komm-12-blasen-messenger` les épingle
au caractère près, et **on ne monte jamais une borne de banc**. L'ellipse de la barre d'épingle est, mot pour mot, la
règle que la maison écrit déjà deux fois (l. 40-41, fil ouvert ; l. 114-115, bande du haut) : elle manquait seulement
dans la bande 721-1279 px, où la mise en page est à deux colonnes sans qu'aucune des deux requêtes ne s'applique.

Rien ici n'est un changement de comportement : ni section repliée, ni ordre changé, ni droit touché — seulement des
couleurs qui atteignent le seuil et un texte trop long qui s'arrête en « … ». **Aucun interrupteur n'est nécessaire.**

## 2. Faux positif — noté, pas corrigé

**G2 2.25** `button[data-anker="team.sender.profil"].km-sender-link ⟂boîte`, « +4 px ».
Les 4 px ne sont pas du texte : c'est la **zone de doigt** du lien (`kommRahmen.css:1609`,
`.km-sender-link::after{inset:-10px -4px}`), absolue, qui dépasse de 4 px à droite et compte donc dans `scrollWidth`.
Mesuré : `scrollWidth` 145 / `clientWidth` 141 ; avec `content:none` sur ce `::after`, 141 / 141. Le dernier enfant
peint (`<small>Geschäftsführung</small>`) s'arrête **sur** le bord droit du bouton, aucun caractère n'est coupé, et la
bulle ne défile pas (`scrollWidth = clientWidth = 476`). On ne rétrécit pas une cible du doigt pour faire taire une
sonde. Le banc fige le constat (il vérifie que le texte tient et que les 4 px sont bien ceux du `::after`).

## 3. Hors wagon — la barre de rubriques (mesure seule)

Six défauts du wagon portent sur `#rail`, qui **est** la barre de rubriques de Team — le hotfix A
`a/hotfix-team-rubriken-1111` l'écrit noir sur blanc (commit `88504a86bd` : « CE MENU, c'est le rail des rubriques
(#rail) : Chats, Meldungen, Postfach, Aufgaben, Anträge, Anforderung, Anfragen »). Cette barre est **exclue de ce
wagon** : mesure seule, pas de correction. Chaque règle du §60 est bornée à `#clist` / `#left` / `#msgs` / `#pinned` :
aucune ne peut atteindre le rail, et la mesure ci-dessous, faite sur ma branche, le confirme.

À noter d'abord : depuis ce hotfix (fondu en prod, `origin/coord/train-ecrans-5` le contient), **le rail est replié à
chaque ouverture de Team** au bureau et sur tablette (`display:none`). Aucun de ces six défauts n'est donc visible à
l'ouverture ; ils ne le deviennent qu'après le chevron près de « Chats ». Les chiffres ci-dessous sont pris **barre
ouverte**, profil dispo, 1280 px.

| # | sélecteur | relevé du balayage | mesuré aujourd'hui (barre ouverte) |
|---|---|---|---|
| G2 2.10 | `button[data-anker="team.rail.me"].rb.sm > span.av.xs` (« DU ») | 1,02:1 clair (blanc sur blanc) | **4,61:1** clair · 6,59:1 sombre — **plus reproductible** : l'avatar a désormais un fond (`--km-av-0`, oklch 0.562). Défaut déjà réglé entre la base du balayage (`a1d194224d`) et la prod. |
| G3 3.10 | `button[data-anker="team.rail.chats"].rb > span.c` | 3,03:1 clair | **3,03:1** clair (blanc sur `#00a884`) · 5,40:1 sombre — **réel, non corrigé (barre exclue)** |
| G3 3.11 | `…"team.rail.bell"].rb > span.c` | 3,03:1 clair | idem |
| G3 3.12 | `…"team.rail.post"].rb > span.c` | 3,03:1 clair | idem |
| G3 3.13 | `…"team.rail.aufg"].rb > span.c.k` | 3,03:1 clair | idem |
| G3 3.14 | `…"team.rail.antr"].rb > span.c.k` | 3,03:1 clair | idem |

**Constat pour le chef** : les cinq compteurs du rail sont le même défaut que ⑦ (blanc sur `#00a884`), et le §60 le
corrige déjà pour les pastilles de la liste. Une ligne suffirait pour le rail — `#rail .rb .c` prend le même
`color-mix(in srgb,var(--wa-knopf) 68%,var(--tm-nacht))` — mais elle est **dans la barre exclue** : elle attend le
feu vert du chef ou de A. Ce n'est pas un changement de comportement, seulement une couleur.

## 4. Bancs joués (codes nus)

| banc | code |
|---|---|
| `src/modules/dispoteam/__tests__/css-team-1111-browser.test.js` — **ROUGE** sur la tête de prod `f2390e145f` (CSS de prod, banc d'ici) | 6 échecs / 7 |
| le même — **VERT** sur `7ef907b256` | 7 / 7 |
| `src/modules/dispoteam` (suite du module, 75 fichiers) | 589 passés, 1 ignoré |
| `ERZEUGEN=1 npx vitest run src/__tests__/gate-sweep.test.js` | 40 / 40 |
| `node scripts/v10/lauf4/kontrollen.mjs` | code 0 |
| `src/modules/diagnose` + `src/__tests__/wortlaut-*` + `src/__tests__/design.klassen-existieren.test.js` (50 fichiers) | 602 / 602 |
| `src/__tests__/v10.loi` | 8 / 8 |
| `src/__tests__/hotfix-*` (49 fichiers) | 301 / 301 |
| `npm run build` | ✓ built |
| `npx eslint` sur les deux fichiers | 0 erreur |

Aucune classe neuve n'est introduite (seul un jeton `--w1-leise`), donc `design.klassen-existieren` n'avait rien de
nouveau à voir ; il est joué quand même et reste vert.

## 5. État de la branche

- Tête : `7ef907b256`.
- `git rev-list --left-right --count origin/coord/train-ecrans-5...HEAD` → **0 derrière / 1 devant**.
- `git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD` → **propre** (`d4cb04959b…`, aucun conflit).
- Fichiers du compte A **inchangés** : `src/legacy/App.jsx` 22520, `src/styles.js` 21440, `src/lib/roles.js` 1901.
- Voisinage vérifié avant d'écrire : `a/hotfix-team-rubriken-1111` est **déjà fondu en prod** (diff vide contre
  `origin/coord/train-ecrans-5`) — la consigne du chef « n'écris pas dans ces 3 fichiers tant qu'il n'est pas en
  prod » est donc levée, et aucun patch différé n'est nécessaire. `m2/hotfix-team-css-1111` (non fondu) touche aussi
  `kommRahmen.css` : ses 71 lignes portent sur la barre de sortie du plein écran, la bande 721-760 px et un bloc
  `@media (pointer:coarse)` de cibles du doigt — **aucun recouvrement** avec le §60 (couleurs de la liste, du fil et
  ellipse de la barre d'épingle), ni de sélecteur, ni de propriété.

## POINT D'ARRÊT

Wagon W1-team **rendu** : 9 défauts corrigés et prouvés, 1 faux positif documenté, 6 renvoyés à la barre de rubriques
(exclue), dont 1 (`team.rail.me`) qui n'est plus reproductible en prod. Branche poussée, banc vert, merge-tree propre.

À faire si le chef le demande :
1. la ligne pour les cinq compteurs du rail (§3 ci-dessus), si la barre de rubriques est rouverte à la correction ;
2. fondre la prochaine tête de train (`merge`, jamais `rebase`) à l'INFO « TRAIN n en prod » ;
3. wagon suivant.
