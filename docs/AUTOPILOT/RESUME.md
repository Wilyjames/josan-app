PROTOCOL=v6
PHASE=P1 → **mode RETEST** (5 lignes `OPEN` : `P1` l.93 **reste ② et ③**, `P1` l.94 **neuve** argent du mois, `P2` l.96 `Material übernommen`, `P2` l.98 bundle, `P3` l.81)
CURSOR=**RETEST `P1` l.93 — sentinelle ② `FuhrparkWaechter`** (la ① est fermée)
STATUS=✅ **TICK_CLOSED — la SORTIE du `KraftstoffWaechter` est prouvée à l'écran, semis effacé, sol rendu.**
  ① **LE FAIT MANQUAIT** : plus aucune Anfrage n'avait de Beleg en retard — la seule (`3bc1df9c`, 6,98 €) est sous `Belegverlust` depuis le 18.08, donc éteinte **par la règle §4.3**, et c'est exact. D'où le **semis `P-N266K`** (2 Anfragen `angenommen` de 5 j sur `T4-MA-STORNO`, Belege `fehlt`, 5,00 € et 4,00 €) ; la 2ᵉ est la **contre-épreuve** : même préfixe, même typ, elle doit SURVIVRE au ménage de la 1ʳᵉ.
  ② **ENTRÉE aux deux bouts** (19.08 04:57, chunk `index-BnEeSyBk.js` relu au `script[src]` AVANT le premier geste) : Leitstand `FREIGEGEBEN — BELEG FEHLT (1)→(3)`, les 2 cartes `🧾 BELEG FEHLT SEIT 5 TAGEN`, bandeau `🚨 2 Tankbeleg(e) FEHLEN` ; cloche `T4-MA-STORNO` **37→39**, `INFOS` = **2×** `Tankbeleg fehlt noch … (5 Tage offen)`.
  ③ **SORTIE par le chemin de l'app** : `Öffnen` (le `ziel` ouvre `⛽ Meine Anfragen`) → PDF + `Betrag 5.00` + `T12-A` → `Beleg senden` → rechargement : `INFOS` = **1×**, cloche **37**, **la sœur `…BELEG-2:3` survit** — le ménage retire l'obsolète, il ne balaie pas la famille.
  ④ **ARGENT IMMOBILE** : `MEIN KRAFTSTOFF-KONTO 0,00 €` avant/après, les 4 Konten identiques (`−28,48` · `−0,59` · `0,00` · `0,00`), `verbuchtDifferenz: 0`, **0** `tankbeleg_differenz`. ⑤ **NO-REENTRY** : 2ᵉ chargement complet → `state:notifv2` toujours **v768**.
  ⑥ **Badge réconcilié, pas arrondi** : le `Öffnen` cliqué appartenait au semis **2** (`notifstatus` le prouve) → 37+2−1(lue)−1(retirée)=37. ⑦ **Console `error` 0 · réseau 448 requêtes `/rest/v1` toutes `[200]`.** ⑧ Clic de barre latérale intercepté par l'en-tête sticky → activation **au clavier** : artefact d'outil, pas défaut d'application.
LAST_CLOSED=**RETEST `P1` l.93 — sentinelle ① `KraftstoffWaechter`** · registres : SZENARIEN ⑨, STATE-DIFFS (§ sentinelle ①), PASS-REGISTRY (`PASS-JOUE`/`FRESH`), EVENT-EFFECT (arête complète + réserve du déclencheur), IMPACT-GRAPH, INVARIANTS (MONEY tenu pour le mouvement, **pas** pour le total du mois ; STATUS tenu), TEST-DATA (`P-N266K` — **EFFACÉ**)
NEXT_DEFECT=**n267** · **aucun code touché ce tick** (mesure seule : ni lint, ni banc, ni déploiement)
LAST_COMMIT=`a3f0575` → commit de ce tick · LAST_BUILD=**`index-BnEeSyBk.js`** (inchangé, rien de déployé)
  · AUTH_STATE=**authentifié** (serveur Playwright relancé, session retrouvée sur disque, AUCUN re-login ; Administrator)
OPEN_RESERVES=inchangées : 2ᵉ écran Bertan/Chris · `materialOffen` l. 3238 · `P0` paie hors Lohn ·
  `state:lohnabschluss` · écriture d'un rôle · TEST 8·10·11·12·15·16·23·24·46·56③·57·58 ·
  n°240·242·245·247·249·250 · `datencenterBadge` · `heuteMonat` · limite Kraftstoff · `schichtTor` · 🏠
REOPENED_CHAINS=aucun · REOPENED_AXES=aucun · FLAKY_BLOCKERS=**aucun**
STALE_PASSES=**aucun** — rien n'a été déployé ce tick, donc aucune empreinte n'a bougé.
OPEN_RETESTS=**5** — `P1` l.93 : **② `FuhrparkWaechter` et ③ `AbwesenheitWaechter`** ; `P1` l.94 **neuve** : `bisher diesen Monat` DIMINUE quand le Beleg arrive (`15,98 → 10,98 €` ; `LeitstandAnfragen.jsx` l. 256 ne compte que `angenommen`) — famille (ii), **pas** une régression, **pas** un euro perdu en base ; `P2` l.96 : `Material übernommen` survit au Storno ; `P2` l.98 : le bundle doit rendre Material-QR, Lohn-Monat, Kraftstoff, Projekte, Postfach ; `P3` l.81 : `planNachricht.js`.
NEXT_ACTION=jouer la `P1` l.93 **②** : `FuhrparkWaechter` — un véhicule dont la `tuevBis` est passée porte « TÜV ist ABGELAUFEN » chez `dispo:fuhrpark` ET `dispo:chefin` ; repousser `tuevBis` (A→B→A′, valeur d'origine restaurée), **les DEUX** entrées doivent tomber, 2ᵉ passage = rien de plus (NO-REENTRY), et une entrée `fz-tuev:` d'un AUTRE véhicule en retard doit SURVIVRE. Aucun véhicule en retard ⇒ semer comme ici (`P-*`, effacer après).
  ⚠ Nettoyages : `P-N260-PROJEKT` + `N-001` ; blob photo orphelin du 19.08 01:33 ; `FINALTEST Funkgerät` ; les 2 avis de T14-MA-C (la `P2` l.96 les emportera) ; coquille KV vide `file:6owuwvx`.
  ⚠ Arbre : `package*.json` + `capacitor.config.json` = Capacitor/iOS de Wilfrid, intacts.
