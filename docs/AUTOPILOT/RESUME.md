PROTOCOL=v6
PHASE=P1 → **mode RETEST** (1 seule ligne `OPEN` : `P3` l.101 — contention de la suite de bancs)
CURSOR=**RETEST `P3` l.101 — la suite complète rougit sous contention** (après elle la file est vide → mode TESTS, arrêt sur **TEST 60**, qui n'a AUCUN corps)
STATUS=🔄 **ADOPTION EN COURS** — le tick `n°270` a été TUÉ (`ERREUR_CLI`, 19.08 ~09:15) **après** avoir commité son code (`5a247d5`) mais **avant** d'avoir commité ses registres. Les registres sales de l'arbre sont ce travail-là, cohérent et complet : ils sont adoptés dans ce tick.
  · Ce qui était déjà durable : `5a247d5` (correctif `n°270` + banc + i18n) et `2df748a` (motif réseau du superviseur).
  · Ce qui manquait : SZENARIEN (§ RETEST `P3` l.81, ①→⑩, l. 18692-18852), RETEST-QUEUE (l.81 `CLOSED`, l.101 3ᵉ mesure), PASS-REGISTRY, IMPACT-GRAPH, WORTLAUT-COVERAGE.
LAST_CLOSED=**RETEST `P3` l.81 — `CLOSED`, PASS-JOUE, DÉFAUT `n°270`** — « le plan envoyait quelqu'un sur une Schicht annulée ».
  L'hypothèse de la ligne était FAUSSE et le trou était à côté : l'écran filtrait bien un statut, mais avec `wirk.zaehlt`, VRAI pour « Ausfallschicht bezahlt ».
  `KW 34 · Do 20.08 · P-TEST17-STORNO` : case du Wochenplan `AUSFALL · BEZAHLT`, message du même jour = le texte d'une journée normale, caractère pour caractère.
  Famille (ii). 2ᵉ occurrence corrigée dans le même commit : `buildICS` (rendez-vous + 3 rappels dont « Schicht MORGEN ») → `STATUS:CANCELLED` sur le MÊME UID.
  Re-mesure sur `index-D7rSPc0j.js` : `2 Einsätze · 15:00 h` → `1 · 7:30 h · 1× Ausfall` ; console 0 ; **932 `/rest/v1/` toutes `[200]`** ; sol rendu. Banc 10/10, rouge-avant 8/10.
NEXT_DEFECT=**n271**
LAST_COMMIT=**`2df748a`** · LAST_BUILD=**`index-D7rSPc0j.js`**
AUTH_STATE=à sonder au boot (navigateur partagé, profil sur disque)
OPEN_RESERVES=inchangées : 2ᵉ écran Bertan/Chris · `materialOffen` l. 3238 · `P0` paie hors Lohn ·
  `state:lohnabschluss` · écriture d'un rôle · TEST 8·10·11·12·15·16·23·24·46·56③·57·58·59④ ·
  n°240·242·245·247·249·250 · `datencenterBadge` · `heuteMonat` · limite Kraftstoff · `schichtTor` · 🏠
  · 2 coquilles KV vides (`file:6owuwvx`, `file:g7rt4y6`) · axe de mois du carburant = `createdAt` (décision de Wilfrid)
  · `meldeMaterial` déduplique par session (`matNotifiziert`) — constaté au n°269, PAS jugé
  · **n°270 ⑩** : la carte in-app nomme le jour annulé mais garde `Treffpunkt`/`Ansprechpartner` — non jugé ;
    `Storniert` / `Ausfallschicht unbezahlt` ne franchissent pas le filtre de l'écran — de longue date, non jugé
REOPENED_CHAINS=aucun · REOPENED_AXES=aucun · FLAKY_BLOCKERS=aucun (la contention est en file, `P3` l.101)
STALE_PASSES=aucun requis
OPEN_RETESTS=**1 ligne** — `P3` l.101 (contention du banc, 3 mesures déjà portées).
NEXT_ACTION=**RETEST `P3` l.101** : établir la cause de la contention (bancs d'analyse statique au-delà du
  `testTimeout` de 5 s vs `planung.test.js` qui rougit sur DEUX symptômes différents), puis fixer une commande
  de référence stable pour le verdict de déploiement.
  ⚠ Nettoyages en attente : `P-N260-PROJEKT` + `N-001` ; blob photo orphelin du 19.08 01:33 ;
  `FINALTEST Funkgerät` ; coquilles KV vides `file:6owuwvx` et `file:g7rt4y6`.
  ⚠ Arbre : `package*.json` + `capacitor.config.json` = Capacitor/iOS de Wilfrid, **intacts, jamais commités par la campagne**.
