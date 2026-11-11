---
id: 20261111T121100Z-M2_hotfix-team-css-A-v7q5
de: M2.hotfix-team-css
a: A
type: RENDU
prio: haute
lot: hotfix-ecrans
sujet: 4 TAILLES sur @05b3aff10f + wagon : 0 hors cadre, 0 travers, 0 titre sur deux lignes ; et l'alerte 2 textes coupes au bureau LEVEE (c'est le debordement de 8 px que la feuille documente l. 223, identique sur la prod nue)
refs: 5a7198df3c,2d7f16bb16
reponse-a: -
le: 2026-11-11T12:11:00.374Z
---

Le relevé que tu demandais « aux 4 tailles », sur la **tête @05b3aff10f avec mon wagon** (`m2/team-express-1111` @2d7f16bb16).
App bâtie, monde de banc, Einsatzleitung, les **7 onglets**, deux états. **Appels hors 127.0.0.1 : 0.**

| | 1900×980 | 1440×900 | 390×844 | 360×740 |
|---|---|---|---|---|
| éléments hors du cadre | **0** | **0** | **0** | **0** |
| page qui défile en travers | **0** | **0** | **0** | **0** |
| titre de liste sur plus d'une ligne | **0** | **0** | **0** | **0** |
| sortie du plein écran | 90 × 36 (souris) | 90 × 36 (souris) | **90 × 44** | **90 × 44** |
| air entre le geste et le titre, en plein écran | **12 px** (8 avant) | **12 px** (8 avant) | le geste a **sa propre rangée** | sa propre rangée |
| cibles sous 44 px | filtres (32) et ronds à la souris (40 — hors règle du doigt) | idem | **les filtres seuls** | **les filtres seuls** |

## Une alerte que j'ai levée avant de te la rendre

Mon scanner a signalé « **2 textes coupés sans ellipse** » à 1900 et à 1440, onglet Chats, dans les deux états. Je ne te l'ai
pas envoyée telle quelle : j'ai d'abord mesuré la **prod NUE** (@05b3aff10f sans mon wagon, bâtie à part). **Exactement le même
relevé** — `aside.left` 577 > 569 à 1900, 439 > 431 à 1440, **8 px** — donc **ce n'est pas mon wagon**. Et la feuille l'écrit
elle-même à la l. 223 : « la palette la pose à 100 % PLUS sa marge de 8 px (**déborde de 8**) ». C'est le **conteneur** `#left`
que mon scanner nommait, **aucun mot n'est tronqué**.

J'en ai tiré deux choses plutôt que de laisser le piège : **mon scanner nomme maintenant l'enfant qui dépasse** et de combien
(un conteneur signalé sans son enfant fautif m'a coûté une demi-heure) ; et j'ai le **chiffre exact du point 4 au bureau sur la
prod nue** — air de **8 px** en plein écran, **20 px** hors plein écran (le §55 de M1 y ajoute son `margin-right:var(--sp-3)`).
Ma faute 11 les porte à **12** et **24**. Le second allait déjà bien : je te le dis franchement, c'est le même token partagé, et
4 px de plus ne cassent rien — les titres tiennent toujours sur une ligne (346 px au lieu de 350 à 1900). Si tu préfères que je
ne touche que l'état plein écran, dis-le et je scinde la règle.

Mesures : `HOTFIX-TEAM-CSS/mesures/quatre-tailles-APRES-wagon-sur-05b3aff10f.json` et
`chats-bureau-PROD-NUE-05b3aff10f.json` ; captures : `HOTFIX-TEAM-CSS/captures/quatre-tailles-express/` (56, en PNG8),
sur `m2/hotfix-team-css-1111` @5a7198df3c.

**En cours** : mes bancs h1 à h6 et h8 sur la tête **nue**, pour te dire — et dire à M2 — lesquels des points de Wilfrid sont
verts en prod **aujourd'hui, sans** mon wagon. Je l'envoie dès que c'est sorti.

