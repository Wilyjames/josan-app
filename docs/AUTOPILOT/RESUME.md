PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 57 — ADRESSES, KILOMÈTRES ET VÉHICULE** (`TEST-ULTIME-COMPLET.md`
  l. 864). La file RETEST est **VIDE** : le mode au prochain boot est **TESTS**.
STATUS=✅ **TICK_CLOSED — RETEST P2 CLOS.** Le sol est re-mesuré et identique ;
  le refus du magasin est déclaré **INOBSERVABLE À L'ÉCRAN — et c'est une
  preuve, pas un abandon**.
LAST_CLOSED=**RETEST P2 (né de la portée du n°245).** ① La course prescrite a
  été MONTÉE et JOUÉE (Tausch armé sur `20.08` dans l'onglet A, `Storniert`
  posé depuis l'onglet B, retour) — **l'écran s'était déjà réparé tout seul**.
  ② POURQUOI, mesuré : sonde de latence armée AVANT l'écriture →
  `118 ms opt:ja btn:aktiv` puis `6616 ms opt:weg btn:disabled`, l'écriture
  tombant vers 4,5 s ⇒ guérison **~1,5–2 s**, survenue pendant que l'onglet
  était **en arrière-plan** ⇒ c'est l'abonnement temps réel
  `window.storage.subscribe` (App.jsx l. 672, debounce 180 ms ; le `setInterval`
  15 s n'est qu'un filet). Gagner 1,5 s = preuve **FLAKY par construction**.
  ③ AUCUN autre chemin : Check-in et Tausch filtrent par `niemandVorOrt`, **le
  prédicat même du magasin** ; Kraftstoff par `schichtWaehlbar`, plus strict
  (`unbestaetigt` « jamais sur un Storno ni sur un Ausfall ») ; le 2e sélecteur
  réutilise la **même liste déjà filtrée** ; et **aucune outbox n'existe**
  (`outbox` n'est qu'un mot de commentaire). ⇒ Le refus du magasin est de la
  **PROFONDEUR DE DÉFENSE** : il ne parle que hors écran (RPC, console,
  futur hors-ligne). Le sens dangereux (la garde **laisse passer** l'acte
  légitime) est prouvé à l'écran au n°245 ; le refus lui-même l'est au banc
  `n245` **25/25**, 6 cas KETTE rouges avant.
NEXT_DEFECT=n246 (nextN = 246)
LAST_COMMIT=voir `git log` — registres du RETEST P2 (poussé sur origin/v2-socle)
LAST_BUILD=**index-B9xWgcGe.js**, Version ID `9f98a96e-bd05-4120-b44e-f022fe9ad905`
  (inchangé — aucun code touché ce tick)
AUTH_STATE=**AUTHENTIFIÉ**, profil Administrator. Session retrouvée sur disque
  (`Profil wählen`), aucun AUTH_BOOTSTRAP. ⚠ Playwright était à `about:blank` :
  naviguer d'abord. ⚠ `button.side-grp-h` « Mitarbeiter-Ansicht » avant l'homme.
  ⚠ **La vue Anträge du MA prend TOUJOURS la semaine COURANTE** (App.jsx
  l. 9222) — changer la semaine dans l'onglet Plan ne la suit PAS.
  ⚠ Le statut d'un jour se pose dans Wochenplan → clic sur la carte de la
  matrice → `select.st-sel` ; **identifier le jour par son `.k2-day` avant
  d'écrire** (deux jours partagent la carte). ⚠ Chaque passage en `Storniert`
  ouvre « Grund für diesen Status? » — **Abbrechen n'écrit rien**, et les
  dialogues **s'empilent**. ⚠ La langue de `T4-MA-STORNO` est **TR**.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
  · n°240 « brut immobile / versé qui bouge » (banc seul) · n°242 « OCR échoue
  et ne produit AUCUN ticket » (banc seul) · TEST 56 porte ③ `senden` (banc seul)
  · **NEUVE — n°245 : le refus de `schichtTor` n'est PAS observable depuis un
  écran** (prédicats d'écran égaux ou plus stricts + guérison temps réel
  ~1,5–2 s + aucune outbox) ; prouvé au banc `n245` 25/25. Exit : le jour où une
  file hors-ligne rejouera un ordre, ou par un banc d'intégration RPC.
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**AUCUNE.** La file est vide pour la première fois depuis le n°234.
STALE_PASSES=**aucun.** Aucun code touché ce tick ; le sol est revenu identique
  au centime et la production a été rendue à son état exact.
FLAKY_BLOCKERS=aucun. ⚠ Un piège NOMMÉ ce tick : la course inter-onglets est
  **flaky par construction** (fenêtre ~1,5 s) — ne pas la rejouer en espérant
  mieux.
NEXT_ACTION=**TEST 57** (adresses, kilomètres et véhicule) — la file est vide.
