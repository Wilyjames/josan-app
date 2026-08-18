PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 59 — APERÇU EN TEMPS RÉEL** (`TEST-ULTIME-COMPLET.md` l. 883,
  section « X. MATÉRIEL »). ⚠ La file RETEST porte **1 ligne `OPEN`** (P2
  `belegErgaenzen`) : le mode au prochain boot est donc **RETEST**, pas TESTS.
STATUS=✅ **TICK_CLOSED — TEST 58 joué, défaut n°248 corrigé, déployé et
  re-mesuré à l'écran.**
LAST_CLOSED=**TEST 58 — Belegverlust et remboursement.** ① **Le remboursement
  marche et sa charnière est prouvée aux DEUX bouts** : `T4-MA-STORNO`
  `storno_vorschuss −6,98 €` (14.08) puis `Lohnabzug +6,98 €` (« mit Lohn
  2026-08 verrechnet »), solde **`0,00 €`**, et la même ligne se relit dans
  `ERLEDIGTE RÜCKZAHLUNGEN` — **une seule fois**. ② **DÉFAUT n°248, famille
  (iii), LE DÉCLENCHEUR MANQUANT** : la règle §4.3 du Belegverlust était juste
  et même **dédoublonnée exprès** (Wortlaut 136), l'écriture était gardée et
  tracée — et **aucun écran ne pouvait l'appeler** (`useLeitstand` ne
  l'exposait pas). Intention **établie, pas interprétée** : trois lecteurs
  attendaient le fait, chacun avec son commentaire dans le code (`belegFehlt`
  « plus de badge, plus de Mahnungen », `stornoKandidaten` « perte reconnue :
  autre régime », le Verlauf de §4.3). ③ **Deuxième trou trouvé en branchant le
  premier** : `leitstand()` ne rapportait pas `belegverluste` — la perte serait
  restée un booléen muet, sans qui/quand/pourquoi. ④ Après : bandeau
  `🚨 1 Tankbeleg(e) FEHLEN` **éteint**, badge `SEIT 3 TAGEN` **éteint**,
  `🔔 Erinnern` **retiré**, ligne `🚫 Belegverlust erfasst · P-N248 … ·
  Kraftstoff · 08:22` **affichée**, carte **conservée**, compte
  **`0,00 €` immobile** (aucune dette — §4.3), voisin `T14-MA-B` intact.
NEXT_DEFECT=n249 (nextN = 249)
LAST_COMMIT=`b3492e1` — n°248 (code + banc) ; registres du tick à pousser
LAST_BUILD=**index-BuWM6pTz.js**, Version ID `b86a4ebf-b21f-4c26-aef6-369912366750`
AUTH_STATE=**AUTHENTIFIÉ**, sélecteur de profil rendu, session retrouvée sur
  disque, aucun AUTH_BOOTSTRAP. ⚠ Playwright était à `about:blank` au boot **et
  y est retourné une fois en cours de tick** (après le deploy) : toujours
  vérifier l'URL avant de conclure à une panne, et re-naviguer.
  ⚠ **Piège i18n coûteux, déjà documenté dans le code** : une chaîne neuve va
  dans **`i18n.auto.js`**, PAS dans `i18n.js` (voir `i18n.js` l. 2639, n°168).
  La poser dans `i18n.js` seul casse `i18n.coverage` **dans les cinq langues
  d'un coup** — et le banc ne signale QUE la première clé manquante, ce qui
  fait croire à un seul oubli alors qu'il y en avait sept.
  ⚠ `transaktionsPhase` lit `a.status` : un Belegverlust ne fait PAS quitter la
  section « FREIGEGEBEN — BELEG FEHLT ». La carte reste, c'est voulu.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
  · n°240 « brut immobile / versé qui bouge » (banc seul) · n°242 « OCR échoue
  et ne produit AUCUN ticket » (banc seul) · TEST 56 porte ③ `senden` (banc
  seul) · n°245 « le refus de `schichtTor` n'est pas observable depuis un
  écran » · TEST 57 (a) surcharge manuelle km/Start et (b) refus d'une adresse
  non *genau* · n°247 (a) sites `aufteilung`/`leistungszeitraum` de
  `kostenSpalte` injouables pour `kraftstoff`, (b) redistribution pauschale
  mesurée à 0,00 €, (c) CSV de rentabilité non téléchargé · **NEUVES —
  TEST 58** : (a) la **limite mensuelle** et son avertissement (`bereits 1× in
  2026-08 — Grenze 1/Monat`) sont prouvés **au banc à travers le vrai
  magasin**, injouables à l'écran — il faudrait une 2ᵉ transaction libérée sans
  Beleg pour le même MA ce mois-ci, et `T4-MA-STORNO` a désormais consommé son
  droit d'août ; (b) `stornoKandidaten` : la bascule 1→0 n'a pas pu être filmée
  — `ERKANNTE FÄLLE (0)` était déjà vide avant l'acte.
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**1 ligne P2** — `belegErgaenzen` : le 2ᵉ ticket retrouvé PLUS TARD
  n'a aucune porte (2ᵉ occurrence de la famille (iii) du n°248, relevée par le
  balayage). **Non fondue dans le commit à dessein** : brancher cela demande un
  second widget d'upload avec OCR et sa propre preuve écran.
STALE_PASSES=**aucun.** Le n°248 n'écrit aucune `bewegung` : il n'atteint ni
  les comptes, ni la paie, ni la rentabilité. Les trois montants de la carte et
  les quatre soldes sont immobiles au centime, mesurés avant et après. Voisin
  qui passait déjà (Prüfung de `T14-MA-B`) re-mesuré sur le chunk neuf,
  identique.
FLAKY_BLOCKERS=aucun. **5ᵉ occurrence** de la famille de contention, avec
  quatre membres NEUFS mais de même signature — ce sont tous des bancs qui
  **balaient l'arborescence des sources** (`design.schrift-einheitlich`,
  `interaktion.cloche-tous-profils`, `n91-euro-in-den-texten`, `stammdaten`) et
  ils tombent **par timeout à 5000 ms, jamais par assertion**. Contre-épreuve
  faite : les quatre ensemble et isolés rendent **48/48 en 2,33 s**. Passage
  rouge 103 s, passage vert 70 s.
NEXT_ACTION=**RETEST P2 `belegErgaenzen`** (file non vide → mode RETEST), puis
  TEST 59 — Aperçu en temps réel (`TEST-ULTIME-COMPLET.md` l. 883).
