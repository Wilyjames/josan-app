PROTOCOL=v6
PHASE=P1 → **mode RETEST** (5 lignes `OPEN` : la P1 du n°258 + 3 héritées du TEST 59 + 1 née ce tick)
CURSOR=**RETEST `P1` — n°258** (`materialPlanStatus` / Übergabe FEHLGESCHLAGEN). **Le curseur N'AVANCE PAS.**
STATUS=⚠ **TRANSIENT_FAILURE — DEUX SUPERVISEURS PILOTENT LE MÊME NAVIGATEUR. Aucun verdict d'écran n'est écrit.**
  ① **CE QUI EST ACQUIS, ET QUI NE SERA PAS À REFAIRE** : la suite complète a été rejouée AU
  CALME (`--testTimeout=25000`, navigateur au repos) → **516 fichiers / 7 976 tests / 0 échec /
  `EXIT=0` / 361 s**. Même arbre, même commit que la passe affamée du tick précédent : **45
  rouges → 0**. La ligne `NON CONCLUANT` de FLAKY.md est **résolue** : c'était la machine, pas le
  produit (et le compte de tests monte de 7 839 à 7 976 — une suite affamée ne compte même pas
  ce qu'elle prétend mesurer). `eslint` : **exit 0**.
  ② **LE n°258 EST EN PRODUCTION** : `npm run deploy` → chunk **`index-D7w4t--a.js`**, Version ID
  **`15d14533-19b6-4cd5-9427-d87004cc8f2b`**. Chunk **relu au `script[src]` AVANT tout geste**.
  **La production ne porte donc PLUS le défaut** ; ce qui manque est sa preuve d'écran.
  ③ **POURQUOI L'ÉCRAN N'A PAS JUGÉ — et ce n'est pas le navigateur cette fois.** `SUPERVISOR.log`
  porte **deux `SUPERVISEUR START`** à 5 min d'écart (`pid=25992` 21:33:39, `pid=17552` 21:38:41),
  chacun avec son « Worker 1 ». **Mesuré, pas déduit** : mon `browser_select_option` a ÉCHOUÉ
  (`Ref e974 not found`) et pourtant le sélecteur affiche ensuite **`KW 07 · 15.02-21.02.27`** ;
  l'URL porte **`?n258=remesure`**, que je n'ai pas écrit et qu'aucune fonction du produit ne
  fabrique. Un second worker joue **le même curseur, le même écran, le même onglet**.
  ④ **DEUX MAINS SUR UN NAVIGATEUR NE FONT PAS UNE PREUVE** : celui qui lit un champ ne peut pas
  dire lequel des deux l'a mis là. Écrire un `PASS-JOUE` là-dessus serait inventer une preuve.
  Rien n'a donc été fermé. **Aucun kill** : le worker ne tue jamais, le superviseur est l'autorité
  de concurrence (`SINGLE INSTANCE`). Détail complet : `docs/AUTOPILOT/local/DOUBLE-SUPERVISEUR`.
LAST_CLOSED=**TEST 59** (tick n-2) · `PASS-JOUE`. **Rien de clos ce tick** — mais rien de perdu.
NEXT_DEFECT=**n259** (le n°258 existe, est déployé, et attend son écran)
LAST_COMMIT=`faa2bc0` puis le commit des registres de ce tick
LAST_BUILD=**`index-D7w4t--a.js`** · Version ID `15d14533-19b6-4cd5-9427-d87004cc8f2b` (18.08 ~21:47)
  ⚠ **CHANGÉ ce tick** (l'ancien était `index-BQ6_N5qv.js`) : tout bundle neuf périme les preuves
  qu'il traverse → nouvelle ligne `P2` en RETEST-QUEUE.
AUTH_STATE=**authentifié, session intacte** — pas de bootstrap, pas de logout, pas de nettoyage.
  Rechargement → « Profil wählen » → `Administrator` → navigation complète rendue.
OPEN_RESERVES=inchangées : `P2` volet Material du Postfach · `P3` `DEFEKT` prouvé par le vide ·
  `P3` « par Mitarbeiter » un seul porteur · `P0` fermeture de la paie sous un compte non-Lohn
  (Wilfrid) · `RESERVE(donnée)` `state:lohnabschluss` · TEST 8·10·11·12·15·16·23·24·46 ·
  n°240·242·245·247·249·250 · TEST 56 ③ · 57 · 58 · `datencenterBadge` · `heuteMonat` · limite
  mensuelle Kraftstoff · refus de `schichtTor` · `unterkunftImpakt` multi-jours · colonne 🏠
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**5 `OPEN`** (P1 n°258 · **P2 bundle neuf, née ce tick** · P2 Postfach · P3 · P3)
STALE_PASSES=**à traiter** : le bundle a changé — la ligne `P2` née ce tick porte l'ensemble
  minimal (4 lecteurs de `materialPlanStatus` dont **un COMPTEUR**, `App.jsx` l. 3240)
FLAKY_BLOCKERS=**aucun** — la seule entrée non conclue est **résolue** ce tick par preuve
  différentielle. Règle confirmée et durcie : suite complète et mesure d'écran ne partagent
  jamais le même processeur ; plafond `--testTimeout=25000`.
NEXT_ACTION=**① NE RIEN MESURER TANT QUE DEUX SUPERVISEURS VIVENT** (geste humain : n'en garder
  qu'un — voir `DOUBLE-SUPERVISEUR`). **② NE PAS REDÉPLOYER** : le correctif est déjà en
  production sur `index-D7w4t--a.js` ; le relire au `script[src]` et jouer, rien d'autre.
  **③ JOUER LE n°258**, inchangé : `Material ▸ Woche ▸ KW 07 · 15.02-21.02.27`, position T12-C lue
  **par la valeur du champ** (le `<select>` de statut : option `Automatisch: …`, plus le `QR · …`,
  plus le **placeholder** du Standort) → doit dire `bei Mitarbeiter` / `Alex Nguefack` (6 pièces),
  jamais `Ausgabe in Prüfung` ; puis `Material ▸ Verlauf`, lignes **11:17** → `Ausgabe
  fehlgeschlagen` et **10:06** → `abgelehnt` ; **contre-épreuve obligatoire dans le même geste** :
  une remise vraiment en attente reste `Ausgabe in Prüfung` (le défaut voisin serait de tout
  fermer). **④ DANS LE MÊME GESTE, la ligne P2 du bundle** : témoins immobiles `ECHTZEIT (29)`,
  KPI `1 · 1 · 6 · 0`, `Bestand & Radar 25 · 6 · 0 · 600,00 €`, bandeau `MATERIAL-AUSGANG
  ANNULLIERT (3)` (relu ce tick sur KW 34). Console 0 erreur, `/rest/v1/` 0 en 4xx/5xx.
