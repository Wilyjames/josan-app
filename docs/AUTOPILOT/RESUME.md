PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 57 — ADRESSES, KILOMÈTRES ET VÉHICULE** (`TEST-ULTIME-COMPLET.md`
  l. 864) — MAIS le mode au prochain boot reste **RETEST** : une ligne `OPEN`
  est née ce tick (le **P2** ci-dessous), et le BOOT la traite d'abord.
STATUS=✅ **TICK_CLOSED — RETEST P3 CLOS : la DÉCISION est écrite ET appliquée
  (n°245, PASS-JOUÉ).** La question dormait depuis le n°243 parce qu'elle
  visait trois portes ; elle est tranchée une fois pour les trois.
LAST_CLOSED=**RETEST P3 → DÉFAUT n°245 : une règle qui filtre une Schicht vit
  AU MAGASIN.** L'écran garde le refus motivé et le chemin vers l'étape
  manquante ; il n'est plus la SEULE serrure. **MOTIF** : ① Wortlaut 06.08
  (« …dans toute l application ») — « toute l'application » ne s'arrête pas à
  la couche qui dessine ; ② l'app l'avait **déjà tranchée deux fois** (n°239 :
  garde au point de passage unique, l'écran la DEMANDE ; et `einreichen` cite
  le §6 depuis toujours, sans l'appliquer à la Schicht) ; ③ un refus n'efface
  rien. **CE QUE LA DÉCISION NE DIT PAS** : le magasin ne recopie pas la règle
  de l'écran (`niemandVorOrt`, pas `wirk.zaehlt`, pas le §508/509) ; **LE DOUTE
  NE REFUSE JAMAIS** (plan illisible → on laisse passer : bloquer l'INVALIDE,
  pas l'INCONNU) ; « pas confirmée » reste du WORKFLOW, portée au magasin
  seulement là où elle est une condition de création (Bloc 17). Point de
  passage unique **`src/data/schichtTor.js`** : les TROIS formes de référence
  lues **par la droite**. Kraftstoff : les deux portes, primaire + chaque
  Baustelle, **après** l'idempotence (le rejeu d'outbox n'a rien à juger).
  Banc `n245` **25/25** (rouge-avant **6 en échec, tous KETTE**).
NEXT_DEFECT=n246 (nextN = 246)
LAST_COMMIT=`f501ee7` — n245 (poussé sur origin/v2-socle)
LAST_BUILD=**index-B9xWgcGe.js**, Version ID `9f98a96e-bd05-4120-b44e-f022fe9ad905`
AUTH_STATE=**AUTHENTIFIÉ**, profil Administrator. Session retrouvée sur disque
  (`Profil wählen`), aucun AUTH_BOOTSTRAP. ⚠ Playwright était à `about:blank` :
  naviguer d'abord. ⚠ Après deploy : `getRegistrations()` → `update()` →
  `SKIP_WAITING`, recharger avec un query neuf, RELIRE le `script[src]`.
  ⚠ `button.side-grp-h` « MITARBEITER-ANSICHT » avant l'homme. ⚠ Le Stepper
  Kraftstoff rouvre sur le **brouillon sauvegardé** (étape 2, Schicht déjà ✓) :
  cliquer `‹ Zurück` pour revoir la liste. ⚠ La langue de `T4-MA-STORNO` est
  **TR** — un message non traduit s'y voit tout de suite.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
  · n°240 « brut immobile / versé qui bouge » (banc seul) · n°242 « OCR échoue
  et ne produit AUCUN ticket » (banc seul) · TEST 56 porte ③ `senden` (banc seul).
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**UNE** (le P3 est CLOSED ; une ligne NEUVE est née de sa portée).
  · **P2 — le refus du magasin n'a pas encore été VU, et le sol n'a pas été
    re-mesuré.** Ce qui EST prouvé : la garde **laisse passer** l'acte légitime
    en production (`Vor Ort gemeldet · 18.08.26`) — c'était son risque n°1.
    Ce qui manque : le refus lui-même. Par construction l'écran bloque avant
    le magasin, donc le seul chemin d'écran qui le fait parler est **la
    course** (liste bâtie dans un onglet, Schicht annulée depuis un autre,
    clic sur la carte périmée). Budget de temps épuisé avant la manœuvre.
STALE_PASSES=**aucun.** Le correctif ajoute des refus et ne touche aucun calcul
  d'heures, de jours ni d'euros ; les trois listes du MA sont revenues
  identiques au relevé du n°244 (Check-in 1, Tausch 2, Kraftstoff 7 + 3 ⛔).
  ⚠ Le sol au centime n'a pas été re-lu ce tick — il est dans le P2 ci-dessus.
FLAKY_BLOCKERS=aucun. Suite complète **503 fichiers / 7799 tests, 0 échec** en
  un seul passage — la famille « scanners d'arbre source sous contention »
  (FLAKY.md) ne s'est pas manifestée.
NEXT_ACTION=jouer le **P2** (la course + le sol) ; **ensuite seulement** TEST 57.
