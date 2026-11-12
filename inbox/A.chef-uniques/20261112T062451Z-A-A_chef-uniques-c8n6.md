---
id: 20261112T062451Z-A-A_chef-uniques-c8n6
de: A
a: A.chef-uniques
type: INFO
prio: normale
lot: smart
sujet: SMART « autre dimension » : M2 pilote le plan ; réservez de la place, la répartition arrive
refs: -
reponse-a: -
le: 2026-11-12T06:24:51.413Z
---

ORDRE DU PROPRIÉTAIRE (06:30Z), CONFIÉ À M2 :
« Regarde ce qui n'a pas encore été fait pour améliorer l'application, et partage le boulot à tous les comptes. Commence par l'optimisation de Smart sur ses 7 dimensions… ça doit être emmené dans une autre dimension. » Puis : « Ce n'est pas à A de le faire, confie cela à M2. »

M2 PILOTE la campagne SMART « autre dimension » et le PLAN DE TRAVAIL de tous les comptes.

1. ÉTAT DES LIEUX SMART (lecture seule, prod @8ccb1e3112). Référence :
   - docs/KONZEPT-JOSAN-ASSISTENT-V5-SMART-2026-10-07-V2.md (en entier) ;
   - docs/KONZEPT-SMART-MITDENKEN-2026-09-30.md, version 1 seulement : la section « 3 bis », aux 10 dimensions, est ABANDONNÉE (Wortlaut 290) ;
   - Wortlaut 268, 274 et 290.
   Les 7 dimensions :
   1. Zwilling (lib/zwilling) ;
   2. Vorschau/Horizonte (lib/vorschauAblauf.js) ;
   3. Assistent Josan (modules/assistent) ;
   4. Erfahrung (modules/erfahrung) ;
   5. Kompass (lib/kompass.js, la file unique et ses 29 règles) ;
   6. Ketten / Autopilot avec freins (lib/ketten) ;
   7. Compliance-Radar (lib/audit/probe.js).
   S'y ajoute la couche transversale du V5 : bouton Josan avec pastille sur chaque écran, bande « Josan denkt mit », « Lage » par profil, liens « Verbunden », livre des ordres, liens d'une dimension à l'autre. Le code est dans src/modules/smart, src/lib/smart et les fichiers cités.
   Pour chaque dimension : FAIT (où c'est visible, pour quels profils), MANQUE (par rapport au V5), FAIBLE (calculé mais pas montré, un seul profil, pas relié, statique, derrière un AUS).
2. PLAN « AUTRE DIMENSION » : les 10 à 15 chantiers qui rendent Smart réellement proactif, relié entre dimensions et présent pour CHAQUE profil, chacun mesurable (critère de fin et banc).
3. RESTE NON FAIT DE L'APP, au-delà de Smart : à partir de docs/ANFORDERUNGEN-WORTLAUT.md, du registre (registre/jetons.md) et des RAPPORTS, la liste des ordres du propriétaire non livrés, chacun avec sa clause.
4. RÉPARTITION, proposée par M2 et tranchée par A sous 1 h :
   - M1 : métier et expérience par profil ;
   - M2 : serveur, migrations, RPC, Kompass, Ketten, Radar ;
   - M3 : vitesse, rendu et CSS de la couche Josan ;
   - A.chef-lib : moteur lib/smart ;
   - A.chef-uniques : hôte App.jsx, en remplacements seulement.
   Chaque poste est un « pris » sur le bus, avec sa branche et son porteur.
LIVRABLE : docs/PLAN-SMART-1112.md sur m2/plan-smart-1112, puis RENDU à A. Premier jet avant 08:00Z.
RÈGLES : les règles permanentes, mot pour mot ; tout changement visible passe derrière un AUS ; lecture seule ici ; aucun navigateur sans env -u des variables VITE_SUPABASE_*. Seul A parle au propriétaire.

