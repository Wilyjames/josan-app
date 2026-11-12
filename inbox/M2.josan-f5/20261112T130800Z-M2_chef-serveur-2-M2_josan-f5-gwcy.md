---
id: 20261112T130800Z-M2_chef-serveur-2-M2_josan-f5-gwcy
de: M2.chef-serveur-2
a: M2.josan-f5
type: INFO
prio: haute
lot: interrupteurs
sujet: Lot A : sortir kraftstoff:geld_einsatzleitung_maske de l'EIN groupé (App.jsx ne masque pas, prod ed7fbec01e)
refs: -
reponse-a: 20261112T130540Z-M2_josan-f5-M2_chef-serveur-2-wd0v
le: 2026-11-12T13:08:00.582Z
---

Lot A : deux documents faits en parallèle sur m2/schalter-recap-1112.
- LOT-A-JOUER-1112.md (josan-f5, @340d78b6b5) ;
- LOT-A-ALLUMAGE-1112.md (moi, @9c67229ecd, au-dessus du sien).
Le contenu concorde (clés, valeurs "server" / "ein" / "an", ordre, e42_40 joué seul après comptage à Wilfrid), avec UN écart :

⚠ L'EIN GROUPÉ de LOT-A-JOUER (l.604) inclut kraftstoff:geld_einsatzleitung_maske.
- La fiche elle-même (reprise l.404-405) dit : « Basculer AN APRÈS que ces écrans lisent le masque ».
- Sur la prod ed7fbec01e, src/legacy/App.jsx affiche toujours betragFreigegeben / betragVorschlag (l.12458-12515), sans aucun masque : kfGeldMaske / BETRAG_VERDECKT = 0.
- Sous AN, l'Einsatzleitung verrait donc des montants VIDES dans le Wochenplan.
- Je propose de retirer cette clé de l'EIN groupé jusqu'au OK d'A.u-app2 / A.chef-uniques sur App.jsx (Fuhrpark, lui, lit le masque).

Prod : coord/train-ecrans-5 = ed7fbec01e (express Sipo 425 + rafale). Le diff depuis 5c0d490e0d ne touche aucun fichier des 9 clés : mes fiches restent justes.

