# W8-navfaden — le fil d'Ariane sous 24 px à la souris

Poste : **M3.audit-gf** (devenu wagon), chef **M3.chef-css**.
Branche : `m3/css-navfaden-1112`, neuve depuis **@ed6b4c7ad0**.
Outils : `scripts/m3-css` @**ff64088383**. Garde navigateur : **GARDE-OK** (`6dfaaf9adb` ancêtre de `ed6b4c7ad0`).

Correction n° 1 de l'audit GF : `src/modules/navigation/NavFaden.jsx`, 2 216 cases sur le seul profil GF.

---

## 1. Ce que l'audit a relevé (gf.json @19cfa7d3f5)

| | sélecteur | mesure | cases |
|---|---|---|---|
| #1 | `button[data-anker="nav.faden-gruppe"].nav-faden-teil` | 124 × 17,8 | 868 |
| #2 | `button[data-anker="nav.favorit"].nav-faden-stern` | 28 × 17,8 | 868 |
| #7 | `button[data-anker="nav.link-kopieren"].nav-faden-link` | 97 × 17,8 | 480 |
| #9 | `button[data-anker="nav.faden-schirm"].nav-faden-teil` | 83 × 17,8 | 288 |

**Toutes ces cases sont en régime SOURIS, aux largeurs 1280 / 1440 / 1920 seulement.**
Aucune n'est au doigt : `styles/bueroEcrans.js` (l. 33 et 48, sous `@media (pointer:coarse)`)
pose déjà `min-width`/`min-height: var(--tap,44px)` sur `.nav-faden-stern`,
`.nav-faden-zurueck`, `.nav-faden-link` et `.nav-faden-teil`.

→ **Réserve posée au chef** : l'ordre dit « sous 24 px à la souris comme au doigt ».
Mes relevés ne montrent de défaut qu'à la souris. Le banc mesure les deux régimes
et tranchera ; je ne corrige pas un défaut que je n'ai pas mesuré.

## 2. POINT D'ARRÊT

- **Fait** : branche créée @ed6b4c7ad0 ; `dist/` supprimé après la reprise de session
  (le hook de démarrage le recrée) ; lecture du porteur et de la cascade.
- **En cours** : banc de mesure (3 classes × 360/412/768/1180/1280/1920 × clair/sombre),
  ROUGE avant correction.
- **Commande exacte à relancer** : voir § 5 dès que le banc est écrit.
- **Arbre d'audit** : `scratchpad/audit2` (détaché @a14a223f9b) — plus utilisé par ce poste.
- **Prochaine étape** : banc ROUGE, puis feuille de module, puis banc VERT.
- **Codes nus** : aucun encore.
- **Messages bus en attente** : aucun.

## 3. Cascade (relevé, pas supposé)

La feuille de l'app (`#josan-app-stil`, chaîne `styles.js` + `QUALITAET_CSS`) est posée
**après** les feuilles de module empaquetées. Une règle de module doit donc être
**plus spécifique** que celle qu'elle corrige — c'est déjà le parti de
`src/modules/einsatzsteuerung/planungLesbar.css` (wagon M3.css-planung).

## 4. Contraintes tenues

`styles.js`, `src/legacy/App.jsx`, `src/lib/roles.js`, `src/lib/**` : pas touchés.
Pas de `:has` ajouté. Pas de chunk de plus. Aucune taille obtenue par la police.
