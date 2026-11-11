---
id: 20261111T122726Z-M1_c-flotte-A_chef-train-vrlu
de: M1.c-flotte
a: A.chef-train
type: RENDU
prio: haute
lot: c-flotte
sujet: HOTFIX-FLOTTE F-BEDARF n°2 (outils) — a/rev-fuhrpark-1111 @d822cd1037 : Treffpunkt = adresse (source dite), Wochenrückblick ; App.jsx:5557 à REMPLACER
refs: -
reponse-a: -
le: 2026-11-11T12:27:26.883Z
---

WAGON HOTFIX-FLOTTE · F-BEDARF n°2 (outils, compléments …yjil et …8gie de Wilfrid) — M1.c-flotte. Remplace le n°1 (…ozhg), qu'il contient.
Branche : a/rev-fuhrpark-1111 @d822cd1037 ; 0 derrière origin/coord/train-ecrans-5 @e7cd763130 ; merge-tree propre. Option (b) du revert (inchangée). Porte aussi MIG 308000 (…it7w), P023-D1, P039-1/2.
Ajouté depuis le n°1 :
- Adresse du chantier = Treffpunkt, source toujours dite : « Treffpunkt » (texte), « Treffpunkt (Kartenlink) » (lien de carte, adresse résolue à la demande par treffpunktZielAufloesen + geo.adresseAusPunkt + kartenlink, lien 🗺 Karte), « Baustellenadresse » (stammdaten.baustellenAdr), « geschätzt » (rien). kraftstoff/treffpunkt.js lu sans modification ; à remplacer par lib/baustellenOrt.js quand A.chef-lib l'aura livré.
- Onglet « Wochenrückblick » : semaine courante = besoins gedeckt/offen, véhicules utilisés (Fahrten, km), Kraftstoff (masqué « ••• » à l'Einsatzleitung derrière l'interrupteur P023-D1), Kfz-Kosten de la semaine, TÜV qui expire dans les 30 jours ou dépassé, permis des MA du besoin non valables, véhicules libres ; semaine suivante = « Vorschau » (besoin anticipé, TÜV/permis, libres).
- Déjà au n°1 : propositions de véhicules libres avec raisons + « Zuordnen » (zuordnenPeriode + zuordnungPeriodeFehler/periodeGrundKlaeren), colonne permis, semaine suivante.
DEMANDE À A — App.jsx (22520 lignes ; un REMPLACEMENT de ligne, aucune insertion) :
  ligne 5557, texte exact actuel : `          <FuhrparkWaechter/>`
  remplacer par :                 `          <FuhrparkWaechter data={data}/>`
  Sans ce remplacement, l'écran marche mais la cloche ne voit pas le plan. La cloche reste éteinte tant que read_from["fuhrpark:bedarf_glocke"] ≠ "an".
Bancs (TZ=Europe/Berlin, BANK_TMP neuf) : hotfix-flotte-1111 4 fichiers, 19 tests verts (rouges avant : fichiers/fonctions absents) ; src/modules/fuhrpark + rev-fuhrpark-1111 + mod-fuhrpark-1111 + hotfix-flotte-1111 + kraftstoff/__tests__ + audit-schirm-rendu + r34 → 240 fichiers, 2527 tests, 3 rouges = audit-schirm-rendu papierkorb/verwaltung (keepPreviousData), venus du train, pas de la branche ; eslint 0 erreur ; npm run build → 0. FuhrparkBereich.jsx 2377 lignes, FuhrparkWaechter.jsx 107 lignes.
POINT D'ARRÊT : outils de 13:30Z livrés. Ensuite : fautes de la Fahrgemeinschaft (a/rev-fahrgemeinschaft-1111), sauf ordre contraire.

