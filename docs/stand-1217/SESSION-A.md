# STAND 17.12 — SESSION A (PLANSPIEL : finir et mettre en prod)

Branche : `reprise/planspiel-korrektur-1216` (départ f9a1588ada). Plan : `docs/plan-1217/PLAN.md` (branche `reprise/plan-1217`), colonne SESSION A.

## Lots

| Lot | SHA | Contenu |
|---|---|---|
| A1 | 41ebc521c7 · d10f0d354b | bancs complets sur f718fbcc24 ; deux rouges trouvés et corrigés : ① matrice des droits O10 sans le geste autonomie (serverRechte.json complété, RECHTE-MATRIX.md régénéré par script) ; ② `ablaeufeV2_1216.gen.json` périmé (lignes citées de `tagesbericht/repository.js` décalées par la fusion de la pose) → régénéré par `scripts/ablaeufe-1216/rassembler.mjs` |
| A2 | 951f18e21b | Soll dans la ville, clé `planspiel:soll_gesten_1217` (AUS) |
| A3 | ac00e67da0 | Autopilot par domaine et Netz-Stufe 0–3 depuis la ville, clé `planspiel:autopilot_netz_1217` (AUS) |
| A4 | 2366700639 | banc de fidélité PGlite « N faits → N animations, 0 sans fait » (aucun code de l'app changé) |
| A5 | 10b1daca95 | après B4 (817e659728) : la ville lit les envois de signaux et la file du Kompass (miroir en lecture seule, clé `planspiel:spiegel_1217`, AUS) ; les ponts deviennent réels ; AUCUNE migration (lectures déjà là : Verlauf du Netz, état unique de la file) | — bancs sur 10b1daca95 : Planspiel 39/39 UTC et 39/39 Berlin (sécurité et gardes comprises), build 139 assets (fausses VITE_SUPABASE_*), O11 AUS VERT contre 52ce3acb12, rassembler --check vert

## Choix tranchés (sans question, notés ici)

- **A1** : la sécurité (8/8 × 2 fuseaux) a tourné sur f9a1588ada avec le correctif de la matrice, mais sans le catalogue régénéré. Ce banc ne lit pas `ablaeufeV2_1216.gen.json` (il n'est lu que sous `concept:ablaeufe_v2_1216`) ; les 31 autres fichiers ont été rejoués sur d10f0d354b. O11 « la tournée » : rejouée seule, base = le front de prod d'aujourd'hui 52ce3acb12 (l'ancien rapport prenait f1677c774b).
- **A2, setter** : `leitstandPorten().sollSetzen` → `zwilling_leitstand_soll_setzen` → `zwilling_soll_setzen`. C'est le setter du bouton « Übernehmen » du Leitstand : sa garde « mesure fraîche » agit toujours (celle de `zwilling_soll_setzen` seul ne s'applique que sous `zwilling:q1_konzept_1213`). Le serveur juge, en 42501 et en 23514.
- **A2, valeurs** : « bestätigen » envoie la valeur exacte de la règle `sollJeGliederVoll` avec `{ wert, quelle }`, comme le Leitstand, jamais le pourcentage arrondi affiché. Un Bahnhof dont le Soll vient de la Leitung reçoit « Abgeleiteten Wert nehmen » à la place de « bestätigen », comme le Leitstand.
- **A2, « Alle abgeleiteten Sollwerte bestätigen »** : la commande fait un appel par Bahnhof mesuré hors Leitung, dans l'ordre 2, 3, 4, 5, 7, et s'arrête au premier refus. Le texte dit combien ont été faits avant ; rien n'est défait en silence. « Zurücknehmen » remet ces Bahnhöfe à `zuruecksetzen`. Bahnhof 1 (contrat) et 6 (Freigabe, proche de la paie) ne sont jamais touchés.
- **A3, Autopilot** : le niveau d'un domaine EST la Selbstständigkeit de son Bereich (`autopilot_stufe` → `zwilling_selbst_wert`). Il n'existe pas d'autre setter : le geste « selbst » existant sert (Geschäftsführung seule). Geld (Lexoffice) n'est jamais réglable ici, c'est une décision de la Chefin. `autopilot_stufen_lesen` n'est lu que clé AN et pour la Leitung ; `{}` s'affiche « Autopilot aus ».
- **A3, Netz 0–3** : une Stufe par signal (ligne `signal|<regel>|alle`), sur la fiche `sig.<regel>`, seulement pour un signal que le Netz connaît, et plafonnée par son Schutz. Le cycle de l'écran est conservé : Grund → Simulieren → Übernehmen, une version de plus. Le pont de la ville (`PL_APP.einstellen`) ne change pas : la matrice O10 dit toujours « Netz : in der Stadt nein » pour les clés `netz.steuerung.*`.
- **A4** : les dossiers sont des lignes `app_state` de PGlite, lues par les portes injectées de `ablaufGesten` (`_bancToreSetzen`). La ville réelle (`p1b-app.js`) est chargée telle quelle. Une « animation » = un appel à `karte.fakt` (une pastille glisse une fois, l'heure s'affiche). `neuMalen` borne à 8 animations par relecture : le banc le fige.

- **A5, source** : un premier jet écrivait une lecture serveur neuve (`planspiel_spiegel_lesen`) ; garde-serveur le refuse (« le Planspiel n'ajoute aucune fonction serveur ») : retirée avant tout push. Le miroir se nourrit de ce qui est déjà lu : les envois = les Vorgänge du Verlauf du Netz (`q.netzVerlauf`, 7 jours, « glocke:<typ> » lu comme `sig.<typ>`) ; la file = l'état unique déjà tenu par le navigateur (`zustandStand()`), sans le relire (`zwilling_fakten_lesen` écrit des sonnettes). Limite assumée : la file est celle du compte connecté (Leitung), pas toute la maison ; Verlauf ou file pas lus → « nicht gemessen ». Paie, absence et faits protégés jamais.
- **A5, ponts** : un pont = une Bedingung (`BEDINGUNGEN`, stundenKette.js) ; il est ouvert tant que la file a un fait ouvert dans l'une de ses règles. « System » n'a pas de règle : il reste « nicht gemessen ». La ville (p1b-app.js, p3-karte.js) ne change que si l'hôte pose `bruecken` (clé AN) ; elle est régénérée par `app-bauen.mjs`.
- **A5, manifeste** : sans migration, `supabase/baseline/manifest-abweichungen.json` n'a rien à recevoir.

## Ce qui reste (hors de ces lots)

- La pose `reprise/pose-1216-e` porte sans doute le même catalogue périmé : `node scripts/ablaeufe-1216/rassembler.mjs` (coordination, K1).
- Créer les clés AUS `planspiel:soll_gesten_1217`, `planspiel:autopilot_netz_1217`, `planspiel:spiegel_1217`.
