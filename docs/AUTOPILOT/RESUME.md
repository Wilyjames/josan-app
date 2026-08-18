PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 56 — DEMANDE SANS SCHICHT CONFIRMÉE — TOUJOURS OUVERT.**
  Le curseur N'A PAS avancé : le navigateur s'est figé avant la dernière
  preuve. Mode de travail au prochain boot = **RETEST** (3 lignes OPEN).
STATUS=⚠ **TRANSIENT_FAILURE — navigateur figé (port ouvert, backend mort).**
  `browser_navigate` 60 s · `browser_tabs` 30 s · `browser_evaluate` muet
  300 s → drapeau `docs/AUTOPILOT/local/BROWSER-WEDGED` posé pour que
  `ensure-browser-server.ps1` FORCE la relance. Le code, lui, est **complet** :
  lint propre, banc 14/14, suite complète passée, build vert, **déployé ET
  re-mesuré à l'écran** sur trois clauses.
LAST_CLOSED=**n°243 — CORRIGÉ, DÉPLOYÉ, RE-JOUÉ (le TEST 56, lui, reste ouvert).**
  `useMeineSchichten` filtrait sur `!e.wirk.fuel` — or `woche.js` l. 306 pose
  `fuel:false` AUSSI quand la confirmation manque. Le même faux répondait à
  deux questions : « n'ouvre aucun droit » (Storniert/Ausfall) et « pas ENCORE
  confirmée ». La Schicht disparaissait en silence, l'écran inventait un motif
  FAUX (« außer Storniert und Ausfallschicht ») et poussait vers la
  **Besonderheit** — la porte qui se passe justement de confirmation. Toute la
  machinerie du Bloc 17 (puce, blocage au clic, blocage à l'envoi, bouton
  « Zur Bestätigung ») était du **code mort**. Famille **(iii)**.
  Balayage : **trois portes** (liste ①, sélecteur Multi-Baustelle qui n'avait
  AUCUNE serrure, `senden` qui ne voyait que la Schicht principale) + **un
  chemin qui mentait** (`Zur Bestätigung` appelait le même handler que
  `‹ Zurück zu den Anträgen`).
NEXT_DEFECT=n244 (nextN = 244 — n°243 nommé et corrigé ce tick)
LAST_COMMIT=`8e7280b` — n243 (poussé sur origin/v2-socle)
LAST_BUILD=**index-uFjM8ZXK.js**, Version ID `8c6b5739-daa7-4868-9ffc-135a3015f397`
AUTH_STATE=**AUTHENTIFIÉ** (GESCHÄFTSFÜHRUNG) au moment du figeage, session sur
  disque. Aucun AUTH_BOOTSTRAP ce tick. Après relance du serveur : inspecter,
  ne PAS re-jouer un test à cause du redémarrage.
  ⚠ **MITARBEITER-ANSICHT prend tout l'écran** : pour en sortir, `browser_navigate`
  sur la racine (la session survit). ⚠ `browser_take_screenshot` écrit dans le
  **cwd = racine du dépôt** — les 3 captures `t56-*` ont été déplacées dans
  `docs/AUTOPILOT/local/captures/` avant le commit.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
  · n°240 « brut immobile / versé qui bouge » (banc seul, injouable sans
  fabriquer une retenue irréversible) · n°242 « OCR échoue et ne produit AUCUN
  ticket » (banc seul).
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**TROIS.**
  · **P1 — TEST 56, preuve manquante** : `T4-MA-STORNO` → Anträge → ⛽ →
    + Neue Anfrage : les **4** Schichten (`20.08`, `30.12`, `01.01`, `16.02`),
    **aucune** puce `⛔`, `Mi 19.08 STORNIERT` toujours **absent** ; puis le
    sélecteur « Diese Fahrt diente auch » (la 2ᵉ porte) ; puis le sol.
  · **P2 — revalidation après n°243** (`legacy/App.jsx` touché : tout l'onglet
    Anträge du MA, Bereich LN, tausch/vorschuss/checkin).
  · **P3 — la garde du Bloc 17 ne vit qu'à l'écran** : `einreichen` ne vérifie
    PAS la confirmation. À trancher explicitement.
STALE_PASSES=**aucun.** Sol NON re-mesuré ce tick (navigateur figé) ; dernier
  relevé au boot : `Summe 3 · 19:00 · 88,00 €`, `daniel-hebinger −28,48 €`,
  `22zxqsj −0,59 €`, `T14-MA-B 0,00 €`, `T4-MA-STORNO 0,00 €`. **Aucun geste de
  ce tick n'a muté une donnée métier** (le seul clic mutant a été refusé par la
  règle — c'est la preuve elle-même).
FLAKY_BLOCKERS=aucun. 5 échecs à la suite complète, **tous** « Test timed out in
  5000ms », sur des fichiers DIFFÉRENTS d'un passage à l'autre (run 1 : n170 ;
  run 2 : backup-portee, cloche-tous-profils, n163) — les 4 fichiers rejoués en
  isolé passent en **1,65 s / 57 tests**. Famille de charge déjà consignée.
NEXT_ACTION=le superviseur relance le serveur Playwright (drapeau posé). Au
  prochain boot : vider la file RETEST **P1 d'abord** (la preuve manquante du
  TEST 56, ci-dessus) — et **seulement ensuite** clore TEST 56 et passer au
  TEST 57 (adresses, kilomètres et véhicule, `TEST-ULTIME-COMPLET.md` l. 864).
