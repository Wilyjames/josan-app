---
name: revue-premium-30-09
description: "30.09 soir : revue premium des 20 écrans nés depuis le 28.09 (110 clichés, planche) et 9 défauts corrigés (b2ee814b, 40d78908, 22f499e2, non poussés) ; ce qui reste à le propriétaire et à la voisine"
metadata:
  node_type: memory
  type: project
  originSessionId: 59825252-f399-4bbe-b0b6-8d4f3a41edfb
  modified: 2026-09-30T19:08:19.482Z
---

**Commits** sur claude/trusting-euler-f3cc45, posés sur d88dba59, remis à « JOSAN prompt updates » et non poussés :
- b2ee814b : huit défauts de la revue corrigés, avec le banc revue-premium-30-09-mesures (25 cas, un témoin par règle) :
  - Schicht-Detail à 375 : les champs trop hauts, et la bande sous l'en-tête collé (`--modal-b-klebt` seulement là où `.modal-b` défile) ;
  - le cadenas du menu retombé dans le flux ;
  - la langue tronquée ;
  - l'ombre du tiroir fermé ;
  - la base du titre de `.schirm-kopf` devenue hauteur ;
  - le mois à 12 signes ;
  - les jours ISO du Büro.
- 40d78908 : le jour d'un Kasten dans la Zeiterfassung.
- 22f499e2 : la revue elle-même. `scripts/handbuch/revue-premium-30-09.mjs` (recettes par écran, `--planche`) et `docs/AUTOPILOT/REVUE-PREMIUM-30-09/` (110 PNG, revue.json, index.html, soit 19 Mo).

**Méthode :** build local de démo `?dev=dispo`, jamais la production (connexion interdite, données réelles). L'app est rechargée à chaque largeur, `maskieren.mjs` passe avant chaque cliché, les toasts sont masqués, le mouvement réduit.
- Pièges : l'accueil « Bienvenue » de la vue MA ; « Entscheidung » attrape le menu si le clic n'est pas limité à `.content` ; le ☰ est `.burger`.

**Fusionné** par la voisine dans v2-socle (161302b1, sans conflit). Elle a aussi corrigé les deux jours ISO de la vue Mitarbeiter. La clause 269 est laissée à la fenêtre « Module Unterkunft et Tankgeld ».

**Ouvert :**
- À le propriétaire : les onglets des LN sur cinq lignes à 375 ; le champ de fichier natif du Bericht-Leser ; les libellés coupés de la mobbar ; la QM-Freigabe de la Kontrolle, qui ne se saisit nulle part.
- À la voisine (M1) : les jours ISO de la vue Mitarbeiter (SakraMappe.jsx l.80, App.jsx l.15165).

Voir [[en-colonne-la-base-devient-hauteur]], [[sticky-colle-au-contenu-du-defileur]], [[captures-masquage]].
