PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 53 — LOHN-MONAT, MONATSABSCHLUSS ET DATEV**
  (docs/TEST-ULTIME-COMPLET.md:823). Rien n'est entamé dessus.
STATUS=✅ **SAIN.** File de re-tests VIDE d'OPEN. Navigateur vivant (le serveur
  avait redémarré au boot : un seul `about:blank`), session retrouvée sur
  disque, aucun AUTH_BOOTSTRAP. Aucun marqueur STOP/PAUSE/DONE/BROWSER-WEDGED.
LAST_CLOSED=**TEST 52 — ABZÜGE, CLOS PASS-JOUÉ** et **DÉFAUT n°237 — CLOS**.
  Prouvé à l'écran ce tick sur le chunk du correctif (vérifié au `script[src]`
  AVANT le geste) : refus motivé de **28,48 € sur `daniel-hebinger`** →
  la cloche de l'homme passe de « Abzug vom Lohn vorgeschlagen … du wirst
  informiert » (21 Min.) à « **Kein Abzug vom Lohn** … *motif* … Die Differenz
  bleibt offen » (**Jetzt**). **L'annonce est REMPLACÉE, pas doublée** : badge
  **6 → 6**, et sous le filtre `Alle` **0** occurrence de la promesse contre
  **1** de l'issue. Contre-épreuve tenue : compte carburant **`−28,48 €`
  inchangé**, Lohn-Monat **`88,00 € · −6,98 € · 81,02 €` inchangé**, témoins
  (`22zxqsj −0,59 €`, `T4-MA-STORNO 0,00 €`) immobiles, **0 erreur console**.
NEXT_DEFECT=n238 (nextN = 238)
LAST_COMMIT=voir `git log -1` — registres de ce tick, poussés
LAST_BUILD=**index-CY8XYQjG.js** (inchangé — aucun code touché ce tick),
  Version ID `e6ef83dd-5868-4a6f-ac09-719c9cf17737`.
AUTH_STATE=**AUTHENTIFIÉ**, session sur disque.
  ⚠ après un `navigate` sur la racine, l'app peut redemander le choix du profil.
  ⚠ depuis la MITARBEITER-ANSICHT, « Profil wechseln » n'existe pas : repasser
  par la racine.
  ⚠ l'en-tête collant de la barre latérale intercepte les clics Playwright sur
  les boutons Mitarbeiter — cliquer le VRAI bouton via `evaluate`, un geste par
  appel (jamais armer et mesurer dans le même bloc synchrone).
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**AUCUN OPEN.** Restent deux lignes `RESERVE` non bloquantes :
  TEST 16 (document invalide — levable par semis P-*) et TEST 24 (matériel des
  jours annulés).
STALE_PASSES=**aucun.** Le sol de référence reste `88,00 € brut / −6,98 € /
  81,02 € versés` pour août 2026 : les TESTs 48–51 citaient `Summe 19:00 /
  88,00 €`, qui reste le BRUT — seule la colonne AUSZAHLUNG a bougé (TEST 52).
FLAKY_BLOCKERS=aucun. Suite complète **7672/7680** au dernier passage ; les 8
  rouges sont des scanners d'arbre en timeout de charge, **101/101 verts
  isolés**.
NEXT_ACTION=jouer le **TEST 53** : récapitulatif du mois · export DATEV séparé
  bureau/chantier · ce qui se verrouille à la clôture · ce qui reste modifiable
  · la réouverture et sa trace. **Question laissée ouverte au TEST 52, à
  trancher là** : l'écran latéral « Lohn-Monat » (`LOHN-GRUNDLAGE`) n'a ni
  colonne ABZÜGE ni AUSZAHLUNG — quel écran fait foi pour ce qui est VERSÉ ?
