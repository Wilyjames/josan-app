PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**RETEST — la ligne P2 « deux portes DATEV, un seul nom de fichier »**,
  seule ligne OPEN restante. Le **TEST 53 est FERMÉ** et sa file P1 est CLOSE.
STATUS=✅ **SAIN.** Sol rendu à l'identique. Navigateur vivant, session
  retrouvée sur disque, aucun AUTH_BOOTSTRAP. Aucun STOP/PAUSE/DONE.
LAST_CLOSED=**DÉFAUT n°240 — CLOS** (file P1 du TEST 53). La photo du mois ne
  figeait que le BRUT ; l'AUSZAHLUNG — le montant que l'homme touche (TEST 52) —
  n'était ni figée ni comparée. Un Abzug déplacé après clôture laissait l'écran
  dire « ✓ Unverändert » et les portes écrire « MonatAbweichung 0.00 ».
  Famille (ii). Moitié cachée : `LohnBereich.jsx` passait `res` (calcul NU) à la
  clôture là où tout le reste de l'écran lit `resA`. `VERMERK_SPALTEN` : 3 → 5
  colonnes, toujours en queue. Déployé et re-mesuré en différentiel A→B→A'.
NEXT_DEFECT=n241 (nextN = 241)
LAST_COMMIT=voir `git log -1` — correctif n240 + registres
LAST_BUILD=**index-B4sXBZmR.js**, Version ID `a25fd7e8-c831-484a-9d23-bd2bcefccd4d`
AUTH_STATE=**AUTHENTIFIÉ**, session sur disque.
  ⚠ après un `navigate` sur la racine, l'app peut redemander le choix du profil.
  ⚠ **DEUX écrans s'appellent « Lohn-Monat »** : la barre latérale = legacy
  `LOHN-GRUNDLAGE` (brut seul) ; `Lohn (automatisch)` → onglet = le module
  (ABZÜGE + AUSZAHLUNG + MONATSABSCHLUSS). Ne pas les confondre en cliquant.
  ⚠ pour lire un export : hooker `URL.createObjectURL` AVANT le clic, puis lire
  les blobs dans un appel SÉPARÉ (un geste par appel).
  ⚠ rouvrir un mois : le bouton ouvre un champ de motif INLINE (pas de boîte) ;
  `Öffnen` reste `disabled` tant que le motif est vide.
  ⚠ **un Abzug approuvé est IRRÉVERSIBLE** (`lohnabzugBestaetigen` sans inverse,
  et un `bestaetigt` ne se re-refuse pas). Pour bouger l'argent d'un mois de
  façon réversible : le taux de base en `Stammdaten` (colonne `Std.`).
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
  · n°240 « brut immobile / versé qui bouge » : prouvé au BANC, injouable à
  l'écran sans fabriquer une retenue irréversible sur la paie d'un homme.
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**UNE seule OPEN :**
  **P2** — les deux portes DATEV écrivent le **même nom de fichier**
  (`Josan_DATEV_Lohn_2026-08.csv`) avec un contenu différent : la porte legacy
  sans la ligne d'Abzug `Lohnart 2000` (−6.98), celle du module avec. Un
  comptable qui reçoit les deux ne peut pas les distinguer, et le second écrase
  le premier dans un dossier de téléchargement. **À TRANCHER** : nom distinct
  pour la porte Grundlage, ou une seule porte.
STALE_PASSES=**aucun.** Sol d'août 2026 inchangé : `88,00 € brut · −6,98 € ·
  81,02 € versés`, `Summe 3 · 19:00`, Monatsabschluss **16 OFFEN** (mois OUVERT),
  `P-TEST17-STORNO` = `VOM EINSATZLEITER BESTÄTIGT`.
FLAKY_BLOCKERS=aucun. Suite complète **7708/7711** ; les rouges sont des
  scanners d'arbre en timeout de charge, **verts en isolé** (5 fichiers rejoués
  ensemble : 162/162 ; puis 2 autres : 17/17). L'ensemble tourne, pas le contenu.
NEXT_ACTION=traiter la file **P2** (deux portes DATEV, un seul nom de fichier) :
  décider le nom distinct de la porte Grundlage — décision de convention, pas de
  calcul — poser le banc à deux étages, puis JOUER les DEUX portes à l'écran et
  vérifier que les deux fichiers coexistent sans s'écraser.
