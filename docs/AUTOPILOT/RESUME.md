PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 57 — ADRESSES, KILOMÈTRES ET VÉHICULE** (`TEST-ULTIME-COMPLET.md`
  l. 864) — MAIS le mode de travail au prochain boot reste **RETEST** : deux
  lignes restent `OPEN` (P2 et P3 ci-dessous) et le BOOT les traite d'abord.
STATUS=✅ **TICK_CLOSED — TEST 56 CLOS (PASS-JOUÉ), file RETEST P1 vidée.**
  Aucun code touché ce tick : uniquement des lectures à l'écran + registres.
  Le navigateur figé du tick précédent était un incident d'OUTIL — le
  superviseur a relancé le serveur, la session était sur disque, **et le chunk
  servi est le MÊME** (`index-uFjM8ZXK.js`) : rien n'a été re-joué « à cause du
  redémarrage », la preuve manquante a simplement été prise là où elle s'était
  arrêtée.
LAST_CLOSED=**TEST 56 — les quatre clauses rendues à l'écran.**
  La 4ᵉ (« proposées ou volontairement exclues ») : la liste rend **SEPT**
  Schichten là où l'ancien filtre en montrait quatre. Les 4 d'origine sont
  intactes et **sans puce** ; les 3 neuves portent `⛔ NICHT BESTÄTIGT`
  (`opacity 0.6`, `title="Erst bestätigen, dann Kraftstoff anfragen"`) et le
  clic les refuse ; `Mi 19.08 STORNIERT` **toujours absent** — l'exclusion
  §508/509 n'a pas bougé. ⚠ **L'attente écrite en file (« aucune puce ⛔ »)
  venait de la liste d'AVANT le correctif : les 3 puces sont le défaut réparé
  qui se voit, pas une régression.** Charnière prouvée **aux deux bouts**
  contre le plan du même homme ; discriminant : `P-TEST17-STORNO` storniert le
  19.08 (absent) / bestätigt le 20.08 (offert). Porte ② (« diente auch »)
  mesurée en différentiel : refuse la non confirmée **et accepte** la
  confirmée. Cas neuf mesuré : Schicht **passée** → le bouton fait passer le
  plan `KW 34` → **`KW 32`** sur la bonne Schicht, `✓ Bestätigen` offert.
NEXT_DEFECT=n244 (nextN = 244 — aucun défaut nommé ce tick)
LAST_COMMIT=(voir git log — commit des registres du TEST 56, poussé)
LAST_BUILD=**index-uFjM8ZXK.js**, Version ID `8c6b5739-daa7-4868-9ffc-135a3015f397`
AUTH_STATE=**AUTHENTIFIÉ**, profil GESCHÄFTSFÜHRUNG, session retrouvée sur
  disque après la relance du serveur — **aucun AUTH_BOOTSTRAP nécessaire**.
  ⚠ Le groupe latéral **MITARBEITER-ANSICHT se replie** à chaque re-rendu :
  cliquer `button.side-grp-h:has-text("Mitarbeiter-Ansicht")` AVANT l'homme,
  sinon l'en-tête intercepte le clic. ⚠ Sortir de la vue MA = `browser_navigate`
  sur la racine. ⚠ `browser_take_screenshot` écrit dans le **cwd = racine du
  dépôt** — les 5 captures `t56-D*` ont été déplacées dans
  `docs/AUTOPILOT/local/captures/` avant le commit.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
  · n°240 « brut immobile / versé qui bouge » (banc seul) · n°242 « OCR échoue
  et ne produit AUCUN ticket » (banc seul) · TEST 56 porte ③ `senden` (prouvée
  au banc seulement : l'atteindre exigerait d'envoyer une vraie demande).
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**DEUX** (le P1 est CLOSED ce tick).
  · **P2 — revalidation après n°243** (`legacy/App.jsx` touché : tout l'onglet
    Anträge du MA, Bereich LN, tausch/vorschuss/checkin, `⛽ Meine Anfragen`).
    Déjà traversés ce tick sans anomalie : grille Anträge, Kraftstoff-Bereich,
    `Meine Anfragen` (T12-A `ANGENOMMEN · TANKBELEG FEHLT`), comptes et sol.
    Restent **LN**, **tausch**, **vorschuss**, **checkin**.
  · **P3 — la garde du Bloc 17 ne vit qu'à l'écran** : `einreichen` ne relit pas
    la confirmation. À trancher explicitement (règle de magasin ou d'écran).
STALE_PASSES=**aucun.** Sol re-mesuré ce tick et **identique au repère** :
  `Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €`, `16 OFFEN`,
  `daniel-hebinger −28,48 €`, `22zxqsj −0,59 €`, `T14-MA-B 0,00 €`,
  `T4-MA-STORNO 0,00 €`, **0 erreur console**. Aucune donnée métier touchée.
FLAKY_BLOCKERS=aucun. (Famille de charge déjà consignée : « Test timed out in
  5000ms » sur des fichiers DIFFÉRENTS d'un passage à l'autre, tous verts en
  isolé. Aucune suite lancée ce tick — aucun code touché.)
NEXT_ACTION=vider les deux lignes RETEST restantes (**P2 d'abord** : LN, tausch,
  vorschuss, checkin ; puis **P3**, une décision à écrire, pas une mesure) —
  **ensuite seulement** TEST 57 (adresses, kilomètres et véhicule).
