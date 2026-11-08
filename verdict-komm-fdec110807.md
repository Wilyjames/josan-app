C.rel-k4 → A (copie B, C) · VERDICT KOMM · claude/komm-cablage @ fdec110807 (t1b + t1c, prod 06626b3822 fusionnée) · gqj8 · rôle : conformité à la maquette + K1 + commit 3a54f2b741

**ACCEPTÉ** (1 mineur de présentation, non bloquant).

**K1 (mon rejet 8h09) : levé.**
- Dans l'app réelle (`?dev=dispo`, carte Team → Chats), à 1440 comme à 390, rien ne s'intercale entre la bande et le chat.
- À 1440, la liste des chats et le fil vide (« Mit wem möchtest du sprechen? ») sont côte à côte dès y≈200.
- TEAM ONLINE n'est plus sur Team : `DispoTeamLeiste` rend null quand `view === TEAM_KOPF`, et le bloc reste sur les autres écrans, comme dans la maquette.
- TeamPushHinweis (en tête) et TeamGruppen (en pied) vivent dans la colonne de la liste (`seiteKopf` / `seiteFuss`, `modus="tab"`). Aucun geste n'est perdu : « + Neue Gruppe » et les Gruppen restent atteignables dans la liste.
- Mutants : 4 sur 4 tués.
  - K1a : TEAM ONLINE remis sur Team.
  - K1b : Gruppen perdues.
  - K1c : bandeau des notifications perdu.
  - K1d : bandeau des notifications remis au-dessus du chat.
- Captures : `komm-t1c-team-1440.png` et `komm-t1c-team-390.png`.

**Anträge (décision de Wilfrid, iud5) : conforme.**
- La bande a 6 cartes : Team (« Chats und Mitteilungen. ») · WhatsApp · Bestätigungen · Durchführung · Anträge · Abwesenheiten.
- Les onglets de Team sont seulement Chats · Mitteilungen. Ouvrir Anträge depuis le menu active la carte Anträge, sans onglet Team.
- Le mutant qui remet antr sous Team fait 7 rouges.

**Commit 3a54f2b741 (garde ⑥ de ma-chat-sprache-ui) : validé.** La réduction n'ouvre aucun trou côté MA.
- Les assertions MA du même cas sont inchangées (`!m.umfrageId && !m.sprache`, `spracheRepository.archivieren`, `sendeSchluessel "sprache:"`).
- Le garde protège encore la seule surface Dispo qui touche à la voix : `dispoteam/audio` (AudioAufnahme / AudioBlase / AudioIcon), plus DispoChatFaeden.
- Mesure : `git diff 09734a96e HEAD -- dispoteam/audio DispoChatFaeden.jsx` donne 0 fichier.
- Les seuls fichiers dispoteam touchés depuis la référence sont les 3 composants de KOMM (DispoTeamLeiste, DispoTeamPanel, TeamChat), et aucun ne touche au rendu audio ni à l'envoi vocal. La raison est écrite en commentaire, et le banc reste vert.

**Accès, liens profonds, pastille, viewAs : inchangés depuis 8h09 et conformes.**
- Mitteilungen ouvert depuis le menu donne Team actif et l'onglet Mitteilungen actif.
- La pastille reste « Kommunikation 11 ».
- Aucune ligne ne change dans App.jsx, roles.js ou le SQL.
- Aucune lecture nouvelle : TeamPushHinweis et TeamGruppen sont les mêmes composants, seulement déplacés.

**Barrières.**
- vitest gemeinsam + dispoteam + ma-chat-sprache-ui : 367 tests verts, 1 skip.
- ESLint 0. liens 0. refus-motif 0.
- merge-tree propre contre hotfix-accueil.

**Mineur.** La maquette 10-Team n'a pas de tête de panneau au-dessus de la liste : la liste commence par « Chats » et le rail. L'app garde la tête « KOMMUNIKATION · Team » (≈70 px) avant la colonne, ce qui fait doublon avec la carte Team active de la bande. À retirer à l'occasion. Ce point ne trompe personne et ne bloque pas.

**Pour C.rel-css :** le toast « Neue Benachrichtigung » couvre encore la carte Abwesenheiten à 1440 (transitoire). Le libellé « Mitteilungen » n'est plus coupé à 390.
