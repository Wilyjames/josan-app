PROTOCOL=v6
PHASE=P1 → **mode RETEST** (4 lignes `OPEN` : `P1` l.93, `P2` l.95 **neuve**, `P2` l.97 bundle, `P3` l.81)
CURSOR=**RETEST `P1` — la SORTIE des trois AUTRES sentinelles** (RETEST-QUEUE l. 93)
STATUS=✅ **TICK_CLOSED — le `n°266` est prouvé sur ses TROIS destinataires ; la `P2` l.91 est `CLOSED`.**
  ① **LA 3ᵉ CLOCHE** (19.08 04:36, chunk `index-BnEeSyBk.js` relu au `script[src]` AVANT le premier
  geste — même sol que le déploiement) : `MITARBEITER-ANSICHT ▸ T14-MA-C ▸ 🔔` badge **7 → 6**, lu à
  l'attribut (`aria-label="Benachrichtigungen (6)"`, `ZU ERLEDIGEN 6`), filtre `Alle` (`aria-selected`
  vérifié) **et groupes dépliés** (`einzeln zeigen`) : **0×** `Material-Rückgabe fällig`, **0×** « noch
  draußen » ; les six restants lus UN PAR UN = **6 = le badge**. **Console `error` : 0 ; réseau : 772
  requêtes REST, TOUTES `[200]`** (0 4xx/5xx). ② **BILAN** : Dispo `78→77`, B `13→12`, C `7→6`.
  ③ **DÉFAUT NEUF, MESURÉ, PAS ENCORE NOMMÉ** (détail complet : SZENARIEN ⑧ + file `P2` l.95) : la même
  cloche porte `2× Material übernommen — bitte Rückgabe im Blick behalten`, **comptés dans
  `ZU ERLEDIGEN`**, alors que le module Material du MÊME homme dit `NOCH BEI MIR (0)` / `0 Teile bei
  dir` / « ✓ Alles zurückgegeben » et que son `MEIN VERLAUF (4)` marque les **DEUX** remises
  `⊘ storniert` (03:25→03:27, 03:39→03:41). **Famille (iii), UNE PORTE PLUS LOIN** : le n°266 a donné
  la sortie aux **sentinelles** ; `Material übernommen` est émis par `bewegungBuchen` au moment du geste — personne n'y repasse. **PAS une régression** (remises postérieures au déploiement de 02:14). ④ Clic de barre latérale intercepté par l'en-tête sticky → activation **au clavier** sur le vrai contrôle : **artefact d'outil, pas défaut d'application**.
LAST_CLOSED=**RETEST `P2` l.91 — `n°266`** · registres : SZENARIEN ⑦⑧, STATE-DIFFS (AFTER complet +
  console/réseau), PASS-REGISTRY (n°266 et n°265 : `PASS-PARTIEL` → **`PASS-JOUE`**), EVENT-EFFECT
  (retour prouvé + ligne neuve), INVARIANTS (STATUS rétabli pour les relances, **violé pour les avis**)
NEXT_DEFECT=**n267** · **aucun code touché ce tick** (mesure seule : ni lint, ni banc, ni déploiement)
LAST_COMMIT=`fecbee7` (poussé) · LAST_BUILD=**`index-BnEeSyBk.js`** · Version `5b9975e2-02e1-4877-bdc5-6de26f90bc0a`
  · AUTH_STATE=**authentifié** (serveur Playwright redémarré, session retrouvée sur disque, AUCUN re-login ; profil Administrator)
OPEN_RESERVES=inchangées : 2ᵉ écran Bertan/Chris · `materialOffen` l. 3238 · `P0` paie hors Lohn ·
  `state:lohnabschluss` · écriture d'un rôle · TEST 8·10·11·12·15·16·23·24·46·56③·57·58 ·
  n°240·242·245·247·249·250 · `datencenterBadge` · `heuteMonat` · limite Kraftstoff · `schichtTor` · 🏠
REOPENED_CHAINS=aucun · REOPENED_AXES=aucun · FLAKY_BLOCKERS=**aucun** (9ᵉ contention, EXPLIQUÉ)
STALE_PASSES=**aucun** — `n°265` côté T14-MA-C levé. Nuance au registre : le bundle neuf re-prouve le
  CYCLE DE VIE (relance présente → retirée chez chacun), pas la RÉPARTITION `2/2/1` (objet disparu) ;
  elle reste `VALID` par empreinte (`git show --stat fecbee7` : `material/logic.js` **non touché**).
OPEN_RETESTS=**4** — `P1` l.93 : la SORTIE des 3 autres sentinelles (déployée, jamais rencontrée par
  l'écran) ; `P2` l.95 **neuve** : `Material übernommen` survit au Storno ; `P2` l.97 : le bundle doit
  rendre Material-QR, Lohn-Monat, Kraftstoff, Projekte, Postfach ; `P3` l.81 : `planNachricht.js`.
NEXT_ACTION=jouer la `P1` l.93 **une sentinelle à la fois** : ① `KraftstoffWaechter` — Beleg téléversé
  par le chemin de l'app ⇒ `ks-beleg-mahnung:<id>:3` DISPARAÎT, le compte carburant ne bougeant d'aucun
  centime ; ② `FuhrparkWaechter` — `tuevBis` repoussé (A→B→A′) ⇒ les DEUX entrées (`dispo:fuhrpark` ET
  `dispo:chefin`) tombent, 2ᵉ passage = rien de plus (NO-REENTRY) ; ③ `AbwesenheitWaechter` — AU
  fournie ⇒ `au-fehlt:<antragId>:<stufe>` tombe. Contre-épreuve commune : une notification de la MÊME
  famille écrite par un autre chemin doit SURVIVRE. ⚠ Nettoyages : `P-N260-PROJEKT` + `N-001` ; blob photo orphelin du 19.08 01:33 ; `FINALTEST Funkgerät` ; **les 2 avis de T14-MA-C** (la `P2` l.95 les emportera). ⚠ Arbre : `package*.json` + `capacitor.config.json` = Capacitor/iOS de Wilfrid, intacts.
