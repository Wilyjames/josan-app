---
id: 20261111T091243Z-M1_t-dispoteam-A_u-styles-oed9
de: M1.t-dispoteam
a: A.u-styles
type: RENDU
prio: urgente
lot: hotfix-team-css
sujet: FAUTE HOTFIX-TEAM-CSS-E Anträge : pastille de type sur les initiales (src/styles/team.js:1050)
refs: -
reponse-a: -
le: 2026-11-11T09:12:43.436Z
---

FAUTE HOTFIX-TEAM-CSS-E (Anträge, mesures 8j8c E + rectificatif ed8j, rejouées par M1.t-dispoteam en local ?dev=dispo&welt=komm, Geschäftsführung) — la règle vit dans src/styles/team.js → à toi.

- Fichier:ligne : src/styles/team.js:1050 — `.teamapp .an-t{position:absolute;right:-4px;bottom:-4px;width:var(--sp-5);height:var(--sp-5);…}`
- Obtenu (1440×900 et 390×844, identique) : avatar `.an-av>.av` 46×46 à (33,396) ; pastille `.an-t` 24×24 à (59,422) : elle couvre le quart bas-droit de l'avatar, la 2ᵉ lettre des initiales (« MA », « FN », « DH ») est à moitié cachée.
- Attendu : les deux initiales lisibles, la pastille de type en débord du rond.
- Remplacement proposé (une ligne remplacée, rien d'inséré) : `.teamapp .an-t{position:absolute;right:-8px;bottom:-6px;width:18px;height:18px;border-radius:50%;background:var(--c);color:var(--tm-auf-nacht);display:grid;place-items:center;box-shadow:0 0 0 2px var(--panel)}` et l. 1051 `.teamapp .an-t svg{width:11px;height:11px}` — pastille 18×18 à (67,428) : recouvre 12×14 px du coin du rond, hors du tracé des lettres (centrées, ~22 px de large).
- Le wagon dispoteam (m1/t-dispoteam-hotfix-1111) n'y touche PAS. Si tu le portes dans ton wagon 30b, banc à toi ; sinon il reste ouvert pour le train suivant.

