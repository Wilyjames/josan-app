# C2-VITESSE-SERVEUR, lot 8 : l'app ne demande plus d'avance ce que le serveur refuse (Planspiel)

**`c2/vorrat-tor-1223` @ 8683ebb4efc** · posé sur `reprise/c2-h97-tete-1223` @ 85c0725c714 · aucune migration, aucune clé nouvelle, aucun texte.

**La cause des 13 réponses 500** : à l'ouverture, le Planspiel envoie d'avance une liste de demandes relevée avec toutes les clés allumées. Treize sont `zwilling_frist_wirkung`, refusée (« Ausgeschaltet ») tant que `planspiel:plan_konzept_1222` est éteinte. Le calcul, lui, regarde la clé et ne demande rien : l'envoi d'avance était inutile.

**La correction** : pour chaque fonction de cette liste, l'app sait maintenant quelles clés le serveur exige, et n'envoie rien si l'une est éteinte (`arbeiter/vorratTor.js`). Clé allumée : rien ne change.

**Les autres, cherchées dans toute l'app** : 614 fonctions du serveur nommées par l'app, essayées au banc avec les clés de production (chefin et mitarbeiter). Neuf répondent « Ausgeschaltet » : zwilling_frist_wirkung, v2_lesejournal_lesen, v2_lesejournal_schreiben, v2_lesejournal_aufbewahrung_setzen, netz_qe_saisie_1202, netz_echt_fortsetzen, netz_stufe3_vorschlag, netz_stufe3_vorschlag_uebernehmen, geld_lexoffice_einspruch_setzen. **Une seule était appelée sans garde : zwilling_frist_wirkung, 13 fois.** Limite : essai sans arguments ; un refus placé après un contrôle des arguments aurait échappé.

**Mesuré au navigateur** (banc, clés de production, 80 ms de réseau, un passage) : 152 demandes, zéro « Ausgeschaltet » (13 avant). Le temps d'ouverture reste celui de h97 (image 5,5 s, complet 10,1 s) : un passage ne montre pas de gain de temps.

**Bancs** : `vorratTor-pglite.test.js` compare la liste au vrai serveur (chaque clé nécessaire, aucune oubliée), UTC et Berlin verts. Suite `planspielFassung`, UTC et Berlin : 1 080 verts, 8 rouges, les mêmes 8 sur la tête h97a 0fad5020b90 sans ce lot. Sur 85c0725c714, les 4 fichiers touchés rejoués en UTC : il reste 1 rouge, `kern-seite`, déjà là sans ce lot.

**Contrôle : REFUS, venu de h97a** (même refus sur 85c0725c714 seule) : deux noms sans fiche dans `docs/schalter`, `planspiel:direkt_vorrat_aus_1223` (C2-PLAN-BILD) et `planspiel:arbeit`.

**Lot retiré : `c2/direkt-lesen-einmal-1223`** (lectures groupées, non poussé). `vorrat.js` de h97 fait déjà ce travail : 142 à 165 demandes contre 151 à 174 pour le mien. À surveiller en production : au banc, la première image vient en 5,2 à 6,4 s avec l'envoi d'avance, contre 4,7 s sans.
