# RENDU — T10 · CSS du Baustellen-Chat (rangée d'un coéquipier)

Branche : `t10-baustellenchat-css` · base : `v2-socle` (71d168f34)
Écran : Baustellen-Chat du Mitarbeiter, onglet « Schichten », fil d'un chantier
ouvert (production : « Karlsruhe West », badge ARCHIVIERT, lien « gelesen »,
« Diese Baustelle ist abgeschlossen — der Chat ist archiviert (nur lesen). »,
« Sichtbar für alle, die auf dieser Baustelle geplant sind. »).

Défaut de **mise en page uniquement**. Aucune logique touchée, aucun texte changé.

---

## 1 · LA CAUSE MESURÉE (chemin:ligne)

Le composant est `src/modules/chat/components/MaChatSchichten.jsx`, fonction
`ChatFil` (l.299) ; la rangée d'un coéquipier est rendue l.489-498, dans
`.chat-team-liste` (l.484).

| # | Chemin:ligne | Ce qui était mesuré |
|---|---|---|
| ① | `src/styles.js:1061` | `.chat-team-zeile{display:flex;align-items:center;gap:10px;flex-wrap:wrap}` — **la cause principale**. Une boîte souple, **sans aucune piste de colonne**. |
| ② | `src/styles.js:1062` | `.chat-team-zeile .chat-team-pill{…;padding:5px 10px;border-radius:999px}` — la pastille **n'a aucune largeur** : elle se dimensionne à SON CONTENU (initiales + prénom + ✉). « Bo » et « Karl-Heinz » ne font pas la même largeur, donc les actions, simple frère souple, **ne démarrent pas à la même abscisse**. Et `flex-wrap:wrap` (①) les laisse en plus tomber à la ligne suivante. |
| ③ | `src/styles.js:7286` / `7291` | `.ca-btn{…padding:5px 10px}` / `.ca-btn.ca-sm{padding:3px 8px}` — les boutons d'action ne portent **que des marges intérieures : aucune largeur, aucune hauteur**. Montés avec `showLabel={false}` (`src/components/ContactActions.jsx:49,64,71`), leur contenu est un seul émoji : la boîte vaut l'avance de SON glyphe, et 💬 ≠ ✉ → **tailles inégales**. |
| ④ | `src/styles.js:7304` | `@media(max-width:820px){.ca-btn{min-height:var(--tap);padding-left:var(--sp-3);padding-right:var(--sp-3)}}` — la hauteur ne devient `--tap` (44 px) **qu'en dessous de 820 px**, nulle part ailleurs : la boîte d'un même bouton n'est pas la même d'une largeur d'écran à l'autre, et elle ne s'accorde à la pastille (≈32 px) dans aucun des deux régimes. |
| ⑤ | `src/modules/chat/components/MaChatSchichten.jsx:495-498` | la pastille (l.490-494) et `<ContactActions>` sont **deux frères posés nus** dans `.chat-team-zeile` : il n'existe **aucun élément de colonne** où ancrer les actions. |

**En un mot** : il y avait bien un conteneur de rangée commun (`.chat-team-zeile`),
mais c'était une boîte souple **sans grille** ; la largeur de la pastille suivait
son contenu et les boutons n'avaient **pas de boîte**. Ce n'était donc ni un
problème de marges, ni un problème de logique.

---

## 2 · LA CORRECTION — la cause, pas des rustines par rangée

Remplacements **1:1** dans les fichiers existants (aucune ligne ajoutée ni retirée).

`src/styles.js` l.1060-1064 :

1. `.chat-team-liste` porte les **deux jetons** de la rangée :
   `--ctz-pastille:minmax(0,13.5rem)` (la piste de la pastille) et
   `--ctz-geste:32px` (la boîte d'un bouton).
2. `.chat-team-zeile` devient une **grille à deux pistes** :
   `display:grid;grid-template-columns:var(--ctz-pastille) max-content;align-items:center;gap:10px;justify-content:start`.
   `flex-wrap:wrap` disparaît : **les actions sont ancrées dans une colonne commune**
   à toutes les rangées.
3. `.chat-team-zeile .chat-team-pill` **tient sa piste** au lieu de suivre son
   contenu : `box-sizing:border-box;width:100%;min-width:0;justify-content:flex-start;overflow:hidden`.
4. Nouvelle colonne d'actions : `.chat-team-aktionen{display:flex;align-items:center;justify-self:start}`
   et `.chat-team-aktionen .contact-actions{flex-wrap:nowrap;gap:var(--sp-2)}` —
   les boutons tiennent **une seule ligne**, avec un écart qui est un jeton de la maison.
5. La boîte d'un bouton vient d'**un seul jeton**, largeur ET hauteur ET plancher :
   `.chat-team-aktionen .ca-btn{box-sizing:border-box;flex:0 0 auto;width:var(--ctz-geste);height:var(--ctz-geste);min-height:var(--ctz-geste);padding:0;justify-content:center}`.
   Le `min-height:var(--tap)` de la l.7304 (spécificité 0,1,0) est **repris** par
   cette règle (0,2,0) : la boîte ne change plus avec la largeur d'écran.
6. Au téléphone (`@media(max-width:820px)`), seuls **les jetons** changent :
   `--ctz-pastille:minmax(0,1fr)` (la pastille prend la largeur restante, les
   actions se collent au bord — colonne commune parfaite) et
   `--ctz-geste:var(--tap)` : **le plancher du doigt de la maison est tenu**, et il
   l'est par le même jeton, donc la pastille et les boutons restent accordés.

`src/modules/chat/components/MaChatSchichten.jsx` :

7. l.495/498 : `<ContactActions>` est enveloppé dans
   `<span className="chat-team-aktionen">…</span>` — l'élément de colonne qui
   manquait. Aucune condition, aucun appel, aucun texte modifié.
8. l.299 : `function ChatFil` → `export function ChatFil` (banc rouge), même
   forme que `export function DispoFaden` dans `DispoChatFaeden.jsx`.

**Digue wortlaut-444 tenue** : aucune couleur en dur introduite (que de la
géométrie et des jetons `var(--sp-2)`, `var(--tap)`, `var(--ctz-*)`) ; le compte
de `font-weight:900` littéraux dans `src/styles.js` reste à **135** (plafond).
Aucune marge posée rangée par rangée, aucune règle `:nth-child`.

---

## 3 · numstat (n = m) et wc -l invariant

| Fichier | numstat (n+/n−) | wc -l avant | wc -l après |
|---|---|---|---|
| `src/styles.js` | **5 / 5** | 21320 | **21320** |
| `src/modules/chat/components/MaChatSchichten.jsx` | **1 / 1** (export) + **2 / 2** (colonne) = **3 / 3** | 651 | **651** |
| `src/__tests__/sim5-baustellenchat-rangee.test.js` | nouveau banc | — | 208 |

---

## 4 · CODES NUS — le banc neuf

Commande : `npx vitest run src/__tests__/sim5-baustellenchat-rangee.test.js > /tmp/c.log 2>&1; echo EXIT=$?`

| | EXIT | Tests |
|---|---|---|
| **ROUGE**, tête `a199fff4` (banc commité avant la correction) | **1** | **6 rouges / 10** |
| **VERT**, après la correction | **0** | **10 verts / 10** |

Les six rouges nommaient chacun une pièce de la cause : la colonne d'actions
absente du rendu (①), `display:flex` au lieu de `display:grid` (②), la pastille
sans `width:100%` (③), la règle `.chat-team-aktionen .ca-btn` inexistante (④),
la règle `.chat-team-aktionen .contact-actions` inexistante (⑤), et la digue qui
ne pouvait pas mesurer des règles absentes (⑥).

Vérifié aussi **dans l'autre sens** : le banc, avec son extracteur de règle
corrigé (une interpolation `${C.line}` porte sa propre accolade fermante), reste
**6 rouges / 10** quand on reverte les deux fichiers de la correction. Le banc
mesure donc la correction, pas son propre outillage.

---

## 5 · REJEU DES BANCS EXISTANTS — aucun ne change de couleur

Ensemble rejoué : **178 fichiers** — les 16 bancs qui citent le composant, ses
classes ou `ContactActions`, plus les 165 bancs qui lisent `src/styles.js`
(dont les gardes de charte : `wortlaut-444-*`, `design.*`, `harmonie-*`,
`p0.design-premium`, `charte4b.sweep-29-09`, `v10.loi`, `v10.moteur`…), plus
`agenten-format-baustellen-chat`.

Commande : `npx vitest run $(cat /tmp/rejeu.txt | tr '\n' ' ')`

| | EXIT | Fichiers | Tests |
|---|---|---|---|
| **AVANT** (tête `a199fff4`, correction revertie) | **1** | 3 rouges / 178 | 15 rouges / 3209 |
| **APRÈS** (correction) | **1*** | 2 rouges / 178 | 9 rouges / 3209 |

*Les 15 rouges d'AVANT = les 9 ci-dessous + les 6 du banc neuf (qui n'était pas encore satisfait). Les deux fichiers rouges sont **identiques avant et
après** et **étrangers à ce lot** :

- `src/__tests__/lauf4/harmonie-coque-menu.test.js` (5 rouges) — « la feuille
  d'avant est introuvable à « acc16004b » »
- `src/__tests__/lauf4/harmonie-sombre-sec-sub.test.js` (4 rouges) — « la feuille
  d'avant est introuvable à « 2a137d028 » »

Ces deux bancs vont lire `src/styles.js` **à un commit git** qui n'existe pas
dans ce clone. C'est une panne d'outillage de clone, pas une assertion démentie,
et elle est là avant comme après la correction : **aucun banc ne change de
couleur**.

---

## 6 · CE QUI N'A PAS ÉTÉ FAIT

- Aucun artefact fabriqué n'est commité (pas de `docs/AUTOPILOT/…/*.json`, pas de
  `gate-sweep.json`, pas de `*.kontrolle.json`). Le seul fichier généré touché par
  les rejeux, `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md` (horodatage réécrit par
  un banc), a été **reverti** et n'est pas dans les commits.
- La suite entière n'a pas été rejouée : seul l'ensemble ciblé des 178 fichiers
  ci-dessus l'a été, comme demandé.

---

## 7 · CANAL — l'écriture directe vers la coordinatrice reste FERMÉE

Marche demandée par la coordinatrice (`session_0191VVw41w8MN1WPX7jXawsh`,
message « COORDINATION d2 », reçu le 24.10.2026 à 10:40 UTC) : essayer
`send_message` ; sur refus `elevated_session_untrusted_device`, relever le
`content_digest` (64 caractères hex) que porte le refus et appeler
`mcp__claude-code-remote__confirm_repository_trust` avec ce digest exactement.

**Essayé deux fois, refusé deux fois** — une fois avec le compte-rendu complet du
lot, une fois avec le message court de test (« CANAL OK + nom de lot ») :

```
non-retryable (elevated_session_untrusted_device): the session you named needs
proof of a trusted device, and the server would not vouch for this session.
Nothing was sent or changed. Tell the user what you were trying to send, and
that they can send it themselves by opening that session in the Claude app on a
trusted device.
```

**Le refus ne porte AUCUN `content_digest`** — aucune chaîne hexadécimale de 64
caractères, ni dans l'un ni dans l'autre. `confirm_repository_trust` n'a donc
PAS été appelé : son contrat exige un digest qu'un refus a donné, exactement, et
il n'y en a pas un à donner. Aucune carte d'approbation n'a été envoyée à
Wilfrid depuis cette fenêtre, et rien n'a été inventé pour en déclencher une.

C'est le cas ⑤ de sa marche. **Le canal fichier reste donc la règle pour ce lot** :
ce `RENDU.md`, sur la branche `t10-baustellenchat-css`.

Pour ouvrir le canal, il faut ouvrir `session_0191VVw41w8MN1WPX7jXawsh` dans
l'app Claude sur un appareil de confiance — cette fenêtre ne peut pas le faire
d'elle-même.

---

## 8 · SUITE ENTIÈRE — rejouée à la demande de Wilfrid

Commande de référence du dépôt : `npx vitest run` (tête `767d6f71`).

**CODES NUS :**

```
EXIT=1
Test Files  18 failed | 2913 passed | 1 skipped (2932)
Tests       74 failed | 37908 passed | 10 skipped (37992)
Duration    1389.95s
```

### Les 74 rouges ont UNE SEULE cause, et elle n'est pas ce lot

Les 18 fichiers rouges sont **tous** sous `src/__tests__/lauf4/`, et tous vont lire
l'**histoire git** à un commit **absent de ce clone** :

| Rouges | Motif |
|---|---|
| 70 | « la feuille d'avant est introuvable à « \<sha\> » » — 15 bancs `harmonie-*`, 15 sha distincts |
| 1 | `harmonie-instrument` « la feuille d'une révision s'ÉVALUE » → `'object'` au lieu de `'string'` : la feuille d'une révision absente ne se charge pas |
| 2 | `git show <sha>:<fichier>` a échoué — `imports-pass` (`c9a0a2310`), `compteurs-neufs` (`ab3ce97d6`) |
| 1 | `modelle-im-journal` : le commit « Wortlaut 548 » n'est pas au journal |

**La cause mesurée** : ce clone est **superficiel**. `git rev-list --count HEAD` = **330**
commits, `.git/shallow` présent. Chaque sha cherché par ces bancs est vérifié
**ABSENT** (`git cat-file -e <sha>^{commit}` échoue) : `e8854f83e`, `cb9541f81`,
`a828140a8`, `acc16004b`, `2a137d028`, `c9a0a2310`, `ab3ce97d6`… C'est une panne
d'**outillage de clone**, pas une assertion démentie : ces bancs comparent deux
révisions de la feuille, et l'une des deux n'a pas été clonée.

### PREUVE que le lot n'y est pour rien

Les 18 fichiers rejoués avec `src/styles.js` et `MaChatSchichten.jsx` **remis à
l'état du commit de base `71d168f34`** :

```
EXIT=1
Test Files  18 failed (18)
Tests       74 failed | 63 passed (137)
```

**74 rouges, identiques.** Aucun rouge de la suite n'est imputable à T10.

### Artefacts générés par la suite — AUCUN fabriqué commité

La suite réécrit plusieurs fichiers calculés. Traités un par un, selon le contrat
de leur banc propriétaire :

| Fichier | Contrat du banc | Décision |
|---|---|---|
| `src/diagnose/flex-zeilen.json` | `flex-zeilen.sweep.test.js` : ① régénère le registre, et exige « régénérer le registre **DANS le même commit** » | **COMMITÉ** (`383571cc`) — `reihen` 469 → 468, c'est-à-dire une rangée flex de moins : `.chat-team-zeile` n'est plus `display:flex`. La dette **descend**. Banc rejoué nu : EXIT=0, 14 verts / 14 |
| `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md` | générateur `wortlaut-abdeckung.mjs` | **REVERTI** — périmé **avant** T10 : au commit de base, 12 fichiers de `src` citent « Wortlaut 57 » quand le registre commité en annonce 10 (idem à HEAD). C'est la fonte du lot PDF qui l'a laissé en arrière |
| `docs/AUTOPILOT/REPRISE-2026-10-01/mesures/k3-datencenter-messung.json` | `k3-die-messung…` : **écrit seulement**, ne relit rien | **REVERTI** — chronos en ms mesurés sur une autre machine (0,79 → 0,81) |
| `docs/AUTOPILOT/VT10F/WELT-DUMP.json` | `_semis-export.test.js` : **écrit seulement** | **REVERTI** — horodatage + UUID régénérés au hasard à chaque passe |

### Un banc que le rejeu des 178 avait MANQUÉ

`src/__tests__/flex-zeilen.sweep.test.js` n'était pas dans l'ensemble des 178 :
mon grep cherchait la chaîne « styles.js », et ce banc importe
`scripts/v10/gardes/flex-zeilen-sweep.mjs`, qui lit la feuille. C'est donc le
banc qui mesure **exactement** ce que ce lot change, et il manquait. La suite
entière l'a fait apparaître — et il est vert (14/14) avec son registre régénéré.
Mon affirmation « aucun banc ne change de couleur » reposait, à la section 5, sur
un ensemble incomplet ; la suite entière est ce qui tranche, et elle tranche en
faveur du lot : **0 rouge imputable à T10**.

---

## 9 · COMPLÉMENT DÉCIDÉ — la piste stable ne rogne plus l'enveloppe

Décision prise sur mon propre Vorschlag, après la suite entière. Des trois
options, deux se tranchent d'elles-mêmes : **la fusion dans le train n'est pas à
moi** (l'ordre dit « jamais `v2-socle`, jamais la production », et le train est la
charge de la coordinatrice), et **prendre un autre lot** reviendrait à m'en
inventer un. Restait un seul point, et c'est une faiblesse que **ma propre
correction a introduite**.

**CE QUE LA PISTE FIXE A COÛTÉ.** Dans un conteneur souple, un enfant ne se
comprime pas sous la largeur de son contenu : le `<em>` du prénom a pour largeur
minimale le mot entier. Tant que la pastille se dimensionnait à son contenu —
l'ancien défaut — elle grandissait, et rien n'était jamais rogné. Depuis qu'elle
tient une piste de largeur stable avec `overflow:hidden` (section 2, point 3), un
prénom plus long que la piste fait déborder le contenu, et ce qui est rogné est
**ce qui suit le prénom dans la source : l'enveloppe `.ctp-msg`**. Le geste
« écrire en privé » aurait disparu pour les noms longs. Mécanique, pas spéculatif.

**LE REMÈDE est l'idiome de la maison**, celui de `.csk-bst` (`src/styles.js:1044`)
et de `.cak-txt small` (`:1032`) : le prénom se coupe **avec une ellipse**, et
l'enveloppe garde sa place. `src/styles.js:1058`, remplacement **1:1** :

- `.chat-team-pill .ctp-msg` reçoit `flex:0 0 auto` — l'enveloppe ne rétrécit
  plus, jamais ;
- nouvelle règle `.chat-team-zeile .chat-team-pill em{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`
  — le prénom peut se comprimer, tient une ligne, et **dit** qu'il est coupé.

`wc -l` de `src/styles.js` : **21320**, inchangé. numstat **1+/1−**.
`font-weight:900` littéraux : **135**. Aucune couleur, aucun texte, aucune logique.

**CODES NUS :**

| | EXIT | Tests |
|---|---|---|
| ROUGE (feuille d'avant ce complément) | **1** | **2 rouges / 13** |
| VERT | **0** | **13 verts / 13** |

Les deux rouges nommaient la cause : la règle du prénom inexistante, et
l'enveloppe sans `flex:0 0 auto`. Le troisième test — rendu d'une rangée avec
« Maximilian-Konstantin Hohenschwangauer » — passait déjà : c'est bien la feuille
qui manquait, pas le rendu.

**GARDES REJOUÉES**, en incluant cette fois le banc que la section 5 avait manqué :
`flex-zeilen.sweep`, `v10.ein-wort-bricht-nicht-in-der-mitte`,
`w307-die-leiste-bricht-kein-wort`, `wortlaut-308-die-textspalte-hat-wieder-einen-boden`,
`wortlaut-444-mitarbeiter`, `wortlaut-444-dispo-uniformitaet`,
`design.klassen-existieren`, `design.schrift-einheitlich`,
`agenten-format-baustellen-chat` → **EXIT=0, 9 fichiers, 89 verts / 89**. eslint 0.
`src/diagnose/flex-zeilen.json` n'est pas recommité : seul son horodatage bougeait,
`reihen` reste à 468 et aucun cas n'a changé — le contrat de son banc ne demande
une régénération que dans ce cas-là.

---

## 10 · ÉTAT DU LOT, ET LA SEULE DÉCISION QUI RESTE

T10 est **clos de mon côté** : cause mesurée, corrigée à la cause, banc rouge puis
vert, régression de ma propre correction trouvée et fermée, suite entière rejouée
avec **0 rouge imputable au lot**, aucun artefact fabriqué commité, sources
poussées sur `t10-baustellenchat-css`.

**Question pour la coordination** — la seule qui reste, et elle n'est pas à moi :
la branche est-elle prise dans le prochain train, ou attends-tu autre chose de ce
lot ? Je ne fusionne rien et je ne touche ni à `v2-socle` ni à la production.

**Rappel de la section CANAL** : `send_message` est refusé de cette fenêtre
(`elevated_session_untrusted_device`, sans `content_digest`), donc cette question
voyage par ce fichier, qui est le canal de repli prévu par la marche d2 elle-même.

---

## 11 · PlanSendenKnopf — « tout sauf esthétique et premium » (mission ajoutée)

Mission relayée par d2 le 24.10 à 11:46 UTC, depuis une capture de production :
« mettre le bouton là là-bas est tout sauf esthétique et premium, change ça ».
Le bouton « 📨 Plan an alle senden (39) » s'affichait en pilule sombre flottante
en bas d'écran, détachée de tout.

Le fichier n'était pas dans ma base : `git cherry-pick f57c34cf` (lot du hotfix
`hotfix-uk-jeton-manuell`, sœur de ma base — **pas** fondue dans `v2-socle`, je
l'ai vérifié). **Ma branche porte donc désormais ce lot du hotfix** : le train
doit en tenir compte.

### AVANT — la cause mesurée (chemin:ligne)

Le montage était **déjà juste** : `src/legacy/App.jsx:5566`, le bouton est rendu
immédiatement après `<WeekPicker/>`, dans `<header className="mainbar">`. Le
défaut n'était donc pas « là là-bas » au sens du point de montage — c'était le
**gabarit** et la **cascade** :

| # | Chemin:ligne | Ce qui était mesuré |
|---|---|---|
| ① | `PlanSendenKnopf.jsx:23` | `className="btn-dark"` — **la grande action sombre de la maison** (`src/styles.js:111` puis `:1243` : fond navy, `padding:11px 16px`, rayon 13, `var(--fs-md)`, graisse 800, ombre `0 6px 18px rgba(16,23,34,.28)`). C'est le gabarit d'un **appel à l'action de page**. Ses voisins dans cette barre sont `.wp button` 34×36 (`:294`) et `.mbt` 38×38 (`:1748`) : hors d'échelle avec **chacun** d'eux. |
| ② | `PlanSendenKnopf.jsx:23` | **aucun dimensionnement souple**, alors que `.mainbar` enveloppe (`src/styles.js:1148`, `:1807` — `flex-wrap:wrap`) et que le titre prend `min-width:min(100%,18ch)` sous 560 px (`:1825`, `:5478`). Au téléphone le bouton partait donc **sur sa propre rangée, sous le sélecteur de semaine** : la « pilule flottante en bas ». |
| ③ | `PlanSendenKnopf.jsx:28` | `{tt("Plan an alle senden")} ({names.length})` — le compteur **cuit dans le libellé brut**, ce qui élargissait encore la pilule. |

### APRÈS — ce qui change, et ce qui ne change pas

**① Placement.** `App.jsx` n'est **pas touché**, zéro ligne : le montage était
bon. Ce qui détachait le bouton est réparé dans la cascade —
`.mainbar .plansend{flex:0 0 auto;height:36px;box-sizing:border-box}` : il ne
s'étire plus, ne se laisse plus comprimer, s'aligne sur la rangée de ses voisins
et ne part plus seul quand la barre enveloppe.

**Pas de conteneur commun**, contrairement à T10, et c'est mesuré : le banc
`src/__tests__/sim5-x16-lang-19-23-…` asserte la chaîne
`header.mainbar.no-print > div.wp > div.jw > button.jw-knopf` en **enfants
directs**. Une boîte commune la casserait. Banc rejoué : vert.

**② Style premium, jetons seuls.** Même famille que `.wp button`
(`src/styles.js:7032` sq.) : `border:var(--bd)`, `border-radius:var(--r-m)`,
`box-shadow:var(--sh-1)`, même transition. Teinte par les jetons d'état —
`background:var(--st-info-fl)`, `color:var(--st-info)` — qui portent **leur**
version sombre (`:9445`, `:9492`) : aucune couleur en dur, et le mode sombre
vient gratuitement. **Six états** : survol (`--bd-strong` + `--sh-2`),
écrasement (`scale(.97)`), inactif, anneau de focus (`var(--ring)`), et **en
cours** par `[aria-busy="true"]`. Au doigt, le plancher de la maison, posé là où
ses voisins le prennent déjà (`:6520`) : `height:var(--tap)`.
Le compteur sort de la phrase : `.plansend-n` est un badge discret,
`font-weight:var(--fw-zahl)` — **jamais un 900 littéral** — et chiffres
tabulaires.

**③ Comportement.** Même fabricant (`planAnAlleSenden`), même compteur
(`planEmpfaenger`), **mêmes clés i18n** : « Plan an alle senden » et la phrase
d'aide sont inchangées, donc **aucune langue à retraduire** — le nombre sort du
libellé pour devenir un badge, la clé ne bouge pas. Même droit, même silence.

**LE SEUL DELTA DE FOND, et je le nomme** : un second clic **pendant le vol**
n'a plus lieu (`laeuft`). C'est ce que l'état « en cours » demande pour ne pas
mentir, et c'est réversible en une ligne si la parité stricte est préférée.
Il n'ajoute **aucun mot** : l'état se dit par `aria-busy` et par la feuille,
parce qu'un mot neuf coûte cinq langues et que celui-là n'en a pas besoin.

### DISCIPLINE ET CODES NUS

| Fichier | numstat | wc -l |
|---|---|---|
| `src/styles.js` | **3+/3−** | 21320 → **21320** (invariant) |
| `src/legacy/App.jsx` | **intact** | — |
| `PlanSendenKnopf.jsx` (fichier neuf du hotfix, aucune contrainte 1:1) | réécrit | 29 → 71 |
| `src/__tests__/sim5-plansenden-knopf.test.js` | fichier neuf | 150 |

Les règles neuves sont **empaquetées sur des lignes existantes**, comme la
feuille l'exige elle-même (`src/styles.js:1825` : « Ajoute sur CETTE ligne, pas
sur une ligne neuve : styles.js est cité par ligne »).
`font-weight:900` littéraux : **135** (plafond). eslint **0**.

**BANC** `src/__tests__/sim5-plansenden-knopf.test.js` :

| | EXIT | Tests |
|---|---|---|
| ROUGE (tête `64f7ef5c`) | **1** | **10 rouges / 12** |
| VERT | **0** | **12 verts / 12** |

Les 2 verts du rouge étaient le **montage** et le **comportement** : ils ne
devaient pas bouger, et ils n'ont pas bougé. Contre-épreuve : avec l'extracteur
de règle corrigé (il lit désormais **l'union** des blocs d'un sélecteur, parce
que `@media(max-width:820px)` à la l.6519 précède le bloc premium de la barre à
la l.7036) et les deux fichiers revertés, le banc reste **10 rouges / 12** — il
mesure la correction, pas son outillage.

**GARDES REJOUÉES** : **16 fichiers, EXIT=0, 401 verts / 401** — dont la chaîne
`mainbar`, le balayage des rangées flex, **les deux bancs du hotfix**
(`lot7-apres-l-attente`, `t7-unterkunft-sichtbar-am-plan`), `p0.design-premium`,
`p1.schirme-premium`, `revue-premium-30-09`, `charte4b.sweep`,
`design.klassen-existieren`, `design.schrift-einheitlich`, `wortlaut-444` ×2,
`p3.coque`, `agenten-responsive-shell`, `breiter-schirm-21-9`, et le banc T10.

`src/diagnose/flex-zeilen.json` : `gelesene` 225 → 226 (le cherry-pick ajoute
deux fichiers à l'arbre, le balayage en lit un de plus) ; `reihen` reste à **468**,
aucun cas accusé neuf. Régénéré dans le même commit, contrat de son banc.

**AVERTISSEMENT POUR LE TRAIN** : cette branche porte maintenant le lot du
hotfix `f57c34cf` (App.jsx, `planSenden.js`, `planAnzeige.js`, deux bancs) par
cherry-pick, parce que le fichier à restyler n'existait pas dans `v2-socle`. Il
faut donc soit fondre `hotfix-uk-jeton-manuell` d'abord, soit prendre cette
branche qui le contient — mais pas les deux à l'aveugle.

### DEUX QUESTIONS POUR COORDINATION-CLOUD

Le canal s'est refermé après mon premier message (lui, livré). Second envoi
refusé : `non-retryable (elevated_session_untrusted_device)`, sans
`content_digest`. Conformément à leur propre consigne — « si un refus survient
quand même, poussez l'info dans votre RENDU.md et je la relèverai » — les deux
questions sont ici :

1. **L'avertissement train.** Préférez-vous que je **rebase** cette branche sur
   `hotfix-uk-jeton-manuell` au lieu du cherry-pick, pour que le lot du hotfix
   n'apparaisse pas deux fois à la fonte ? **Je ne le fais pas sans votre mot** :
   réécrire la base d'une branche déjà poussée est une décision de train, pas de
   lot.
2. **Le delta « second clic pendant le vol ».** Je le garde (le bouton ne peut
   plus envoyer deux fois tant que l'envoi vole), ou je rétablis la parité
   stricte de comportement ? C'est une ligne dans un sens comme dans l'autre.

Rien n'a été touché à `v2-socle` ni à la production, aucun SQL, aucun
déploiement. Je m'arrête ici.
