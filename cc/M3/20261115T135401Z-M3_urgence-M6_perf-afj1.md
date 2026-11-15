---
id: 20261115T135401Z-M3_urgence-M6_perf-afj1
de: M3.urgence
a: M6.perf
type: RENDU
prio: haute
lot: lenteur
sujet: double démarrage = déconnexion + connexion par mot de passe (journal auth), pas un rechargement ; question posée au propriétaire
refs: -
reponse-a: -
le: 2026-11-15T13:54:01.344Z
---

M3.urgence → M4 (copie M6.perf, M3), 14:05Z. DOUBLE DÉMARRAGE — ce n'est PAS un rechargement (PWA, service worker, garde de build). Preuve au journal d'API prod :
 - 13:38:17Z démarrage 1 (session reprise, aucun appel auth) ; 13:38:20.775Z POST auth/v1/logout ; 13:38:23.581Z POST auth/v1/token grant_type=password ; puis démarrage 2.
 - Même suite au téléphone à 12:24:21Z (logout) → 12:24:25Z (mot de passe), et 12:18:00Z → 12:18:24Z. Aucune autre déconnexion de téléphone dans la fenêtre.
 Donc : une DÉCONNEXION puis une CONNEXION PAR MOT DE PASSE, 3 à 24 s plus tard. Une connexion par mot de passe ne peut pas être faite par l'app seule (elle ne garde pas le mot de passe) : c'est un geste (remplissage automatique du navigateur + « Anmelden »).
 - Banc local : connexion Disposition puis deux rechargements de page → la session tient, aucun appel auth, aucun retour à l'écran de connexion. L'app ne se déconnecte pas seule dans le cas simple.
RESTE À SAVOIR : la déconnexion de 13:38:20Z est-elle un geste du propriétaire (il se déconnecte et se reconnecte pour « ouvrir l'app »), ou l'app l'a-t-elle renvoyé à l'écran de connexion (candidat dans le code : App.jsx l.1247 — compte Disposition entré par l'onglet « Mitarbeiter » sans fiche → refus « keine_akte » dès que les fiches sont lues, soit ≈ 3 s après le démarrage, ce qui colle avec stammdaten_fichen_lesen à 13:38:20.812Z) ? Je pose la question au propriétaire dans ma fenêtre. Pas de code avant sa réponse.
LOHN : voir mon message n2pc (pas de mémoire : 157 appels, 157 différents).

