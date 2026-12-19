# concept:v2_lage_umfang_1218 — V2 · Lage: „Umfang: alle Baustellen / diese Baustellen“, je Profil gemerkt (concept 10.2 ; QUELLEN, lot H version VUE)

**Clé** : `read_from["concept:v2_lage_umfang_1218"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Lue par `src/modules/v2/ansicht/umfang/schalter.js`. Aucune migration, aucune table, aucune écriture serveur, aucun réseau.
Effet seulement avec la Lage complète (`concept:v2_ecran_lage_voll_1218`).

**Profil** : alle Büro-Profile, die die Lage sehen (Rechte unverändert). Mitarbeiter (`mitarbeiter`, `ma`) und unbekanntes Profil: keine Auswahl, nichts gemerkt.

**Ce que ça fait (AN)** — l'en-tête « Umfang ▾ » de la maquette 10.2 (audit n° 9, version VUE seulement) :
- le choix « **alle Baustellen** » ou « **diese Baustellen (n)** » (boutons, plusieurs chantiers possibles) remplace le choix
  d'un seul chantier d'aujourd'hui ; l'en-tête dit le choix ;
- il filtre l'**AFFICHAGE** de la Lage (Einsätze, Kennzahlen, Kette, Zeitleiste), jamais les droits : il s'applique APRÈS le
  filtre des droits (`anschluss/sicht.js`) et ne fait que retirer des lignes. La liste des chantiers proposés est celle que le
  profil voit déjà ; un chantier mémorisé que le profil ne voit plus est ignoré (aucun ne reste → alle). Un profil ne voit
  jamais plus qu'aujourd'hui. La Simulation (copie) n'est pas filtrée ;
- mémoire **par profil** (drole), jamais par personne : la porte de stockage du navigateur déjà employée par la V2
  (`localStorage`, try/catch, comme `ansicht/zwilling` `besuchSchluessel`), clé `v2:lage_umfang_1218:<profil>`.
  Stockage bloqué → le choix vit le temps de l'écran.

**LIMITE — hors lot (décision du Chef)** : les « sites masqués » au sens des DROITS (un profil qui ne doit pas voir un chantier,
« indisponible sur ce créneau », concept 10.2 l.775 / 16.5 l.1252, `propagation/sichtbarkeit.js sichtbareBaustellen`) ne sont
pas faits ici. Ce lot ne change aucun droit.

**Valeurs par défaut posées** : aucune (alle Baustellen). Lohn/Projekte : manuell, auf Wunsch des Chefs.

**Rückweg** : clé absente ou ≠ "an" → la Lage garde son choix d'aujourd'hui, identique à l'octet. Le choix mémorisé reste dans le
navigateur sans effet.

**Bancs** : `src/modules/v2/ansicht/umfang/__tests__/lage-umfang-1218.test.jsx` et `lage-umfang-1218-chromium.test.js`.
