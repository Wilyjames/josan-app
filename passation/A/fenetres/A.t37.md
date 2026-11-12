# A.t37 — session_016ocQJYDjr2myruHJi9mfzE — 12.11 08:25Z

## Rôle et fichiers dont je suis le seul auteur
Ligne T37 de la file (« Temps de travail (ArbZG) bloquant à l'écriture du plan »), chef A.chef-lib.
Branche a/t37-1112, base prod 33a @bcf6e6d236, tête f82783d672 (poussée).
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
- Voisins 2e jeu (lecteurs planung.js, arbzg, migrations, backendFlag ; sans *-browser ni parcours-*).

## À FAIRE ensuite
- RENDU à A.chef-lib : tête, devant/derrière @ed6b4c7ad0 (33b), merge-tree lu, fichiers, bancs. Puis POINT D'ARRÊT « fini ».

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
