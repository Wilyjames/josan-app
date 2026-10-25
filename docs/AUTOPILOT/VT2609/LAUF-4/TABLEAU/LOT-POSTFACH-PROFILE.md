# lot-postfach-profile — Postfach par profil et par Mitarbeiter

Branche `lot-postfach-profile`, depuis `fonte-train13` (9092c96f). Pour le TRAIN 14.

| quand | état |
|---|---|
| 25.10 ① | État des lieux poussé AVANT de construire. L'axe PAR PROFIL était déjà posé des deux côtés (cloche : lot t9 + fonte T10 ; écran de la Dispo : train 13). Seul trou : le classement PAR MITARBEITER sur `DispoPosteingang`. Le schéma porte déjà destinataire et expéditeur — **aucune migration nécessaire**. |
| 25.10 ② | Banc ROUGE posé (`sim5-posteingang-nach-mitarbeiter`, 7/7 rouges), puis `posteingangNachMitarbeiter` (chat/logic.js) et le sélecteur d'homme (DispoPosteingang.jsx), puis VERT. i18n : 1 phrase neuve × 5 langues. App.jsx pas touché. |
| 25.10 ③ | Écran joué, captures avant/après/boîte-d'un-seul dans `RAPPORTS/lot-postfach-profile/`. **Staging SANS MESURE** : la porte de campagne échoue sur la copie figée du paquet EN LIGNE (code d'avant) — l'app démarre puis s'auto-déconnecte (`POST /auth/v1/logout`), deux comptes, sans bandeau d'erreur. Motif complet dans le RENDU. Joué au harnais de recette à la place. |
| 25.10 | **RENDU.** Bancs : neuf 7/7, chat 266/266, sim5-postfach-profile + n442 + d2 68/68, eslint 0. Rouge hérité non mien : `i18n.coverage` sur `Fakten und Entscheidung` (fichier du lot unterkunft), déjà rouge sur la tête de départ. |
| 25.10 **LOGOUT** | Mission d2 : diagnostic du logout automatique. **Trouvé et prouvé** — ce n'est pas l'app : la porte `vt2609-anmeldung.mjs` (14.09) ne choisit pas d'onglet, et depuis le 14.10 l'onglet LIE la session à son monde ; un compte Dispo entrant sous « Mitarbeiter » se fait refuser son monde, et le refus sort la session (`weltVerweigern` → `signOut` AuthGate, scope `local`). Mesuré : le logout part AVANT tout 401, aucun `refresh_token` ne part, journal muet — donc pas le chemin « session morte ». Contre-épreuve : un clic sur `[data-welt=disposition]` et la session s'ouvre, 0 logout, 0 401. Dépend du PAQUET seul, pas de l'environnement. Détail + instrument rejouable : `RAPPORTS/lot-postfach-profile/03-RENDU-LOGOUT.md`. |
