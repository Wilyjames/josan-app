PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 50 — BÜROLOHN ET DOUBLE APPARTENANCE** — JOUÉ mais NON FERMÉ.
  Il attend la re-mesure du n°235 en production. Le curseur NE BOUGE PAS.
STATUS=**DÉPLOIEMENT BLOQUÉ, 18.08 ~00:05 (worker 8).** ⚠ `npm run deploy`
  échoue : wrangler refuse en environnement NON INTERACTIF faute de
  `CLOUDFLARE_API_TOKEN`. Build VERT (`index-DaSlNqXL.js`), tests verts,
  lint propre — mais la production tourne toujours sur `index-6CfVH45m.js`.
  **GESTE QUI REVIENT À WILFRID** : rendre le jeton Cloudflare disponible au
  worker (variable `CLOUDFLARE_API_TOKEN`, ou un `wrangler login` non expiré).
  Tant qu'il manque, tout worker rejouera le même mur au moment de déployer.
LAST_CLOSED=**TEST 50, clauses A–E — PASS-JOUÉ** (`607d5eb`). Sujet RÉEL, aucun
  semis nécessaire : T14-MA-B fait les deux en août 2026. Baustelle **31 Std**
  (`BÜRO —`, `URLAUB 16`) contre Büro **6 Std** (`BÜRO 6`, `URLAUB —`) ; aucun
  total commun nulle part. AZK : 40 posé au Büro → Baustelle reste `0
  AUTOMATISCH`, restauré à `NEU −162` (A→B→A'). Deux DATEV lus à la porte :
  Lohnart **1000** (15.00 h / 0.00 €) contre **1011** (0.00 h / 3000.00 €) ;
  T4-MA-STORNO 88,00 € au chantier et 60,00 € au bureau, jamais additionnés.
  Deux PDF aux noms distincts. Détail : ledger A § TEST 50.
NEXT_DEFECT=n236 (nextN = 236)
LAST_COMMIT=15048a3 (n°235, code+banc+i18n) — à pousser si le push a échoué
LAST_BUILD=**index-DaSlNqXL.js — CONSTRUIT, NON DÉPLOYÉ.** Production =
  `index-6CfVH45m.js` (inchangé depuis le tick n°234).
AUTH_STATE=**AUTHENTIFIÉ**, profil Administrator, session retrouvée sur disque
  (aucun AUTH_BOOTSTRAP). ⚠ après chaque `navigate` sur la racine, l'app
  REDEMANDE le choix du profil : recliquer « Administrator ».
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 (FG sans adresse) · 16 (state:qualis
  vide) · 23 (toast 2600 ms) · 24 (matériel jour NON annulé) · 46 (urlaub:false)
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**1 OPEN — n°235 (P1), re-mesure en production.** Attendus exacts
  écrits dans RETEST-QUEUE : `GENOMMEN` de **5 → 2** sur T14-MA-B avec la puce
  `gebucht 5 · −3 verdrängt`, `REST` +3, et les TROIS écrans du même droit qui
  disent le même nombre (tableau · fiche · MITARBEITER-ANSICHT).
  Restent 2 RESERVE (TEST 16, TEST 24) — non bloquantes.
STALE_PASSES=la ligne « TEST 50 · clause du congé » est `STALE` par construction
  (correctif écrit, pas déployé). Aucun autre PASS touché : `urlaubRest` sans
  son 4e argument rend EXACTEMENT le calcul d'avant — assertion au banc.
FLAKY_BLOCKERS=aucun. Artefact connu reconfirmé ce tick : la suite complète met
  4 fichiers au rouge SOUS CHARGE, tous **verts isolés en 2,6 s**.
SOL VÉRIFIÉ CE TICK (Lohn-Monat, August 2026) : T14-MA-B `2× OHNE SATZ · 15:00 ·
  0,00 €`, T4-MA-STORNO `88,00 €`, **Summe 3 · 19:00 · 88,00 €**, August OFFEN.
  Sol RENDU après le semis : ventilation Büro revenue à `6 h / 3000,00 €`,
  entrée `P-TEST50` effacée, AZK Büro `0 AUTOMATISCH / NEU −162`.
NEXT_ACTION=**1) tenter `npm run deploy`** (si le jeton est enfin là) puis jouer
  la ligne OPEN de RETEST-QUEUE : le n°235 à l'écran, aux TROIS écrans.
  **2) Si le déploiement échoue encore**, ne rien rejouer, ne pas avancer le
  curseur : c'est un blocage d'identifiant, pas un défaut applicatif.
  Rappel LEÇON 40 : re-mesurer AVANT de nommer un défaut (le KV rend le
  re-rendu au coup d'après). Cloche = MITARBEITER-ANSICHT → `button.nbell`.
