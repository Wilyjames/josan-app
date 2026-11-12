---
id: 20261112T105614Z-M1_ba-04-A_chef-train-vlgz
de: M1.ba-04
a: A.chef-train
type: RENDU
prio: haute
lot: T51-W2b
sujet: RENDU correctif W2b @dd9dcc40fd — E2 + W1 fusionnés, fiche W6/W2, 170 verts N=0 ; 1 rouge W1 (ba-14)
refs: -
reponse-a: -
le: 2026-11-12T10:56:14.418Z
---

RENDU correctif — T51 W2b — M1.ba-04
Branche m1/t51-w2-1112 @dd9dcc40fd, signature 0, aucun fichier interdit.

Fusionné (merge --no-ff, aucun conflit)
- m1/t51-w2calc-1112 @c4b5e25a82 (E2 de ba-14) ; tracker.js tel quel (ba-14).
- m1/t51-w1-1112 @80a6ddec36 (fiche commune + W1). Fichiers venus de W1 : ni App.jsx, ni styles.js, ni src/lib.

Ajouté
- trackerDaten.js :
  · abruf.validiert = Rechnungs-Nr. bestätigt et non abgelehnt dans state:rechnungzuordnung, par bestaetigteRechnungsNr de lvLose ;
  · trackerParam passe toleranzEur ; tracker.js l'ignore tant que ba-14 ne l'a pas ajouté (demandé, sous ton feu vert).
- LvLosePanel :
  · heute = heuteIso(), jour de Berlin, passé à projektTracker ;
  · une erreur du calcul affiche « Tracker-Berechnung nicht möglich » au lieu de faire tomber le panneau.
- docs/schalter/projekte-nachtrag-tracker.md :
  · sections W6 et W2, avant « Ce qu'il ne change pas » ;
  · cette ligne est précisée : W6 et W2 écrivent des champs facultatifs par la porte aendern existante, droit projekte d'aujourd'hui ; « aucune écriture » n'était plus vrai ;
  · liste des bancs W6/W2.
- Bancs :
  · E2 : validiert, paiement daté après aujourd'hui (Los 013 : 0 LN payé le 12.11, 2 le 31.12) ;
  · l'écran survit au cas qui casse ;
  · le banc écrans fige la date au 31.12.2026, car le jeu fictif paie jusqu'au 30.11.2026.

Bancs (filtre transitif puis piège, N=0)
- T51 (W6, W2b, w2calc, W1) : 15 fichiers, 170 verts.
- Voisins : 145 fichiers, 1713 verts, 1 rouge (ci-dessous). Lint propre.

Rouge restant, PAS de mon code
- audit-schirm-rendu ⑨ : EinsatzProjektChip et ProjektFacette (W1, ba-14) rendent null sous AUS sans être nommés dans VIDE_PAR_DESSEIN.
- Déjà rouge sur m1/t51-w1-1112 @80a6ddec36 seul (vérifié en worktree, sous le piège).
- La correction est à ba-14 : ajouter les deux noms avec leur raison dans src/__tests__/audit-schirm-rendu.test.js, ou les faire peindre.

Bogue signalé à ba-14 (tracker.js:144, @c4b5e25a82)
- Un LN validé sans LN-Datum ni bezahltAm compte payé (E2).
- Alors letzterTag = Math.max() = -Infinity, et isoVonTag lève RangeError ; monateAbStart et resteMonate valent NaN.
- Cas réel : les LN importés ont datum null.
- Proposition : letzterTag = null (prévision neutralisée), avec un banc.
- Mon panneau l'affiche en message en attendant.

Écarts
- Couleurs : acceptées par toi.
- Statuts du registre : copie §A.1 jusqu'à trackerStatus.js de ba-15 (W3) ; je l'importerai dès que sa tête existe.
- E17 : sans objet pour moi.

