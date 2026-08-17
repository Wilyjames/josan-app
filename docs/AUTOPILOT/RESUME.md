PROTOCOL=v6
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=TEST 50 — BÜROLOHN ET DOUBLE APPARTENANCE (prochaine unité, non entamée).
  L'INDEX DES VERDICTS de docs/TEST-ULTIME/SZENARIEN.md fait foi (lignes 49/50).
  ⚠ AVANT le TEST 50 : la RETEST-QUEUE porte une ligne **OPEN P1** (n°234) —
  le BOOT la traite EN PREMIER, c'est la règle.
STATUS=TICK CLOS, 17.08.2026 — **TEST 49 CLOS (PASS-JOUÉ)**. n°233 corrigé,
  déployé, re-mesuré en production ; sol entièrement rendu.
LAST_CLOSED=TEST 49. **n233 ✔** ; les deux clauses (payée / non payée) jouées.
  n°233 : la décision « Ausfall (bezahlt): Zuschläge einrechnen » n'atteignait
  qu'UNE porte sur trois. Même Schicht, même mois, case COCHÉE :
  écran 621,29 € = DATEV 621,29 € ≠ **Nachweis 558,00 €** ≠ bandeau 526,75 €.
  63,29 € d'écart entre le document REMIS au Mitarbeiter et la ligne qui le PAIE.
  Famille (ii). Correctif au procédé maison (setPausenregel/setDurchfuehrung) :
  drapeau de module `AUSFALL_BEZAHLT_ZUSCHLAEGE` + `zuschlagPflicht(w)` dans
  lib/lohn.js, injecté par le repository (lecture ET écriture) et au démarrage.
  Balayage : 9 sites (App.jsx ×6, lib/geld.js) réparés SANS toucher leur code.
  Bonus : le recalcul respecte enfin `zuschlaegeErlaubt` — un contrat « ohne
  Zuschläge » était majoré. Re-mesuré : les 4 portes concordent à 621,29 €,
  différentiel case décochée → 558,00 € PARTOUT. **La porte de paie n'a pas
  bougé d'un centime** (621,29 € avant et après). Clause « non payée » :
  423,00 €, soit −198,29 €, Einsätze 2→1 — Wortlaut n°55 tenu.
  Preuves : local/n233-drei-tueren-ein-euro.txt + t49-a0/a1/b1/b2/b3/c1/d1.
NEXT_DEFECT=n234 (nextN = 234 ; n°234 est NOMMÉ et documenté, sans banc — voir
  RETEST-QUEUE P1 OPEN).
LAST_COMMIT=voir git log — commit de clôture du n°233 / TEST 49
LAST_BUILD=index-Di9UjY9O.js (déployé et relu dans le DOM ce tick)
AUTH_STATE=AUTHENTIFIÉ (profil navigateur persistant), Administrator.
  ⚠ Pièges de ce tick : le statut d'une Schicht se pose dans le **Baustellen-
  kasten** (`select.st-sel`), qui s'ouvre en CLIQUANT LA CARTE du Wochenplan
  (`.wm-card:has-text(...)`) — pas dans Durchführung (une Schicht future n'y est
  pas « beendet »), pas dans le Baustellen-Postfach (c'est le dossier documents).
  Le modal de motif intercepte les clics latéraux : le lire avant d'insister.
  Nachweis : le select MA se vise par `select:has(option[value="T14-MA-B"])`.
  Onglets Lohn : `button:text-is("Nachweis")` — `has-text` attrape aussi
  « Leistungsnachweise ». Captures jpeg tombent à la RACINE → déplacer dans
  local/ (`mv` un par un, le glob est refusé).
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 (FG sans adresse) · 16 (state:qualis
  vide) · 23 (toast 2600 ms) · 24 (matériel jour NON annulé) · 46 (urlaub:false)
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**1 OPEN (P1) : n°234** — transitions INTERNES à la famille
  Ausfall/Storno (bezahlt → unbezahlt) : ni motif demandé, ni notification au
  Mitarbeiter. `wirdStorniert` est une arête d'ENTRÉE. Wortlaut 16.07 nomme les
  quatre états. Famille présumée (iii). Non clos au TEST 49 : le prouver exige
  de jouer la CLOCHE du Mitarbeiter. + 2 lignes RESERVE (TEST 16, TEST 24).
STALE_PASSES=aucun. Revalidation après n233 au PASS-REGISTRY : `lohnVoll` et
  `nachweisMonat` ne changent de réponse que pour `w.lohn && !w.zuschl`
  (l'Ausfall bezahlt SEUL), case cochée ; tout autre statut suit le chemin
  d'avant. Montants T44..T48 identiques au centime sur le chunk neuf.
FLAKY_BLOCKERS=aucun. Suite : 491 fichiers / 7628 tests, 7 timeouts (durée
  passée de 63 s à 243 s sous charge), **7/7 verts isolés en 2,15 s** — dont
  n228, le seul du lot dans le rayon du correctif : vérifié, pas supposé.
NEXT_ACTION=traiter d'abord le **RETEST P1 n°234** (jouer la cloche du
  Mitarbeiter sur bezahlt → unbezahlt), puis ouvrir le **TEST 50** (Bürolohn et
  double appartenance : deux Nachweise, deux exports, deux comptes d'heures, un
  jour de congé jamais compté deux fois). Sol : Somme août **88,00 €**, Std de
  T14-MA-B VIDE, août 2026 ROUVERT (16 OFFEN), case Konditionen COCHÉE, langue
  DE. Objet conservé : P-TEST48-ZUSCHLAG (So 23.08.26, statut vide).
