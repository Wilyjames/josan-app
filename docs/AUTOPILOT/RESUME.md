PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**RETEST — n°239 (P0)**, première ligne OPEN de la file. Le TEST 53 reste
  ouvert sur sa seule clause manquante ; les quatre autres sont PASS-JOUÉ.
STATUS=✅ **SAIN.** Sol rendu à l'identique. Navigateur vivant (le serveur avait
  redémarré au boot ; une erreur « Browser is already in use » au 3e appel s'est
  résorbée d'elle-même au `navigate` suivant — pas de wedge, aucun drapeau posé).
  Session retrouvée sur disque, aucun AUTH_BOOTSTRAP. Aucun STOP/PAUSE/DONE.
LAST_CLOSED=**DÉFAUT n°238 — CLOS** et **TEST 53 joué sur 4 clauses / 5**.
  Le mois est passé de `offen` à `GESCHLOSSEN` (photo `3 / 19:00 / 88,00 €`)
  sous les yeux de l'écran : le DATEV **chantier** a suivi (`offen;;` →
  `geschlossen;88.00;0.00`) et le DATEV **Büro** est resté **OCTET POUR OCTET
  IDENTIQUE** — 3 195,00 € partaient muets chez le Steuerberater. Cinquième
  porte, jamais atteinte par le n°231. Corrigé, déployé, re-mesuré aux **trois**
  états du mois (ouvert → clos → rouvert) avec des montants inchangés au
  centime. Le banc `buero-getrennt` recopiait l'en-tête à la main : il gardait
  le défaut au lieu de l'interdire — il compare désormais à la vraie porte.
NEXT_DEFECT=n240 (nextN = 240 ; n°239 est NOMMÉ et OUVERT, son banc reste à écrire)
LAST_COMMIT=voir `git log -1` — registres de ce tick
LAST_BUILD=**index-BRufC70E.js**, Version ID `d746948d-b178-45bc-8d0a-1420a11be602`
AUTH_STATE=**AUTHENTIFIÉ**, session sur disque.
  ⚠ après un `navigate` sur la racine, l'app redemande le choix du profil.
  ⚠ **DEUX écrans s'appellent « Lohn-Monat »** : la barre latérale = legacy
  `LOHN-GRUNDLAGE` (brut seul) ; `Lohn (automatisch)` → onglet = le module
  (ABZÜGE + AUSZAHLUNG + MONATSABSCHLUSS). Ne pas les confondre en cliquant.
  ⚠ pour lire un export : hooker `URL.createObjectURL` AVANT le clic, puis lire
  les blobs dans un appel SÉPARÉ (un geste par appel).
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
  · **TEST 53** (photo du mois : le brut seulement, pas l'AUSZAHLUNG)
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**TROIS OPEN, à traiter dans cet ordre :**
  **P0 n°239** — le verrou du mois clos n'est posé qu'à UNE porte :
  `PraesenzKontrolle.jsx#entscheiden` n'appelle jamais `korrekturKontext`. Mesuré
  sur `P-TEST17-STORNO · Do 20.08.26`, mois fermé 3 min plus tôt : un clic
  retourne `bestaetigt → offen` **sans motif** (sonde prompt/confirm restée
  VIDE), sans contrôle de profil, sous un nom ordinaire au Verlauf — et
  l'attestation d'origine est **écrasée**. Famille (iii).
  **P1** — la photo du mois ne fige que le BRUT (88,00 €), jamais l'AUSZAHLUNG
  (81,02 €) : un Abzug bougé après clôture resterait « unverändert ».
  **P2** — les deux portes DATEV écrivent le **même nom de fichier** avec un
  contenu différent (avec / sans la ligne d'Abzug `Lohnart 2000`).
STALE_PASSES=**aucun.** Sol d'août 2026 inchangé : `88,00 € brut · −6,98 € ·
  81,02 € versés`, `Summe 19:00`, Monatsabschluss **16 OFFEN** (mois OUVERT).
FLAKY_BLOCKERS=aucun. Suite complète **7688/7690** ; les 2 rouges sont des
  scanners d'arbre en timeout de charge, **verts isolés** (26/26 avec les deux
  bancs touchés).
NEXT_ACTION=traiter le **n°239** : router `entscheiden` par `korrekturKontext`
  (motif obligatoire · rôles autorisés · entrée Verlauf `korrektur_<art>`),
  **balayage de famille** sur les autres portes qui écrivent un fait d'un mois
  clos sans passer par `durchfuehrungRepository.setzen`, banc à deux étages,
  i18n 6 langues, deploy, puis re-jeu à l'écran sur un mois clos. Le TEST 53 se
  ferme avec lui.
