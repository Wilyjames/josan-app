PROTOCOL=v6
PHASE=P1 → **mode RETEST** (2 lignes `OPEN` : une `P2` née de ce tick, une `P3` ancienne)
CURSOR=**RETEST `P2` — la relance « Rückgabe fällig » ne se retire pas quand le matériel est rentré** (RETEST-QUEUE, dernière ligne)
STATUS=✅ **TICK_CLOSED — défaut `n°265` joué, corrigé DEUX FOIS, prouvé à l'écran.** Chunks relus au
  `script[src]` AVANT chaque geste : `index-C8RPg4sN.js` (défaut) → **`index-DKoRjjLf.js`** (1er
  correctif, Version `73944eca-07e8-4384-b915-fd2332422e27`) → **`index-B0HKIlEv.js`** (2e correctif,
  Version `3894eba8-1ace-4515-9d06-90a04603ddde`). ① **JOUABLE SANS TOUCHER AU PLAN** : la relance
  exige `baustelleEnde < now` ; `T10-BAU-CONFIRM` (KW 33, dernier jour **So 16.08**) est terminée.
  Semis sur l'article jetable `FINALTEST Funkgerät` : **2 → T14-MA-B**, **1 → T14-MA-C**, deux
  Mitarbeiter DE LA CAMPAGNE — une notification part sur un téléphone, jamais celui d'un vrai
  salarié. ② **DÉFAUT** : `ÜBERFÄLLIG 0→1`, et **T14-MA-C (1 pièce) reçoit « Rückgabe fällig · 3 »**
  pendant que **T14-MA-B (2 pièces sur 3) ne reçoit RIEN**. Discriminant DANS LA MÊME CLOCHE : sous
  la relance à 3, « Material übernommen · **1 Stück** ». ③ **CORRECTIF 1** : la répartition sort de
  `echtzeitUebersicht` (n°264) et devient `material/logic.js#traegerAnteile` — **une autorité, deux
  lecteurs** ; l'id du destinataire vient du mouvement (`empfaengerId`), plus d'un rapprochement de
  noms qui se rabattait sur `b.wer`, **l'opérateur du Lager**. Verdict : B `· 2 ·`, C passe de 3 à 1.
  ④ **LE SOL RENDU A RÉVÉLÉ UN DOUBLON, ET IL ÉTAIT DE MOI** : le storno rend les Übergaben UNE PAR
  UNE ; le survivant devient « le premier » et mon id `…:ma` réservé au premier porteur s'ajoutait à
  son `…:ma:<id>` — DEUX relances identiques (badge 12→13). **Un id qui dépend de la composition du
  groupe n'est pas déterministe.** ⑤ **CORRECTIF 2** : id = **(position × personne)** partout
  (`rueckgabeFaelligBasis`), et l'ancienne `…:ma` — qui n'a plus d'émetteur — est **RETIRÉE**
  (`zurueckziehen`, §11.1). ⑥ **VERDICT FINAL, même semis rejoué** : **exactement UNE** relance
  chacun (`· 2 ·` / `· 1 ·`), et **le geste qui avait échoué re-joué tel quel ne double plus**
  (badge 13 inchangé, sol rendu `1 · 1 · 6 · 0` · `ECHTZEIT (29)` · `5 im Lager`). ⑦ **VOISIN**
  (n°264, rendu STALE par le refactor) **re-joué** : `ECHTZEIT (31)`, `1 · T14-MA-C` + `2 ·
  T14-MA-B` + `2 · Lager` = **5** ; témoins `P-TEST40-Kegel` (4 / 6 chez Alex, `seit 14.08`)
  immobiles aux six états. Console **0** ; réseau **195× puis 253× `/rest/v1/` en `200`, zéro
  4xx/5xx**. Détail : STATE-DIFFS § n°265.
LAST_CLOSED=**`n°265`** · banc 23/23 à deux étages · rouge-avant **10/19** puis **4/23** (par MUTATION du producteur) · suite **523 fichiers / 8 077 verts** · `eslint` 0 · NEXT_DEFECT=**n266**
LAST_COMMIT=voir `git log` · LAST_BUILD=**`index-B0HKIlEv.js`** · Version `3894eba8-1ace-4515-9d06-90a04603ddde`
  · AUTH_STATE=**authentifié** (session retrouvée sur disque, AUCUN re-login ; profil Administrator)
OPEN_RESERVES=inchangées : second écran de Bertan/Chris (flux de bienvenue, écriture sur profil RÉEL
  refusée) · `materialOffen` l. 3238 · `P0` paie sous compte non-Lohn · `state:lohnabschluss` ·
  écriture d'un rôle · TEST 8·10·11·12·15·16·23·24·46·56③·57·58 · n°240·242·245·247·249·250 ·
  `datencenterBadge` · `heuteMonat` · limite Kraftstoff · `schichtTor` · 🏠 · `bestandsLage`/`lageVon`.
  REOPENED_CHAINS/AXES=aucun · STALE_PASSES=**aucune** (n°264 re-joué dans le tick) · FLAKY_BLOCKERS=**aucun**
OPEN_RETESTS=**2** — `P2` : la relance « Rückgabe fällig » **reste** dans les trois cloches quand le
  matériel est rentré (`ÜBERFÄLLIG 0`, `5 im Lager`, et la Disposition lit encore « Material noch
  draußen ») — famille (iii) côté SORTIE, doctrine §11.1 déjà écrite, mesuré le 19.08 01:42 ;
  `P3` : `lib/planNachricht.js` annonce le matériel d'un jour annulé (jamais mesuré).
NEXT_ACTION=jouer le `P2` : trancher QUAND la relance devient caduque (position vidée, ou fin de
  l'`überfällig`), retirer par les ids déterministes déjà connus, re-mesurer les TROIS cloches.
  ⚠ Ce retrait NETTOIE aussi les 3 notifications `P-n265` laissées en production (TEST-DATA).
  ⚠ Autre nettoyage de fin : `P-N260-PROJEKT` + `N-001` ; blob photo orphelin du 19.08 01:33 ;
  article `FINALTEST Funkgerät`. ⚠ Arbre : `package*.json` + `capacitor.config.json` =
  Capacitor/iOS de Wilfrid, jamais touchés ; les dumps du MCP tombent à la RACINE du dépôt —
  déplacés dans `docs/AUTOPILOT/local/` ce tick (6 captures + 2 dumps réseau).
