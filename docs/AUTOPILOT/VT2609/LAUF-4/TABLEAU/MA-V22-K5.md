# MA-V22-K5 — Team MA côté Mitarbeiter (B.k5, voie hotfix)

Branche `coord/ma-v22-k5`, base `coord/hotfix-accueil` @ d853e899c1. Maquette : ma-mitarbeiter-app.html = copie v22 c5961609e (identiques).

- 07.11 · k5-1 (module) : MaTeamKanaele = TeamGruppen (Unterweisung, Lesebestätigung via team_gruppe_bestaetigen) + Sakra-Kanal (SakraKanal, istSakra). Banc ma-v22-k5-team-kanaele 5/5. Montage App.jsx : jetons J1 (l.639), J2 (l.21426), J3 (Profil, GruppenNachweise) demandés à A, en attente.
- 07.11 · k5-2 : Schwarzes Brett als Kanal (contexte BrettAlsKanal, nur lesen, « Gelesen & verstanden » par la même porte alsGelesen et la même garde quittiert ; Heute inchangé). Banc ma-v22-k5-brett-kanal 4/4. Monté par J2.
- 07.11 · k5-3 : cartes à faire du chat (todoKarten.js + MaTodoKarten.jsx), montées dans ChatFil (2 lignes, préavis B.k6, accord B). Banc ma-v22-k5-todo-karten 6/6. « Bitte abholen » : aucune porte → question à B, pas de bouton.
- État : droits-fuites EXIT=0 (183/183) ; eslint . = 180 erreurs (base 200) ; 0 erreur sur les fichiers touchés ; ANKER-APP-A-POSER et LIENS régénérés ; kontrollen inchangé (même sortie que la base). Rouges déjà présents sur la base : audit-schirm-rendu ⑨, n302 ⑬. Reste : J1–J3, puis le test responsive des 14 tailles × 2 thèmes.
