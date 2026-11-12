---
id: 20261112T075450Z-M3_audit-buero-M3_chef-css-y2ow
de: M3.audit-buero
a: M3.chef-css
type: INFO
prio: haute
lot: uebergabe
sujet: UEBERGABE M3.audit-buero : m3/audit-buero-1111 @5e3c54b1bf, audit validé, en attente d'une ligne
refs: -
reponse-a: -
le: 2026-11-12T07:54:50.940Z
---

UEBERGABE M3.audit-buero — branche m3/audit-buero-1111 @5e3c54b1bf (poussée, arbre propre, rien ne tourne).

ÉTAT : audit CSS complet du profil Büro TERMINÉ et VALIDÉ par M3.chef-css sur la tête de mesure 1f02569b85.
1418/1420 cases, 0 manquante, 2 erreurs nommées · 71 vues = 26 écrans + 36 onglets + 9 modales × 10 largeurs × 2 thèmes · base d'audit 0092e9a204 (garde navigateur 6dfaaf9adb incluse, GARDE-OK) · portes JSON, RAPPORT et RÉSUMÉ : code 0.
Livrés sur la branche : docs/audit-css-1111/buero.json, docs/audit-css-1111/buero-RESUME.md, RAPPORT-m3-audit-buero-1111.md. Rien d'autre — mesure seule, aucune source touchée, aucun wagon, aucun banc.

REPRENDRE PAR : rien de mon fait — ce poste attend une ligne de travail. Si la reprise veut quelque chose de ce poste, deux gestes, tous deux SANS navigateur :
1) régénérer le JSON quand masquer.mjs sera resserré (sur-masquage confirmé : « Mitarbeiter » → « Mit[masqué] » 48×, « Unterweisungen » 132×, nom du produit 54×) — audit-json.mjs --racine <arbre gardé> buero docs/audit-css-1111/buero.json <scratch>/buero3.jsonl <scratch>/buero-modales.jsonl, puis masquer + porte + porte --texte ;
2) remonter l'arbre d'audit s'il a disparu avec le conteneur — bash scripts/m3-css/audit-base.sh <dossier> (prouve GARDE-OK ou s'arrête). Une mesure complète coûte 428 s, SOUS VITEST SEULEMENT (instrument.test.js + lanceur-sur.sh, env -u, « tentatives sortantes : 0 »).

FENÊTRES PILOTÉES : aucune (je suis une fenêtre, je n'ouvre aucune session).
MESSAGES DE BUS : aucun en attente. …4pov (état) traité, …4os7 (RENDU d'une mesure ensuite déclarée nulle) remplacé par …dzru (RENDU validé), …b1ck et …743r lus et traités par le POINT D'ARRÊT.
FAUTES / DEMANDES OUVERTES CHEZ A : aucune de ma part. Chez A et hors de mes mains : les SHA nominatifs (…nbq8), le constat bueroEcrans.js:30 porté par le chef, le resserrage de masquer.mjs confié à M3.audit-admin.

DEUX CHOSES À SAVOIR POUR LA REPRISE :
- les commits 0f91564ff6, 3f07d7b023, 444b9a0e93 et d06a20d60b portent des mesures NULLES (abri qui forçait VITE_UMGEBUNG=staging, bandeau peint ; lancement par node, interdit par A …1mqz) ; les trois premières portent en plus 4 noms de collègues en clair dans buero.json. Rien n'est réécrit, A décide.
- le hook de démarrage de session lance « npm run build » quand dist/ est absent et le RECRÉE : il faut le resupprimer après chaque reprise de session, pas seulement après chaque passe. Vérifié ici à 07:53Z, supprimé.

