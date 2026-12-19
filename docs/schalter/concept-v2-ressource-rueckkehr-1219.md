# concept:v2_ressource_rueckkehr_1219 — V2 · remise en service d'une ressource (compte 2, lot F30, 19.12.2026)

**Clé** : `read_from["concept:v2_ressource_rueckkehr_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an** (aucune écriture, calcul sur une copie).
Lue par le client seulement (`src/modules/v2/ressourcen/rueckkehr.js`, `rueckkehrAn`). Aucune migration, aucun serveur, aucun réseau, aucune paie.

**Profil** : Disposition (einsatzleiter, teamleiter), Fuhrpark und Material sehen, welche Ressource wieder einsatzbereit ist (Fahrzeug nach Reparatur, Material nach Rückgabe, Person „wieder da“). Für Personen steht nur „wieder da ab TT.MM.JJJJ“, nie ein Abwesenheitsgrund. Ein Mitarbeiter-Konto sieht nur sich selbst.

**Ce que fait la clé AN** (concept 16.2 l. 1219, 16.3 l. 1234, 16.7 l. 1270, 5 l. 309, 7.8 l. 555 ; audit `docs/plan-1217/audit/AUDIT-16.md`, lot G4) :
- `rueckkehrErkennen` lit, en lecture seule, ce que l'app a déjà chargé :
  - **Fahrzeug repariert** : statut « werkstatt » posé par une panne (marque `panneWerkstatt`) dont l'Ereignis est « erledigt » → de retour.
    Un « werkstatt » mis à la main n'est jamais libéré : « In der Werkstatt — Rückkehr nicht gelesen ». « stillgelegt » : rien.
  - **Material zurück** : pièces sur une Baustelle dont le plan s'y termine → au Lager après le dernier jour prévu, plus contrôle et transport.
    Sans jour prévu : « draußen — Rückgabe nicht gelesen » (aucune date inventée).
  - **Person wieder da** : premier jour non absent après un jour absent (juge d'absence de la maison, injecté ; seul le oui/non est lu).
- `mitRueckkehr` rend une **copie** des entrées des moteurs V2 (`fahrzeugePruefen`, `materialPruefen`, personnes) où ces ressources sont de nouveau
  disponibles à partir de leur date de retour. Les entrées ne sont jamais modifiées.

**Valeurs par défaut posées** (aucune à régler) :
- Véhicule : remise en service **0 min** — source : règle du Fuhrpark (`fuhrpark/logic.js`, Werkstatt : « Zuordnung möglich, Zustand vor Fahrtantritt prüfen ») ; le contrôle se fait au départ. Date de retour = jour du calcul (l'app ne garde pas la date « erledigt » de la panne).
- Matériel : **1440 min (1 Tag)** après la fin du dernier jour prévu sur la Baustelle — source : concept 5 l. 309 et 7.8 l. 555 (contrôle et transfert avant réemploi) ; le module Material compte à la journée (`materialLesen.js`, réservations au jour entier).
- Personne : **0 min** — elle est là le premier jour où elle n'est plus absente.
- Signal : type proposé `ressource_zurueck` (« Ressource wieder einsatzbereit »), profils `einsatzleiter`, `fuhrpark`, kanal `digest`, frist `{ wt: 1 }` — à ajouter par le compte 1 dans `src/modules/signale1216/signalPlan.js` (zone interdite pour le compte 2).

Lohn/Projekte : manuell, auf Wunsch des Chefs (ce moteur n'y touche pas).

**Limite connue** : une pièce rendue reste aussi comptée « sur place » sur sa Baustelle d'origine (`jeBaustelle` n'est pas réduit, pour ne pas priver
cette Baustelle pendant son plan) ; un besoin HYPOTHÉTIQUE sur cette même Baustelle après le retour pourrait la compter deux fois.

**Rückweg** : clé absente ou ≠ "an" → `rueckkehrErkennen` rend `{ zurueck: [], offen: [], quellen: {} }` et `mitRueckkehr` rend l'entrée elle-même
(même référence) : les moteurs aktiviert donnent exactement la même sortie qu'avant. Aucun écran n'importe encore le moteur : app identique à l'octet.
Rien n'est écrit : aucune donnée, aucune table, aucune migration ; éteindre la clé ne laisse rien en base (calcul sur une copie, lecture seule).

**Banc** : `src/modules/v2/ressourcen/__tests__/rueckkehr-1219.test.js` (14/14, UTC et Europe/Berlin ; 4 mutants rouges).
