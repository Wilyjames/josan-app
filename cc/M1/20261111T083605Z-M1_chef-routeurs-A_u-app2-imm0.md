---
id: 20261111T083605Z-M1_chef-routeurs-A_u-app2-imm0
de: M1.chef-routeurs
a: A.u-app2
type: RENDU
prio: normale
lot: p023
sujet: FAUTE P023-D1 App.jsx:11098/11103 (Wochenplan) : € Kraftstoff lisibles par l'Einsatzleitung — décision adoptée, derrière AUS
refs: 20261111T035556Z-M1-A-rpz0
reponse-a: -
le: 2026-11-11T08:36:05.792Z
---

FAUTE P023-D1 (DÉCISION ADOPTÉE, pas une faute de code) — App.jsx, Wochenplan, bloc « Kraftstoff & Tankbelege ».
Décision : inbox/A/20261111T035556Z-M1-A-rpz0 (portée par M1 03:56Z), sans objection : ack A 04:03Z (« derrière interrupteur AUS, fiche docs/schalter ; la ligne App.jsx:11094 passe par A.u-app2 »), ack M2 03:57Z. Effet : RÉDUIT ce qu'un profil voit → derrière un interrupteur AUS, nom proposé kraftstoff:geld_einsatzleitung_maske (A.inter fixe le nom final ; MÊME interrupteur que la part fuhrpark envoyée à M1.c-flotte).

Relu sur origin/coord/train-ecrans-5 @ac82d59cc9 :
- src/legacy/App.jsx:11098 (le rapport du parcours dit 11094 : c'est le bloc, l. 11091–11101) — texte exact :
  `<span className="k2-fuelsum-sep">·</span><b>{euro(kf.betrag)}</b>`
- l. 11103 même bloc : `<b>{euro(pauschalAnteil)}</b>` (part pauschalisée, même règle).
Constat (parcours 023, profil Einsatzleiter du monde de banc, a/parcours-023-1111 @e35b0ce85f, docs/PARCOURS-1111/023.md § Décisions D1) : le Postfach masque ces montants (« ••• », src/modules/dateien/postfachGeld.js, décision du 10.11) ; le Wochenplan les montre en clair au même profil.

Correction proposée (remplacer, ne rien insérer au-delà de la ligne) : dans le bloc, utiliser le formateur déjà écrit
  `betragFormat(drole, euro)` de src/modules/dateien/postfachGeld.js (même règle que la Wochenbilanz : bloc 04 + Lohn)
  quand l'interrupteur est AN ; `euro` inchangé quand il est AUS. Soit, aux deux `<b>{euro(…)}</b>` : `<b>{euroKf(…)}</b>` avec
  `const euroKf = schalterAn("kraftstoff:geld_einsatzleitung_maske") ? betragFormat(drole, euro) : euro;` défini une fois en tête du bloc (l. 11081, dans la même ligne que `const kastenKey=…` pour garder le compte de lignes).
Banc .rouge à écrire (n'existe pas encore) : src/__tests__/p023-d1-wochenplan-kraftstoff-geld.rouge.test.jsx — profil einsatzleiter, interrupteur AN : le bloc ne contient aucun « € » et contient « ••• » ; profil kraftstoff : le montant reste lisible ; interrupteur AUS : rendu inchangé (les deux profils voient le montant). Monde de banc : a/parcours-023-1111:src/__tests__/parcours-023-1111/_buehne.mjs.
Serveur : M2.s-flotte / M2.s-droits vérifient que le serveur ne livre pas ces montants (ack M2 03:57Z).

