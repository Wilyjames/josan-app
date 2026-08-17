PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 52 — ABZÜGE** (docs/TEST-ULTIME-COMPLET.md:817). Rien n'est
  entamé : ce tick a ouvert, joué ET fermé le TEST 51.
STATUS=**RIEN N'EST BLOQUÉ.** `npm run build` EXIT=0, `npm run deploy` EXIT=0,
  Version ID `d9aca2e1-60f8-4249-b3eb-68cbd2b28baa`. La production sert
  `index-FnGe9bZ7.js` — vérifié au `script[src]` de la page, pas à la
  métadonnée du Service Worker.
LAST_CLOSED=**TEST 51 — KLÄRUNG — PASS-JOUÉ, FERMÉ**, et **n°236 clos dans le
  même tick**. Circuit du Bloc 13 joué avec les VRAIS profils (question
  Lohnbuchhaltung → réponse Einsatzleitung → décision et libération
  Lohnbuchhaltung ; trace lue en Administrator) : cinq statuts traversés dans
  l'ordre 00:27 → 00:34, cloche Einsatzleitung « Lohn-Klärung … 88,00 € »
  (`1 Min.`, `Öffnen`, UNE seule notif pour un clic), cloche Lohn `5 → 6`
  (`Jetzt`), délai lisible aux deux bouts (4 min), Verlauf **5 entrées sous le
  ref unique `#f63573cd`** avec auteur, rôle et transition.
  **n°236 — famille (ii)** : le dernier statut s'appelle « für Lohn
  freigegeben » et ne libérait rien. Aux CINQ statuts, `T4-MA-STORNO` restait
  `4:00 · 88,00 € · Auszahlung 88,00 €` et la clôture `16 OFFEN` sur six points.
  Correctif `0b25208` : autorité unique `offeneFaelleImMonat`, lue par le 7ᵉ
  point de clôture `Lohn-Klärungen erledigt` ET le bandeau rouge de l'écran
  Lohn. Re-mesuré en différentiel A→B→A' : `16 OFFEN` → **`17 OFFEN` +
  « Lohn-Freigabe wartet auf Klärung: T4-MA-STORNO (Klärung erforderlich) »**
  → `16 OFFEN`. **Invariant MONEY intact aux trois états** (88,00 €, Summe
  19:00 / 88,00 €, témoins immobiles). 0 erreur console.
NEXT_DEFECT=n237 (nextN = 237)
LAST_COMMIT=`0b25208` (poussé) + le commit de registres de ce tick
LAST_BUILD=**index-FnGe9bZ7.js — DÉPLOYÉ ET MESURÉ EN PRODUCTION.**
AUTH_STATE=**AUTHENTIFIÉ**, session retrouvée sur disque (aucun AUTH_BOOTSTRAP).
  ⚠ le serveur navigateur avait redémarré au boot (un seul onglet
  `about:blank`) — les cookies ont survécu, la sessionStorage non.
  ⚠ après chaque `navigate` sur la racine, l'app REDEMANDE le choix du profil.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 (FG sans adresse) · 16 (state:qualis
  vide) · 23 (toast 2600 ms) · 24 (matériel jour NON annulé) · 46 (urlaub:false)
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**aucun OPEN.** Restent 2 RESERVE non bloquantes : TEST 16
  (semis P-* à faire), TEST 24 (matériel sur un jour NON annulé).
STALE_PASSES=**aucun.** Le n°235 / TEST 50 a été re-joué sur le chunk neuf
  (`T14-MA-B 2 −3 verdrängt`, témoins `12 · 0 · 0 · 12`) : reste VALID.
FLAKY_BLOCKERS=aucun. La suite complète est passée **494 fichiers / 7673 tests,
  0 échec** — l'artefact de charge ne s'est pas manifesté ce tick.
LEÇON DU TICK : quand un statut porte le nom d'une porte (« für Lohn
  freigegeben »), ce nom EST une exigence — il faut aller voir si la porte
  l'écoute. Ici personne ne l'écoutait. Et le bon correctif ne déduit pas
  d'argent : un cas nomme un homme et un mois, jamais un montant ; retenir le
  GESTE (le mois ne se déclare plus prêt) suffit, déduire aurait inventé une
  règle. L'app avait déjà la forme exacte à copier — le verrou documentaire
  « Lohn-Freigabe gesperrt … » de LohnBereich.
NEXT_ACTION=jouer **TEST 52 — ABZÜGE** : les retenues sur salaire — motif
  obligatoire, montant, trace, effet sur le mois. Objets P-*.
