PROTOCOL=v6
PHASE=P1 → **mode RETEST** (7 lignes `OPEN` : 3×`P2`, 4×`P3` — la `P1` est close)
CURSOR=**RETEST `P2` — le bundle neuf `index-Cn_507Rb.js` doit rendre ce qui passait sur `index-CUBvK4ZI.js`**
STATUS=✅ **TICK_CLOSED — la `P1` d'argent est jouée : le matériel d'un `Ausfallschicht` n'entre
  plus dans l'Ist du projet, et ne peut plus partir en facture.**
  ① **LE DÉFAUT n°260, VU À L'ÉCRAN** (semis `P-*` sur `P-TEST13-BAU · KW 10 · 08.03-14.03.27` —
  **mars 2027, jamais août** : un `Ausfallschicht bezahlt` PAIE et les témoins d'argent d'août ne
  devaient pas bouger ; un premier Kasten posé par erreur en KW 35 a été supprimé dans le tick).
  État A (deux jours ordinaires) : candidat `P-N260-KABEL: 7 Stück geplant, 3 vereinbart`. État B,
  **seul le lundi** passe à `Ausfallschicht bezahlt` : `Wochenbilanz KW 10 § 06` dit `DIENSTAG · Mg. 2`
  (le lundi a disparu) et le projet dit **au même instant** `7 Stück` — **2 contre 7, et c'est celui
  qui se trompe qui facture**. `⚖ Als Nachtrag erfassen` a produit `N-001 · ERFASST · 4 Stück` + PDF client.
  ② **CAUSE, famille (ii)** : `projekte/logic.js` l. 175 LISAIT le jour mais ne le comparait qu'au
  mot exact `"Storniert"`, quand quatre lecteurs appliquaient déjà la règle entière sous son nom
  métier (`keinMaterialAusgang` → `niemandVorOrt`). L'audit posé au-dessus le disait depuis le 06.08.
  ③ **APRÈS DÉPLOIEMENT** (`index-Cn_507Rb.js`, `script[src]` relu AVANT chaque geste) : candidat
  matériel éteint, `AUSFALLSCHICHT (BEZAHLT)` **conservé** (n°108), heures inchangées (`7.5 h` /
  `15.0 h`). **CONTRE-ÉPREUVE** avec un article vierge (`P-N260-ROLLE`, obligatoire : un Nachtrag
  déjà `erfasst` GÈLE sa `ref` et éteint le candidat de lui-même) → présent sur jour `Erfolgreich`,
  absent sur jour `Ausfall`. **Sol rendu** : Kasten sans matériel, statuts vides. Voisin re-joué sur
  le bundle neuf : `Postfach ▸ P-TEST17-STORNO` redit `Mi 19.08.26 · 3 · Storniert`.
  ④ Banc `n260` **13/13** (rouge-avant **6/13**) · `eslint` 0 · suite **8 000 tests, 2 rouges de
  charge** re-joués **verts en isolement** (30/30, motif au FLAKY) · console **0** · réseau **1 416×
  `200`, zéro 4xx/5xx**.
LAST_CLOSED=**RETEST `P1` matériel d'un `Ausfallschicht`** + **défaut `n260`** · `PASS-JOUE` · `FRESH`
NEXT_DEFECT=**n261** · LAST_COMMIT=`40a7965` (poussé) · LAST_BUILD=**`index-Cn_507Rb.js`** · Version ID
  `8fdf1a48-4b94-4636-890e-1b1cc2d32257` · AUTH_STATE=**authentifié**, session retrouvée sur disque
  (Administrator) ; le navigateur partagé est repassé une fois par `about:blank` — pas de re-login.
OPEN_RESERVES=inchangées (`materialOffen` l. 3238 · `DEFEKT` par le vide · `P0` paie sous compte
  non-Lohn · `RESERVE(donnée)` `state:lohnabschluss` · TEST 8·10·11·12·15·16·23·24·46 · n°240·242·
  245·247·249·250 · TEST 56 ③·57·58 · `datencenterBadge` · `heuteMonat` · limite mensuelle Kraftstoff ·
  `schichtTor` · colonne 🏠) · REOPENED_CHAINS/AXES=aucun (P2/P3 non entamées)
OPEN_RETESTS=**7** : `P2` bundle `index-Cn_507Rb.js` · `P2` deux « Storno » à deux portées · `P2`
  Kasten porteur de matériel sans dossier · `P3` `DEFEKT` · `P3` « par Mitarbeiter » · `P3` TEST 46 ·
  `P3` message du plan (`planNachricht` ne lit AUCUN statut — même famille que n°260, jugée sur le
  message envoyé). STALE_PASSES=**aucune** · FLAKY_BLOCKERS=**aucun** (délais sous charge).
NEXT_ACTION=**Ouvrir la ligne `P2` du bundle** : rouvrir les écrans NON revus depuis ce déploiement
  (Lohn-Monat, Material-QR, Kraftstoff) — aucun ne consomme `projektIst`, mais la règle du n°246 vaut.
  ⚠ **À nettoyer en fin de campagne** : projet `P-N260-PROJEKT` + son `N-001` (l'app n'offre aucune
  suppression de Nachtrag, et supprimer le projet le rendrait orphelin — motif écrit dans TEST-DATA).
