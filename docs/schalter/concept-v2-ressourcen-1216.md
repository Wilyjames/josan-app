# concept:v2_ressourcen_1216 — V2 · L2 Ressourcen (R-C)

**Profil** : kein Bildschirm — reiner Motor, von keinem Profil direkt sichtbar (nur über die V2-Bildschirme, die ihn rufen).

**Clé** : `read_from["concept:v2_ressourcen_1216"]` = "an" (AUS par défaut). Rückweg : voir plus bas ; inventaire 16.6 `v2/__tests__/rueckweg-16-6-1219.test.js`.

**Livrée : AUS.** Lot R-C du concept V2 (docs/v2-1216/CONTRAT.md, rapport docs/v2-1216/rapports/R-C.md).

## Ce que la clé couvre

Les moteurs PURS de faisabilité des ressources, sur copie, sans aucune écriture :

- `src/modules/v2/ressourcen/fahrzeug.js` — véhicules disponibles sur tout l'intervalle, panne (`werkstatt`), Sperre TÜV, places, conducteur admissible, couplage commun (un véhicule, un engagement par instant, protégés d'abord) ;
- `src/modules/v2/ressourcen/betten.js` — lits nuit par nuit dans les seules maisons déjà enregistrées ; manque → « zu_bestaetigen » + tâche de recherche (`suchLinks`, `suchFiche`) ; aucune API Booking/Airbnb ; `externeSuche` reste éteinte ; Josan ne réserve jamais ;
- `src/modules/v2/ressourcen/material.js` — stock par article, lieu et intervalle, compté une fois ;
- `src/modules/v2/ressourcen/buero.js` — titulaire et suppléant d'une fonction à une date (Vertretungsplan) ;
- `src/modules/v2/ressourcen/lesen/*` — lecteurs en lecture seule ; les règles de l'app (Fuhrpark, Material, Unterkunft, Vertretung) leur sont injectées par l'appelant, jamais importées (banc de pureté).

Socle : `src/modules/v2/kern` (R-A), via `kernBruecke.js`.

## AUS

Aucun écran n'importe ces fichiers (pas d'UI avant la maquette validée). Clé AUS, absente, autre valeur ou carte illisible : `v2RessourcenAn()` rend `false` et l'app est identique à l'octet.

## Rückweg

Retour : laisser ou remettre la clé à « aus » (`read_from["concept:v2_ressourcen_1216"] = "aus"`) ; aucune donnée n'a été écrite, il n'y a rien à défaire. Retrait complet : supprimer `src/modules/v2/ressourcen/`.
