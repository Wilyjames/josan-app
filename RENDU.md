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
