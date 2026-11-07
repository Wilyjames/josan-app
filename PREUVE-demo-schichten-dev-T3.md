# PREUVE — demo-schichten-dev, T3, contre-relecture du delta (C.rel-cets, 07.11.2026)

Tête : 22bccdd696. patch-id --stable vs a19e46998 : 9bb8360bd699.
Delta depuis b90284e4f8 : l'import de `node:process` dans le banc fuseau, et le commentaire « OÙ ÇA VIT ».

## Portes
- ESLint sur les fichiers touchés (hors App.jsx, déjà rouge sur la base) : 0.
- Build : 0. App.jsx : 22520 lignes.
- Bancs demo-schichten-* : 37/37.

## « Demo laden » inatteignable avec une session authentifiée (vérifié sur 22bccdd696)
- Seul appel de useDemo : `onDemo` du Login (l.3263), rendu seulement si `screen==="landing"`.
- setScreen("landing") (l.3032, 3279, 3291, 3293) n'existe que dans le `else` de `if(onSignOut)`. En prod, AuthGate.jsx:1102 passe toujours onSignOut.
- Tant que `account && !session`, l'écran est « Lädt » (l.3136) ou profilwahl.
- Chaque setSession non nul est suivi de setScreen(ma, dispo) : l.1073-1075, 1217, 1240, 1246, 1276-1277. Exception : l.1336, un changement de profil quand la session et l'écran sont déjà posés.
- Le libellé « Demo laden » de la l.15900 n'est qu'un texte, pas un appel.
- Conclusion : aucun chemin de prod ne mène à persistAll(demoData) pour un compte authentifié.
- Mineur : le commentaire cite l.1217 et l.1240, mais le routage d'entrée est l.1246 et l.1276-1277. La substance est juste.

## Mutant
- Heure locale au lieu de Berlin (timeZone retiré de berlinTeile) : le banc fuseau reste VERT (5/5).
- Cause : `process.env.TZ`, changé en cours d'exécution dans le worker vitest, ne prend pas effet.
- Le code est juste : la sonde bornes2.mjs (T2), lancée sous un TZ de processus égal à Los Angeles, Tokyo ou UTC, compte 0 faute.
- Mineur : passer le banc sous un TZ de processus (env ou pool dédié) ou appeler la sonde.
