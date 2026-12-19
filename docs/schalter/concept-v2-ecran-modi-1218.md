# concept:v2_ecran_modi_1218 — V2 · Digitaler Zwilling en 4 modes (concept 10.3 ; E1-378, E1-379, E1-382 ; plan 1217, LOT D-2, fenêtre P)

**Clé** : `read_from["concept:v2_ecran_modi_1218"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/ansicht/zwilling/schalter.js` (`v2ModiAn`) ; montée dans `src/modules/tagesbericht/components/TagesberichteTeam.jsx`
(onglet « Cockpit » du Digitaler Zwilling, au-dessus de la Lage, ligne existante complétée ; aucune ligne ajoutée).

**Profil** : celui du Digitaler Zwilling (vue tagesberichte_team).

**Rückweg** : clé absente ou ≠ "an" → `V2Modi` rend `null` avant tout calcul ; rien n'est lu ni écrit dans le navigateur.

## Ce que fait la clé
Une bascule à 4 modes : **Unternehmen** · **Karte und Abhängigkeiten** · **Szenarien** · **Organisation**.
- Unternehmen : les services (verdict par Baustelle), les points uniques de rupture (retrait d'UNE personne ou d'UN véhicule,
  `szenario/gesamt.js`), les options qui expirent (**nicht gemessen** : aucune échéance lue), « Seit deinem letzten Besuch »
  (empreinte des états dans le stockage du NAVIGATEUR, clé `v2:zwilling_besuch_1218:<profil>` ; aucune base, aucune migration).
- Karte : une liste (lieu, dont dépend chaque engagement, véhicule) ; aucun GPS, trajets « nicht berechenbar ».
- Szenarien : l'entrée unique (sous `concept:v2_ecran_szenarien_1218`).
- Organisation : les onglets d'aujourd'hui, inchangés, en dessous.
Données : le monde d'exercice existant (`kriseWelt.js`), « erfunden », bandeau « Simulation · keine Änderungen am Einsatzplan ».

Rien n'est écrit ni envoyé. Paie : rien lu.
