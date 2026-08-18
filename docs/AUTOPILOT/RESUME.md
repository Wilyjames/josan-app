PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 54 — DEMANDE DE CARBURANT : CYCLE COMPLET**
  (`docs/TEST-ULTIME-COMPLET.md` ligne 837). La file RETEST est **VIDE** :
  plus aucune ligne OPEN. Mode de travail = TESTS.
STATUS=✅ **SAIN.** Sol rendu à l'identique. Navigateur vivant, session
  retrouvée sur disque, aucun AUTH_BOOTSTRAP. Aucun STOP/PAUSE/DONE.
LAST_CLOSED=**DÉFAUT n°241 — CLOS** (dernière ligne OPEN de la file, P2).
  Deux écrans exportaient la paie du même mois sous LE MÊME NOM de fichier —
  et la différence entre les deux fichiers était la ligne `2000 … −6,98 €`,
  la retenue. Le second clic effaçait le premier. Famille (ii). Balayage :
  **les deux portes CSV collidaient aussi** (jamais constaté avant).
  Correctif au point de passage unique `brand.js#lohnDateiname`, où `porte`
  est OBLIGATOIRE. Cinq portes jouées, cinq noms distincts.
NEXT_DEFECT=n242 (nextN = 242)
LAST_COMMIT=voir `git log -1` — correctif n241 + registres
LAST_BUILD=**index-Bwz-hTro.js**, Version ID `1b874854-0718-4dc3-9192-8a5b7835e352`
AUTH_STATE=**AUTHENTIFIÉ** (GESCHÄFTSFÜHRUNG), session sur disque.
  ⚠ après un `navigate` sur la racine, l'app peut redemander le choix du profil.
  ⚠ **DEUX écrans s'appellent « Lohn-Monat »** : la barre latérale = legacy
  `LOHN-GRUNDLAGE` (brut seul) ; `Lohn (automatisch)` → onglet = le module
  (ABZÜGE + AUSZAHLUNG + MONATSABSCHLUSS). Ne pas les confondre en cliquant.
  ⚠ pour lire un export : hooker `URL.createObjectURL` **et**
  `HTMLAnchorElement.prototype.click` AVANT le clic (le nom vit sur l'ancre,
  pas dans le blob), garder le Blob en registre — la blob-URL est révoquée —
  puis lire dans un appel SÉPARÉ. Désarmer dans le même tick.
  ⚠ `button:text-is("…")` échoue sur ces libellés ; passer par
  `browser_snapshot` ciblé et cliquer la `ref`.
  ⚠ **un Abzug approuvé est IRRÉVERSIBLE** (`lohnabzugBestaetigen` sans inverse,
  et un `bestaetigt` ne se re-refuse pas). Pour bouger l'argent d'un mois de
  façon réversible : le taux de base en `Stammdaten` (colonne `Std.`).
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
  · n°240 « brut immobile / versé qui bouge » : prouvé au BANC, injouable à
  l'écran sans fabriquer une retenue irréversible sur la paie d'un homme.
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**AUCUNE.** La file est vide pour la première fois depuis le 17.08.
STALE_PASSES=**aucun.** Sol d'août 2026 inchangé : `88,00 € brut · −6,98 € ·
  81,02 € versés`, `Summe 3 · 19:00`, Monatsabschluss **16 OFFEN** (mois OUVERT),
  `P-TEST17-STORNO` = `VOM EINSATZLEITER BESTÄTIGT`.
FLAKY_BLOCKERS=aucun. Suite complète **7722/7723** ; le seul rouge est le
  scanner d'arbre `lib/__tests__/stammdaten.test.js` en timeout de charge
  (5 s), **7/7 vert en isolé**. L'ensemble tourne, pas le contenu.
NEXT_ACTION=jouer **TEST 54 — DEMANDE DE CARBURANT : CYCLE COMPLET** verbatim
  depuis `docs/TEST-ULTIME-COMPLET.md` (ligne 837). Question de lignage laissée
  ouverte par le n°241, à instruire si le TEST y touche : une TROISIÈME porte
  DATEV (`statistik#datevLohn`) calcule le Bruttolohn mensuel par `buildGeld`
  et non par `berechneLohnMonat` — pas de collision de nom, mais deux autorités
  pour un fait critique (voir DATA-LINEAGE, dernière ligne).
