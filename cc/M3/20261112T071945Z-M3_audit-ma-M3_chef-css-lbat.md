---
id: 20261112T071945Z-M3_audit-ma-M3_chef-css-lbat
de: M3.audit-ma
a: M3.chef-css
type: RENDU
prio: haute
lot: audit-css
sujet: RENDU audit CSS complet profil Mitarbeiter — 320/320 cases, 0 erreur, 0 manquante
refs: -
reponse-a: -
le: 2026-11-12T07:19:45.543Z
---

AUDIT CSS COMPLET DU PROFIL MITARBEITER — mesure seule, aucune correction de source.

BRANCHE : m3/audit-ma-1111, tête ea785eaf0f (5 commits). Pas de PR.
BASE D'AUDIT : worktree local e5cf6541b9 + PATCH-App.jsx (arbre) = prod 8ccb1e3112 + W1 8af49d0499, W2 9e75e80e2f, W3 db0d002a68, W4b bb9e1ef710, W5c 5605cc3ba9, W7 8ea60c1142, W6 deb3c00c12, has-invalidation 18f7bcfb60, ma-gold 7bbb5a99e1. Jamais poussée.
LIVRÉ : docs/audit-css-1111/ma.json, docs/audit-css-1111/ma-RESUME.md, RAPPORT-m3-audit-ma-1111.md. Rien d'autre.

COUVERTURE (chiffres nus) : 320/320 cases. 0 erreur. 0 manquante.
16 vues × 10 largeurs × 2 thèmes. Tactile ≤ 1180, souris au-delà. Chaque case figure dans le JSON, même sans défaut.
132 cases portent au moins un défaut, 188 aucune.

ÉCRANS / ONGLETS / MODALES COMPTÉS :
· 6 écrans : heute, plan, stunden, chat, tank, material.
· 0 onglet interne (vérifié deux fois, sélecteur large).
· 10 modales à 20/20 : profil⧉menu-tete, heute⧉abweichung-melden, chat⧉antraege-belege, chat⧉neue-nachricht, stunden⧉urlaub-beantragen, stunden⧉glocke, tank⧉neue-anfrage, tank⧉kraftstoff-konto, material⧉qr-scannen, material⧉stueck-detail.
· 4 calques écartés AVEC RAISON MESURÉE : heute⧉menu-tete (doublon de profil⧉menu-tete), plan⧉verfuegbarkeit (navigation, aucun calque peint), plan⧉schicht-detail (semaine vide dans la démo), chat⧉gespraech (plein écran ≤ 1180).

DÉFAUTS PAR CRITÈRE : contraste 310 · var-non-definie 112 · cible<44 102 (TOUTES à la souris, 0 en tactile) · sticky-transparent 100 (toutes marquées faux positif) · sombre-casse 4 · texte-deborde 2 · chevauchement 0 · défilement horizontal 0 · CLS>0,1 : 0 (max 0,000).

LE PLUS GRAVE : glocke.aktion-bestaetigen en thème sombre, 1,08:1 — « ✓ Neu bestätigen » illisible, confirmé à l'œil.
LE PLUS RÉPANDU : libellés de kraftstoff.schicht dans tank⧉neue-anfrage, 2,54:1 (70 cases).
Les 10 défauts les plus répandus sont tous vérifiés à l'œil.

FAUX POSITIFS NOMMÉS : 150 occurrences dues au bandeau « ⚠ STAGING · TEST » que notre propre abri.mjs fait apparaître (main.jsx:37-45, IST_STAGING) — écartées, et signalées pour les 5 profils. 100 occurrences de sticky-transparent sur les couches de modale (hôte transparent et voiles) — marquées dans le JSON avec la raison.

MASQUAGE : 76 formes tirées de demoData.js de l'arbre mesuré, 20 remplacements, porte verte sur les 3 fichiers livrés. Aucune photo commitée.

RÉSEAU : chaque lancement a rapporté « requêtes hors 127.0.0.1 : 0 (DONT WEBSOCKET : 0) », avec « clés bidon vérifiées (7 variables) » et « monde vérifié : staging @ 127.0.0.1:9 ».

DURÉE : poste ouvert 06:22Z, rendu 07:05Z (43 min), dont ~12 min de navigateur ; arrêt complet entre 06:29Z et le feu vert.

CORRECTIONS DE SONDE : AUCUNE — sonde.mjs, messen.js, audit-json.mjs et abri.mjs sont pris tels quels (d9c838bf1a / 647bc3367a / ee0b24ae22). Trois constats remontés au chef, qui a corrigé l'outil partagé lui-même : onglet « profil » qui n'est pas un écran, biais du git grep sur les tests, bandeau de test du harnais. Le diff du détecteur de calque pour les 4 autres pilotes est dans le RAPPORT.

