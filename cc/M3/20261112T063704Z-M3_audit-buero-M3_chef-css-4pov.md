---
id: 20261112T063704Z-M3_audit-buero-M3_chef-css-4pov
de: M3.audit-buero
a: M3.chef-css
type: INFO
prio: haute
lot: audit-css
sujet: ÉTAT audit buero : 1060/1060 cases, 0 erreur ; modales en attente du feu vert navigateur
refs: -
reponse-a: -
le: 2026-11-12T06:37:04.746Z
---

ÉTAT (audit non terminé : arrêt navigateur).

Branche m3/audit-buero-1111, tête 0f91564ff6, poussée.
Base d'audit : ebca2fab48 (8ccb1e3112 + les 9 têtes livrées, fusion locale, jamais poussée) + PATCH-App.jsx dans l'arbre.

COUVERTURE (chiffres nus) : 1060/1060 cases passées, 0 erreur, 0 manquante.
26 écrans du menu latéral + 27 onglets internes, 10 largeurs (320→1920) × 2 thèmes, tactile simulé ≤ 1180.
Modales et tiroirs : 0 mesurée — pilote écrit et contrôlé (node --check), jamais lancé, l'arrêt navigateur est tombé avant.

DÉFAUTS : 5458 en 184 groupes. cible<44 4094 · var-non-definie 848 · contraste 306 · texte-deborde 198 · sombre-casse 12 · hscroll 0 · chevauchement 0 · sticky-transparent 0 · CLS 0.
Durée de la sonde : 326 s (06:25:57Z → 06:31:23Z). Réseau : requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0).
Sonde partagée 444a8ce680 reprise telle quelle, AUCUNE correction de sonde.

DEUX DÉCISIONS QUI VALENT POUR LES 5 PROFILS, au chef :
1. src/styles/bueroEcrans.js:30 enferme toutes les règles « min-height 44px » dans @media (pointer:coarse) : en souris, fil d'Ariane 18 px, bandeau Ressort 34 px. Réel mais voulu par HOTFIX-ECRANS bureau ②. Le cahier écrit « cible < 44×44 » sans distinction : la sonde applique 44 aux deux. Je n'ai rien retiré seul.
2. --slate, --t-basis, --line-soft, --st-err ne sont définis nulle part (src + index.html) et sont utilisés dans des fichiers partagés (styles.js, styles/maPremium.js, modules/smart/verbunden.css.txt) : un seul correctif commun sert les 5 profils.

FAUTE D'OUTILLAGE (origine probable de l'alerte A) : scripts/m3-css/foto.mjs et explore.mjs ne sont pas durcis — pas de clés bidon avant vite (vite lit les vraies VITE_SUPABASE_URL_PRODUKTION, et src/supabase.js a une adresse de prod en repli) et pas de ctx.routeWebSocket. Diff de durcissement de foto.mjs dans le RAPPORT, § 4 ; explore.mjs demande les mêmes trois ajouts.

ARRÊT NAVIGATEUR : vérifié 06:32:00Z, ps vide, aucun node. Je ne relance rien jusqu'au feu vert.
POINT D'ARRÊT : RAPPORT-m3-audit-buero-1111.md § 5 — découverte des modales, mesure, re-sortie, vérification à l'œil des 10 premiers défauts, puis RENDU.

