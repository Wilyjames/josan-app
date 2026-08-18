PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 56 — DEMANDE SANS SCHICHT CONFIRMÉE**
  (`docs/TEST-ULTIME-COMPLET.md` ligne 854). La file RETEST est **VIDE** :
  aucune ligne OPEN. Mode de travail = TESTS.
STATUS=✅ **SAIN.** Navigateur retrouvé, aucun AUTH_BOOTSTRAP. Aucun STOP/PAUSE.
  Code touché ce tick → lint propre, suite complète verte, build vert,
  **déployé et re-mesuré à l'écran**.
LAST_CLOSED=**TEST 55 — CLOS, PASS-JOUÉ, 1 DÉFAUT (n°242) corrigé et re-joué.**
  Trois PDF semés sur la demande `P-K54` de `T14-MA-B` : deux joints ensemble
  (`multiple`), le troisième ajouté après coup. `🔍 Erkannt: 7,00 € (4 Tickets)`
  = `3,00 + 2,00 + 2,00` exactement. Le fichier B est **un** justificatif à
  **deux pleins** : deux pages (`S.1`/`S.2`, tickets `778901`/`778902`) ET une
  page Multitank qui nomme `mehrere Beträge: 1,20 € / 0,80 € / 2,00 €` — le
  ticket vaut **2,00 €, pas 4,00 €** (le total est retenu, ses parts ne sont pas
  additionnées). Le ticket A rend **les 8 champs** du Bloc 16, `unsicher` vide.
  Échec de lecture prouvé **en différentiel** : sans C `7,00 € (3 Tickets)` et
  **aucun** avertissement ; avec C `7,00 € (4 Tickets)` + `⚠️ 1 Datei(en) ohne
  lesbaren Betrag` — la somme **n'a pas bougé** (aucun zéro inventé). Les trois
  `📎` cliqués : trois téléchargements **sha256-identiques** aux originaux.
NEXT_DEFECT=n243 (nextN = 243 — n°242 nommé et fermé ce tick)
LAST_COMMIT=`d3d4a78` — n242 (poussé sur origin/v2-socle)
LAST_BUILD=**index-DQj3LORe.js**, Version ID `dc10a5ee-1a83-4a89-b99e-9518e4f0b083`
AUTH_STATE=**AUTHENTIFIÉ** (GESCHÄFTSFÜHRUNG), session sur disque.
  ⚠ la **MITARBEITER-ANSICHT prend tout l'écran** : pas de barre latérale et
  **aucun bouton de sortie** — seul `Abmelden` (INTERDIT). Pour en sortir :
  `browser_navigate` sur la racine (la session survit, le cockpit revient).
  ⚠ **`browser_file_upload` n'accepte que deux racines** : `browser-output` et
  le dépôt. Semer les fixtures dans
  `%LOCALAPPDATA%\JosanMarathon\browser-output\t55\`, pas ailleurs.
  ⚠ `browser_take_screenshot` écrit dans le **cwd = la racine du dépôt** :
  déplacer les `.jpeg` vers `browser-output` AVANT de committer.
  ⚠ **un `${…}` ou un backtick dans un commentaire de `styles.js` casse le
  parse** — tout le CSS vit dans un template literal. Guillemets droits.
  ⚠ l'OCR (tesseract + pdfjs) est **lazy** : compter ~40 s au premier upload.
  Attendre la disparition de `Beleg wird gelesen …`, pas un délai fixe.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
  · n°240 « brut immobile / versé qui bouge » : prouvé au BANC, injouable à
  l'écran sans fabriquer une retenue irréversible sur la paie d'un homme.
  · n°242 : le cas « l'OCR ÉCHOUE et ne produit AUCUN ticket » (PDF corrompu)
  est prouvé au BANC ; à l'écran, seul le chemin **déduit** a été rejoué — le
  champ `ocrNichtGelesen` persisté n'a pas encore rencontré l'écran.
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**AUCUNE.**
STALE_PASSES=**aucun.** Sol d'août inchangé : `Summe 3 · 19:00 · 88,00 €` brut,
  comptes Kraftstoff `daniel-hebinger −28,48 €`, `22zxqsj −0,59 €`,
  `T14-MA-B 0,00 €`, `T4-MA-STORNO 0,00 €`. Cumul carburant du mois toujours
  `13,98 €` (le Beleg à 7,00 € = 7,00 € versés n'a bougé aucun compte).
FLAKY_BLOCKERS=aucun. (4 timeouts 5 s au 1er passage à froid de la suite, verts
  au 2e — même famille déjà consignée, expliquée, pas d'investigation.)
NEXT_ACTION=jouer **TEST 56 — DEMANDE SANS SCHICHT CONFIRMÉE** verbatim depuis
  `docs/TEST-ULTIME-COMPLET.md` (l. 854) : déposer une demande liée à une
  Schicht **non confirmée** · l'app bloque, dit POURQUOI, ramène à l'étape
  manquante · et quelles Schichten sont proposées ou **volontairement exclues**
  (Storniert, Ausfall). Le code à lire d'abord : `kraftstoff/hooks.js`
  (`useMeineSchichten` + `CONF_KEY`/`CONF2_KEY`, « Bloc 17 : une Tank-Anfrage ne
  peut être créée que pour une Schicht CONFIRMÉE ») et `KraftstoffAnfrage.jsx`
  pas ①. Terrain prêt sur `T14-MA-B` : `P-TEST17-STORNO · Do 20.08.26` est
  `✓ bestätigt` (le témoin positif) et le **Mi 19.08 est STORNIERT** (l'exclu).
