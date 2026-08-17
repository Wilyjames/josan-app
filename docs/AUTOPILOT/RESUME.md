PROTOCOL=v6
PHASE=P1 (TESTS 1..100) — mais le BOOT traite d'abord la RETEST-QUEUE
CURSOR=**RETEST P1 : n°234 REVERS** (1 seul geste, voir NEXT_ACTION), puis
  TEST 50 — BÜROLOHN ET DOUBLE APPARTENANCE (non entamé).
  L'INDEX DES VERDICTS de docs/TEST-ULTIME/SZENARIEN.md fait foi.
STATUS=TICK CLOS, 17.08.2026 — **n°234 corrigé, déployé, re-mesuré aux deux
  bouts en production** pour son volet principal. Volet REVERS déployé mais
  SANS preuve écran : le serveur Playwright partagé a cessé de répondre juste
  après la re-mesure (3 appels consécutifs en timeout, puis plus rien).
LAST_CLOSED=RETEST n°234, volet « transitions INTERNES ». Wortlaut 16.07 nomme
  les quatre états un par un ; la garde d'App.jsx testait le FRANCHISSEMENT de
  la famille, pas l'ÉTAT. Mesuré AVANT : `bezahlt → unbezahlt` sans dialogue ni
  notification — sa cloche disait « Ausfall · bezahlt » (2 Min.) pendant que
  son plan, même écran, disait AUSFALL · UNBEZAHLT. Famille (iii). Règle sortie
  du monolithe : `stornoMeldungFaellig` / `stornoAufgehoben` /
  `hinfaelligeStornoNotifs` (ereignisse.js) + `zieheStornoMeldungZurueck`
  (App.jsx). Balayage : le motif n'existait qu'à ce seul site du dépôt.
  APRÈS : dialogue sur les DEUX transitions internes, cloche « Ausfall ·
  UNBEZAHLT … Grund: P-n234 R2 » (« Jetzt »), badge **11 inchangé** — un seul
  message, le dernier état (NO-REENTRY à l'écran).
  Preuves : local/n234-eine-tuer-fuer-die-familie.txt + n234-a0..a4, r1/r2/r2b.
NEXT_DEFECT=n235 (nextN = 235)
LAST_COMMIT=34bad03 « n234 : la famille avait une porte d entree, pas un etat »
  (poussé) + ce commit de ledgers
LAST_BUILD=index-6CfVH45m.js (déployé et relu dans le DOM ce tick)
AUTH_STATE=AUTHENTIFIÉ (profil navigateur persistant), Administrator.
  ⚠ SERVEUR NAVIGATEUR TOMBÉ en fin de tick — le prochain worker doit d'abord
  vérifier `browser_tabs list` ; si le serveur a redémarré, la session est
  normalement retrouvée sur disque (cookies/localStorage). Ce n'est PAS un
  logout : ne pas re-jouer de test à cause de ça.
  Pièges de ce tick : la cloche d'un Mitarbeiter se lit par la sidebar
  MITARBEITER-ANSICHT (Administrator) → `button.nbell` ; le panneau se déplie
  avec « einzeln zeigen » — et il faut **un geste par appel** (cliquer et lire
  dans le même bloc rend l'état d'AVANT). Retour à la Disposition = recharger
  l'URL (le seul bouton du header MA est « Abmelden »). Le Kasten s'ouvre en
  cliquant `.wm-card` ; après rechargement le Wochenplan se re-sélectionne.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 (FG sans adresse) · 16 (state:qualis
  vide) · 23 (toast 2600 ms) · 24 (matériel jour NON annulé) · 46 (urlaub:false)
  + n°234 volet REVERS (preuve écran manquante, en file P1)
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**1 OPEN (P1)** : n°234 REVERS — 1 geste (voir NEXT_ACTION).
  + 2 lignes RESERVE (TEST 16, TEST 24).
STALE_PASSES=aucun. Le correctif ne touche que `modules/notifications/*` et le
  bloc `setDay` d'App.jsx : aucune fonction de paie, d'heure ou d'export n'est
  dans son rayon (IMPACT-GRAPH mis à jour).
FLAKY_BLOCKERS=aucun. Suite : 7642/7647 ; 4 fichiers rouges sous charge
  (interaktion.kollision-cas, n170, szenario.15-grenzfaelle, data/planung),
  **41/41 verts isolés en 2,47 s**, aucun dans le rayon. Même artefact que n232/n233.
NEXT_ACTION=**UN SEUL GESTE, et il rend le sol en même temps** : Wochenplan
  KW 34 → carte `P-TEST48-ZUSCHLAG` (celle qui porte T14-MA-B, 18:00-02:00,
  So) → `select.st-sel` de `Ausfallschicht unbezahlt` vers **VIDE** (« — Status
  — »). Puis MITARBEITER-ANSICHT → T14-MA-B → 🔔 : l'entrée « Baustelle
  storniert · P-TEST48-ZUSCHLAG » doit AVOIR DISPARU (badge 11 → 10) tandis que
  celle de P-TEST17-STORNO (autre jour) reste. Cela ferme la ligne P1 et rend
  le sol. ENSUITE seulement : ouvrir le TEST 50 (deux Nachweise, deux exports,
  deux comptes d'heures, un jour de congé jamais compté deux fois). Sol du
  reste : Somme août 88,00 €, Std de T14-MA-B VIDE, août 2026 ROUVERT,
  case Konditionen COCHÉE, langue DE.
