PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 52 — ABZÜGE, NON CLOS** (docs/TEST-ULTIME-COMPLET.md:816). Trois
  clauses sur quatre sont PASS-JOUÉ ; la quatrième attend une seule mesure.
STATUS=⚠ **BROWSER-WEDGED** — port ouvert, backend mort : 3 timeouts consécutifs
  sur 3 outils différents (`browser_navigate`, `browser_evaluate`,
  `browser_tabs`), drapeau `docs/AUTOPILOT/local/BROWSER-WEDGED` posé. Le
  superviseur doit FORCER le redémarrage. Rien d'autre n'est bloqué :
  `npm run build` vert, `npm run deploy` OK.
LAST_CLOSED=TEST 51 (tick précédent). **TEST 52 et n°237 restent OUVERTS.**
  Prouvé à l'écran ce tick : **motif obligatoire** (bouton `disabled` à vide ET
  sur trois espaces, ouvert avec motif) · **montant** (6,98 € identiques aux
  quatre points de la chaîne) · **effet sur le mois** (`88,00 € · −6,98 € ·
  81,02 €`, Summe idem) · **zurücksetzen** Wortlaut 24 (compte `−6,98 € →
  0,00 €`, Verlauf « mit Lohn 2026-08 verrechnet »). Invariant MONEY tenu de
  bout en bout, témoins immobiles, 0 erreur console.
NEXT_DEFECT=n238 (nextN = 238 ; n°237 est PRIS et déployé, pas clos)
LAST_COMMIT=`75118a3` (poussé — `bbdf9e2..75118a3`, branche à jour avec origin)
LAST_BUILD=**index-CY8XYQjG.js — DÉPLOYÉ**, Version ID
  `e6ef83dd-5868-4a6f-ac09-719c9cf17737`, chunk vérifié servi au `script[src]`.
AUTH_STATE=**AUTHENTIFIÉ** (session retrouvée sur disque, aucun AUTH_BOOTSTRAP).
  ⚠ le serveur navigateur avait redémarré au boot (un seul `about:blank`).
  ⚠ après chaque `navigate` sur la racine, l'app REDEMANDE le choix du profil.
  ⚠ depuis la MITARBEITER-ANSICHT, « Profil wechseln » n'existe pas : il faut
  repasser par la racine.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**UN OPEN, P1 — n°237, preuve écran côté Mitarbeiter.** Le
  dispositif est **DÉJÀ AMORCÉ** : un Lohnabzug de **28,48 € sur
  `daniel-hebinger`** attend sa décision dans Lohn → Abzüge. Le REFUSER avec un
  motif (ne PAS confirmer), puis Administrator → Mitarbeiter-Ansicht → **Daniel
  Hebinger** → cloche : « Abzug vom Lohn vorgeschlagen … du wirst informiert »
  (état A capturé) doit être **REMPLACÉ** par « Kein Abzug vom Lohn … motif …
  Die Differenz bleibt offen » — **UNE seule entrée**. Un refus n'écrit aucun
  euro : le compte doit rester `−28,48 €`.
STALE_PASSES=**aucun.** ⚠ **LE SOL DE RÉFÉRENCE A CHANGÉ, ET C'EST VOULU** :
  août 2026 vaut désormais `88,00 € brut / −6,98 € / **81,02 € versés**`. Les
  TESTs 48–51 citaient `Summe 19:00 / 88,00 €` : ce nombre reste le BRUT, seule
  la colonne AUSZAHLUNG bouge. Leurs preuves restent VALID.
FLAKY_BLOCKERS=aucun. Suite complète **7672/7680** ; les 8 rouges sont des
  scanners d'arbre en timeout de charge — **101/101 verts isolés** (dont `n163`
  ⑫ et `n171` ⑨, les deux gardiens des traductions).
LEÇON DU TICK : quand une porte PROMET une réponse (« du wirst informiert »),
  cette promesse est une dette de parole, et il faut aller voir si TOUTES ses
  issues l'honorent. Ici deux sorties sur trois parlaient à l'homme ; la
  troisième — le refus — ne parlait qu'aux gestionnaires. Chercher la phrase de
  la promesse dans le code a suffi à borner la famille : une seule occurrence.
NEXT_ACTION=fermer la file **P1 n°237** (un refus + une cloche à lire), puis
  clore TEST 52 et passer au **TEST 53 — LOHN-MONAT, MONATSABSCHLUSS ET DATEV**,
  où se tranchera la question laissée ouverte : l'écran latéral « Lohn-Monat »
  (LOHN-GRUNDLAGE) n'a ni colonne ABZÜGE ni AUSZAHLUNG — quel écran fait foi
  pour ce qui est VERSÉ ?
