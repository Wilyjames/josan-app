# fix:v2_nutzen_bilanz_1219 — V2 · Nutzen : « Veränderungen im Zeitraum » im Bilanz der Geschäftsführung (compte 2, lot I99 AUDIT-FINAL-RESTE)

**Profil** : nur die Geschäftsführung (chefin) und der Administrator (master) sehen im Bildschirm „Nutzen für Josan“ (im Pilot-Bildschirm) eine Karte „Veränderungen im Zeitraum“ mit Auftragsvolumen, Projektumfang und Datenqualität, jede Zeile getrennt, ohne Daten „nicht gemessen“.

**Clé** : `read_from["fix:v2_nutzen_bilanz_1219"] = "an"` — livrée **AUS** (absente). Lue par `nutzenBilanzAn` (`src/modules/v2/ansicht/nutzen/schalter.js`),
rendue par `BilanzKarte` (`src/modules/v2/ansicht/nutzen/V2Nutzen.jsx`) qui appelle `audit1820/bilanzKontext.js`. Côté client seulement,
aucune migration, aucune écriture. Il faut aussi les clés de l'écran : `concept:v2_ecran_nutzen_1219` (et `concept:v2_pilot_1219` pour l'hôte).

**Pourquoi** (AUDIT-FINAL-V2-12-20 ligne 18.6b) : concept §18.6 « l'évolution d'un volume commercial, du périmètre des projets ou de la
qualité des données doit apparaître dans le bilan » ; le calcul existait (`bilanzKontext`, C2-AUDIT-18-20) mais aucun écran ne l'appelait.

**Ce que fait la clé (AN)** : sous la carte « Nutzen für Josan », trois lignes toujours séparées ; une valeur non fournie → « nicht gemessen »
(« Referenzzeitraum nicht gelesen »), jamais 0 ; unités « Std. », « Projekte », « Prozentpunkte » ; aucun montant, aucun nom.
Valeurs posées : aucune — les chiffres viennent de `eingaben.bilanz = { referenz, aktuell }` de l'hôte ; aujourd'hui aucun lecteur réel ne
les fournit, la carte dit donc « nicht gemessen » (source : concept §18.6, `bilanzKontext.js` DIMENSIONEN).

**Empfehlung: an** (avec `concept:v2_ecran_nutzen_1219`) : la carte montre honnêtement ce qui n'est pas mesuré.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Projekte : seulement compter le périmètre fourni, rien n'est créé ni automatisé ;
aucune donnée de paie lue ni affichée.

**Rückweg** : remettre la clé à « aus » (ou la retirer) : l'écran Nutzen est identique à l'octet (empreinte sha256 d'hier, banc ①).
Rien n'est écrit en base, rien n'est à défaire ; retrait complet : retirer `BilanzKarte`, sa ligne dans `NutzenAnsicht` et `nutzenBilanzAn`.

**Banc** : `src/modules/v2/ansicht/nutzen/__tests__/nutzen-bilanz-1219.test.jsx` (UTC + Europe/Berlin ; rouge 3/4 sur la tête `f07082ce10`,
vert 4/4 avec le correctif).

## Valeurs par défaut
Aucune valeur posée : les chiffres viennent de `eingaben.bilanz = { referenz, aktuell }` de l'hôte ; sans lecteur réel, la carte dit « nicht gemessen » (source : concept §18.6, `bilanzKontext.js` DIMENSIONEN).
