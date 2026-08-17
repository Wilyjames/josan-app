PROTOCOL=v6
PHASE=P1 (TESTS 1..100) — la RETEST-QUEUE n'a plus aucune ligne OPEN
CURSOR=**TEST 50 — BÜROLOHN ET DOUBLE APPARTENANCE** (non entamé).
  L'INDEX DES VERDICTS de docs/TEST-ULTIME/SZENARIEN.md fait foi.
STATUS=**TICK_CLOSED, 17.08 ~23:32 (worker 7).** Le navigateur figé du worker 6
  a bien été relancé par le superviseur : `browser_tabs list` a répondu du
  premier coup, onglet neuf, et la session Josan a été RETROUVÉE SUR DISQUE
  (bouton « Abmelden » présent, aucun champ mot de passe) — donc pas de
  AUTH_BOOTSTRAP, et aucun test re-joué à cause du redémarrage de l'automate.
  Le mécanisme `BROWSER-WEDGED` écrit au tick précédent a donc fonctionné en
  vrai, drapeau effacé. Aucune ligne de code applicatif touchée ce tick.
LAST_CLOSED=**RETEST P1 n°234 REVERS — PASS-JOUE.** Statut de P-TEST48-ZUSCHLAG
  (So 23.08.26) ramené à VIDE : la carte perd `AUSFALL · UNBEZAHLT` (`✓ 1/1`),
  la cloche de T14-MA-B passe **11 → 10**, l'annonce « findet nicht statt »
  DISPARAÎT, l'annonce sœur d'un autre jour (P-TEST17-STORNO) reste INTACTE,
  et le plan du Mitarbeiter réaffiche la Schicht `✓ bestätigt`. **Le n°234 est
  clos aux deux volets.** Détail : ledger A § n°234 REVERS, STATE-DIFFS.
NEXT_DEFECT=n235 (nextN = 235)
LAST_COMMIT=060991e (poussé) — registres du n°234 REVERS, aucun code applicatif
LAST_BUILD=index-6CfVH45m.js (relu dans le DOM ce tick — inchangé, rien déployé)
AUTH_STATE=**AUTHENTIFIÉ**, profil Administrator. Session persistée sur disque,
  survit au redémarrage du serveur Playwright. ⚠ après chaque `navigate` sur la
  racine, l'app REDEMANDE le choix du profil : reclíquer « Administrator ».
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 (FG sans adresse) · 16 (state:qualis
  vide) · 23 (toast 2600 ms) · 24 (matériel jour NON annulé) · 46 (urlaub:false)
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**0 OPEN.** Restent 2 RESERVE (TEST 16, TEST 24) — non bloquantes.
STALE_PASSES=aucun (aucun code touché ce tick).
FLAKY_BLOCKERS=aucun. Rappel de l'artefact connu : la suite complète met 4 à 7
  fichiers au rouge SOUS CHARGE et les mêmes repassent verts isolés en ~2 s.
SOL VÉRIFIÉ CE TICK (Lohn-Monat, August 2026) : T14-MA-B `2× OHNE SATZ · 15:00 ·
  0,00 €`, T4-MA-STORNO `88,00 €`, **Summe 3 · 19:00 · 88,00 €**, August OFFEN,
  langue DE. Le sol du n°233 est retrouvé au centime.
NEXT_ACTION=**TEST 50 — BÜROLOHN ET DOUBLE APPARTENANCE**, à lire VERBATIM dans
  docs/TEST-ULTIME-COMPLET.md avant tout geste (jamais un résumé de mémoire).
  Rappel Wortlaut n°143 : le Büro est une paie SÉPARÉE — deux Nachweise, deux
  DATEV, deux AZK, et un jour d'Urlaub ne compte JAMAIS deux fois. C'est
  l'invariant TIME qui est en jeu, et MONEY par ricochet.
  Pièges d'instrument à relire d'abord : LEÇON 40 (**une mesure trop tôt accuse
  l'application à la place de l'horloge** — `setDay` écrit via le KV, le
  re-rendu n'est pas revenu à l'appel suivant ; re-mesurer AVANT de nommer un
  défaut) ; cloche = MITARBEITER-ANSICHT → `button.nbell` + « einzeln zeigen » ;
  retour Disposition = recharger l'URL PUIS rechoisir le profil.
