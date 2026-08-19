PROTOCOL=v6
PHASE=P1 → **mode RETEST** (2 lignes `OPEN` : une `P2` née de ce tick, une `P3` ancienne)
CURSOR=**RETEST `P2` — la relance « Rückgabe fällig » ne se retire pas quand le matériel est rentré** (RETEST-QUEUE, dernière ligne)
STATUS=✅ **TICK_CLOSED — défaut `n°265` joué, corrigé DEUX FOIS, prouvé à l'écran.** Chunks relus au
  `script[src]` AVANT chaque geste : `index-C8RPg4sN.js` (défaut) → **`index-DKoRjjLf.js`** →
  **`index-B0HKIlEv.js`**. ① **JOUABLE SANS TOUCHER AU PLAN** : la relance exige `baustelleEnde < now`,
  et `T10-BAU-CONFIRM` (KW 33, dernier jour **So 16.08**) est terminée. Semis sur l'article jetable
  `FINALTEST Funkgerät` : **2 → T14-MA-B**, **1 → T14-MA-C**, deux Mitarbeiter DE LA CAMPAGNE — une
  notification part sur un téléphone, jamais celui d'un vrai salarié. ② **DÉFAUT** : `ÜBERFÄLLIG 0→1`,
  **T14-MA-C (1 pièce) reçoit « Rückgabe fällig · 3 »**, **T14-MA-B (2 pièces sur 3) RIEN** — et dans la
  même cloche, juste dessous, « Material übernommen · **1 Stück** ». ③ **CORRECTIF 1** : la répartition
  sort de `echtzeitUebersicht` (n°264) → `material/logic.js#traegerAnteile`, **une autorité, deux
  lecteurs** ; l'id vient du mouvement (`empfaengerId`), plus d'un nom qui se rabattait sur `b.wer` =
  **l'opérateur du Lager**. Verdict : B `· 2 ·`, C passe de 3 à 1 (même entrée, badge inchangé).
  ④ **LE SOL RENDU A RÉVÉLÉ UN DOUBLON, ET IL ÉTAIT DE MOI** : le storno rend les Übergaben UNE PAR UNE,
  le survivant devient « le premier » et mon id `…:ma` s'ajoutait à son `…:ma:<id>` (badge 12→13). **Un id
  qui dépend de la composition du groupe n'est pas déterministe.** ⑤ **CORRECTIF 2** : id = **(position ×
  personne)** (`rueckgabeFaelligBasis`), l'ancienne `…:ma` sans émetteur est **RETIRÉE** (`zurueckziehen`,
  §11.1). ⑥ **VERDICT, même semis rejoué** : **exactement UNE** relance chacun (`· 2 ·` / `· 1 ·`), **le
  geste qui avait échoué ne double plus** (badge 13), sol rendu `1 · 1 · 6 · 0` · `ECHTZEIT (29)` ·
  `5 im Lager`. ⑦ **VOISIN re-joué** (n°264, rendu STALE par le refactor) :
  `ECHTZEIT (31)` = `1 · T14-MA-C` + `2 · T14-MA-B` + `2 · Lager` = **5** ; témoins `P-TEST40-Kegel`
  immobiles aux six états. Console **0**, réseau **zéro 4xx/5xx**. Détail : STATE-DIFFS § n°265.
LAST_CLOSED=**`n°265`** · banc 23/23 à deux étages · rouge-avant **10/19** puis **4/23** (par MUTATION du producteur) · suite **523 fichiers / 8 077 verts** · `eslint` 0 · NEXT_DEFECT=**n266**
LAST_COMMIT=`daf5e54` · LAST_BUILD=**`index-B0HKIlEv.js`** · Version `3894eba8-1ace-4515-9d06-90a04603ddde`
  · AUTH_STATE=**authentifié** (session retrouvée sur disque, AUCUN re-login ; profil Administrator)
OPEN_RESERVES=inchangées : second écran de Bertan/Chris (flux de bienvenue, écriture sur profil RÉEL
  refusée) · `materialOffen` l. 3238 · `P0` paie sous compte non-Lohn · `state:lohnabschluss` · écriture
  d'un rôle · TEST 8·10·11·12·15·16·23·24·46·56③·57·58 · n°240·242·245·247·249·250 · `datencenterBadge`
  · `heuteMonat` · limite Kraftstoff · `schichtTor` · 🏠 · `bestandsLage`/`lageVon`
REOPENED_CHAINS=aucun · REOPENED_AXES=aucun · STALE_PASSES=**aucune** (n°264 re-joué) · FLAKY_BLOCKERS=**aucun**
OPEN_RETESTS=**2** — `P2` : la relance **reste** dans les trois cloches quand le matériel est rentré
  (`ÜBERFÄLLIG 0`, `5 im Lager`, la Disposition lit encore « Material noch draußen ») — famille (iii) côté
  SORTIE, doctrine §11.1 déjà écrite ; `P3` : `lib/planNachricht.js` annonce le matériel d'un jour annulé.
NEXT_ACTION=jouer le `P2` : trancher QUAND la relance devient caduque (position vidée, ou fin de
  l'`überfällig`), retirer par les ids déterministes connus, re-mesurer les TROIS cloches — ce
  retrait nettoie aussi les 3 notifications `P-n265` laissées en production (TEST-DATA). ⚠ Autres
  nettoyages : `P-N260-PROJEKT` + `N-001` ; blob photo orphelin du 19.08 01:33 ; article `FINALTEST
  Funkgerät`. ⚠ Arbre : `package*.json` + `capacitor.config.json` = Capacitor/iOS de Wilfrid, jamais
  touchés ; les dumps du MCP tombent à la RACINE du dépôt — déplacés ce tick dans `docs/AUTOPILOT/local/`.
