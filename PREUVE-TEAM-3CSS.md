# PREUVE — team-3css 31d7b2e6f (B.dispo a6m3, sur prod bfc4d101c) : **ACCEPTÉ**
## Droits (Alle Mitarbeiter côté Dispo)
- TeamChat.jsx monte `<AlleMitarbeiterKanal nurLesen={!!nurLesen}>`. App.jsx n'est pas touché : le `<TeamChat>` de la Dispo (App.jsx:6136) ne passe pas nurLesen, qui vaut donc false. C'est cohérent, puisque la vue Dispo ne se rend que si `!viewAsMa` (App.jsx:3284) et que la Dispo n'a aucun mode « nur lesen » propre. Le composant tient nurLesen (saisie et Senden désactivées, aucun gelesen écrit), ce que vérifie le banc ② de B.
- Le serveur juge : team_alle_senden/lesen exigent team_alle_mitglied(auth.uid()), soit un compte actif disposition ou mitarbeiter et pas un Testkonto (D6 : tout le monde lit et écrit), sans push par message.
- La diffusion « 📢 An ALLE » (App.jsx:13745, broadcast dans les fils) est inchangée et n'est pas appelée par le canal : elle reste fermée. Aucun RPC, SQL ou RLS nouveau.
## Responsive (sonde indépendante dt.mjs + dt-klick.mjs ; ?demo=dispo, Teamleiter, onglet Team ; 8 tailles de 320×568 à 1440×900, dont 568×320 et 844×390)
- 0 défilement horizontal, 0 débordement, 0 texte coupé, 0 ellipsis, sur la liste et sur le fil ouvert. Saisie du fil dans l'écran. Barre du bas OK au téléphone.
- Atteignabilité par vrai clic Playwright (trial) : statut, recherche et filtres sont atteignables à toutes les tailles. Les « hors fenêtre » de dt.mjs à 568×320 et 844×390 sont un artefact de ma sonde (scrollIntoView maison) : le clic réel passe.
- Comparaison avec la prod (resultat-prod.json, même sonde) : 320×568 passe de 5 inatteignables à 1, et ce dernier (team.push.ja sous mobbar-lage après mon défilement) passe au clic réel. Les boutons de réaction dt-reakt-k « → SPAN » sont identiques sur la prod : hors lot.
- Le canal Alle n'est pas rendu en démo (team_alle_lesen = null) : il n'est pas mesuré ici. B.dispo l'a mesuré sur balisage injecté (alle-team-responsive.mjs).
- Bancs team-3css + dispoteam verts.
## Mineur
- m-3C1 dispoTeam.js (MA_FLACH_QUERY) : sur écran bas (≤ 520 px de haut, téléphone couché), `.dt-push-hinweis` est masqué, ce qui retire « Auf diesem Gerät aktivieren » de l'onglet Team dans cette position. C'est voulu par le lot ; l'invitation revient en portrait.
