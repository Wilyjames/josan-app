PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**RETEST — la ligne P1 « la photo du mois ne retient que le BRUT »**,
  première ligne OPEN restante. Le **TEST 53 est FERMÉ** : ses cinq clauses
  sont PASS-JOUÉ.
STATUS=✅ **SAIN.** Sol rendu à l'identique. Navigateur vivant, session
  retrouvée sur disque, aucun AUTH_BOOTSTRAP. Aucun STOP/PAUSE/DONE.
LAST_CLOSED=**DÉFAUT n°239 — CLOS** et **TEST 53 fermé (5/5)**.
  Le verrou du mois clos n'était posé qu'à UNE porte : `korrekturPruefen`
  existait, était juste, et `PraesenzKontrolle` ne l'appelait jamais. Famille
  (iii). **Il y avait CINQ portes sur cet écran** — les décisions de contrôle
  (×3) et, pires, les `Ist von`/`Ist bis` et `🟢/🔴 anwesend`, qui écrivaient
  les heures payées **sans motif, sans profil et sans une ligne de Verlauf**,
  parce qu'elles n'ont pas de repository. Garde posée au point de passage
  unique `kontrolle.js#setzen` ; l'écran la demande. Déployé et re-mesuré en
  différentiel A→B→A'.
NEXT_DEFECT=n240 (nextN = 240)
LAST_COMMIT=voir `git log -1` — correctif n239 + registres
LAST_BUILD=**index-8kawEb7z.js**, Version ID `feaf022f-13d7-46ee-a7c4-4471ebb9b3b3`
AUTH_STATE=**AUTHENTIFIÉ**, session sur disque.
  ⚠ après un `navigate` sur la racine, l'app peut redemander le choix du profil.
  ⚠ **DEUX écrans s'appellent « Lohn-Monat »** : la barre latérale = legacy
  `LOHN-GRUNDLAGE` (brut seul) ; `Lohn (automatisch)` → onglet = le module
  (ABZÜGE + AUSZAHLUNG + MONATSABSCHLUSS). Ne pas les confondre en cliquant.
  ⚠ pour lire un export : hooker `URL.createObjectURL` AVANT le clic, puis lire
  les blobs dans un appel SÉPARÉ (un geste par appel).
  ⚠ rouvrir un mois : le bouton ouvre un champ de motif INLINE (pas de boîte) ;
  `Öffnen` reste `disabled` tant que le motif est vide.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**DEUX OPEN, dans cet ordre :**
  **P1** — la photo du mois ne fige que le BRUT (88,00 €), jamais l'AUSZAHLUNG
  (81,02 €) : un Abzug bougé après clôture resterait « ✓ Unverändert seit dem
  Abschluss ». À jouer : mois clos, poser puis retirer un Abzug P-*, lire le
  bandeau d'écart et les cinq portes d'export.
  **P2** — les deux portes DATEV écrivent le **même nom de fichier** avec un
  contenu différent (avec / sans la ligne d'Abzug `Lohnart 2000`).
STALE_PASSES=**aucun.** Sol d'août 2026 inchangé : `88,00 € brut · −6,98 € ·
  81,02 € versés`, `Summe 19:00`, Monatsabschluss **16 OFFEN** (mois OUVERT),
  `P-TEST17-STORNO` = `VOM EINSATZLEITER BESTÄTIGT`.
FLAKY_BLOCKERS=aucun. Suite complète **7685/7699** ; les 9 rouges sont des
  scanners d'arbre en timeout de charge, **verts isolés** (7 fichiers sur 8
  re-joués ensemble : 72/77 puis 77/77 après correctif i18n).
NEXT_ACTION=traiter la file **P1** (la photo du mois) : faire figer
  l'AUSZAHLUNG en plus du brut par `schnappschuss`, adapter
  `abweichungZumSchnappschuss`, banc à deux étages, puis JOUER à l'écran —
  mois clos, Abzug P-* posé puis retiré, bandeau d'écart lu, cinq portes
  d'export re-lues.
