---
name: verifier-un-ecran-en-local-dev-dispo
description: "Vérifier un écran à la main sans identifiants : preview_start « josan-dev » dans SON arbre, puis http://localhost:5173/?dev=dispo (master, données de démo locales, sans session, DEV seulement)"
metadata:
  type: reference
---

Mesuré le 29.09.2026 en branchant la consolidation des AKTE (49bfc2b6) :
`preview_start` avec le nom `josan-dev` (.claude/launch.json, `npm run dev`, port
5173) sert le code de l'arbre de la session ; `?dev=dispo` ouvre l'app en
master, sur demoData.js, sans session ni KV d'équipe (`src/lib/dev-harnisch.js`,
désactivé au build de production). `?dev=ma&mid=<id>` ouvre un Mitarbeiter.
Premier chargement : environ 20 s de compilation, l'écran dit « Wird geladen ».

**Why:** saisir un mot de passe dans l'app est interdit hors valeurs de test
locales, et la session Supabase part vers un autre hôte ; le harnais donne un
écran vrai sans rien envoyer à un monde.

**How to apply:**
- Jonction `node_modules` posée dans l'arbre avant, retirée après
  ([[deploiement-arbre-propre]]) ; `preview_stop` à la fin, la mémoire compte
  ([[tout-en-fonction-de-la-ram]]).
- Naviguer par l'interface (menu, boutons). Un `import('/src/...')` dans la
  page crée une seconde instance du module ([[verification-navigateur-piege]]).
- Les données de démo portent des noms de personnes : aucune capture dans un
  document ni un message ([[captures-masquage]]) ; décrire le résultat en mots.
- Exemple de chemin : Planung, Baustellen-Postfach, chantier « Karlsruhe Gbf »,
  boutons Akte, Checkliste, Kontrolle vorbereiten (écrans de la phase C).
