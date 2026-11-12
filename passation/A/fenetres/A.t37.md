# A.t37 — session_016ocQJYDjr2myruHJi9mfzE — 12.11 08:26Z — FINI
> ÉTAT PILOTE (A.chef-lib, 12.11 10:30Z) : a/t37-1112 @146762e693 · RENDU ACCEPTÉ · DANS le 34, ÉTEINT (planung:arbzg_streng) · A.mig OUI 402110 · AVANT tout EIN : T37b (402180, wagon 35) · écran (exception, refus) manquant dans App.jsx · fenêtre ARCHIVÉE

## Rôle et fichiers dont je suis le seul auteur
Ligne T37 de la file (« Temps de travail (ArbZG) bloquant à l'écriture du plan »), chef A.chef-lib.
Branche a/t37-1112, base prod 33a @bcf6e6d236, tête 146762e693 (poussée).
Fichiers à moi :
- src/lib/arbzgSchreiben.js (neuf) — porte client : arbzgSchreibPruefung (pure), arbzgSchreibTor, arbzgAusnahmeVormerken.
- src/data/repositories/planung.js — DEUX lignes REMPLACÉES, wc -l inchangé (1960) :
  l.847 (wocheAblage.ablegen, `const vorher = planBasis(tag);` + appel de la porte) ;
  l.1555 (import backendFlag : + `konfigZuletzt as _t37Karte`, pour un AUS sans aucune attente).
- supabase/migrations/20261112402110_t37_arbzg_streng.sql (numéro attribué, NUMEROS.md).
- src/lib/__tests__/t37-arbzg-schreiben.test.js, src/lib/__tests__/t37-arbzg-streng-server-pglite.test.js.
- RAPPORT-a-t37-1112.md.

## FAIT aujourd'hui
- Client : à toute écriture de la semaine (writeWeek ET wocheSchreiben passent par ablegen), pour chaque
  (personne, jour) que le geste change, arbzgPruefung torAktiv ; refus si `verweigert` (> 10 h, < 11 h de repos).
  Exception GF (drole « chefin » seule) via arbzgAusnahme, tracée au journal (aktion arbzg_ausnahme).
- Serveur : table-trace arbzg_ausnahmen (RLS lecture, classe « betrieb » dans tabellen_klassen), déclencheurs
  DIFFÉRÉS sur zuweisungen/schichten, arbzg_ausnahme_setzen (chefin seule). Aucun DELETE.
- Interrupteur read_from["planung:arbzg_streng"] = "an", Standard AUS (client et serveur).
- Bancs : client 13/13 (sans la l.847 : 3 rouges) ; serveur PGlite 7/7 (rouge sans fichier dans le banc, rejoué ×2).
- Voisins 1er jeu (263 fichiers) : 2 rouges dus à moi, corrigés (S10 reload : l'await en AUS retardait le dépôt KV ;
  wache1 : classe de table manquante). Les deux verts ensuite.

## EN COURS
- Rien. Voisins 2e jeu (387 fichiers, sans *-browser ni parcours-*) : 387/387.

## À FAIRE ensuite
- Rien. RENDU envoyé 08:25Z (id 20261112T082541Z-A_t37-A_chef-lib-nbrd) : 33b devant 4 / derrière 3, merge-tree b6611bacd2 sans conflit. POINT D'ARRÊT : fini.

## J'ATTENDS
- Rien pour avancer. Après RENDU : relecture de la migration par A.mig, pose par A (staging puis prod).

## Pièges connus
- Un await de plus AVANT le dépôt KV casse agenten-konf2-S10 (reload immédiat) : en AUS, la l.847 ne fait ni import ni await.
- Toute table neuve doit porter sa ligne tabellen_klassen DANS sa migration (wache1-jede-tabelle).
- Aucun écran ne pose encore l'exception ni n'affiche le refus autrement que par l'erreur d'écriture (App.jsx pas à moi → FAUTE à A.chef-uniques si voulu).
- En tables, l'exception client n'appelle pas arbzg_ausnahme_setzen : à poser côté serveur aussi (écran à venir).

## Règles
- Navigateur aujourd'hui : AUCUN lancé. Un 2e jeu de voisins contenait 6 fichiers parcours-* (aucun ne lance
  de navigateur : pas de playwright/chromium) ; arrêté dès la règle reçue, relancé sans eux.
- Bancs : vitest seul, liste explicite, env -u de toute VITE_SUPABASE_*. Jamais npm run build ; dist absent.
- Pas de PR, stash, force-push, main ; pas de DELETE ; pas de secret ni nom réel ; pas de Co-Authored-By.
