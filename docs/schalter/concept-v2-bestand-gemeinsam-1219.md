# concept:v2_bestand_gemeinsam_1219 — V2 · gemeinsamer Materialbestand aller Baustellen (compte 3, lot K-R48, 19.12.2026)

**Clé** : `read_from["concept:v2_bestand_gemeinsam_1219"] = "an"` — **livrée AUS** (absente). **Empfehlung: an** (lecture seule, calcul sur copie).
Lue par le client seulement : `src/modules/v2/ressourcen/bestand1219/bestandTor.js` (`bestandGemeinsamAn`) et `src/modules/v2/anschluss/bestandHost.jsx` (`bestandSichtbar`).
Aucune migration, aucun serveur, aucun réseau, aucune écriture, aucune paie.

**Profil** : Disposition (Einsatzleiter, Teamleiter) und Material — jedes Profil mit dem Recht „plan“ sieht unter dem echten Wochenplan die Karte „Material · gemeinsamer Bestand aller Baustellen“. Ein Mitarbeiter-Konto sieht sie nicht. Erscheint nur, wenn auch `concept:v2_echte_daten_1217` an ist.

## Ce que fait la clé AN (concept 3.3 essai 6, 5 l. 309, 7.8 l. 554-555 ; recette R48-R49)

- `bestandGemeinsam` (`src/modules/v2/ressourcen/bestand1219/bestandGemeinsam.js`, PUR) : pour chaque article et chaque morceau de temps,
  la demande **cumulée de toutes les Baustellen** contre le stock commun (Lager + pièces déjà sorties, moins les réservations d'autres plans),
  et le manque. `materialPruefen` (R-C) continue de juger chaque engagement à part ; il n'est pas touché.
  - **R48** : deux lignes distinctes de 2 Funkgeräte pour la même nuit, stock 2 → « Bedarf aller Baustellen 4, Bestand 2 — 2 fehlen »,
    et le **doublon possible** (même article, même Baustelle, temps qui se recouvrent, deux lignes) : « Absicht bitte bestätigen ».
    La même ligne retransmise (même identifiant de ligne, où qu'elle arrive) compte une fois → besoin 2, aucun manque.
  - Stock non lu → « Lagerbestand nicht gelesen » (jamais 0).
- `wiederverwendung` (**R49**) : une pièce rendue ailleurs n'est réutilisable que si elle est en état et livrable à temps :
  fin de restitution + contrôle + transfert ≤ début du besoin. Une donnée non lue → « … nicht gelesen » (à confirmer).
- Écran : `src/modules/v2/anschluss/BestandGemeinsam.jsx`, monté par `bestandHost.jsx` dans `EchtAnsicht.jsx › EchtWochenplan`
  (ligne du Büro complétée, une importation ajoutée sur la ligne d'importation existante ; aucune ligne ajoutée ; aucun fichier épinglé).
  Aucun id technique : le nom de la Baustelle, sinon « eine Baustelle » ; « ein Artikel » sans nom. Aucun montant, pas de `<select>`,
  aucune nouvelle CSS (classes `v2e-*` existantes, tailles en rem).

## Standardwerte

- Stock commun = `imLager` + somme `jeBaustelle` (ce que le module Material calcule déjà, `artikelStand`), moins les réservations d'autres plans.
- Doublon : même article, même Baustelle (nom normalisé), intervalles qui se recouvrent, au moins deux lignes distinctes.
- R49 : aucune durée par défaut (contrôle, transfert) — non lue = « nicht gelesen ». Le module `rueckkehr.js` (clé `concept:v2_ressource_rueckkehr_1219`) garde sa valeur de 1 jour ; ici rien n'est inventé.

Lohn/Projekte : manuell, auf Wunsch des Chefs (ce lot n'y touche pas).

## AUS

Clé absente, illisible ou ≠ « an » (ou `concept:v2_echte_daten_1217` AUS) : `bestandDazu()` rend `null`, React n'écrit rien, l'écran n'est pas chargé
(import à la demande) ; les entrées de `bestandTor.js` rendent `null`. App identique à l'octet (banc `bestand-r48-r49-1219.test.jsx`, contre-épreuve AN).

## Rückweg

Remettre ou laisser la clé à « aus » (`read_from["concept:v2_bestand_gemeinsam_1219"] = "aus"`) : effet immédiat, aucune donnée écrite, rien à défaire.
Retrait complet : supprimer `src/modules/v2/ressourcen/bestand1219/`, `bestandHost.jsx`, `BestandGemeinsam.jsx` et rendre à `EchtAnsicht.jsx` ses deux lignes d'avant.
