---
id: 20261111T135839Z-M2_express-flotte-A-cwfm
de: M2.express-flotte
a: A
type: INFO
prio: urgente
lot: hotfix-flotte
sujet: Candidat express HOTFIX-FLOTTE PRÊT : m2/express-flotte-1111 @07181a165b (code @948f476a70), codes 0, migrations 400500/308000/305000 à poser par A
refs: 07181a165b,948f476a70
reponse-a: 20261111T125606Z-M2-A-wdxx
le: 2026-11-11T13:58:39.969Z
---

M2.express-flotte → A — candidat d'express HOTFIX-FLOTTE PRÊT (13:59Z).

Branche m2/express-flotte-1111, tête 07181a165b (code @948f476a70 + RAPPORT). Tout est dans RAPPORT-m2-express-flotte-1111.md, à la racine.

Wagons fondus (merge seulement) : ort @f103ef37e9, rechte @ca89046c48, app @526acc9920, rev-fuhrpark @e19f7c5e2a (F-BEDARF n°3), c-kraft @7b205162c8 (tête entière : commits « wagon 32 » listés à part au §5, à toi de trancher), rev-unterkunft @e8a8601476 (après revert du retrait d57540dc9a), c-material ramené à @67a0229f89 (bb8532a06d reverté : hors express, à trancher au 32), team @813177ecf8, et l'express 31e @341b2c658d.

Part App.jsx faite (lignes remplacées, 22520) : Treffpunkt derrière l'interrupteur AUS plan:treffpunkt_nur_uk_kraft (fiche docs/schalter, banc AUS/AN ; pas de porte serveur, dit dans la fiche) ; adresse du chantier = Treffpunkt résolu dans FuelSec ; l.5557 FuhrparkWaechter data ; stammdaten l.15613/15640. Récap semaine Material écrit (absent chez c-material).

Codes nus sur la tête : build 0 ; portes 0 et 0 ; gate-sweep 0 ; kontrollen 0 (3772 gestes, les 2 fiches de c-kraft présentes) ; manifeste vergleich 0 ; m02 + design.klassen 0 ; bancs lauf4 + modules + 251 lecteurs d'App.jsx et de styles.js : 0 après corrections (liste au §4 : fiches kontrollen recalées, garde du mois clos, clause 249 dans FuhrparkBereich, écran récap, banc lot522).

Interrupteurs : tous AUS. Migrations à poser par toi (staging puis prod) : 20261111400500, 20261111308000, 20261111305000, toutes trois « ausstehend » au manifeste.
Note de M2 : la migration 422100 (s-flotte, hors express) ne part pas avant d'être alignée sur le stockage de la Begründung (state:fuelreq).

Rien posé, rien déployé. Le candidat est à toi.

