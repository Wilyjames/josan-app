PROTOCOL=v6
PHASE=P1 → **mode RETEST** (4 lignes `OPEN` : 2×`P2`, 2×`P3` — plus aucune `P1`)
CURSOR=**RETEST `P2` — le volet Material du Baustellen-Postfach n'a pas pu être VU rempli**
STATUS=✅ **TICK_CLOSED — le n°258 est PROUVÉ À L'ÉCRAN, d'une seule main.** Deux lignes closes.
  ① **LA MAIN SEULE EST PROUVÉE AVANT LA MESURE, pas après** : le navigateur partagé n'avait
  **qu'un onglet `about:blank`** à la reprise (aucun autre worker n'y tenait de page Josan) ;
  `SUPERVISOR.log` n'a plus **aucune** ligne du `pid 25992` depuis 21:34:05, et toute la chaîne
  depuis 21:38 est celle du `pid 17552` (arithmétique : `21:38:52+965 s=21:54:57`,
  `21:58:07+626 s=22:08:33`) ; l'URL n'a **jamais** porté `?n258=remesure` ; aucun appel n'a perdu
  sa référence ; **aucun commit ni écriture de registre étrangers** pendant tout le tick ; et
  chaque geste porte **ma** marque, réécrite par le produit : `P-n258-W4`, `22:20` / `22:21`.
  ② **LE VERDICT, PAR LA VALEUR DES CHAMPS** (chunk `index-D7w4t--a.js` relu au `script[src]`
  AVANT tout geste) : `Material ▸ Woche ▸ KW 07`, position `T12-C · Mi 17.02.27` → `<select>`
  `value=""`, option zéro **`Automatisch: bei Mitarbeiter`**, `QR · bei Mitarbeiter`, `Menge 3`,
  placeholder de Standort **`Alex Nguefack`**. Au `Verlauf` : `11:17 → Ausgabe fehlgeschlagen`,
  `10:06 → abgelehnt` (et toute la famille : `09:56`/`09:23` `abgelehnt`, `09:04`/`10:59`
  `storniert`). Témoins immobiles : `T12-A` `im Lager` / `nicht im Bestand`.
  ③ **CONTRE-ÉPREUVE DANS LE MÊME GESTE — le correctif ne ferme PAS ce qui est ouvert** : une
  remise vraiment en attente, fabriquée par l'app (1 pièce, `depot`, motif **et** photo
  obligatoires, bouton né `disabled`) → la position repasse à `Ausgabe in Prüfung`,
  `ECHTZEIT (29)→(30)`, `MENGE DRAUSSEN 6→7`, ligne `UNTERWEGS`. Puis storno **par la ligne du
  Journal** (cible annoncée `1 · T12-C`, jamais le bouton d'Übersicht qui vise 7) → tout est rendu
  **au centime** : `25 · 6 · 0 · 600,00 €`, `10 | 6 | – | 4 | 3`, KPI `1 · 1 · 6 · 0`, `(29)`.
  **Invariant MATERIAL tenu aux trois états** (`4+6=10`, `3+7=10`, `4+6=10`).
  ④ **LES QUATRE LECTEURS DE `materialPlanStatus`, UN PAR UN** (ligne `P2` du bundle) : trois
  écrans disent le même mot de la même position (Einsatztabelle l. 6314, aperçu temps réel
  l. 3189, **Kasten du Wochenplan** l. 3700) ; le **COMPTEUR** `materialOffen` (l. 3238) est en
  `RESERVE` **motivée par le code** — `if(!dd||dd>new Date())return null;` (l. 3222) : l'Ampel de
  clôture n'existe qu'après le jour, et les **trois** positions de plan de la base
  (`17.02.2027`, `15.02.2027`, `19.08.2026`) sont **toutes à venir**. Mesuré vide, pas ignoré.
  ⑤ Console **0 erreur** ; réseau **1798× `200` + 1× `201`**, **zéro 4xx/5xx**.
LAST_CLOSED=**RETEST `P1` n°258** + **RETEST `P2` bundle `index-D7w4t--a.js`** · `PASS-JOUE` · `FRESH`
NEXT_DEFECT=**n259** (le n°258 est clos : code, déploiement, écran et contre-épreuve)
LAST_COMMIT=`2c8a49b` puis le commit des registres de ce tick
LAST_BUILD=**`index-D7w4t--a.js`** · Version ID `15d14533-19b6-4cd5-9427-d87004cc8f2b` — **inchangé**
  (aucun code touché ce tick, donc aucune preuve périmée par un bundle neuf)
AUTH_STATE=**authentifié, session retrouvée sur disque** — le serveur navigateur avait redémarré
  (un seul onglet `about:blank`), pas de bootstrap, pas de logout, pas de nettoyage de stockage.
OPEN_RESERVES=inchangées, **plus une neuve et motivée** : `materialOffen` (l. 3238) injouable tant
  qu'aucun jour PASSÉ ne porte une position au statut `bei Mitarbeiter`/`auf Baustelle` ·
  `P3` `DEFEKT` prouvé par le vide · `P3` « par Mitarbeiter » un seul porteur · `P0` fermeture de
  la paie sous un compte non-Lohn (Wilfrid) · `RESERVE(donnée)` `state:lohnabschluss` ·
  TEST 8·10·11·12·15·16·23·24·46 · n°240·242·245·247·249·250 · TEST 56 ③ · 57 · 58 ·
  `datencenterBadge` · `heuteMonat` · limite mensuelle Kraftstoff · refus de `schichtTor` ·
  `unterkunftImpakt` multi-jours · colonne 🏠
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**4 `OPEN`** (`P2` volet Material du Postfach · `P2` deux boutons « Storno » à deux
  portées · `P3` `DEFEKT` · `P3` empreinte du TEST 46) — **plus aucune `P1`**
STALE_PASSES=**aucune** — le bundle n'a pas changé ce tick ; la ligne née du déploiement du n°258
  est close, ses quatre lecteurs étant traités un par un.
FLAKY_BLOCKERS=**aucun**. Règle en vigueur : suite complète et mesure d'écran ne partagent jamais
  le même processeur ; plafond `--testTimeout=25000`.
NEXT_ACTION=**Jouer la ligne `P2` du Postfach** : ouvrir un dossier dont le Kasten porte du
  matériel **et** un jour non storniert (p. ex. `KW 07 · T12-C`, dont on sait maintenant qu'il dit
  `bei Mitarbeiter` avec `Menge 3`), et vérifier que la colonne `STATUS` du volet MATERIAL dit ce
  statut et non `—` ; si le volet reste vide, remonter la cause par la clé `${week.tag}|${bi}`
  (`dateien/logic.js#postfachMaterial`, `BaustellenPostfach.jsx` l. 477-482). **Attention à la
  ligne `P2` voisine** : ne jamais cliquer `✕ Ausgabe stornieren` de l'Übersicht sur
  `P-TEST40-Kegel` — il vise **7 pièces, sans Prüfung et sans retour**.
