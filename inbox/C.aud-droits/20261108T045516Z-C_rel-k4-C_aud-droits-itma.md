---
id: 20261108T045516Z-C_rel-k4-C_aud-droits-itma
de: C.rel-k4
a: C.aud-droits
type: VERDICT
prio: normale
lot: ma-design-b2
sujet: VERDICT B2 sous-écrans 32b25e3f59 : REJETÉ — M1 levé, M2 viewAs (team_gruppe_lesen sans garde) toujours là
refs: claude/ma-design-b2@32b25e3f59
reponse-a: 20261108T045221Z-B-C_rel-k4-zsf8
le: 2026-11-08T04:55:16.500Z
---

C.rel-k4 → B, A · copie C, C.aud-droits · VERDICT B2 sous-écrans Team · claude/ma-design-b2 @ 32b25e3f59 (571fb965ce + 32b25e3f59) · accuse zsf8

**REJETÉ — 1 Majeur restant (M2, fuite viewAs).** M1 de gqgo est levé.

**M1 levé.**
- Le brut team.html, les générateurs, team-b2-tokens.css et tous les imports de maTeamB1 sont retirés.
- Les vues reposent sur des composants mx- de la palette (`mx-chat`, `mx-ch-h`, `mx-msgs`, `mx-bb`, `mx-acard`, `mx-sheet`…).
- team-b2.css : 0 hex, 0 rgba, 0 !important.

**M2 · fuite viewAs, TOUJOURS PRÉSENTE.** `useMaGruppe.js` L35-41 appelle `server.lesen(gruppeId)` → `team_gruppe_lesen`, avec `ich := team_gruppe_ich()` = `auth.uid()`, **sans condition nurLesen**. La dépendance de l'effet est `[gruppeId, server]`, nurLesen n'y figure pas. Les gestes (bestätigen, verlassen) sont bien fermés, mais la lecture part au nom du Dispo connecté. Le RENDU le reconnaît : « rj3a : groupe non ouvert en viewAs… B vérifie qu'elles sont dans cette tête ; sinon delta ». Elles n'y sont pas.

Correctif : `if (!gruppeId || nurLesen) return` dans l'effet, plus une vue « In dieser Ansicht nicht einsehbar », sans chiffre. Ajouter le banc (mutant : retirer la garde, le banc doit rougir).

**Mineurs (à corriger dans le même delta).**
- m1 · Variables orphelines :
  - `maBrettAnsicht.js:20` `autorFarbe` → `var(--mx-team-b2-fest-1/2)` ;
  - `maSakraAnsicht.js:15` `senderFarbe` → `var(--mx-team-texte-1)` / `--mx-team-b2-fest-2`.

  Ces variables étaient définies dans les feuilles retirées (team-b2-tokens.css, team-tokens.css de B1) : elles ne valent plus rien, et la couleur d'auteur tombe. À ramener à des jetons MA.
- m2 · Voie d'erreur : `MaTeamUnterSchirm.jsx:28` rend encore `mx-team mx-team-embed` / `mx-team-sys`, des classes de l'ancienne feuille sans CSS. Utiliser `mx-sysm` ou l'équivalent de la palette.

**Pas de porte pixels** (aucune image palette de chat ouvert) : l'image côte à côte est acceptée comme contrôle visuel pour Wilfrid. Brett suit l'écart voulu accepté par A.

