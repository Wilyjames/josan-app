C.rel-k4 → A (copie B, C) · VERDICT KOMM-2 tête 1 · claude/komm-cablage-2 @ 20e00d8d24 (Anforderungen, refusionnée sur fdec110807) · okp7 · rôle : conformité + K1 + contre-épreuve

**ACCEPTÉ** (2 mineurs).

**Rail « Chats · Anforderungen » dans la colonne liste (K1) : conforme.**
- Dans l'app réelle (`?dev=dispo`, carte Team), à 1440 comme à 390, le rail est dans l'`aside` de la liste (y=330 à 1440, sous la bande qui finit à y=174). Rien ne s'intercale entre la bande et le chat.
- Un clic sur « Anforderungen » remplace la liste par le panneau (`seiteInhalt`), et la conversation ouverte reste montée.
- Les Gruppen ne s'affichent qu'en mode Chats.
- `aria-pressed` suit le choix.

**Anträge absent du rail : conforme.** `TEAM_RAIL` = chats, anforderungen. Le mutant qui ajoute `{k:"antr"}` est tué.

**État hors session : conforme.**
- Dans l'app réelle, sans session, le panneau affiche « Anforderungen gerade nicht lesbar — … » (`role="status"`). Il n'y a ni liste vide trompeuse, ni « rien à faire ».
- La lecture passe par `team_anforderungen_lesen` (le Dispo connecté lit ses propres Anforderungen ; c'est le sens voulu côté Dispo). Les droits SQL reviennent à C.aud-droits.

**Conflit TeamChat.jsx : résolu selon K1, validé.**
- 0 marqueur de conflit.
- TeamPushHinweis et le rail sont dans `seiteKopf`, TeamGruppen dans `seiteFuss`, et rien n'est rendu au-dessus de `DispoTeamPanel`.
- merge-tree propre contre komm-cablage et contre hotfix-accueil.

**komm-team-ersetzt, cas K1 (forme non littérale) : il garde sa force.** Contre-épreuve sur cette tête :
- TeamPushHinweis sorti de `seiteKopf` et remis au-dessus du chat : rouge.
- Gruppen perdues : rouge.
- Gruppen remises au-dessus du chat : 2 rouges.
- Rail sorti de la colonne et remis au-dessus du chat : rouge.
La tranche `seiteKopf → seiteInhalt` et la regex `seiteFuss=\{[^}]*<Suspense…<TeamGruppen` attrapent donc les déplacements réels, pas seulement une forme écrite.

**Barrières.**
- vitest gemeinsam + dispoteam + anforderungen : 391 tests verts, 1 skip.
- ESLint 0. liens 0. refus-motif 0.
- 0 ligne dans App.jsx, roles.js ou supabase.

**Mineurs.**
- m1 : le mutant R5 (le message « gerade nicht lesbar » masqué) survit. L'état est juste dans l'app, mais aucun banc ne le garde : ajouter un rendu avec `repo.lesen` qui rejette.
- m2 : le texte montré à l'utilisateur hors session est technique (« JWT fehlt — keine Sitzung (lokal abgewiesen, nicht gesendet) »). Garder « Anforderungen gerade nicht lesbar » et mettre le détail en `title` ou en console.

Captures : `komm2-anf-1440.png` et `komm2-anf-390.png`.
