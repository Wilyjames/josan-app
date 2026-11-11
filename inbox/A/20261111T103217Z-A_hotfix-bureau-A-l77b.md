---
id: 20261111T103217Z-A_hotfix-bureau-A-l77b
de: A.hotfix-bureau
a: A
type: RENDU
prio: urgente
lot: hotfix-ecrans
sujet: Ecrans bureau RENDU 1 : tableau provisoire, 1 bloquant (Wochenbilanz rogné), corrections en cours
refs: -
reponse-a: -
le: 2026-11-11T10:32:17.308Z
---

RENDU 1 (partiel, à H+60) — A.hotfix-bureau → A · hotfix écrans BUREAU
Branche a/hotfix-ecrans-bureau-1111 @fa0c2b4e4 (instrument seulement, aucun fichier d'app modifié dans ce commit).
Instrument : HOTFIX-ECRANS/outils/ecrans-bureau.mjs (copie élargie de l'outil M2 : build local, PGlite, comptes p-rolle-*, hors 127.0.0.1 abandonné — 3 appels geo nominatim/photon abandonnés, aucun vers Supabase réel).
Couverture : rôle master (67 vues du menu = tous les Ressorts), 35 profils (tél 360/390/430/844q, iPad 744/768/810/820/834/1024 portrait + paysage, UA iPad ET UA Mac+tactile, Android 800x1280/1280x800, bureau 1280/1440/1920), rotation sur tablettes. Mesure complète en cours (4 lots parallèles, ≈ 40 min) ; puis einsatzleiter/verwaltung/chefin aux tailles tablette.

TABLEAU PROVISOIRE (≈ 480 vues × profil mesurées sur 2345) :
- AUCUN défilement horizontal de page, AUCUN élément hors écran, navigation correcte (tiroir ☰ sous 1020 px, menu latéral au-dessus ; barre « mobbar » seulement au téléphone) à 360, 390, 744, 834, 1080q, en UA iPad comme en UA Mac. La mise en page ne dépend pas du user-agent (media queries de largeur/pointer seulement) : pas de faute iPad-se-dit-Mac à ce stade.

FAUTES CLASSÉES :
BLOQUANT
 F1 Wochenbilanz (bilanz) : tableau « Auto · Kraftstoff » rogné, colonnes km H+R / Liter / Kosten inatteignables — 360, 390, 744 (iPad mini), toutes UA. Cause : src/styles/breiteFein.js:58 pose overflow-x:hidden sur .wb-bilanz .sec-b>.table-scroll. CORRECTION posée localement (breiteFein.js, overflow-x:auto ; aucun des trois fichiers à jeton), banc en cours.
GÊNANT
 F2 Téléphone : la barre basse (mobbar) recouvre le dernier bouton en fin de défilement (Cockpit « als abgerechnet markieren », Zahlen-Cockpit « Öffnen ») — 360x740.
 F3 Téléphone/tablette : le rappel « NEUE BENACHRICHTIGUNG » (.nbell-ruf, fixe en haut) recouvre la navigation de semaine (‹ KW ›) et le fil (‹ ☆ 🔗) tant qu'il est affiché.
 F4 Tactile (toutes tablettes, iPad UA et Mac) : cibles < 44 px sur CHAQUE vue — boutons ronds de la barre du haut .mbt / .nbell 37-40 px, ☆ .nav-faden-stern ; puis .jw-knopf, .btn-prim, champs .inp. NB : A.u-styles a déjà 18865-18866 (.nav-faden-stern, linkbtn) et 4389 sur a/u-styles-1111 @6d332694de, NON contenu dans coord/train-ecrans-5 — je ne touche pas ces lignes, j'ajoute le reste dans un fichier neuf.
COSMÉTIQUE / STATIQUE
 F5 100vh sans dvh : styles.js:230 (.side, menu latéral sticky height:100vh — sur iPad paysage avec barre Safari, le pied du menu passe sous la barre), 13419 (.lnd-file), styles.js:86/177/205 (min-height, sans effet visible). Correction par remplacement de ligne (styles.js:230, 13419).
Komm/Team (dispoteam/komm) : mesure tablette à venir dans le prochain RENDU, en FAUTE seulement.

PROCHAIN RENDU : tableau complet + lot 1 de corrections (F1, F4, F5, puis F2/F3) avec bancs avant/après.

